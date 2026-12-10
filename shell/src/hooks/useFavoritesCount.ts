import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import { fetchAccountFavoritesCount } from '../api/favorites'
import { readAuthToken } from '../utils/authCookie'
import {
  readGuestFavoritesCount,
  subscribeToFavoritesChanged,
  subscribeToGuestFavorites,
} from '../utils/favorites'

export function useFavoritesCount(): number {
  useLocation()

  const token = useSyncExternalStore(subscribeToNothing, readAuthToken)

  const guestCount = useSyncExternalStore(
    subscribeToGuestFavorites,
    readGuestFavoritesCount,
  )
  const accountCount = useAccountFavoritesCount(token)

  return token ? accountCount : guestCount
}

function subscribeToNothing(): () => void {
  return () => {}
}

function useAccountFavoritesCount(token: string | null): number {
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
      fetchAccountFavoritesCount(token, controller.signal).then(
        (count) => setSettled({ token, count }),
        () => undefined,
      )
    }

    load()
    const unsubscribe = subscribeToFavoritesChanged(({ isFavorite }) => {
      setSettled((previous) =>
        previous?.token === token
          ? {
              token,
              count: Math.max(0, previous.count + (isFavorite ? 1 : -1)),
            }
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
