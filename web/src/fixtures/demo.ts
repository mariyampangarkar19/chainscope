import type { ParsedTransaction } from '../lib/solana/types'

// Hand-written demo transactions in the exact shape the RPC returns.
// They let the app (and its tests) run with no network. The addresses are
// placeholders, not real wallets. Program and token addresses are real.

const YOU = 'DemoWa11etYouxxxxxxxxxxxxxxxxxxxxxxxxxxxxx1'
const FRIEND = 'DemoFriendWa11etxxxxxxxxxxxxxxxxxxxxxxxxxx2'
const POOL = 'DemoPoo1Authorityxxxxxxxxxxxxxxxxxxxxxxxxx3'
const YOUR_WSOL = 'DemoYourWrappedSo1Accountxxxxxxxxxxxxxxxxx4'
const YOUR_USDC = 'DemoYourUsdcAccountxxxxxxxxxxxxxxxxxxxxxxx5'
const POOL_WSOL = 'DemoPoo1WrappedSo1Vau1txxxxxxxxxxxxxxxxxxx6'
const POOL_USDC = 'DemoPoo1UsdcVau1txxxxxxxxxxxxxxxxxxxxxxxxx7'

const SYSTEM = '11111111111111111111111111111111'
const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
const ATA = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'
const COMPUTE = 'ComputeBudget111111111111111111111111111111'
const MEMO = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'
const JUPITER = 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUJoi5QNyVTaV4'
const RAYDIUM = '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8'
const WSOL = 'So11111111111111111111111111111111111111112'
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'

const SET_LIMIT_200K = 'Fj2Eoy'
const SET_PRICE_50K = '3Sy41WEwNLnT'

const key = (pubkey: string, signer = false, writable = false) => ({ pubkey, signer, writable, source: 'transaction' as const })
const usdc = (accountIndex: number, owner: string, amount: string) => ({
  accountIndex,
  mint: USDC,
  owner,
  programId: TOKEN,
  uiTokenAmount: { amount, decimals: 6, uiAmountString: (Number(amount) / 1e6).toString() },
})
const wsol = (accountIndex: number, owner: string, amount: string) => ({
  accountIndex,
  mint: WSOL,
  owner,
  programId: TOKEN,
  uiTokenAmount: { amount, decimals: 9, uiAmountString: (Number(amount) / 1e9).toString() },
})

export const demoTransfer: ParsedTransaction = {
  slot: 312_480_115,
  blockTime: 1_797_760_800,
  version: 0,
  transaction: {
    signatures: ['demo-transfer'],
    message: {
      recentBlockhash: 'DemoB1ockhashxxxxxxxxxxxxxxxxxxxxxxxxxxxxx8',
      accountKeys: [key(YOU, true, true), key(FRIEND, false, true), key(SYSTEM), key(COMPUTE), key(MEMO)],
      instructions: [
        { programId: COMPUTE, accounts: [], data: SET_PRICE_50K, stackHeight: null },
        {
          programId: SYSTEM,
          program: 'system',
          parsed: { type: 'transfer', info: { source: YOU, destination: FRIEND, lamports: 500_000_000 } },
          stackHeight: null,
        },
        { programId: MEMO, program: 'spl-memo', parsed: 'Dinner on Friday', stackHeight: null },
      ],
    },
  },
  meta: {
    err: null,
    fee: 15_000,
    preBalances: [2_400_000_000, 100_000_000, 1, 1, 1],
    postBalances: [1_899_985_000, 600_000_000, 1, 1, 1],
    preTokenBalances: [],
    postTokenBalances: [],
    innerInstructions: [],
    computeUnitsConsumed: 450,
    logMessages: [
      `Program ${COMPUTE} invoke [1]`,
      `Program ${COMPUTE} success`,
      `Program ${SYSTEM} invoke [1]`,
      `Program ${SYSTEM} success`,
      `Program ${MEMO} invoke [1]`,
      'Program log: Memo (len 16): "Dinner on Friday"',
      `Program ${MEMO} success`,
    ],
  },
}

const swapKeys = [
  key(YOU, true, true),
  key(YOUR_WSOL, false, true),
  key(YOUR_USDC, false, true),
  key(POOL_WSOL, false, true),
  key(POOL_USDC, false, true),
  key(JUPITER),
  key(TOKEN),
  key(ATA),
  key(SYSTEM),
  key(COMPUTE),
  key(WSOL),
  key(USDC),
  key(RAYDIUM),
]

const swapInstructions = [
  { programId: COMPUTE, accounts: [], data: SET_LIMIT_200K, stackHeight: null },
  { programId: COMPUTE, accounts: [], data: SET_PRICE_50K, stackHeight: null },
  {
    programId: ATA,
    program: 'spl-associated-token-account',
    parsed: {
      type: 'createIdempotent',
      info: { source: YOU, account: YOUR_WSOL, wallet: YOU, mint: WSOL, systemProgram: SYSTEM, tokenProgram: TOKEN },
    },
    stackHeight: null,
  },
  {
    programId: SYSTEM,
    program: 'system',
    parsed: { type: 'transfer', info: { source: YOU, destination: YOUR_WSOL, lamports: 1_000_000_000 } },
    stackHeight: null,
  },
  { programId: TOKEN, program: 'spl-token', parsed: { type: 'syncNative', info: { account: YOUR_WSOL } }, stackHeight: null },
  { programId: JUPITER, accounts: [YOU, YOUR_WSOL, YOUR_USDC, RAYDIUM], data: 'DemoRouteData', stackHeight: null },
  {
    programId: TOKEN,
    program: 'spl-token',
    parsed: { type: 'closeAccount', info: { account: YOUR_WSOL, destination: YOU, owner: YOU } },
    stackHeight: null,
  },
]

export const demoSwap: ParsedTransaction = {
  slot: 312_480_377,
  blockTime: 1_797_760_920,
  version: 0,
  transaction: {
    signatures: ['demo-swap'],
    message: { recentBlockhash: 'DemoB1ockhashxxxxxxxxxxxxxxxxxxxxxxxxxxxxx9', accountKeys: swapKeys, instructions: swapInstructions },
  },
  meta: {
    err: null,
    fee: 15_000,
    preBalances: [5_000_000_000, 0, 2_039_280, 1_000_002_039_280, 2_039_280, 1, 1, 1, 1, 1, 1, 1, 1],
    postBalances: [3_999_985_000, 0, 2_039_280, 1_001_002_039_280, 2_039_280, 1, 1, 1, 1, 1, 1, 1, 1],
    preTokenBalances: [usdc(2, YOU, '10000000'), wsol(3, POOL, '1000000000000'), usdc(4, POOL, '150000000000')],
    postTokenBalances: [usdc(2, YOU, '197420000'), wsol(3, POOL, '1001000000000'), usdc(4, POOL, '149812580000')],
    innerInstructions: [
      {
        index: 2,
        instructions: [
          {
            programId: SYSTEM,
            program: 'system',
            parsed: { type: 'createAccount', info: { source: YOU, newAccount: YOUR_WSOL, lamports: 2_039_280, space: 165, owner: TOKEN } },
            stackHeight: 2,
          },
          {
            programId: TOKEN,
            program: 'spl-token',
            parsed: { type: 'initializeAccount3', info: { account: YOUR_WSOL, mint: WSOL, owner: YOU } },
            stackHeight: 2,
          },
        ],
      },
      {
        index: 5,
        instructions: [
          { programId: RAYDIUM, accounts: [POOL_WSOL, POOL_USDC], data: 'DemoSwapData', stackHeight: 2 },
          {
            programId: TOKEN,
            program: 'spl-token',
            parsed: { type: 'transfer', info: { source: YOUR_WSOL, destination: POOL_WSOL, authority: YOU, amount: '1000000000' } },
            stackHeight: 3,
          },
          {
            programId: TOKEN,
            program: 'spl-token',
            parsed: { type: 'transfer', info: { source: POOL_USDC, destination: YOUR_USDC, authority: POOL, amount: '187420000' } },
            stackHeight: 3,
          },
        ],
      },
    ],
    computeUnitsConsumed: 98_412,
    logMessages: [
      `Program ${JUPITER} invoke [1]`,
      `Program ${RAYDIUM} invoke [2]`,
      'Program log: ray_log: swap base in',
      `Program ${RAYDIUM} success`,
      `Program ${JUPITER} consumed 81203 of 199400 compute units`,
      `Program ${JUPITER} success`,
    ],
  },
}

export const demoFailed: ParsedTransaction = {
  ...demoSwap,
  slot: 312_480_402,
  blockTime: 1_797_760_940,
  transaction: { ...demoSwap.transaction, signatures: ['demo-failed'] },
  meta: {
    err: { InstructionError: [5, { Custom: 6001 }] },
    fee: 15_000,
    preBalances: [3_999_985_000, 0, 2_039_280, 1_001_002_039_280, 2_039_280, 1, 1, 1, 1, 1, 1, 1, 1],
    postBalances: [3_999_970_000, 0, 2_039_280, 1_001_002_039_280, 2_039_280, 1, 1, 1, 1, 1, 1, 1, 1],
    preTokenBalances: [usdc(2, YOU, '197420000')],
    postTokenBalances: [usdc(2, YOU, '197420000')],
    innerInstructions: [],
    computeUnitsConsumed: 61_020,
    logMessages: [
      `Program ${JUPITER} invoke [1]`,
      'Program log: Error: Slippage tolerance exceeded',
      `Program ${JUPITER} failed: custom program error: 0x1771`,
    ],
  },
}

export const DEMOS = {
  'demo-transfer': { tx: demoTransfer, title: 'Send SOL to a friend, with a note' },
  'demo-swap': { tx: demoSwap, title: 'Swap SOL for USDC on Jupiter' },
  'demo-failed': { tx: demoFailed, title: 'A swap that failed on slippage' },
} as const

export type DemoId = keyof typeof DEMOS

export function isDemoId(value: string): value is DemoId {
  return value in DEMOS
}
