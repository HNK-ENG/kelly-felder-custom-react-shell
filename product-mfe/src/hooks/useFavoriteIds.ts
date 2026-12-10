import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { readAuthToken } from '../utils/authCookie'
import {
  accountFavoritesSnapshot,
  loadAccountFavorites,
  readGuestFavorites,
  subscribeToAccountFavorites,
  subscribeToGuestFavorites,
} from '../utils/favorites'

export function useFavoriteIds(): string[] {
  const [token] = useState(readAuthToken)

  const [guestIds, setGuestIds] = useState(readGuestFavorites)
  useEffect(
    () => subscribeToGuestFavorites(() => setGuestIds(readGuestFavorites())),
    [],
  )

  useEffect(() => {
    if (token) loadAccountFavorites(token)
  }, [token])
  const accountSnapshot = useSyncExternalStore(
    subscribeToAccountFavorites,
    () => (token ? accountFavoritesSnapshot(token) : ''),
  )
  const accountIds = useMemo(
    () => (accountSnapshot ? accountSnapshot.split(',') : []),
    [accountSnapshot],
  )

  return token ? accountIds : guestIds
}
