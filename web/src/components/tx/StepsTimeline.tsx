import { useState } from 'react'
import type { DecodedTransaction, Step } from '../../lib/decode'
import { Card } from '../ui/Card'
import { Term } from '../ui/Term'

/** Steps drawn as blocks joined by chain links, in the order they ran. */
export function StepsTimeline({ tx }: { tx: DecodedTransaction }) {
  return (
    <Card path="steps" aside={`${tx.steps.length} blocks`} title="Step by step" tone="pink">
      <p className="-mt-2 mb-5 text-sm text-muted">
        Each block is one <Term term="instruction" />, in the order the network ran them.
      </p>
      {!tx.succeeded && (
        <p className="mb-5 rounded-lg border-2 border-ink bg-pink px-3 py-2 text-sm font-semibold">
          These steps were attempted. Because one failed, the network undid all of them.
        </p>
      )}
      <ol>
        {tx.steps.map((step, i) => (
          <li key={i}>
            {i > 0 && <ChainLink />}
            <StepBlock step={step} index={i + 1} failed={tx.failure?.stepIndex === i} />
          </li>
        ))}
      </ol>
    </Card>
  )
}

function ChainLink() {
  return (
    <svg viewBox="0 0 12 14" className="pixelated mx-auto my-0.5 block h-5 w-4 sm:ml-8" aria-hidden>
      <rect x="3" y="0" width="6" height="2" fill="#140b33" />
      <rect x="3" y="0" width="2" height="7" fill="#140b33" />
      <rect x="7" y="0" width="2" height="7" fill="#140b33" />
      <rect x="3" y="7" width="6" height="2" fill="#140b33" />
      <rect x="3" y="7" width="2" height="7" fill="#140b33" />
      <rect x="7" y="7" width="2" height="7" fill="#140b33" />
      <rect x="3" y="12" width="6" height="2" fill="#140b33" />
    </svg>
  )
}

function StepBlock({ step, index, failed }: { step: Step; index: number; failed: boolean }) {
  const [open, setOpen] = useState(false)
  const n = String(index).padStart(2, '0')
  return (
    <div className={`rounded-xl border-2 border-ink p-4 ${failed ? 'bg-pink' : step.opaque ? 'bg-paper' : 'bg-white'}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="label shrink-0 whitespace-nowrap font-bold">Block {n}</span>
        <span className="truncate font-mono text-[0.7rem] text-muted">
          {step.programName}
          {step.type && ` · ${step.type}`}
        </span>
      </div>
      <p className={`mt-1.5 text-lg font-bold leading-snug ${step.opaque ? 'text-ink/70' : ''}`}>
        {step.text}
        {failed && ' (this step failed)'}
      </p>
      {step.children.length > 0 && (
        <div className="mt-3">
          <button onClick={() => setOpen((o) => !o)} className="pill bg-lilac hover:bg-cyan">
            {open ? '− hide' : '+ show'} {step.children.length} inner steps
          </button>
          {open && (
            <ul className="mt-3 space-y-2 border-l-2 border-dashed border-ink pl-4">
              {step.children.map((child, i) => (
                <li key={i} className="text-sm">
                  <span className={`font-semibold ${child.opaque ? 'text-ink/60' : ''}`}>{child.text}</span>
                  <span className="ml-2 font-mono text-[0.7rem] text-muted">{child.programName}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
