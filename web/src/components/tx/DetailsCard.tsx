import type { DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { explorerUrl } from '../../app/cluster'
import { Card } from '../ui/Card'
import { Term } from '../ui/Term'
import { CopyButton } from '../ui/CopyButton'

export function DetailsCard({ tx, cluster, demo }: { tx: DecodedTransaction; cluster: Cluster; demo: boolean }) {
  return (
    <Card title="Details">
      <dl className="space-y-3 text-sm">
        <Row label={<Term term="signature" />}>
          <span className="break-all font-mono">{tx.signature}</span>
          <CopyButton value={tx.signature} />
        </Row>
        <Row label={<Term term="slot" />}>{tx.slot.toLocaleString('en-US')}</Row>
        {tx.computeUnits !== undefined && (
          <Row label={<Term term="compute units" />}>{tx.computeUnits.toLocaleString('en-US')}</Row>
        )}
        {tx.errorText && <Row label="Error">{tx.errorText}</Row>}
        {!demo && (
          <Row label="Also on">
            <a href={explorerUrl('tx', tx.signature, cluster)} target="_blank" rel="noreferrer" className="text-brand hover:underline">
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
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">{children}</dd>
    </div>
  )
}
