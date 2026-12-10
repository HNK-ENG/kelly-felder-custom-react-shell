import ProductCard, { ProductCardSkeleton } from './ProductCard'
import type { FetchState } from '../hooks/useFetch'
import type { ProductSummary } from '../types/catalog'

type ProductGridProps = {
  state: FetchState<ProductSummary[]>
  skeletonCount: number
}

export default function ProductGrid({
  state,
  skeletonCount,
}: ProductGridProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 sm:pb-16 lg:px-8">
      {state.status === 'error' ? (
        <p className="text-foreground-muted text-center text-sm">
          Products couldn't be loaded right now. Please try again later.
        </p>
      ) : (
        <div
          className="grid grid-cols-2 gap-x-6 gap-y-10 lg:gap-x-8"
          aria-busy={state.status === 'loading'}
        >
          {state.status === 'loading'
            ? Array.from({ length: skeletonCount }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))
            : state.data.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      )}
    </div>
  )
}
