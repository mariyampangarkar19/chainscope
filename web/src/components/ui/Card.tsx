import type { ReactNode } from 'react'

export type WindowTone = 'lilac' | 'cyan' | 'pink'

const BAR: Record<WindowTone, string> = {
  lilac: 'bg-lilac',
  cyan: 'bg-cyan',
  pink: 'bg-pink',
}

/**
 * A panel styled as a little app window: three dots, a mono "file path"
 * title and an optional counter on the right.
 */
export function Card({
  title,
  path,
  aside,
  tone = 'lilac',
  children,
}: {
  title?: ReactNode
  path?: string
  aside?: ReactNode
  tone?: WindowTone
  children: ReactNode
}) {
  return (
    <section className="panel overflow-hidden">
      <WindowBar path={path} aside={aside} tone={tone} />
      <div className="p-5">
        {title && <h2 className="mb-4 text-2xl font-extrabold leading-none tracking-tight">{title}</h2>}
        {children}
      </div>
    </section>
  )
}

export function WindowBar({ path, aside, tone = 'lilac' }: { path?: string; aside?: ReactNode; tone?: WindowTone }) {
  return (
    <div className={`flex items-center gap-3 border-b-2 border-ink px-4 py-2 ${BAR[tone]}`}>
      <span className="flex gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-3 w-3 rounded-full border-2 border-ink" />
        ))}
      </span>
      {path && <span className="truncate font-mono text-xs font-bold">{path}</span>}
      {aside && <span className="ml-auto shrink-0 font-mono text-xs font-bold">{aside}</span>}
    </div>
  )
}
