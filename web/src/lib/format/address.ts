const BASE58 = /^[1-9A-HJ-NP-Za-km-z]+$/

/** "7xKX...9fQa" style short form. */
export function shortAddress(address: string, size = 4): string {
  if (address.length <= size * 2 + 3) return address
  return `${address.slice(0, size)}…${address.slice(-size)}`
}

/** Wallet and program addresses are 32-44 base58 characters. */
export function looksLikeAddress(value: string): boolean {
  return value.length >= 32 && value.length <= 44 && BASE58.test(value)
}

/** Transaction signatures are 64 bytes, so 86-88 base58 characters. */
export function looksLikeSignature(value: string): boolean {
  return value.length >= 80 && value.length <= 90 && BASE58.test(value)
}

export type SearchKind = 'transaction' | 'address' | 'invalid'

export function classifyInput(raw: string): SearchKind {
  const value = raw.trim()
  if (looksLikeSignature(value)) return 'transaction'
  if (looksLikeAddress(value)) return 'address'
  return 'invalid'
}
