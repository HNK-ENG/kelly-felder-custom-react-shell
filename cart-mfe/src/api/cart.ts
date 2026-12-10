import { ApiError, apiDelete, apiGet, apiPatch } from './client'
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

export async function setAccountCartQuantity(
  token: string,
  productId: string,
  quantity: number,
): Promise<number> {
  const path = `/api/cart/items/${encodeURIComponent(productId)}/`

  if (quantity >= 1) {
    const item = await apiPatch<CartEntry>(
      path,
      { quantity },
      { authToken: token },
    )
    return item.quantity
  }

  try {
    await apiDelete(path, { authToken: token })
  } catch (error) {
    // Already gone (e.g. removed in another tab): that's the goal anyway.
    if (!(error instanceof ApiError && error.status === 404)) throw error
  }
  return 0
}
