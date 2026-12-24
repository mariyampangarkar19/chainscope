import { Link } from 'react-router-dom'
import { SearchBar } from '../components/SearchBar'
import { WindowBar } from '../components/ui/Card'
import { DEMOS } from '../fixtures/demo'
import { useCluster } from '../app/cluster'

const STEPS = [
  { n: '01', text: 'Paste a transaction signature or a wallet address' },
  { n: '02', text: 'ChainScope reads it straight from the Solana network' },
  { n: '03', text: 'You get one plain sentence, then every step in words' },
]

const TONES = ['bg-cyan', 'bg-pink', 'bg-lilac'] as const

export function HomePage() {
  const [cluster, setCluster] = useCluster()
  return (
    <div className="space-y-14">
      <section className="panel overflow-hidden">
        <WindowBar path="chainscope/read/transaction" aside="001" tone="cyan" />
        <div className="p-6 sm:p-10">
          <p className="label text-muted">Tool · the readable layer</p>
          <h1 className="mt-3 text-5xl font-extrabold leading-[0.95] tracking-tighter sm:text-7xl">
            Read the chain
            <br />
            in plain English.
          </h1>
          <p className="mt-5 max-w-2xl text-xl leading-snug sm:text-2xl">
            Explorers show hashes and references. ChainScope tells you who paid, what moved, and what each step did.
          </p>
          <div className="mt-8">
            <SearchBar />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="label text-muted">Network</span>
              {(['mainnet', 'devnet'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCluster(c)}
                  className={`pill ${cluster === c ? 'bg-cyan' : 'bg-white opacity-60 hover:opacity-100'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} className={`rounded-xl border-2 border-ink p-4 ${i === 1 ? 'bg-cyan' : 'bg-white'}`}>
                <p className="font-mono text-xs font-bold">{s.n}</p>
                <p className="mt-2 text-lg font-bold leading-tight">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <p className="label mb-4 text-lilac">Try a demo · works offline</p>
        <div className="grid gap-5 sm:grid-cols-3">
          {Object.entries(DEMOS).map(([id, demo], i) => (
            <Link key={id} to={`/tx/${id}`} className="panel group overflow-hidden transition hover:-translate-y-1">
              <div className={`flex items-center justify-between border-b-2 border-ink px-4 py-2 ${TONES[i % 3]}`}>
                <span className="font-mono text-xs font-bold">{id}</span>
                <span className="font-mono text-xs font-bold">00{i + 1}</span>
              </div>
              <p className="p-4 text-xl font-extrabold leading-tight tracking-tight">{demo.title}</p>
              <p className="px-4 pb-4 font-mono text-xs font-bold text-brand group-hover:underline">open →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <div className="panel p-5">
          <p className="label text-muted">Why it matters</p>
          <p className="mt-2 text-lg leading-snug">
            Anyone can check the chain, but only if they can read it. Plain sentences make the public record actually public.
          </p>
        </div>
        <div className="panel p-5">
          <p className="label text-muted">Remember</p>
          <p className="mt-2 text-lg leading-snug">
            Transactions are permanent. ChainScope helps you see what happened. It can't undo anything, and it never asks for keys.
          </p>
        </div>
      </section>
    </div>
  )
}
