export type CartChangedDetail = {
  productId: string
  quantity: number
  quantityChange: number
}

declare global {
  interface WindowEventMap {
    'cart:changed': CustomEvent<CartChangedDetail>
  }
}
