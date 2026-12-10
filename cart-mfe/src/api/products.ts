import { ApiError, apiGet } from './client'
import type { Product } from '../types/catalog'

type CategoryDto = {
  id: string
  name: string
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

function toProduct(dto: ProductDetailDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    price: Number(dto.price),
    imageUrl: dto.imageUrl,
    subcategory: { id: dto.subcategory.id, name: dto.subcategory.name },
    mainCategory: { id: dto.mainCategory.id, name: dto.mainCategory.name },
    stockCount: dto.stockCount,
  }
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
