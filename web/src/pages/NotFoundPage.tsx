import { Link } from 'react-router-dom'
import { ErrorBox } from '../components/ui/States'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg space-y-4 py-10">
      <ErrorBox title="Block not found" message="There's nothing at this address in ChainScope." />
      <Link to="/" className="pill bg-cyan">
        ← Back home
      </Link>
    </div>
  )
}
