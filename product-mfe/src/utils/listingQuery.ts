import { DEFAULT_SORT } from '../constants/sortOptions'
import type { PriceRange, ProductSort } from '../types/catalog'
import {
  isSamePriceRange,
  parsePriceRange,
  serializePriceRange,
} from './priceRange'
import { isDefaultSort, isSameSort, parseProductSort } from './productSort'

export type ListingQuery = {
  page: number
  search: string
  priceRange: PriceRange | null
  sort: ProductSort
}

const PARAMS = {
  page: 'page',
  search: 'q',
  priceRange: 'priceRange',
  sortBy: 'sortBy',
  sortOrder: 'sortOrder',
} as const

export function parseListingQuery(params: URLSearchParams): ListingQuery {
  const page = Number(params.get(PARAMS.page))
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    search: params.get(PARAMS.search)?.trim() ?? '',
    priceRange: parsePriceRange(params.get(PARAMS.priceRange)),
    sort: parseProductSort(
      params.get(PARAMS.sortBy),
      params.get(PARAMS.sortOrder),
    ),
  }
}

type FilterFields = Pick<ListingQuery, 'priceRange' | 'sort'>

export const FILTER_DEFAULTS: FilterFields = {
  priceRange: null,
  sort: DEFAULT_SORT,
}

export function hasActiveFilters(query: ListingQuery): boolean {
  return (
    !isSamePriceRange(query.priceRange, FILTER_DEFAULTS.priceRange) ||
    !isSameSort(query.sort, FILTER_DEFAULTS.sort)
  )
}

export function updateListingQuery(
  params: URLSearchParams,
  changes: Partial<ListingQuery>,
): URLSearchParams {
  const resetPage = Object.keys(changes).some((key) => key !== 'page')
  const query: ListingQuery = {
    ...parseListingQuery(params),
    ...(resetPage && { page: 1 }),
    ...changes,
  }

  const next = new URLSearchParams(params)
  setOrDelete(next, PARAMS.page, query.page === 1 ? null : String(query.page))
  setOrDelete(next, PARAMS.search, query.search.trim() || null)
  setOrDelete(
    next,
    PARAMS.priceRange,
    query.priceRange && serializePriceRange(query.priceRange),
  )
  const sort = isDefaultSort(query.sort) ? null : query.sort
  setOrDelete(next, PARAMS.sortBy, sort && sort.sortBy)
  setOrDelete(next, PARAMS.sortOrder, sort && sort.sortOrder)
  return next
}

function setOrDelete(
  params: URLSearchParams,
  name: string,
  value: string | null,
) {
  if (value === null) params.delete(name)
  else params.set(name, value)
}
