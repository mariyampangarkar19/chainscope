import type { DecodedTransaction } from '../../lib/decode'
import type { ParsedTransaction } from '../../lib/solana/types'

/** The raw material, folded away by default, for people who want to check the work. */
export function TechnicalView({ tx, raw }: { tx: DecodedTransaction; raw: ParsedTransaction }) {
  return (
    <section className="grid gap-4">
      <Fold title={`program_logs · ${tx.logs.length} lines`}>{tx.logs.join('\n') || 'No logs recorded.'}</Fold>
      <Fold title="raw_transaction.json">{JSON.stringify(raw, null, 2)}</Fold>
    </section>
  )
}

function Fold({ title, children }: { title: string; children: string }) {
  return (
    <details className="panel group overflow-hidden">
      <summary className="flex cursor-pointer list-none items-center gap-3 bg-lilac px-4 py-2.5 font-mono text-xs font-bold group-open:border-b-2 group-open:border-ink">
        <span className="inline-block transition group-open:rotate-90">▶</span>
        {title}
      </summary>
      <pre className="max-h-96 overflow-auto bg-night-deep p-4 font-mono text-xs leading-relaxed text-cyan">{children}</pre>
    </details>
  )
}
