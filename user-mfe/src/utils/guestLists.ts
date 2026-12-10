import {
  GUEST_CART_STORAGE_KEY,
  GUEST_FAVORITES_STORAGE_KEY,
} from '../constants/guestLists'
import type { CartEntry } from '../types/cart'

const PRODUCT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

function isProductId(value: unknown): value is string {
  return typeof value === 'string' && PRODUCT_ID_PATTERN.test(value)
}

function isCartEntry(value: unknown): value is CartEntry {
  if (typeof value !== 'object' || value === null) return false
  const { productId, quantity } = value as Record<string, unknown>
  return (
    isProductId(productId) &&
    Number.isInteger(quantity) &&
    Number(quantity) >= 1
  )
}

function readStoredList(key: string): unknown[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

export function readGuestFavorites(): string[] {
  return readStoredList(GUEST_FAVORITES_STORAGE_KEY).filter(isProductId)
}

export function readGuestCart(): CartEntry[] {
  return readStoredList(GUEST_CART_STORAGE_KEY).filter(isCartEntry)
}

export function removeGuestList(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to do: the list stays on this device.
  }
}
