import { describe, expect, it } from 'vitest'
import { decodeTransaction } from './index'
import { demoFailed, demoSwap, demoTransfer } from '../../fixtures/demo'

describe('decodeTransaction', () => {
  it('explains a SOL transfer with a memo', () => {
    const d = decodeTransaction(demoTransfer)
    expect(d.action.kind).toBe('transfer-out')
    expect(d.action.headline).toBe('You sent 0.5 SOL to Demo…xxx2.')
    expect(d.feeLamports).toBe(15_000n)
    expect(d.steps.map((s) => s.text)).toEqual([
      'Paid a priority tip of 50,000 micro-lamports per compute unit to be processed sooner',
      'You sent 0.5 SOL to Demo…xxx2',
      'Added a note: "Dinner on Friday"',
    ])
  })

  it('nets out wrapped SOL and names the exchange in a swap', () => {
    const d = decodeTransaction(demoSwap)
    expect(d.action.kind).toBe('swap')
    expect(d.action.headline).toBe('You swapped 1 SOL for 187.42 USDC on Jupiter Aggregator v6.')
    const mine = d.changes.filter((c) => c.owner === d.feePayer)
    expect(mine.map((c) => [c.asset, c.delta])).toEqual([
      ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 187_420_000n],
      ['SOL', -1_000_000_000n],
    ])
    const route = d.steps[5]
    expect(route.programName).toBe('Jupiter Aggregator v6')
    expect(route.children.map((c) => c.text)).toContain('Demo…xxx3 sent 187.42 USDC to You')
    expect(route.children.map((c) => c.text)).toContain('You sent 1 wSOL to Demo…xxx3')
  })

  it('names token accounts that are opened and closed in the same transaction', () => {
    const d = decodeTransaction(demoSwap)
    expect(d.steps[3].text).toBe('You sent 1 SOL to your wSOL account')
    expect(d.steps[6].text).toBe('Closed your wSOL account and returned its SOL deposit to You')
  })

  it('says plainly when a transaction failed', () => {
    const d = decodeTransaction(demoFailed)
    expect(d.succeeded).toBe(false)
    expect(d.action.kind).toBe('failed')
    expect(d.changes).toEqual([])
    expect(d.failure).toEqual({ stepIndex: 5, reason: 'Slippage tolerance exceeded' })
  })

  it('reads the transaction from another wallet when asked', () => {
    const friend = demoTransfer.transaction.message.accountKeys[1].pubkey
    const d = decodeTransaction(demoTransfer, friend)
    expect(d.action.kind).toBe('transfer-in')
    expect(d.action.headline).toBe('You received 0.5 SOL from Demo…xxx1.')
  })

  it('keeps a small SOL payment instead of treating it as dust', () => {
    const small = structuredClone(demoTransfer)
    const ix = small.transaction.message.instructions[1]
    if (typeof ix.parsed === 'object' && ix.parsed) ix.parsed.info.lamports = 5_000_000
    small.meta!.postBalances = [2_394_985_000, 105_000_000, 1, 1, 1]
    const d = decodeTransaction(small)
    expect(d.action.kind).toBe('transfer-out')
    expect(d.action.headline).toBe('You sent 0.005 SOL to Demo…xxx2.')
  })
})
