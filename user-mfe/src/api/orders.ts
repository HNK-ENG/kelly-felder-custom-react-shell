import { apiGet } from './client'
import type { StoredAuthSession } from '../types/auth'
import type { Order, OrderProduct, OrderStatus } from '../types/orders'

type OrderDto = {
  orderId: string
  status: OrderStatus
  createdDate: string
  products: (Omit<OrderProduct, 'price'> & { price: string })[]
}

export async function fetchUserOrders(
  { token, userId }: StoredAuthSession,
  signal?: AbortSignal,
): Promise<Order[]> {
  const orders = await apiGet<OrderDto[]>(
    `/api/orders/?userId=${encodeURIComponent(userId)}`,
    { authToken: token, signal },
  )
  return orders.map((order) => ({
    ...order,
    products: order.products.map((product) => ({
      ...product,
      price: Number(product.price),
    })),
  }))
}

export function orderTotal(order: Order): number {
  return order.products.reduce(
    (total, { price, quantity }) => total + price * quantity,
    0,
  )
}
