import { apiPost } from './client'
import type { AuthSession } from '../types/auth'
import type { CartEntry } from '../types/cart'

type CheckoutRequestDto = {
  user_id: string // must be the token's user, or 403
  items: { product_id: string; quantity: number }[] // at least one
}

type OrderDto = {
  id: string
  user: string
  status: string
  createdDate: string // ISO 8601
  items: { id: string; product: string; quantity: number; price: string }[]
}

export async function checkout(
  { token, userId }: AuthSession,
  entries: CartEntry[],
): Promise<string> {
  const body: CheckoutRequestDto = {
    user_id: userId,
    items: entries.map(({ productId, quantity }) => ({
      product_id: productId,
      quantity,
    })),
  }
  const order = await apiPost<OrderDto>('/api/checkout/', body, {
    authToken: token,
  })
  return order.id
}
