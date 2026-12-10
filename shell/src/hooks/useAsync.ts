import { useEffect, useState } from 'react'

export type AsyncResult<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: unknown }

type Settled<T> = { key: string; result: AsyncResult<T> }

export function useAsync<T>(
  key: string,
  load: (key: string, signal: AbortSignal) => Promise<T>,
): AsyncResult<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    load(key, controller.signal).then(
      (data) => setSettled({ key, result: { status: 'success', data } }),
      (error: unknown) => {
        if (controller.signal.aborted) return
        console.error(`Request for "${key}" failed`, error)
        setSettled({ key, result: { status: 'error', error } })
      },
    )
    return () => controller.abort()
  }, [key, load])

  return settled?.key === key ? settled.result : { status: 'loading' }
}
