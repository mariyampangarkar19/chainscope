import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { classifyInput } from '../lib/format/address'
import { clusterQuery, useCluster } from '../app/cluster'

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string>()
  const [cluster] = useCluster()
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const input = value.trim()
    const kind = classifyInput(input)
    if (kind === 'invalid') {
      setError('Paste a transaction signature (about 88 characters) or a wallet address (32 to 44 characters).')
      return
    }
    setError(undefined)
    navigate(`/${kind === 'transaction' ? 'tx' : 'address'}/${input}${clusterQuery(cluster)}`)
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className={`flex gap-2 ${compact ? '' : 'flex-col sm:flex-row'}`}>
        <label className="sr-only" htmlFor={compact ? 'search-compact' : 'search'}>
          Transaction signature or wallet address
        </label>
        <input
          id={compact ? 'search-compact' : 'search'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={compact ? 'Signature or address' : 'Paste a transaction signature or wallet address'}
          spellCheck={false}
          autoComplete="off"
          className={`w-full rounded-lg border border-line bg-white font-mono outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft ${
            compact ? 'px-3 py-1.5 text-sm' : 'px-4 py-3 text-base'
          }`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-lg bg-brand font-medium text-white transition hover:bg-teal-800 ${
            compact ? 'px-3 py-1.5 text-sm' : 'px-6 py-3'
          }`}
        >
          {compact ? 'Go' : 'Explain it'}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-loss">{error}</p>}
    </form>
  )
}
