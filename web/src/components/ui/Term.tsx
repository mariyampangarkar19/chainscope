import { GLOSSARY, type GlossaryTerm } from '../../lib/glossary'

/**
 * A word with a plain-language definition on hover, focus or tap, styled as
 * a tiny glossary card. Jargon stays visible but never unexplained.
 */
export function Term({ term, children }: { term: GlossaryTerm; children?: string }) {
  const id = `term-${term.replace(/\s/g, '-')}`
  return (
    <span className="group relative inline-block normal-case tracking-normal">
      <button
        type="button"
        className="cursor-help border-b-2 border-dotted border-current text-inherit focus:outline-none"
        aria-describedby={id}
      >
        {children ?? term}
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-3 w-64 -translate-x-1/2 overflow-hidden rounded-lg border-2 border-ink bg-panel text-left text-ink opacity-0 shadow-[4px_4px_0_#120a33] transition group-focus-within:opacity-100 group-hover:opacity-100"
      >
        <span className="block border-b-2 border-ink bg-cyan px-3 py-1 font-mono text-[0.65rem] font-bold uppercase tracking-widest">
          glossary/{term}
        </span>
        <span className="block px-3 py-2 font-sans text-xs font-normal leading-relaxed">{GLOSSARY[term]}</span>
      </span>
    </span>
  )
}
