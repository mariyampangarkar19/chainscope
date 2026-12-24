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

async function call<T>(cluster: Cluster, method: string, params: unknown[]): Promise<T> {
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
  if (res.status === 429) {
    throw new RpcError('The public Solana endpoint is busy (rate limited). Wait a few seconds and retry.', 429)
  }
  if (!res.ok) throw new RpcError(`The Solana endpoint answered ${res.status}.`, res.status)

  const body = (await res.json()) as { result?: T; error?: { code: number; message: string } }
  if (body.error) throw new RpcError(body.error.message, body.error.code)
  return body.result as T
}

export function getTransaction(cluster: Cluster, signature: string) {
  return call<ParsedTransaction | null>(cluster, 'getTransaction', [
    signature,
    { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' },
  ])
}

export function getSignaturesForAddress(cluster: Cluster, address: string, limit = 20) {
  return call<SignatureInfo[]>(cluster, 'getSignaturesForAddress', [address, { limit }])
}
