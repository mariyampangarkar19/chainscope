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
        <p className="text-sm text-lilac">
          Is it on {cluster === 'mainnet' ? 'devnet' : 'mainnet'} instead?{' '}
          <Link className="font-semibold text-cyan hover:underline" to={`/tx/${signature}${cluster === 'mainnet' ? '?cluster=devnet' : ''}`}>
            Try {cluster === 'mainnet' ? 'devnet' : 'mainnet'}
          </Link>
        </p>
      </div>
    )
  }

  const tx = decoded!
  return (
    <div className="space-y-7">
      {demo && (
        <p className="label inline-block rounded-full border-2 border-ink bg-moon px-4 py-1 font-bold text-ink">
          Demo data · real format · placeholder wallets
        </p>
      )}
      <SummaryCard tx={tx} cluster={cluster} />
      <div className="grid gap-7 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-7">
          <BalanceChanges tx={tx} cluster={cluster} />
          <StepsTimeline tx={tx} />
        </div>
        <div className="space-y-7">
          <DetailsCard tx={tx} cluster={cluster} demo={demo} />
          <AccountsTable tx={tx} cluster={cluster} />
        </div>
      </div>
      <TechnicalView tx={tx} raw={state.data} />
    </div>
  )
}
