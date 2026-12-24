import { Link, useParams } from 'react-router-dom'
import { getSignaturesForAddress } from '../lib/solana/rpc'
import { looksLikeAddress, shortAddress } from '../lib/format/address'
import { formatDateTime, timeAgo } from '../lib/format/time'
import { programName } from '../lib/registry/programs'
import { tokenSymbol } from '../lib/registry/tokens'
import { clusterQuery, explorerUrl, useCluster } from '../app/cluster'
import { useAsync } from '../app/useAsync'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { CopyButton } from '../components/ui/CopyButton'
import { ErrorBox, Loading } from '../components/ui/States'

export function AddressPage() {
  const { address = '' } = useParams()
  const [cluster] = useCluster()
  const name = programName(address) ?? tokenSymbol(address)

  const [state, retry] = useAsync(() => getSignaturesForAddress(cluster, address, 25), [address, cluster])

  if (!looksLikeAddress(address)) {
    return <ErrorBox title="That doesn't look like a Solana address" message="Addresses are 32 to 44 characters long." />
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted">{name ? 'Known account' : 'Wallet or account'}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{name ?? shortAddress(address, 6)}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 break-all font-mono text-sm text-muted">
          {address} <CopyButton value={address} />
          <a href={explorerUrl('address', address, cluster)} target="_blank" rel="noreferrer" className="font-sans text-brand hover:underline">
            Explorer ↗
          </a>
        </p>
      </header>

      <Card title="Recent transactions" aside="Open one to read it from this wallet's side">
        {state.status === 'loading' && <Loading what="recent activity" />}
        {state.status === 'error' && <ErrorBox title="Couldn't load activity" message={state.error.message} onRetry={retry} />}
        {state.status === 'done' && state.data.length === 0 && <p className="text-sm text-muted">No transactions found on {cluster}.</p>}
        {state.status === 'done' && state.data.length > 0 && (
          <ul className="divide-y divide-line">
            {state.data.map((s) => (
              <li key={s.signature}>
                <Link
                  to={`/tx/${s.signature}${clusterQuery(cluster, { as: address })}`}
                  className="flex flex-col gap-1 py-3 hover:bg-paper sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-mono text-sm text-brand">{shortAddress(s.signature, 8)}</span>
                  <span className="flex items-center gap-3 text-sm text-muted">
                    {s.memo && <span className="max-w-48 truncate">{s.memo}</span>}
                    <span title={formatDateTime(s.blockTime)}>{timeAgo(s.blockTime)}</span>
                    <Badge tone={s.err ? 'bad' : 'good'}>{s.err ? 'Failed' : 'Succeeded'}</Badge>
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
