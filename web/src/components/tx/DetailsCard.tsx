import type { DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { explorerUrl } from '../../app/cluster'
import { Card } from '../ui/Card'
import { Term } from '../ui/Term'
import { CopyButton } from '../ui/CopyButton'

export function DetailsCard({ tx, cluster, demo }: { tx: DecodedTransaction; cluster: Cluster; demo: boolean }) {
  return (
    <Card path="details" tone="cyan" title="Details">
      <dl className="space-y-3 text-sm">
        <Row label={<Term term="signature" />}>
          <span className="break-all font-mono text-xs">{tx.signature}</span>
          <CopyButton value={tx.signature} />
        </Row>
        <Row label={<Term term="slot" />}>
          <span className="font-mono">{tx.slot.toLocaleString('en-US')}</span>
        </Row>
        {tx.computeUnits !== undefined && (
          <Row label={<Term term="compute units" />}>
            <span className="font-mono">{tx.computeUnits.toLocaleString('en-US')}</span>
          </Row>
        )}
        {tx.budget?.computeUnitLimit !== undefined && (
          <Row label="Compute limit">
            <span className="font-mono">{tx.budget.computeUnitLimit.toLocaleString('en-US')}</span>
          </Row>
        )}
        {tx.budget?.priorityFee !== undefined && (
          <Row label={<Term term="priority tip" />}>
            <span className="font-mono">{tx.budget.priorityFee.toLocaleString('en-US')} micro-lamports / unit</span>
          </Row>
        )}
        {tx.errorText && (
          <Row label="Error code">
            <span className="break-all font-mono text-xs">{tx.errorText}</span>
          </Row>
        )}
        {!demo && (
          <Row label="Also on">
            <a href={explorerUrl('tx', tx.signature, cluster)} target="_blank" rel="noreferrer" className="font-semibold text-brand hover:underline">
              Solana Explorer ↗
            </a>
          </Row>
        )}
      </dl>
    </Card>
  )
}

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b-2 border-dashed border-line pb-3 last:border-0 last:pb-0">
      <dt className="label text-muted">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">{children}</dd>
    </div>
  )
}
