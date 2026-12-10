import { apiGet } from './client'

export type Category = {
  id: string
  name: string
}

type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

const toCategory = ({ id, name }: Category): Category => ({ id, name })

export async function fetchCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  const data = await apiGet<Paginated<Category>>('/api/categories/', signal)
  return data.results.map(toCategory)
}

export async function fetchSubcategories(
  categoryId: string,
  signal?: AbortSignal,
): Promise<Category[]> {
  const data = await apiGet<Category[]>(
    `/api/categories/${encodeURIComponent(categoryId)}/subcategories/`,
    signal,
  )
  return data.map(toCategory)
}
