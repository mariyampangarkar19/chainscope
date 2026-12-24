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
    <Card
      title={<>What changed</>}
      aside={
        <>
          Read from each wallet's <Term term="balance change">balances</Term> before and after. Fee shown separately.
        </>
      }
    >
      {owners.length === 0 ? (
        <p className="text-sm text-muted">No balances changed apart from the network fee.</p>
      ) : (
        <ul className="divide-y divide-line">
          {owners.map((owner) => (
            <li key={owner} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <AddressChip address={owner} label={tx.ctx.label(owner)} cluster={cluster} />
              <div className="flex flex-wrap gap-2">
                {byOwner.get(owner)!.map((c) => (
                  <span
                    key={c.asset}
                    className={`rounded-md px-2 py-1 font-mono text-sm ${
                      c.delta > 0n ? 'bg-green-50 text-gain' : 'bg-red-50 text-loss'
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
