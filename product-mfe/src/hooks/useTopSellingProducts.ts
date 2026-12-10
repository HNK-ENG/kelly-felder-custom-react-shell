import { useCallback } from 'react'
import { fetchTopSellingProducts, type TopSellingBasis } from '../api/products'
import { useFetch } from './useFetch'

const ID_SEPARATOR = ','

export function useTopSellingProducts(
  basedOn: TopSellingBasis,
  categoryIds: string[],
  limit?: number,
) {
  const idsKey = categoryIds.join(ID_SEPARATOR)
  const fetcher = useCallback(
    (signal: AbortSignal) =>
      fetchTopSellingProducts(
        { basedOn, ids: idsKey.split(ID_SEPARATOR), limit },
        signal,
      ),
    [basedOn, idsKey, limit],
  )
  return useFetch(fetcher)
}
