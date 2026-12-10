import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import { fetchAccountCartCount } from '../api/cart'
import { readAuthToken } from '../utils/authCookie'
import {
  readGuestCartCount,
  subscribeToCartChanged,
  subscribeToGuestCart,
} from '../utils/cart'

export function useCartCount(): number {
  useLocation() // re-render on navigation, to notice a login or logout
  // Read through useSyncExternalStore, which re-reads it on every render: a
  // plain readAuthToken() call has no inputs, so the React Compiler would
  // cache its first result and never see the login.
  const token = useSyncExternalStore(subscribeToNothing, readAuthToken)

  const guestCount = useSyncExternalStore(
    subscribeToGuestCart,
    readGuestCartCount,
  )
  const accountCount = useAccountCartCount(token)

  return token ? accountCount : guestCount
}

// The auth cookie has no change event; navigation (above) is the signal.
function subscribeToNothing(): () => void {
  return () => {}
}

function useAccountCartCount(token: string | null): number {
  const [settled, setSettled] = useState<{
    token: string
    count: number
  } | null>(null)

  useEffect(() => {
    if (!token) return
    let controller = new AbortController()

    const load = () => {
      controller.abort()
      controller = new AbortController()
      fetchAccountCartCount(token, controller.signal).then(
        (count) => setSettled({ token, count }),
        () => undefined,
      )
    }

    load()
    const unsubscribe = subscribeToCartChanged(({ quantityChange }) => {
      setSettled((previous) =>
        previous?.token === token
          ? { token, count: Math.max(0, previous.count + quantityChange) }
          : previous,
      )
      load()
    })
    return () => {
      controller.abort()
      unsubscribe()
    }
  }, [token])

  return settled?.token === token ? settled.count : 0
}
