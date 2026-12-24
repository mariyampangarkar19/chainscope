import { Link } from 'react-router-dom'
import { SearchBar } from '../components/SearchBar'
import { DEMOS } from '../fixtures/demo'
import { useCluster } from '../app/cluster'

const PROMISES = [
  { title: 'One sentence first', body: 'Every transaction opens with what actually happened, like "You swapped 1 SOL for 187.42 USDC".' },
  { title: 'Names, not hashes', body: 'Known programs, tokens and your own wallet are named. Long addresses are shortened and one click to copy.' },
  { title: 'Jargon explained', body: 'Words like slot, fee payer and token account show a plain definition when you hover or tap them.' },
]

export function HomePage() {
  const [cluster, setCluster] = useCluster()
  return (
    <div className="space-y-12">
      <section className="mx-auto max-w-2xl pt-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Read any Solana transaction in plain English</h1>
        <p className="mt-3 text-muted">
          Block explorers show raw references. ChainScope tells you who paid, what moved, and what each step did.
        </p>
        <div className="mt-8 text-left">
          <SearchBar />
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
            Network:
            {(['mainnet', 'devnet'] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCluster(c)}
                className={`rounded-full px-3 py-1 ${cluster === c ? 'bg-brand-soft font-medium text-brand' : 'hover:bg-slate-100'}`}
              >
                {c === 'mainnet' ? 'Mainnet' : 'Devnet'}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Try a demo (works offline)</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.entries(DEMOS).map(([id, demo]) => (
            <Link
              key={id}
              to={`/tx/${id}`}
              className="rounded-xl border border-line bg-white p-4 shadow-sm transition hover:border-brand hover:shadow"
            >
              <p className="font-medium">{demo.title}</p>
              <p className="mt-1 font-mono text-xs text-muted">{id}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        {PROMISES.map((p) => (
          <div key={p.title}>
            <h3 className="font-semibold">{p.title}</h3>
            <p className="mt-1 text-sm text-muted">{p.body}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
