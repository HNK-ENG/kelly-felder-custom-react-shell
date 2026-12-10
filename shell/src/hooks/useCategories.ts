import {
  fetchCategories,
  fetchSubcategories,
  type Category,
} from '../api/categories'
import { useAsync } from './useAsync'

const loadCategories = (_key: string, signal: AbortSignal) =>
  fetchCategories(signal)

export function useCategories(): Category[] {
  const result = useAsync('categories', loadCategories)
  return result.status === 'success' ? result.data : []
}

export function useSubcategories(categoryId: string): Category[] {
  const result = useAsync(categoryId, fetchSubcategories)
  return result.status === 'success' ? result.data : []
}
