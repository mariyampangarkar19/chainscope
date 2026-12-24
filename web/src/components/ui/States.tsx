import { BlockIcon } from '../scenery/Pixel'

export function Loading({ what }: { what: string }) {
  return (
    <div className="flex items-center gap-3 py-16 font-mono text-sm text-lilac" role="status">
      <span className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="animate-pulse" style={{ animationDelay: `${i * 200}ms` }}>
            <BlockIcon size={2} />
          </span>
        ))}
      </span>
      Reading {what} from the chain…
    </div>
  )
}

export function ErrorBox({ title, message, onRetry }: { title: string; message: string; onRetry?: () => void }) {
  return (
    <div className="panel overflow-hidden">
      <div className="border-b-2 border-ink bg-pink px-4 py-2 font-mono text-xs font-bold">error.log</div>
      <div className="p-5">
        <p className="text-xl font-extrabold">{title}</p>
        <p className="mt-1 text-muted">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="pill mt-4 bg-cyan px-4 py-1 hover:translate-x-px hover:translate-y-px">
            Try again
          </button>
        )}
      </div>
    </div>
  )
}
