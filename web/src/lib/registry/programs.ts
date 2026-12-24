// Well-known Solana programs, so the UI can say "Jupiter" instead of
// "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUJoi5QNyVTaV4". Add entries as you meet them.

export type ProgramCategory = 'core' | 'token' | 'dex' | 'nft' | 'staking' | 'utility'

export interface KnownProgram {
  name: string
  category: ProgramCategory
  /** One line a newcomer can understand. */
  blurb: string
}

export const PROGRAMS: Record<string, KnownProgram> = {
  '11111111111111111111111111111111': {
    name: 'System Program',
    category: 'core',
    blurb: 'Moves SOL and creates new accounts.',
  },
  ComputeBudget111111111111111111111111111111: {
    name: 'Compute Budget',
    category: 'core',
    blurb: 'Sets how much computing the transaction may use and the priority tip it pays.',
  },
  TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA: {
    name: 'Token Program',
    category: 'token',
    blurb: 'Moves, mints and burns tokens such as USDC.',
  },
  TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb: {
    name: 'Token-2022 Program',
    category: 'token',
    blurb: 'The newer token program with extras such as transfer fees.',
  },
  ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL: {
    name: 'Associated Token Account Program',
    category: 'token',
    blurb: 'Creates the standard token account a wallet uses for each token.',
  },
  MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr: {
    name: 'Memo Program',
    category: 'utility',
    blurb: 'Attaches a text note to the transaction.',
  },
  JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUJoi5QNyVTaV4: {
    name: 'Jupiter Aggregator v6',
    category: 'dex',
    blurb: 'Finds the best swap route across many exchanges.',
  },
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8': {
    name: 'Raydium AMM v4',
    category: 'dex',
    blurb: 'A pool-based exchange that swaps one token for another.',
  },
  whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc: {
    name: 'Orca Whirlpools',
    category: 'dex',
    blurb: 'A concentrated-liquidity exchange for token swaps.',
  },
  metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s: {
    name: 'Metaplex Token Metadata',
    category: 'nft',
    blurb: 'Stores names, images and details for NFTs and tokens.',
  },
  Stake11111111111111111111111111111111111111: {
    name: 'Stake Program',
    category: 'staking',
    blurb: 'Delegates SOL to validators to earn staking rewards.',
  },
  Vote111111111111111111111111111111111111111: {
    name: 'Vote Program',
    category: 'core',
    blurb: 'Validators use it to vote on blocks.',
  },
}

export function programName(programId: string): string | undefined {
  return PROGRAMS[programId]?.name
}
