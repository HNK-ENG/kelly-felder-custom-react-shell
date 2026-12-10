import { apiGet, apiPost } from './client'
import type { CartEntry } from '../types/cart'

export async function fetchAccountCart(
  token: string,
  signal?: AbortSignal,
): Promise<CartEntry[]> {
  const items = await apiGet<CartEntry[]>('/api/cart/', {
    authToken: token,
    signal,
  })
  return items.filter(({ quantity }) => quantity >= 1)
}

export async function addToAccountCart(
  token: string,
  productId: string,
  quantity: number,
): Promise<number> {
  const item = await apiPost<CartEntry>(
    '/api/cart/items/',
    { productId, quantity },
    { authToken: token },
  )
  return item.quantity
}
