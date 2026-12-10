import { apiPost } from './client'
import type { CartEntry } from '../types/cart'

export async function mergeGuestFavorites(
  authToken: string,
  productIds: string[],
): Promise<void> {
  await apiPost('/api/favorites/merge/', { productIds }, { authToken })
}

export async function mergeGuestCart(
  authToken: string,
  items: CartEntry[],
): Promise<void> {
  await apiPost('/api/cart/merge/', { items }, { authToken })
}
