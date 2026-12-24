import { useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'done'; data: T }

type Settled<T> = { key: string } & ({ status: 'error'; error: Error } | { status: 'done'; data: T })

/**
 * Runs `load` whenever `deps` change. Answers for old deps are ignored, and
 * "loading" is derived from whether the latest answer matches the current deps.
 */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]): [AsyncState<T>, () => void] {
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify([...deps, attempt])
  const [settled, setSettled] = useState<Settled<T>>()

  useEffect(() => {
    let live = true
    load().then(
      (data) => live && setSettled({ key, status: 'done', data }),
      (error: unknown) =>
        live && setSettled({ key, status: 'error', error: error instanceof Error ? error : new Error(String(error)) }),
    )
    return () => {
      live = false
    }
    // `load` is a fresh closure each render; `key` captures what it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const state: AsyncState<T> = !settled || settled.key !== key ? { status: 'loading' } : settled
  return [state, () => setAttempt((n) => n + 1)]
}
