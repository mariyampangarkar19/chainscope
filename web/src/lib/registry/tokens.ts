// A small built-in list of common tokens. Unknown mints fall back to a short
// address. A later stage can load names from on-chain metadata or a token list.

export interface KnownToken {
  symbol: string
  name: string
  decimals: number
}

export const NATIVE_SOL = 'SOL'
export const WRAPPED_SOL_MINT = 'So11111111111111111111111111111111111111112'

export const TOKENS: Record<string, KnownToken> = {
  [WRAPPED_SOL_MINT]: { symbol: 'wSOL', name: 'Wrapped SOL', decimals: 9 },
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: { symbol: 'USDC', name: 'USD Coin', decimals: 6 },
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: { symbol: 'USDT', name: 'Tether USD', decimals: 6 },
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: { symbol: 'JUP', name: 'Jupiter', decimals: 6 },
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: { symbol: 'BONK', name: 'Bonk', decimals: 5 },
  mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So: { symbol: 'mSOL', name: 'Marinade staked SOL', decimals: 9 },
  J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn: { symbol: 'JitoSOL', name: 'Jito staked SOL', decimals: 9 },
}

export function tokenSymbol(mint: string): string | undefined {
  if (mint === NATIVE_SOL) return 'SOL'
  return TOKENS[mint]?.symbol
}
