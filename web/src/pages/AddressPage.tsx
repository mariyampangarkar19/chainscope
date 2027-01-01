import { Link, useParams } from 'react-router-dom'
import { getSignaturesForAddress } from '../lib/solana/rpc'
import { looksLikeAddress, shortAddress } from '../lib/format/address'
import { formatDateTime, timeAgo } from '../lib/format/time'
import { programName } from '../lib/registry/programs'
import { tokenSymbol } from '../lib/registry/tokens'
import { clusterQuery, explorerUrl, useCluster } from '../app/cluster'
import { useAsync } from '../app/useAsync'
import { Card, WindowBar } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { CopyButton } from '../components/ui/CopyButton'
import { ErrorBox } from '../components/ui/States'

export function AddressPage() {
  const { address = '' } = useParams()
  const [cluster] = useCluster()
  const name = programName(address) ?? tokenSymbol(address)

  const [state, retry] = useAsync(
    async () => (looksLikeAddress(address) ? getSignaturesForAddress(cluster, address, 25) : []),
    [address, cluster],
  )

  if (!looksLikeAddress(address)) {
    return <ErrorBox title="That doesn't look like a Solana address" message="Addresses are 32 to 44 characters long." />
  }

  return (
    <div className="space-y-7">
      <section className="panel overflow-hidden">
        <WindowBar path={`chainscope/address/${shortAddress(address, 6)}`} aside={cluster} tone="cyan" />
        <div className="p-6 sm:p-8">
          <p className="label text-muted">{name ? 'Known account' : 'Wallet or account'}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{name ?? shortAddress(address, 6)}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-2 break-all font-mono text-xs text-muted">
            {address} <CopyButton value={address} />
            <a href={explorerUrl('address', address, cluster)} target="_blank" rel="noreferrer" className="font-sans text-sm font-semibold text-brand hover:underline">
              Explorer ↗
            </a>
          </p>
        </div>
      </section>

      <Card path="activity" aside="latest 25" title="Recent transactions" tone="pink">
        <p className="-mt-2 mb-4 text-sm text-muted">Open one to read it from this wallet's side.</p>
        {state.status === 'loading' && <p className="font-mono text-sm text-muted">Reading recent activity…</p>}
        {state.status === 'error' && <ErrorBox title="Couldn't load activity" message={state.error.message} onRetry={retry} />}
        {state.status === 'done' && state.data.length === 0 && <p className="text-sm text-muted">No transactions found on {cluster}.</p>}
        {state.status === 'done' && state.data.length > 0 && (
          <ul className="space-y-2">
            {state.data.map((s) => (
              <li key={s.signature}>
                <Link
                  to={`/tx/${s.signature}${clusterQuery(cluster, { as: address })}`}
                  className="flex flex-col gap-1 rounded-lg border-2 border-ink bg-white p-3 transition hover:-translate-y-0.5 hover:bg-cyan sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-mono text-sm font-bold">{shortAddress(s.signature, 8)}</span>
                  <span className="flex items-center gap-3 text-sm">
                    {s.memo && <span className="max-w-48 truncate text-muted">{s.memo}</span>}
                    <span className="font-mono text-xs" title={formatDateTime(s.blockTime)}>{timeAgo(s.blockTime)}</span>
                    <Badge tone={s.err ? 'bad' : 'good'}>{s.err ? 'failed' : 'ok'}</Badge>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
