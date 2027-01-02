import type { ParsedTransaction } from '../solana/types'
import { computeBalanceChanges, type BalanceChange } from './balances'
import { classify, type Action } from './classify'
import { DecodeContext } from './context'
import { describeSteps, type Step } from './instructions'

export type { BalanceChange } from './balances'
export type { Action, ActionKind } from './classify'
export type { Step } from './instructions'
export { DecodeContext } from './context'

export interface AccountRow {
  address: string
  label: string
  roles: ('fee payer' | 'signer' | 'writable' | 'program' | 'lookup table')[]
}

export interface DecodedTransaction {
  signature: string
  slot: number
  blockTime: number | null
  succeeded: boolean
  errorText?: string
  /** Plain-language reason for a failure, when one can be found. */
  failure?: { stepIndex?: number; reason: string }
  feeLamports: bigint
  feePayer: string
  perspective: string
  action: Action
  changes: BalanceChange[]
  steps: Step[]
  accounts: AccountRow[]
  computeUnits?: number
  /** Compute limit and priority tip set in a version 1 transaction's header. */
  budget?: { computeUnitLimit?: number; priorityFee?: number }
  logs: string[]
  ctx: DecodeContext
}

function readBudget(config: ParsedTransaction['transaction']['message']['transactionConfig']) {
  if (!config) return undefined
  const budget = {
    computeUnitLimit: config.computeUnitLimit ?? undefined,
    priorityFee: config.priorityFee ?? undefined,
  }
  return budget.computeUnitLimit === undefined && budget.priorityFee === undefined ? undefined : budget
}

/** Finds which step failed and the clearest reason the logs give. */
function explainFailure(err: unknown, logs: string[]): DecodedTransaction['failure'] {
  if (!err) return undefined
  const ix = (err as { InstructionError?: [number, unknown] }).InstructionError
  const stepIndex = ix ? ix[0] : undefined
  const logged = logs
    .map((line) => line.match(/^Program log: (?:Error: )?(.*(?:error|exceeded|insufficient|invalid).*)$/i)?.[1])
    .find(Boolean)
  const detail = ix ? JSON.stringify(ix[1]) : JSON.stringify(err)
  return { stepIndex, reason: logged ?? `The program returned an error: ${detail}` }
}

/** Turns a raw RPC transaction into everything the UI shows. Pure and synchronous. */
export function decodeTransaction(tx: ParsedTransaction, perspective?: string): DecodedTransaction {
  const ctx = new DecodeContext(tx, perspective)
  const message = tx.transaction.message
  const meta = tx.meta
  const succeeded = !meta?.err
  const changes = computeBalanceChanges(tx)

  const programIds = [
    ...message.instructions.map((ix) => ix.programId),
    ...(meta?.innerInstructions ?? []).flatMap((g) => g.instructions.map((ix) => ix.programId)),
  ]
  const programSet = new Set(programIds)

  const accounts: AccountRow[] = message.accountKeys.map((key, i) => {
    const roles: AccountRow['roles'] = []
    if (i === 0) roles.push('fee payer')
    else if (key.signer) roles.push('signer')
    if (key.writable) roles.push('writable')
    if (programSet.has(key.pubkey)) roles.push('program')
    if (key.source === 'lookupTable') roles.push('lookup table')
    return { address: key.pubkey, label: ctx.label(key.pubkey), roles }
  })

  return {
    signature: tx.transaction.signatures[0],
    slot: tx.slot,
    blockTime: tx.blockTime,
    succeeded,
    errorText: meta?.err ? JSON.stringify(meta.err) : undefined,
    failure: explainFailure(meta?.err, meta?.logMessages ?? []),
    feeLamports: BigInt(meta?.fee ?? 0),
    feePayer: ctx.feePayer,
    perspective: ctx.perspective,
    action: classify(changes, programIds, ctx, !succeeded),
    changes,
    steps: describeSteps(message.instructions, meta?.innerInstructions, ctx),
    accounts,
    computeUnits: meta?.computeUnitsConsumed,
    budget: readBudget(message.transactionConfig),
    logs: meta?.logMessages ?? [],
    ctx,
  }
}
