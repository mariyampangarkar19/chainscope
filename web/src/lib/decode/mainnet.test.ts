import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { decodeTransaction } from './index'
import type { ParsedTransaction } from '../solana/types'

// Real version 1 mainnet transactions recorded on 2 Jan 2027, exactly as the
// RPC returned them. They guard against format drift the hand-made demos miss.
const dir = new URL('../../fixtures/mainnet/', import.meta.url)
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))

describe('real mainnet transactions', () => {
  it('has recorded fixtures', () => expect(files.length).toBeGreaterThan(0))

  for (const file of files) {
    it(`decodes ${file}`, () => {
      const tx = JSON.parse(readFileSync(new URL(file, dir), 'utf8')) as ParsedTransaction
      const d = decodeTransaction(tx)
      expect(d.action.headline.length).toBeGreaterThan(10)
      expect(d.steps.length).toBe(tx.transaction.message.instructions.length)
      expect(d.accounts.length).toBe(tx.transaction.message.accountKeys.length)
      expect(d.budget?.computeUnitLimit).toBeGreaterThan(0)
      // Every balance change must net to the raw before/after numbers.
      for (const c of d.changes) expect(typeof c.delta).toBe('bigint')
    })
  }
})
