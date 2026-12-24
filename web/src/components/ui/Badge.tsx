import type { ReactNode } from 'react'

const TONES = {
  good: 'bg-cyan',
  bad: 'bg-pink',
  neutral: 'bg-white',
  brand: 'bg-lilac',
  moon: 'bg-moon',
} as const

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={`pill ${TONES[tone]}`}>{children}</span>
}
