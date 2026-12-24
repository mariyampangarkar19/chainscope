import type { ParsedTransaction } from '../solana/types'
import { NATIVE_SOL, WRAPPED_SOL_MINT } from '../registry/tokens'

export interface BalanceChange {
  /** Wallet that gained or lost value (token accounts are folded into their owner). */
  owner: string
  /** Token mint, or "SOL" for native SOL. */
  asset: string
  /** Signed change in raw units. */
  delta: bigint
  decimals: number
}

/**
 * Net value movement per wallet and asset, read from the balances the
 * network recorded before and after. This works for any program, even ones
 * ChainScope cannot decode, because it does not depend on instruction data.
 *
 * The fee is added back to the fee payer so their SOL line shows what moved
 * on purpose; the fee is reported separately.
 */
export function computeBalanceChanges(tx: ParsedTransaction): BalanceChange[] {
  const meta = tx.meta
  if (!meta) return []
  const keys = tx.transaction.message.accountKeys
  const totals = new Map<string, BalanceChange>()

  const add = (owner: string, asset: string, delta: bigint, decimals: number) => {
    if (delta === 0n) return
    const key = `${owner}|${asset}`
    const existing = totals.get(key)
    if (existing) existing.delta += delta
    else totals.set(key, { owner, asset, delta, decimals })
  }

  // Token balances first, so we know which accounts are token accounts.
  const tokenAccountOwner = new Map<number, string>()
  const wrappedSolAccounts = new Set<number>()
  const pre = new Map((meta.preTokenBalances ?? []).map((b) => [b.accountIndex, b]))
  const post = new Map((meta.postTokenBalances ?? []).map((b) => [b.accountIndex, b]))
  for (const index of new Set([...pre.keys(), ...post.keys()])) {
    const before = pre.get(index)
    const after = post.get(index)
    const ref = after ?? before!
    const owner = after?.owner ?? before?.owner ?? keys[index]?.pubkey ?? `#${index}`
    tokenAccountOwner.set(index, owner)
    if (ref.mint === WRAPPED_SOL_MINT) wrappedSolAccounts.add(index)
    const delta = BigInt(after?.uiTokenAmount.amount ?? '0') - BigInt(before?.uiTokenAmount.amount ?? '0')
    add(owner, ref.mint, delta, ref.uiTokenAmount.decimals)
  }

  // Native SOL. SOL held by a token account (its rent deposit) belongs to the owner.
  // A wrapped SOL account's lamports are the same value as its token balance,
  // so counting both would show the move twice.
  keys.forEach((key, i) => {
    if (wrappedSolAccounts.has(i)) return
    let delta = BigInt(meta.postBalances[i] ?? 0) - BigInt(meta.preBalances[i] ?? 0)
    if (i === 0) delta += BigInt(meta.fee)
    const owner = tokenAccountOwner.get(i) ?? key.pubkey
    add(owner, NATIVE_SOL, delta, 9)
  })

  return [...totals.values()].filter((c) => c.delta !== 0n)
}

export function changesFor(changes: BalanceChange[], owner: string): BalanceChange[] {
  return changes.filter((c) => c.owner === owner)
}
