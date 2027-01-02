import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getTransaction, RpcError } from '../lib/solana/rpc'
import { decodeTransaction } from '../lib/decode'
import { DEMOS, isDemoId } from '../fixtures/demo'
import { useCluster } from '../app/cluster'
import { looksLikeAddress } from '../lib/format/address'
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
  const as = params.get('as')
  const perspective = as && looksLikeAddress(as) ? as : undefined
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

  // The decoder reads untrusted, ever-changing chain data. If it trips on a
  // shape it has not seen, show the raw data instead of a blank page.
  const decoded = useMemo(() => {
    if (state.status !== 'done') return undefined
    try {
      return { ok: true as const, tx: decodeTransaction(state.data, perspective) }
    } catch (error) {
      console.error('ChainScope could not decode this transaction', error)
      return { ok: false as const }
    }
  }, [state, perspective])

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

  if (!decoded?.ok) {
    return (
      <div className="space-y-4">
        <ErrorBox
          title="This one is too new for ChainScope"
          message="The transaction loaded, but ChainScope couldn't read its structure yet. The raw data is below."
        />
        <pre className="panel max-h-[32rem] overflow-auto p-4 font-mono text-xs">{JSON.stringify(state.data, null, 2)}</pre>
      </div>
    )
  }
  const tx = decoded.tx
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
