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
      className="rounded px-1.5 py-0.5 text-xs text-muted hover:bg-slate-100 hover:text-ink"
      aria-label={`${label}: ${value}`}
    >
      {copied ? 'Copied' : label}
    </button>
  )
}
