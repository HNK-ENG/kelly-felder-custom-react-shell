import { apiDelete, apiGet, apiPost } from './client'
import { toProductSummary, type ProductListDto } from './products'
import type { ProductSummary } from '../types/catalog'

export async function fetchAccountFavorites(
  token: string,
  signal?: AbortSignal,
): Promise<ProductSummary[]> {
  const data = await apiGet<ProductListDto[]>('/api/favorites/', {
    authToken: token,
    signal,
  })
  return data.map(toProductSummary)
}

export async function addAccountFavorite(
  token: string,
  productId: string,
  signal?: AbortSignal,
): Promise<void> {
  await apiPost<ProductListDto>(
    `/api/favorites/${encodeURIComponent(productId)}/`,
    undefined,
    { authToken: token, signal },
  )
}

export async function removeAccountFavorite(
  token: string,
  productId: string,
  signal?: AbortSignal,
): Promise<void> {
  await apiDelete(`/api/favorites/${encodeURIComponent(productId)}/`, {
    authToken: token,
    signal,
  })
}
