import { describe, expect, it } from 'vitest'
import { formatUnits, signed } from './amount'
import { classifyInput, shortAddress } from './address'

describe('formatUnits', () => {
  it('keeps precision for large raw amounts', () => {
    expect(formatUnits(123_456_789_012_345_678_901n, 9)).toBe('123,456,789,012.345678')
  })
  it('trims trailing zeros', () => {
    expect(formatUnits(1_500_000_000n, 9)).toBe('1.5')
    expect(formatUnits(2_000_000n, 6)).toBe('2')
  })
  it('signs changes', () => {
    expect(signed(-250_000n, 6)).toBe('-0.25')
    expect(signed(250_000n, 6)).toBe('+0.25')
  })
})

describe('classifyInput', () => {
  it('tells signatures from addresses', () => {
    expect(classifyInput('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')).toBe('address')
    expect(classifyInput('5'.repeat(88))).toBe('transaction')
    expect(classifyInput('hello')).toBe('invalid')
    expect(shortAddress('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')).toBe('Toke…Q5DA')
  })
})
