import { apiGet } from './client'
import type { Category } from '../types/catalog'

type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

type MainCategoryDto = {
  id: string
  name: string
}

export async function fetchMainCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  const data = await apiGet<Paginated<MainCategoryDto>>('/api/categories/', {
    signal,
  })
  return data.results.map(({ id, name }) => ({ id, name }))
}

export async function fetchMainCategory(
  id: string,
  signal?: AbortSignal,
): Promise<Category> {
  const data = await apiGet<MainCategoryDto>(
    `/api/categories/${encodeURIComponent(id)}/`,
    { signal },
  )
  return { id: data.id, name: data.name }
}

export async function fetchSubcategories(
  mainCategoryId: string,
  signal?: AbortSignal,
): Promise<Category[]> {
  const data = await apiGet<MainCategoryDto[]>(
    `/api/categories/${encodeURIComponent(mainCategoryId)}/subcategories/`,
    { signal },
  )
  return data.map(({ id, name }) => ({ id, name }))
}
