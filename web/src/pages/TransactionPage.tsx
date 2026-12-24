import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getTransaction, RpcError } from '../lib/solana/rpc'
import { decodeTransaction } from '../lib/decode'
import { DEMOS, isDemoId } from '../fixtures/demo'
import { useCluster } from '../app/cluster'
import { useAsync } from '../app/useAsync'
import { Loading, ErrorBox } from '../components/ui/States'
import { SummaryCard } from '../components/tx/SummaryCard'
import { BalanceChanges } from '../components/tx/BalanceChanges'
import { StepsTimeline } from '../components/tx/StepsTimeline'
import { DetailsCard } from '../components/tx/DetailsCard'
import { AccountsTable } from '../components/tx/AccountsTable'
import { TechnicalView } from '../components/tx/TechnicalView'

export function TransactionPage() {
  const { signature = '' } = useParams()
  const [params] = useSearchParams()
  const perspective = params.get('as') ?? undefined
  const [cluster] = useCluster()
  const demo = isDemoId(signature)

  const [state, retry] = useAsync(
    async () => {
      if (isDemoId(signature)) return DEMOS[signature].tx
      const tx = await getTransaction(cluster, signature)
      if (!tx) throw new RpcError('Solana has no transaction with this signature on this network.')
      return tx
    },
    [signature, cluster],
  )

  const decoded = useMemo(
    () => (state.status === 'done' ? decodeTransaction(state.data, perspective) : undefined),
    [state, perspective],
  )

  if (state.status === 'loading') return <Loading what="the transaction" />
  if (state.status === 'error') {
    return (
      <div className="space-y-4">
        <ErrorBox title="Couldn't load this transaction" message={state.error.message} onRetry={retry} />
        <p className="text-sm text-muted">
          Is it on {cluster === 'mainnet' ? 'devnet' : 'mainnet'} instead?{' '}
          <Link className="text-brand hover:underline" to={`/tx/${signature}${cluster === 'mainnet' ? '?cluster=devnet' : ''}`}>
            Try {cluster === 'mainnet' ? 'devnet' : 'mainnet'}
          </Link>
        </p>
      </div>
    )
  }

  const tx = decoded!
  return (
    <div className="space-y-6">
      {demo && (
        <p className="rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
          Demo data: a sample transaction in the real format, with placeholder wallet addresses.
        </p>
      )}
      <SummaryCard tx={tx} cluster={cluster} />
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <BalanceChanges tx={tx} cluster={cluster} />
          <StepsTimeline tx={tx} />
        </div>
        <div className="space-y-6">
          <DetailsCard tx={tx} cluster={cluster} demo={demo} />
          <AccountsTable tx={tx} cluster={cluster} />
        </div>
      </div>
      <TechnicalView tx={tx} raw={state.data} />
    </div>
  )
}
