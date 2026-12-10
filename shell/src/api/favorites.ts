import { apiGet } from './client'

export async function fetchAccountFavoritesCount(
  token: string,
  signal?: AbortSignal,
): Promise<number> {
  const products = await apiGet<unknown[]>('/api/favorites/', signal, token)
  return products.length
}
