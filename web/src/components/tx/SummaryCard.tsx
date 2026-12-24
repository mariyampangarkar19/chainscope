import type { DecodedTransaction } from '../../lib/decode'
import type { Cluster } from '../../lib/solana/types'
import { formatSol } from '../../lib/format/amount'
import { shortAddress } from '../../lib/format/address'
import { formatDateTime, timeAgo } from '../../lib/format/time'
import { WindowBar } from '../ui/Card'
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
    <section className="panel overflow-hidden">
      <WindowBar
        path={`chainscope/tx/${shortAddress(tx.signature, 6)}`}
        aside={`slot ${tx.slot.toLocaleString('en-US')}`}
        tone={tx.succeeded ? 'cyan' : 'pink'}
      />
      <div className="p-6 sm:p-8">
        <p className="label text-muted">
          Transaction · {tx.succeeded ? KIND_LABEL[tx.action.kind] : 'Failed'}
          {cluster === 'devnet' && ' · devnet'} · {timeAgo(tx.blockTime)}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">{tx.action.headline}</h1>
        {tx.failure && (
          <p className="mt-4 inline-block rounded-lg border-2 border-ink bg-pink px-3 py-1.5 font-semibold">
            {tx.failure.stepIndex !== undefined ? `Step ${tx.failure.stepIndex + 1} failed: ` : 'Reason: '}
            {tx.failure.reason}
          </p>
        )}

        <dl className="mt-7 grid gap-3 sm:grid-cols-3">
          <Stat n="01" label={<>Reading as “You”</>}>
            <AddressChip address={tx.perspective} cluster={cluster} />
          </Stat>
          <Stat n="02" label={<>Network <Term term="fee" /></>} highlight>
            <span className="text-xl font-extrabold">{formatSol(tx.feeLamports, 9)} SOL</span>
          </Stat>
          <Stat n="03" label="When">
            <span className="font-semibold">{formatDateTime(tx.blockTime)}</span>
          </Stat>
        </dl>
      </div>
    </section>
  )
}

function Stat({ n, label, highlight, children }: { n: string; label: React.ReactNode; highlight?: boolean; children: React.ReactNode }) {
  return (
    <div className={`rounded-xl border-2 border-ink p-4 ${highlight ? 'bg-cyan' : 'bg-white'}`}>
      <dt className="label flex gap-2 text-ink/70">
        <span className="font-bold">{n}</span>
        <span>{label}</span>
      </dt>
      <dd className="mt-2">{children}</dd>
    </div>
  )
}
