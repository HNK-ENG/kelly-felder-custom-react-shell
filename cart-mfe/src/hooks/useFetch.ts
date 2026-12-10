import { useEffect, useState } from 'react'

export type FetchState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error }

type Fetcher<T> = (signal: AbortSignal) => Promise<T>

export function useFetch<T>(fetcher: Fetcher<T>): FetchState<T> {
  const [settled, setSettled] = useState<{
    fetcher: Fetcher<T>
    state: FetchState<T>
  } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetcher(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setSettled({ fetcher, state: { status: 'success', data } })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setSettled({
            fetcher,
            state: {
              status: 'error',
              error: error instanceof Error ? error : new Error(String(error)),
            },
          })
        }
      },
    )
    return () => controller.abort()
  }, [fetcher])

  if (!settled || settled.fetcher !== fetcher) return { status: 'loading' }
  return settled.state
}
