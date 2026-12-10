export type OrderStatus = 'pending' | 'completed' | 'cancelled'

export type OrderProduct = {
  productId: string
  name: string
  imageUrl: string
  price: number // per item
  quantity: number
}

export type Order = {
  orderId: string
  status: OrderStatus
  createdDate: string // ISO 8601
  products: OrderProduct[]
}
