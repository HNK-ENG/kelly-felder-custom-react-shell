import type { ProductSort } from '../types/catalog'

export type SortOption = ProductSort & { label: string }

export const DEFAULT_SORT: ProductSort = {
  sortBy: 'createdDate',
  sortOrder: 'desc',
}

export const SORT_OPTIONS: readonly SortOption[] = [
  { label: 'Sales volume: ascending', sortBy: 'salesVolume', sortOrder: 'asc' },
  {
    label: 'Sales volume: descending',
    sortBy: 'salesVolume',
    sortOrder: 'desc',
  },
  { label: 'Price: ascending', sortBy: 'price', sortOrder: 'asc' },
  { label: 'Price: descending', sortBy: 'price', sortOrder: 'desc' },
  { label: 'Name: ascending', sortBy: 'name', sortOrder: 'asc' },
  { label: 'Name: descending', sortBy: 'name', sortOrder: 'desc' },
  { label: 'Latest', ...DEFAULT_SORT },
]
