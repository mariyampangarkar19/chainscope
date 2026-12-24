import type { DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { AddressChip } from '../ui/AddressChip'

export function AccountsTable({ tx, cluster }: { tx: DecodedTransaction; cluster: Cluster }) {
  return (
    <Card title="Accounts involved" aside={`${tx.accounts.length} accounts`}>
      <ul className="divide-y divide-line">
        {tx.accounts.map((a) => (
          <li key={a.address} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between">
            <AddressChip address={a.address} label={a.label} cluster={cluster} />
            <span className="flex flex-wrap gap-1">
              {a.roles.map((r) => (
                <Badge key={r} tone={r === 'fee payer' ? 'brand' : 'neutral'}>
                  {r}
                </Badge>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
