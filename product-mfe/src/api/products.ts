import { ApiError, apiGet } from './client'
import type {
  PriceRange,
  Product,
  ProductPage,
  ProductSort,
  ProductSummary,
  SortOrder,
} from '../types/catalog'
import { serializePriceRange } from '../utils/priceRange'

export type TopSellingBasis = 'mainProduct' | 'subProduct'

type CategoryDto = {
  id: string
  name: string
}

export type ProductListDto = {
  id: string
  name: string
  imageUrl: string
  price: string
}

type ProductListPageDto = {
  currentPage: number
  totalPages: number
  totalProducts: number
  next: string | null // absolute URL of the next page
  previous: string | null // absolute URL of the previous page
  products: ProductListDto[]
}

type ProductDetailDto = {
  id: string
  name: string
  description: string
  price: string // decimal string, e.g. "51.99"
  subcategory: CategoryDto
  mainCategory: CategoryDto
  imageUrl: string
  stockCount: number
  createdDate: string // ISO 8601
  updatedDate: string // ISO 8601
}

export type ProductFilter = {
  by: 'category' | 'subcategory'
  id: string
}

type ProductScope = {
  filter: ProductFilter
  search?: string // matched against name, description and category names
}

type ProductListParams = ProductScope & {
  page: number // 1-based
  priceRange?: PriceRange | null
  sort?: ProductSort
}

type TopSellingParams = {
  basedOn: TopSellingBasis
  ids: string[]
  limit?: number
}

export function toProductSummary(dto: ProductListDto): ProductSummary {
  return {
    id: dto.id,
    name: dto.name,
    price: Number(dto.price),
    imageUrl: dto.imageUrl,
  }
}

function toProduct(dto: ProductDetailDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    price: Number(dto.price),
    imageUrl: dto.imageUrl,
    subcategory: { id: dto.subcategory.id, name: dto.subcategory.name },
    mainCategory: { id: dto.mainCategory.id, name: dto.mainCategory.name },
    stockCount: dto.stockCount,
  }
}

export async function fetchTopSellingProducts(
  { basedOn, ids, limit }: TopSellingParams,
  signal?: AbortSignal,
): Promise<ProductSummary[]> {
  const data = await apiGet<ProductListDto[]>('/api/products/top-selling/', {
    params: { basedOn, ids: ids.join(','), limit },
    signal,
  })
  return data.map(toProductSummary)
}

export async function fetchProduct(
  id: string,
  signal?: AbortSignal,
): Promise<Product> {
  const data = await apiGet<ProductDetailDto>(
    `/api/products/${encodeURIComponent(id)}/`,
    { signal },
  )
  return toProduct(data)
}

export async function fetchProductsByIds(
  ids: string[],
  signal?: AbortSignal,
): Promise<Product[]> {
  const results = await Promise.allSettled(
    ids.map((id) => fetchProduct(id, signal)),
  )
  return results.flatMap((result) => {
    if (result.status === 'fulfilled') return [result.value]
    if (result.reason instanceof ApiError && result.reason.status === 404) {
      return []
    }
    throw result.reason
  })
}

export async function fetchProducts(
  { filter, page, search, priceRange, sort }: ProductListParams,
  signal?: AbortSignal,
): Promise<ProductPage> {
  const data = await apiGet<ProductListPageDto>('/api/products/', {
    params: {
      [filter.by]: filter.id,
      page,
      search: search || undefined,
      priceRange: priceRange ? serializePriceRange(priceRange) : undefined,
      sortBy: sort?.sortBy,
      sortOrder: sort?.sortOrder,
    },
    signal,
  })
  return {
    products: data.products.map(toProductSummary),
    currentPage: data.currentPage,
    totalPages: data.totalPages,
    totalProducts: data.totalProducts,
  }
}

export async function fetchPriceBounds(
  scope: ProductScope,
  signal?: AbortSignal,
): Promise<PriceRange | null> {
  const firstByPrice = (sortOrder: SortOrder) =>
    fetchProducts(
      { ...scope, page: 1, sort: { sortBy: 'price', sortOrder } },
      signal,
    )
  const [ascending, descending] = await Promise.all([
    firstByPrice('asc'),
    firstByPrice('desc'),
  ])
  const cheapest = ascending.products[0]
  const priciest = descending.products[0]
  if (!cheapest || !priciest) return null
  return { min: cheapest.price, max: priciest.price }
}
