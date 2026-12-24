import type { DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { AddressChip } from '../ui/AddressChip'

export function AccountsTable({ tx, cluster }: { tx: DecodedTransaction; cluster: Cluster }) {
  return (
    <Card path="accounts" aside={`${tx.accounts.length}`} title="Accounts involved">
      <ul className="divide-y-2 divide-dashed divide-line">
        {tx.accounts.map((a) => (
          <li key={a.address} className="flex flex-col gap-1.5 py-2.5">
            <AddressChip address={a.address} label={a.label} cluster={cluster} />
            {a.roles.length > 0 && (
              <span className="flex flex-wrap gap-1">
                {a.roles.map((r) => (
                  <Badge key={r} tone={r === 'fee payer' ? 'moon' : r === 'program' ? 'brand' : 'neutral'}>
                    {r}
                  </Badge>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
