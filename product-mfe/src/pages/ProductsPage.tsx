import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ChevronRight, SlidersHorizontal } from 'lucide-react'
import { fetchMainCategory, fetchSubcategories } from '../api/categories'
import { ApiError } from '../api/client'
import { fetchProducts, type ProductFilter } from '../api/products'
import FilterDrawer from '../components/filters/FilterDrawer'
import PageMessage from '../components/PageMessage'
import Pagination from '../components/Pagination'
import ProductListingGrid from '../components/ProductListingGrid'
import SearchField from '../components/SearchField'
import { productsListingPath } from '../constants/routes'
import { useFetch } from '../hooks/useFetch'
import type { Category } from '../types/catalog'
import {
  hasActiveFilters,
  parseListingQuery,
  updateListingQuery,
  type ListingQuery,
} from '../utils/listingQuery'
import { getProductFilter } from '../utils/productFilter'

export default function ProductsPage() {
  const { categoryId, subcategoryId } = useParams<{
    categoryId: string
    subcategoryId?: string
  }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = useMemo(() => parseListingQuery(searchParams), [searchParams])
  const filter = useMemo(
    () => getProductFilter(categoryId, subcategoryId),
    [categoryId, subcategoryId],
  )
  const [filtersOpen, setFiltersOpen] = useState(false)

  const updateQuery = useCallback(
    (changes: Partial<ListingQuery>, options?: { replace?: boolean }) =>
      setSearchParams(
        (current) => updateListingQuery(current, changes),
        options,
      ),
    [setSearchParams],
  )

  const isSearching = query.search !== ''
  const handleSearch = useCallback(
    (search: string) => updateQuery({ search }, { replace: isSearching }),
    [isSearching, updateQuery],
  )

  if (!categoryId || !filter) {
    return <PageMessage title="No category selected" />
  }

  const filtersActive = hasActiveFilters(query)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 pt-8 sm:px-4">
        <ProductsHeading
          categoryId={categoryId}
          subcategoryId={subcategoryId}
        />
        <div className="ml-auto flex items-center gap-5">
          <SearchField value={query.search} onSearch={handleSearch} />
          <button
            type="button"
            aria-label={filtersActive ? 'Filter (active)' : 'Filter'}
            aria-haspopup="dialog"
            onClick={() => setFiltersOpen(true)}
            className="text-foreground hover:text-primary-hover relative"
          >
            <SlidersHorizontal size={20} strokeWidth={1.5} />
            {filtersActive && (
              <span className="bg-brand absolute -top-0.5 -right-0.5 size-2 rounded-full" />
            )}
          </button>
        </div>
      </div>
      <ProductListing
        filter={filter}
        query={query}
        searchParams={searchParams}
      />
      <FilterDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filter={filter}
        query={query}
        onChange={updateQuery}
      />
    </>
  )
}

type HeadingNames = { category: Category; subcategory: Category | null }

function ProductsHeading({
  categoryId,
  subcategoryId,
}: {
  categoryId: string
  subcategoryId?: string
}) {
  const fetchNames = useCallback(
    async (signal: AbortSignal): Promise<HeadingNames> => {
      const [category, subcategories] = await Promise.all([
        fetchMainCategory(categoryId, signal),
        subcategoryId ? fetchSubcategories(categoryId, signal) : [],
      ])
      const subcategory =
        subcategories.find(({ id }) => id === subcategoryId) ?? null
      return { category, subcategory }
    },
    [categoryId, subcategoryId],
  )
  const names = useFetch(fetchNames)

  const headingClass =
    'text-foreground flex flex-wrap items-center gap-x-2 text-xl font-bold uppercase sm:text-2xl'

  if (names.status === 'loading') {
    return (
      <div aria-hidden="true" className={headingClass}>
        <span className="bg-background-alt my-1 h-6 w-40 animate-pulse sm:h-7" />
      </div>
    )
  }
  if (names.status === 'error') return null

  const { category, subcategory } = names.data
  return (
    <h1 className={headingClass}>
      {subcategory ? (
        <>
          <Link
            to={productsListingPath(category.id)}
            className="hover:text-primary-hover"
          >
            {category.name}
          </Link>
          <ChevronRight
            aria-hidden="true"
            className="size-6 shrink-0 sm:size-7"
            strokeWidth={2.5}
          />
          <span>{subcategory.name}</span>
        </>
      ) : (
        <span>{category.name}</span>
      )}
    </h1>
  )
}

type ProductListingProps = {
  filter: ProductFilter
  query: ListingQuery
  searchParams: URLSearchParams
}

function ProductListing({ filter, query, searchParams }: ProductListingProps) {
  const fetchPage = useCallback(
    (signal: AbortSignal) =>
      fetchProducts(
        {
          filter,
          page: query.page,
          search: query.search,
          priceRange: query.priceRange,
          sort: query.sort,
        },
        signal,
      ),
    [filter, query],
  )
  const result = useFetch(fetchPage)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [filter, query.page])

  const pageHref = (target: number) => ({
    search: `?${updateListingQuery(searchParams, { page: target })}`,
  })

  if (result.status === 'error') {
    if (result.error instanceof ApiError && result.error.status === 404) {
      return (
        <PageMessage title="Page not found">
          <Link to={pageHref(1)} className="hover:text-primary-hover underline">
            Go to the first page
          </Link>
        </PageMessage>
      )
    }
    return (
      <PageMessage title="Products couldn't be loaded">
        Please try again later.
      </PageMessage>
    )
  }

  if (result.status === 'success' && result.data.totalProducts === 0) {
    return (
      <PageMessage title="No products found">
        {query.search && `Nothing matches “${query.search}”.`}
      </PageMessage>
    )
  }

  return (
    <div className="pb-16">
      <p className="text-foreground-muted px-3 py-4 text-sm sm:px-4">
        {result.status === 'success'
          ? `${result.data.totalProducts} products`
          : ' '}
      </p>

      <ProductListingGrid
        loading={result.status === 'loading'}
        products={result.status === 'success' ? result.data.products : []}
      />

      {result.status === 'success' && (
        <div className="mt-16">
          <Pagination
            currentPage={result.data.currentPage}
            totalPages={result.data.totalPages}
            pageHref={pageHref}
          />
        </div>
      )}
    </div>
  )
}
