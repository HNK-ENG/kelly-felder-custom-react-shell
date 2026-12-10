export type Category = {
  id: string
  name: string
}

export type Product = {
  id: string
  name: string
  price: number
  imageUrl: string
  subcategory: Category
  mainCategory: Category
  stockCount: number
}
