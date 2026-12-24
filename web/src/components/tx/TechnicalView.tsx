import type { DecodedTransaction } from '../../lib/decode'
import type { ParsedTransaction } from '../../lib/solana/types'

/** The raw material, folded away by default, for people who want to check the work. */
export function TechnicalView({ tx, raw }: { tx: DecodedTransaction; raw: ParsedTransaction }) {
  return (
    <section className="space-y-3">
      <Fold title={`Program logs (${tx.logs.length} lines)`}>
        <pre className="max-h-80 overflow-auto rounded-lg bg-ink p-4 text-xs leading-relaxed text-teal-50">
          {tx.logs.join('\n') || 'No logs recorded.'}
        </pre>
      </Fold>
      <Fold title="Raw transaction JSON">
        <pre className="max-h-96 overflow-auto rounded-lg bg-ink p-4 text-xs leading-relaxed text-teal-50">
          {JSON.stringify(raw, null, 2)}
        </pre>
      </Fold>
    </section>
  )
}

function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-xl border border-line bg-white p-4">
      <summary className="cursor-pointer list-none text-sm font-medium">
        <span className="mr-2 inline-block transition group-open:rotate-90">›</span>
        {title}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  )
}
