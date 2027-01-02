// Shapes returned by Solana JSON-RPC `getTransaction` with
// `encoding: "jsonParsed"`. Only the fields ChainScope reads are typed.

export type Cluster = 'mainnet' | 'devnet'

export interface ParsedAccountKey {
  pubkey: string
  signer: boolean
  writable: boolean
  source?: 'transaction' | 'lookupTable'
}

export interface ParsedInstruction {
  programId: string
  program?: string // e.g. "system", "spl-token"; present when the RPC could parse it
  parsed?: { type: string; info: Record<string, unknown> } | string
  // Unparsed instructions carry raw data and account lists instead.
  accounts?: string[]
  data?: string
  stackHeight?: number | null
}

export interface UiTokenAmount {
  amount: string // raw integer units, as a string
  decimals: number
  uiAmountString: string
}

export interface TokenBalance {
  accountIndex: number
  mint: string
  owner?: string
  programId?: string
  uiTokenAmount: UiTokenAmount
}

export interface TransactionMeta {
  err: unknown | null
  fee: number // lamports
  preBalances: number[]
  postBalances: number[]
  preTokenBalances?: TokenBalance[]
  postTokenBalances?: TokenBalance[]
  innerInstructions?: { index: number; instructions: ParsedInstruction[] }[]
  logMessages?: string[]
  computeUnitsConsumed?: number
}

export interface ParsedTransaction {
  slot: number
  blockTime: number | null // unix seconds
  version?: number | 'legacy' // 'legacy', 0, or 1 (mainnet's newer format)
  meta: TransactionMeta | null
  transaction: {
    signatures: string[]
    message: {
      accountKeys: ParsedAccountKey[]
      instructions: ParsedInstruction[]
      recentBlockhash: string
      /**
       * Version 1 transactions carry their compute budget here instead of as
       * Compute Budget instructions.
       */
      transactionConfig?: {
        computeUnitLimit?: number | null
        priorityFee?: number | null // micro-lamports per compute unit
      }
    }
  }
}

export interface SignatureInfo {
  signature: string
  slot: number
  blockTime: number | null
  err: unknown | null
  memo: string | null
}
