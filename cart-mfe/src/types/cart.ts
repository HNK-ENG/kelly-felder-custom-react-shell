export type CartEntry = {
  productId: string
  quantity: number
}

export type CartChangedDetail = {
  productId: string
  quantity: number
  quantityChange: number
}
