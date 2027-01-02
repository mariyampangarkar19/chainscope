import type { Cluster, ParsedTransaction, SignatureInfo } from './types'

// Public endpoints are free but rate limited. Set VITE_RPC_URL_* in .env.local
// to use a provider key instead (see .env.example).
const DEFAULT_ENDPOINTS: Record<Cluster, string> = {
  mainnet: 'https://api.mainnet-beta.solana.com',
  devnet: 'https://api.devnet.solana.com',
}

export function endpointFor(cluster: Cluster): string {
  const env = import.meta.env
  const override = cluster === 'mainnet' ? env.VITE_RPC_URL_MAINNET : env.VITE_RPC_URL_DEVNET
  return override || DEFAULT_ENDPOINTS[cluster]
}

export class RpcError extends Error {
  readonly code?: number
  constructor(message: string, code?: number) {
    super(message)
    this.name = 'RpcError'
    this.code = code
  }
}

let nextId = 1

/** Highest transaction format ChainScope can read. */
export const MAX_TX_VERSION = 1

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function call<T>(cluster: Cluster, method: string, params: unknown[], attempt = 0): Promise<T> {
  let res: Response
  try {
    res = await fetch(endpointFor(cluster), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method, params }),
    })
  } catch {
    throw new RpcError('Could not reach the Solana network. Check your connection and try again.')
  }

  const body = (await res.json().catch(() => ({}))) as { result?: T; error?: { code: number; message: string } }
  // The public endpoint rate limits hard, sometimes as HTTP 429 and sometimes
  // as a JSON-RPC error with code 429. Back off and retry twice before giving up.
  const limited = res.status === 429 || body.error?.code === 429
  if (limited && attempt < 2) {
    await sleep(1500 * (attempt + 1))
    return call(cluster, method, params, attempt + 1)
  }
  if (limited) {
    throw new RpcError('The free public Solana endpoint is busy right now. Wait a few seconds and try again.', 429)
  }
  // The free public mainnet endpoint refuses requests that come from a web
  // page (it checks the Origin header). A browser app needs its own endpoint.
  if (res.status === 403 || body.error?.code === 403) {
    throw new RpcError(
      "The free public Solana server doesn't accept requests from websites. ChainScope needs its own RPC endpoint to read live transactions. The demos still work.",
      403,
    )
  }
  if (body.error?.code === -32015) {
    throw new RpcError('This transaction uses a newer format than ChainScope can read yet.', -32015)
  }
  if (body.error) throw new RpcError(body.error.message, body.error.code)
  if (!res.ok) throw new RpcError(`The Solana endpoint answered ${res.status}.`, res.status)
  return body.result as T
}

export function getTransaction(cluster: Cluster, signature: string) {
  return call<ParsedTransaction | null>(cluster, 'getTransaction', [
    signature,
    // Mainnet now carries version 1 transactions; asking for less makes the
    // RPC refuse them with error -32015.
    { encoding: 'jsonParsed', maxSupportedTransactionVersion: MAX_TX_VERSION, commitment: 'confirmed' },
  ])
}

export function getSignaturesForAddress(cluster: Cluster, address: string, limit = 20) {
  return call<SignatureInfo[]>(cluster, 'getSignaturesForAddress', [address, { limit }])
}
