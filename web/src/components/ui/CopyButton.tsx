import { useState } from 'react'

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard?.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1200)
      }}
      className="rounded border border-transparent px-1.5 font-mono text-[0.68rem] uppercase tracking-wider text-muted hover:border-ink hover:bg-cyan hover:text-ink"
      aria-label={`${label}: ${value}`}
    >
      {copied ? 'Copied' : label}
    </button>
  )
}
