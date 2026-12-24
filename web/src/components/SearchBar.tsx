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
          placeholder={compact ? 'signature or address' : 'paste a transaction signature or wallet address'}
          spellCheck={false}
          autoComplete="off"
          className={`w-full rounded-lg border-2 border-ink bg-white font-mono text-ink outline-none placeholder:text-muted/70 focus:bg-[#fbfaff] focus:shadow-[3px_3px_0_#140b33] ${
            compact ? 'px-3 py-1 text-xs' : 'px-4 py-3.5 text-sm'
          }`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-lg border-2 border-ink bg-cyan font-extrabold text-ink shadow-[3px_3px_0_#140b33] transition hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_#140b33] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
            compact ? 'px-3 py-1 text-xs' : 'px-6 py-3.5 text-lg'
          }`}
        >
          {compact ? 'Go' : 'Decode it →'}
        </button>
      </div>
      {error && <p className="mt-2 font-mono text-xs text-pink">{error}</p>}
    </form>
  )
}
