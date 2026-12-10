import { apiGet } from './client'

type CartItemDto = {
  productId: string
  quantity: number
}

export async function fetchAccountCartCount(
  token: string,
  signal?: AbortSignal,
): Promise<number> {
  const items = await apiGet<CartItemDto[]>('/api/cart/', signal, token)
  return items.reduce((total, { quantity }) => total + Math.max(quantity, 0), 0)
}
