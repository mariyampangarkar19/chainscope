import { NATIVE_SOL, WRAPPED_SOL_MINT } from '../registry/tokens'
import { PROGRAMS } from '../registry/programs'
import { formatUnits } from '../format/amount'
import type { BalanceChange } from './balances'
import type { DecodeContext } from './context'

export type ActionKind = 'failed' | 'transfer-out' | 'transfer-in' | 'swap' | 'setup' | 'other'

export interface Action {
  kind: ActionKind
  /** One sentence that answers "what happened?". */
  headline: string
  /** Programs (by name) that a newcomer would recognise, e.g. "Jupiter Aggregator v6". */
  via?: string
}

// Below this, a SOL movement that sits next to token movements is treated as
// rent for token accounts rather than a payment.
const DUST_LAMPORTS = 10_000_000n // 0.01 SOL

const asSol = (asset: string) => (asset === WRAPPED_SOL_MINT ? NATIVE_SOL : asset)

function amount(change: BalanceChange, ctx: DecodeContext, abs = true): string {
  const raw = abs && change.delta < 0n ? -change.delta : change.delta
  return `${formatUnits(raw, change.decimals)} ${ctx.symbol(change.asset)}`
}

function merge(changes: BalanceChange[]): BalanceChange[] {
  const byAsset = new Map<string, BalanceChange>()
  for (const c of changes) {
    const asset = asSol(c.asset)
    const existing = byAsset.get(asset)
    if (existing) existing.delta += c.delta
    else byAsset.set(asset, { ...c, asset })
  }
  const moved = [...byAsset.values()].filter((c) => c.delta !== 0n)
  // A tiny SOL movement next to token movements is rent for new token
  // accounts, not a payment. On its own, it is a real (small) payment.
  const hasTokens = moved.some((c) => c.asset !== NATIVE_SOL)
  return moved.filter((c) => {
    if (c.asset !== NATIVE_SOL || !hasTokens) return true
    return c.delta > DUST_LAMPORTS || c.delta < -DUST_LAMPORTS
  })
}

export function classify(
  changes: BalanceChange[],
  programIds: string[],
  ctx: DecodeContext,
  failed: boolean,
): Action {
  const dex = programIds.map((id) => PROGRAMS[id]).find((p) => p?.category === 'dex')
  const via = dex?.name

  if (failed) {
    return { kind: 'failed', headline: 'This transaction failed. Nothing moved except the network fee.', via }
  }

  const mine = merge(changes.filter((c) => c.owner === ctx.perspective))
  const sent = mine.filter((c) => c.delta < 0n)
  const got = mine.filter((c) => c.delta > 0n)
  // "You" always means the wallet the reader chose (the fee payer by default).
  const who = 'You'

  if (sent.length >= 1 && got.length >= 1) {
    const out = sent.map((c) => amount(c, ctx)).join(' and ')
    const inn = got.map((c) => amount(c, ctx)).join(' and ')
    return { kind: 'swap', headline: `${who} swapped ${out} for ${inn}${via ? ` on ${via}` : ''}.`, via }
  }

  if (sent.length === 1 && got.length === 0) {
    const asset = sent[0].asset
    const receivers = [
      ...new Set(
        changes
          .filter((c) => c.owner !== ctx.perspective && c.delta > 0n && asSol(c.asset) === asset)
          .map((c) => c.owner),
      ),
    ]
    const to = receivers.length === 1 ? ` to ${ctx.label(receivers[0])}` : ''
    return { kind: 'transfer-out', headline: `${who} sent ${amount(sent[0], ctx)}${to}.`, via }
  }

  if (got.length >= 1 && sent.length === 0) {
    const what = got.map((c) => amount(c, ctx)).join(' and ')
    const senders = [...new Set(changes.filter((c) => c.delta < 0n && c.owner !== ctx.perspective).map((c) => c.owner))]
    const from = senders.length === 1 ? ` from ${ctx.label(senders[0])}` : ''
    return { kind: 'transfer-in', headline: `${who} received ${what}${from}.`, via }
  }

  const names = [...new Set(programIds.map((id) => PROGRAMS[id]?.name).filter(Boolean))]
  const core = programIds.every((id) => PROGRAMS[id]?.category === 'core' || PROGRAMS[id]?.category === 'token')
  if (core && programIds.length) {
    return { kind: 'setup', headline: `${who} updated accounts without moving any meaningful value.`, via }
  }
  const named = names.filter((n) => !['Compute Budget', 'System Program'].includes(n as string))
  return {
    kind: 'other',
    headline: named.length
      ? `${who} used ${named.join(', ')}. No tokens changed hands for this wallet.`
      : `${who} called a program ChainScope does not know yet. No tokens changed hands for this wallet.`,
    via,
  }
}
