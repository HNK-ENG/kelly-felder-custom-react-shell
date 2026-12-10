export type Category = {
  id: string
  name: string
}

export type ProductSummary = {
  id: string
  name: string
  price: number
  imageUrl: string
}

export type Product = ProductSummary & {
  description: string
  subcategory: Category
  mainCategory: Category
  stockCount: number
}

export type PriceRange = {
  min: number
  max: number
}

export type ProductSortBy = 'price' | 'createdDate' | 'salesVolume' | 'name'
export type SortOrder = 'asc' | 'desc'

export type ProductSort = {
  sortBy: ProductSortBy
  sortOrder: SortOrder
}

export type ProductPage = {
  products: ProductSummary[]
  currentPage: number
  totalPages: number
  totalProducts: number
}
