import { useCallback, useState } from 'react'
import { fetchPriceBounds, type ProductFilter } from '../../api/products'
import { useFetch } from '../../hooks/useFetch'
import type { PriceRange } from '../../types/catalog'
import { formatPrice } from '../../utils/formatPrice'
import {
  clampPriceRange,
  isSamePriceRange,
  roundPriceRangeOutward,
} from '../../utils/priceRange'
import PriceRangeSlider from '../PriceRangeSlider'

type PriceFilterProps = {
  filter: ProductFilter
  search: string
  value: PriceRange | null // null = any price
  onChange: (value: PriceRange | null) => void
}

export default function PriceFilter({
  filter,
  search,
  value,
  onChange,
}: PriceFilterProps) {
  const fetchBounds = useCallback(
    (signal: AbortSignal) => fetchPriceBounds({ filter, search }, signal),
    [filter, search],
  )
  const bounds = useFetch(fetchBounds)

  return (
    <section>
      <h3 className="text-sm font-semibold tracking-wide uppercase">Price</h3>
      <div className="mt-4">
        {bounds.status === 'loading' && (
          <div aria-hidden="true" className="animate-pulse">
            <div className="bg-background-alt h-6 w-full" />
            <div className="bg-background-alt mt-3 h-4 w-1/2" />
          </div>
        )}
        {bounds.status === 'error' && (
          <p className="text-foreground-muted text-sm">
            Prices couldn't be loaded.
          </p>
        )}
        {bounds.status === 'success' &&
          (bounds.data ? (
            <PriceRangeControl
              bounds={roundPriceRangeOutward(bounds.data)}
              value={value}
              onChange={onChange}
            />
          ) : (
            <p className="text-foreground-muted text-sm">
              No products to filter.
            </p>
          ))}
      </div>
    </section>
  )
}

type PriceRangeControlProps = {
  bounds: PriceRange
  value: PriceRange | null
  onChange: (value: PriceRange | null) => void
}

function PriceRangeControl({
  bounds,
  value,
  onChange,
}: PriceRangeControlProps) {
  const applied = clampPriceRange(value ?? bounds, bounds)

  const [draft, setDraft] = useState(applied)

  const [lastApplied, setLastApplied] = useState(applied)
  if (!isSamePriceRange(applied, lastApplied)) {
    setLastApplied(applied)
    setDraft(applied)
  }

  const commit = () => {
    if (isSamePriceRange(draft, applied)) return
    onChange(isSamePriceRange(draft, bounds) ? null : draft)
  }

  if (bounds.min === bounds.max) {
    return (
      <p className="text-foreground-muted text-sm">
        Every product costs {formatPrice(bounds.min)}.
      </p>
    )
  }

  return (
    <>
      <PriceRangeSlider
        bounds={bounds}
        value={draft}
        onChange={setDraft}
        onCommit={commit}
      />
      <div className="text-foreground mt-3 flex justify-between text-sm">
        <span>{formatPrice(draft.min)}</span>
        <span>{formatPrice(draft.max)}</span>
      </div>
    </>
  )
}
