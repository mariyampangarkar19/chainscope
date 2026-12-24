import { GLOSSARY, type GlossaryTerm } from '../../lib/glossary'

/**
 * A word with a plain-language definition on hover, focus or tap.
 * Jargon stays visible (people will meet it elsewhere) but never unexplained.
 */
export function Term({ term, children }: { term: GlossaryTerm; children?: string }) {
  return (
    <span className="group relative inline-block">
      <button
        type="button"
        className="cursor-help border-b border-dotted border-muted/60 text-inherit focus:outline-none"
        aria-describedby={`term-${term.replace(/\s/g, '-')}`}
      >
        {children ?? term}
      </button>
      <span
        id={`term-${term.replace(/\s/g, '-')}`}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-left text-xs font-normal leading-relaxed text-white opacity-0 shadow-lg transition group-focus-within:opacity-100 group-hover:opacity-100"
      >
        {GLOSSARY[term]}
      </span>
    </span>
  )
}
