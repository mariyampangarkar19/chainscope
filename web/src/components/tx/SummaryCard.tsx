import type { DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { formatSol } from '../../lib/format/amount'
import { formatDateTime, timeAgo } from '../../lib/format/time'
import { Badge } from '../ui/Badge'
import { Term } from '../ui/Term'
import { AddressChip } from '../ui/AddressChip'

const KIND_LABEL = {
  'transfer-out': 'Sent',
  'transfer-in': 'Received',
  swap: 'Swap',
  setup: 'Account setup',
  failed: 'Failed',
  other: 'Program call',
} as const

export function SummaryCard({ tx, cluster }: { tx: DecodedTransaction; cluster: Cluster }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={tx.succeeded ? 'good' : 'bad'}>{tx.succeeded ? 'Succeeded' : 'Failed'}</Badge>
        {tx.succeeded && <Badge tone="brand">{KIND_LABEL[tx.action.kind]}</Badge>}
        {cluster === 'devnet' && <Badge>Devnet</Badge>}
        <span className="text-sm text-muted" title={formatDateTime(tx.blockTime)}>
          {timeAgo(tx.blockTime)}
        </span>
      </div>

      <h1 className="mt-4 text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">{tx.action.headline}</h1>
      {tx.failure && (
        <p className="mt-2 text-loss">
          {tx.failure.stepIndex !== undefined ? `Step ${tx.failure.stepIndex + 1} failed: ` : 'Reason: '}
          {tx.failure.reason}
        </p>
      )}

      <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">
            Reading as <span className="font-medium text-ink">"You"</span>
          </dt>
          <dd className="mt-0.5">
            <AddressChip address={tx.perspective} cluster={cluster} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">
            Network <Term term="fee" />
          </dt>
          <dd className="mt-0.5 font-medium">{formatSol(tx.feeLamports, 9)} SOL</dd>
        </div>
        <div>
          <dt className="text-muted">When</dt>
          <dd className="mt-0.5 font-medium">{formatDateTime(tx.blockTime)}</dd>
        </div>
      </dl>
    </section>
  )
}
