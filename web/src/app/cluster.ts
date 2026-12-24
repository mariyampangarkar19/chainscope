import { useSearchParams } from 'react-router-dom'
import type { Cluster } from '../lib/solana/types'

/** The network is kept in the URL (?cluster=devnet) so links can be shared. */
export function useCluster(): [Cluster, (c: Cluster) => void] {
  const [params, setParams] = useSearchParams()
  const cluster: Cluster = params.get('cluster') === 'devnet' ? 'devnet' : 'mainnet'
  const set = (c: Cluster) => {
    const next = new URLSearchParams(params)
    if (c === 'mainnet') next.delete('cluster')
    else next.set('cluster', c)
    setParams(next)
  }
  return [cluster, set]
}

export function clusterQuery(cluster: Cluster, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams(extra)
  if (cluster === 'devnet') params.set('cluster', 'devnet')
  const text = params.toString()
  return text ? `?${text}` : ''
}

export function explorerUrl(kind: 'tx' | 'address', id: string, cluster: Cluster): string {
  const suffix = cluster === 'devnet' ? '?cluster=devnet' : ''
  return `https://explorer.solana.com/${kind}/${id}${suffix}`
}
