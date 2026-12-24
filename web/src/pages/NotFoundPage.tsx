import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold">Nothing here</h1>
      <p className="mt-2 text-muted">
        <Link to="/" className="text-brand hover:underline">
          Go back home
        </Link>{' '}
        and paste a signature or address.
      </p>
    </div>
  )
}
