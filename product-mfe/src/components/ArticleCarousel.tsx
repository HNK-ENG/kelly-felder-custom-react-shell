import ProductCard, { ProductCardSkeleton } from './ProductCard'
import type { FetchState } from '../hooks/useFetch'
import type { ProductSummary } from '../types/catalog'

const SKELETON_COUNT = 4
const itemClassName = 'w-[70%] shrink-0 snap-start sm:w-[45%] lg:w-[23%]'

type ArticleCarouselProps = {
  title: string
  state: FetchState<ProductSummary[]>
}

export default function ArticleCarousel({
  title,
  state,
}: ArticleCarouselProps) {
  if (state.status === 'success' && state.data.length === 0) return null

  return (
    <section>
      <div className="px-4 py-3 sm:px-6 lg:px-8">
        <h2 className="text-sm font-semibold tracking-wide uppercase">
          {title}
        </h2>
      </div>

      {state.status === 'error' ? (
        <p className="text-foreground-muted px-4 pt-3 pb-6 text-sm sm:px-6 lg:px-8">
          Articles couldn't be loaded right now. Please try again later.
        </p>
      ) : (
        <div
          aria-busy={state.status === 'loading'}
          className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto pt-3 pb-6 sm:px-6 lg:px-8"
        >
          {state.status === 'loading'
            ? Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <div key={index} className={itemClassName}>
                  <ProductCardSkeleton />
                </div>
              ))
            : state.data.map((product) => (
                <div key={product.id} className={itemClassName}>
                  <ProductCard product={product} />
                </div>
              ))}
        </div>
      )}
    </section>
  )
}
