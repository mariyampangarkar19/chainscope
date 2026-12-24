import { Link } from 'react-router-dom'
import { shortAddress } from '../../lib/format/address'
import { clusterQuery } from '../../app/cluster'
import type { Cluster } from '../../lib/solana/types'
import { CopyButton } from './CopyButton'

/** A name first, the short address second, the full address one click away. */
export function AddressChip({ address, label, cluster }: { address: string; label?: string; cluster: Cluster }) {
  const short = shortAddress(address)
  const named = label && label !== short
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      {named && <span className="font-semibold">{label}</span>}
      <Link
        to={`/address/${address}${clusterQuery(cluster)}`}
        className="rounded bg-brand-soft px-1.5 font-mono text-[0.8rem] text-brand hover:bg-cyan hover:text-ink"
        title={address}
      >
        {short}
      </Link>
      <CopyButton value={address} />
    </span>
  )
}
