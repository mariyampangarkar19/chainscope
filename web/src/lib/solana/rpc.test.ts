import { afterEach, describe, expect, it, vi } from 'vitest'
import { getTransaction, MAX_TX_VERSION, RpcError } from './rpc'

afterEach(() => vi.unstubAllGlobals())

function reply(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }))
}

describe('rpc', () => {
  it('asks for version 1 transactions', async () => {
    const fetch = vi.fn(() => reply(200, { result: null }))
    vi.stubGlobal('fetch', fetch)
    await getTransaction('mainnet', 'sig')
    const body = JSON.parse((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)
    expect(body.params[1].maxSupportedTransactionVersion).toBe(MAX_TX_VERSION)
    expect(MAX_TX_VERSION).toBeGreaterThanOrEqual(1)
  })

  it('retries when the public endpoint rate limits', async () => {
    vi.useFakeTimers()
    const fetch = vi
      .fn()
      .mockImplementationOnce(() => reply(200, { error: { code: 429, message: 'Too many requests' } }))
      .mockImplementationOnce(() => reply(200, { result: { slot: 1 } }))
    vi.stubGlobal('fetch', fetch)
    const pending = getTransaction('mainnet', 'sig')
    await vi.advanceTimersByTimeAsync(2000)
    await expect(pending).resolves.toEqual({ slot: 1 })
    vi.useRealTimers()
  })

  it('explains an unsupported transaction format', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply(200, { error: { code: -32015, message: 'Transaction version (2) is not supported' } })))
    await expect(getTransaction('mainnet', 'sig')).rejects.toBeInstanceOf(RpcError)
  })
})

describe('browser access', () => {
  it('explains when the public endpoint refuses web pages', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply(403, { error: { code: 403, message: 'Access forbidden' } })))
    await expect(getTransaction('mainnet', 'sig')).rejects.toThrow(/doesn't accept requests from websites/)
  })
})
