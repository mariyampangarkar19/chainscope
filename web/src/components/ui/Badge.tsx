import type { ReactNode } from 'react'

const TONES = {
  good: 'bg-green-50 text-green-800 ring-green-200',
  bad: 'bg-red-50 text-red-800 ring-red-200',
  neutral: 'bg-slate-50 text-slate-700 ring-slate-200',
  brand: 'bg-brand-soft text-brand ring-teal-200',
} as const

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]}`}>
      {children}
    </span>
  )
}
