import type { ProductFilter } from '../api/products'

export function getProductFilter(
  categoryId?: string,
  subcategoryId?: string,
): ProductFilter | null {
  if (subcategoryId) return { by: 'subcategory', id: subcategoryId }
  if (categoryId) return { by: 'category', id: categoryId }
  return null
}
