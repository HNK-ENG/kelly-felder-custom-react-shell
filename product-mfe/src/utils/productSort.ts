import { DEFAULT_SORT, SORT_OPTIONS } from '../constants/sortOptions'
import type { ProductSort } from '../types/catalog'

export function parseProductSort(
  sortBy: string | null,
  sortOrder: string | null,
): ProductSort {
  const option = SORT_OPTIONS.find(
    (candidate) =>
      candidate.sortBy === sortBy && candidate.sortOrder === sortOrder,
  )
  return option
    ? { sortBy: option.sortBy, sortOrder: option.sortOrder }
    : DEFAULT_SORT
}

export function isSameSort(a: ProductSort, b: ProductSort): boolean {
  return a.sortBy === b.sortBy && a.sortOrder === b.sortOrder
}

export function isDefaultSort(sort: ProductSort): boolean {
  return isSameSort(sort, DEFAULT_SORT)
}
