import { CART_CHANGED_EVENT, GUEST_CART_STORAGE_KEY } from '../constants/cart'
import type { CartChangedDetail, CartEntry } from '../types/cart'

const PRODUCT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

function isCartEntry(value: unknown): value is CartEntry {
  if (typeof value !== 'object' || value === null) return false
  const { productId, quantity } = value as Record<string, unknown>
  return (
    typeof productId === 'string' &&
    PRODUCT_ID_PATTERN.test(productId) &&
    Number.isInteger(quantity) &&
    (quantity as number) >= 1
  )
}

export function readGuestCart(): CartEntry[] {
  let stored: unknown
  try {
    stored = JSON.parse(localStorage.getItem(GUEST_CART_STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
  if (!Array.isArray(stored)) return []

  const quantities = new Map<string, number>()
  for (const entry of stored.filter(isCartEntry)) {
    quantities.set(
      entry.productId,
      (quantities.get(entry.productId) ?? 0) + entry.quantity,
    )
  }
  return [...quantities].map(([productId, quantity]) => ({
    productId,
    quantity,
  }))
}

export function guestCartQuantity(productId: string): number {
  return (
    readGuestCart().find((entry) => entry.productId === productId)?.quantity ??
    0
  )
}

function writeGuestCart(entries: CartEntry[]) {
  try {
    localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Storage unavailable: the cart simply doesn't change.
  }
}

export function setGuestCartQuantity(
  productId: string,
  quantity: number,
): number {
  const entries = readGuestCart()
  const next =
    quantity >= 1
      ? entries.map((entry) =>
          entry.productId === productId ? { ...entry, quantity } : entry,
        )
      : entries.filter((entry) => entry.productId !== productId)
  writeGuestCart(next)
  return guestCartQuantity(productId)
}

export function dispatchCartChanged(detail: CartChangedDetail) {
  window.dispatchEvent(
    new CustomEvent<CartChangedDetail>(CART_CHANGED_EVENT, { detail }),
  )
}

export function subscribeToCart(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === GUEST_CART_STORAGE_KEY || event.key === null) {
      onChange()
    }
  }
  window.addEventListener(CART_CHANGED_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CART_CHANGED_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}
