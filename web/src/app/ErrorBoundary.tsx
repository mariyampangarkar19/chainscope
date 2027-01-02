import { Component, type ReactNode } from 'react'
import { ErrorBox } from '../components/ui/States'

/** Last line of defence: a render error shows a message, not a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('ChainScope hit an unexpected error', error)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="mx-auto max-w-lg py-10">
          <ErrorBox
            title="Something broke on this page"
            message="Reload to try again. If it keeps happening, the transaction may use a format ChainScope can't read yet."
            onRetry={() => window.location.reload()}
          />
        </div>
      )
    }
    return this.props.children
  }
}
