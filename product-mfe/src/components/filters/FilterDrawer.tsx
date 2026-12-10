import type { ProductFilter } from '../../api/products'
import {
  FILTER_DEFAULTS,
  hasActiveFilters,
  type ListingQuery,
} from '../../utils/listingQuery'
import Drawer from '../Drawer'
import PriceFilter from './PriceFilter'
import SortFilter from './SortFilter'

type FilterDrawerProps = {
  open: boolean
  onClose: () => void
  filter: ProductFilter
  query: ListingQuery
  onChange: (changes: Partial<ListingQuery>) => void
}

export default function FilterDrawer({
  open,
  onClose,
  filter,
  query,
  onChange,
}: FilterDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Filter"
      footer={
        <button
          type="button"
          disabled={!hasActiveFilters(query)}
          onClick={() => onChange(FILTER_DEFAULTS)}
          className="border-primary text-foreground hover:bg-background-hover disabled:border-border disabled:text-foreground-disabled w-full border py-4 text-sm font-semibold tracking-wide uppercase disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          Clear filters
        </button>
      }
    >
      <div className="divide-border flex flex-col gap-6 divide-y *:pb-6 *:last:pb-0">
        <PriceFilter
          filter={filter}
          search={query.search}
          value={query.priceRange}
          onChange={(priceRange) => onChange({ priceRange })}
        />
        <SortFilter
          value={query.sort}
          onChange={(sort) => onChange({ sort })}
        />
      </div>
    </Drawer>
  )
}
