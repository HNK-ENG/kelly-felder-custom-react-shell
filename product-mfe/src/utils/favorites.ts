import { isSessionExpiredError } from '../api/client'
import {
  addAccountFavorite,
  fetchAccountFavorites,
  removeAccountFavorite,
} from '../api/favorites'
import {
  FAVORITES_CHANGED_EVENT,
  GUEST_FAVORITES_STORAGE_KEY,
} from '../constants/favorites'
import type { FavoritesChangedDetail } from '../types/favorites'
import { clearAuthSession, readAuthToken } from './authCookie'

const PRODUCT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

function isProductId(value: unknown): value is string {
  return typeof value === 'string' && PRODUCT_ID_PATTERN.test(value)
}

export function readGuestFavorites(): string[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(GUEST_FAVORITES_STORAGE_KEY) ?? '[]',
    )
    return Array.isArray(stored) ? stored.filter(isProductId) : []
  } catch {
    return []
  }
}

function isGuestFavorite(productId: string): boolean {
  return readGuestFavorites().includes(productId)
}

function setGuestFavorite(productId: string, isFavorite: boolean): boolean {
  const favorites = readGuestFavorites()
  const next = isFavorite
    ? [...favorites.filter((id) => id !== productId), productId]
    : favorites.filter((id) => id !== productId)
  try {
    localStorage.setItem(GUEST_FAVORITES_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable: the list simply doesn't change.
  }
  return isGuestFavorite(productId)
}

export function subscribeToGuestFavorites(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === GUEST_FAVORITES_STORAGE_KEY || event.key === null) {
      onChange()
    }
  }
  window.addEventListener(FAVORITES_CHANGED_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(FAVORITES_CHANGED_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

type AccountFavorites = {
  token: string
  ids: string[] | null
  loading: boolean
}

let account: AccountFavorites | null = null
const accountListeners = new Set<() => void>()

function notifyAccountListeners() {
  for (const listener of accountListeners) listener()
}

function setAccountIds(token: string, ids: string[]) {
  if (account?.token !== token) return
  account = { ...account, ids: ids.filter(isProductId) }
  notifyAccountListeners()
}

export function loadAccountFavorites(token: string): void {
  if (account?.token === token && (account.ids || account.loading)) return
  account = {
    token,
    ids: account?.token === token ? account.ids : null,
    loading: true,
  }

  fetchAccountFavorites(token).then(
    (products) => {
      if (account?.token !== token) return
      account = { ...account, loading: false }
      setAccountIds(
        token,
        products.map(({ id }) => id),
      )
    },
    (error: unknown) => {
      if (account?.token !== token) return
      account = { ...account, loading: false }
      if (isSessionExpiredError(error)) clearAuthSession()
    },
  )
}

export function accountFavoritesSnapshot(token: string): string {
  return account?.token === token ? (account.ids ?? []).join(',') : ''
}

export function subscribeToAccountFavorites(onChange: () => void): () => void {
  accountListeners.add(onChange)
  return () => accountListeners.delete(onChange)
}

export function replaceAccountFavorites(token: string, ids: string[]): void {
  if (account?.token !== token) {
    account = { token, ids: null, loading: false }
  }
  setAccountIds(token, ids)
}

function isAccountFavorite(token: string, productId: string): boolean {
  return account?.token === token && !!account.ids?.includes(productId)
}

function setAccountFavoriteLocally(
  token: string,
  productId: string,
  isFavorite: boolean,
) {
  if (account?.token !== token || !account.ids) return
  const others = account.ids.filter((id) => id !== productId)
  setAccountIds(token, isFavorite ? [...others, productId] : others)
}

export async function setFavorite(
  productId: string,
  isFavorite: boolean,
): Promise<void> {
  const token = readAuthToken()

  if (token) {
    const before = isAccountFavorite(token, productId)
    setAccountFavoriteLocally(token, productId, isFavorite)
    try {
      if (isFavorite) {
        await addAccountFavorite(token, productId)
      } else {
        await removeAccountFavorite(token, productId)
      }
      dispatchFavoritesChanged({ productId, isFavorite })
      return
    } catch (error) {
      setAccountFavoriteLocally(token, productId, before)
      if (!isSessionExpiredError(error)) return
      clearAuthSession()
    }
  }

  const nowFavorite = setGuestFavorite(productId, isFavorite)
  dispatchFavoritesChanged({ productId, isFavorite: nowFavorite })
}

export function dispatchFavoritesChanged(detail: FavoritesChangedDetail) {
  window.dispatchEvent(
    new CustomEvent<FavoritesChangedDetail>(FAVORITES_CHANGED_EVENT, {
      detail,
    }),
  )
}
