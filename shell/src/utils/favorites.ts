import {
  FAVORITES_CHANGED_EVENT,
  GUEST_FAVORITES_STORAGE_KEY,
} from '../constants/favorites'
import type { FavoritesChangedDetail } from '../types/favorites'

export function readGuestFavorites(): string[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(GUEST_FAVORITES_STORAGE_KEY) ?? '[]',
    )
    return Array.isArray(stored)
      ? stored.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

export function readGuestFavoritesCount(): number {
  return readGuestFavorites().length
}

export function subscribeToFavoritesChanged(
  onChange: (detail: FavoritesChangedDetail) => void,
): () => void {
  const listener = (event: CustomEvent<FavoritesChangedDetail>) =>
    onChange(event.detail)
  window.addEventListener(FAVORITES_CHANGED_EVENT, listener)
  return () => window.removeEventListener(FAVORITES_CHANGED_EVENT, listener)
}

export function subscribeToFavoritesDeltas(
  onChange: (delta: number) => void,
): () => void {
  return subscribeToFavoritesChanged(({ isFavorite }) =>
    onChange(isFavorite ? 1 : -1),
  )
}

export function subscribeToGuestFavorites(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === GUEST_FAVORITES_STORAGE_KEY || event.key === null) {
      onChange()
    }
  }
  const unsubscribeChanged = subscribeToFavoritesChanged(onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    unsubscribeChanged()
    window.removeEventListener('storage', onStorage)
  }
}
