import type { BalanceChange, DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { signed } from '../../lib/format/amount'
import { Card } from '../ui/Card'
import { Term } from '../ui/Term'
import { AddressChip } from '../ui/AddressChip'

/** Who gained and lost what, grouped by wallet, with the reader's wallet first. */
export function BalanceChanges({ tx, cluster }: { tx: DecodedTransaction; cluster: Cluster }) {
  const byOwner = new Map<string, BalanceChange[]>()
  for (const change of tx.changes) {
    byOwner.set(change.owner, [...(byOwner.get(change.owner) ?? []), change])
  }
  const owners = [...byOwner.keys()].sort((a, b) => Number(b === tx.perspective) - Number(a === tx.perspective))

  return (
    <Card path="what_changed" aside={`${owners.length} wallet${owners.length === 1 ? '' : 's'}`} title="What changed">
      <p className="-mt-2 mb-4 text-sm text-muted">
        Read from each wallet's <Term term="balance change">balances</Term> before and after. The fee is shown separately.
      </p>
      {owners.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-line p-4 text-sm text-muted">
          No balances changed apart from the network fee.
        </p>
      ) : (
        <ul className="space-y-2">
          {owners.map((owner) => (
            <li
              key={owner}
              className="flex flex-col gap-2 rounded-lg border-2 border-ink bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <AddressChip address={owner} label={tx.ctx.label(owner)} cluster={cluster} />
              <div className="flex flex-wrap gap-2">
                {byOwner.get(owner)!.map((c) => (
                  <span
                    key={c.asset}
                    className={`rounded-md border-2 border-ink px-2 py-0.5 font-mono text-sm font-bold ${
                      c.delta > 0n ? 'bg-cyan' : 'bg-pink'
                    }`}
                  >
                    {signed(c.delta, c.decimals)} {tx.ctx.symbol(c.asset)}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
