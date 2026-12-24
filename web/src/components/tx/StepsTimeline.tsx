import { useState } from 'react'
import type { DecodedTransaction, Step } from '../../lib/decode'
import { Card } from '../ui/Card'
import { Term } from '../ui/Term'

export function StepsTimeline({ tx }: { tx: DecodedTransaction }) {
  return (
    <Card
      title="Step by step"
      aside={
        <>
          {tx.steps.length} <Term term="instruction">{tx.steps.length === 1 ? 'instruction' : 'instructions'}</Term>, in order
        </>
      }
    >
      {!tx.succeeded && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900">
          These steps were attempted. Because one failed, the network undid all of them.
        </p>
      )}
      <ol className="relative space-y-4 border-l border-line pl-6">
        {tx.steps.map((step, i) => (
          <StepItem key={i} step={step} index={i + 1} failed={tx.failure?.stepIndex === i} />
        ))}
      </ol>
    </Card>
  )
}

function StepItem({ step, index, failed }: { step: Step; index: number; failed: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="relative">
      <span
        className={`absolute -left-[2.15rem] flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ring-4 ring-white ${
          failed ? 'bg-red-100 text-loss' : 'bg-brand-soft text-brand'
        }`}
      >
        {index}
      </span>
      <p className={failed ? 'font-medium text-loss' : step.opaque ? 'text-muted' : ''}>
        {step.text}
        {failed && ' (this step failed)'}
      </p>
      <p className="mt-0.5 text-xs text-muted">
        {step.programName}
        {step.type && <span className="font-mono"> · {step.type}</span>}
      </p>
      {step.children.length > 0 && (
        <div className="mt-2">
          <button onClick={() => setOpen((o) => !o)} className="text-xs font-medium text-brand hover:underline">
            {open ? 'Hide' : 'Show'} {step.children.length} <Term term="inner instruction">inner steps</Term>
          </button>
          {open && (
            <ul className="mt-2 space-y-2 rounded-lg bg-paper p-3">
              {step.children.map((child, i) => (
                <li key={i} className="text-sm">
                  <span className={child.opaque ? 'text-muted' : ''}>{child.text}</span>
                  <span className="ml-2 text-xs text-muted">{child.programName}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  )
}
