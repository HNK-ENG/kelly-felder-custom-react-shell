import type { ProductSummary } from '../types/catalog'
import ProductCard, { ProductCardSkeleton } from './ProductCard'

const DEFAULT_SKELETON_COUNT = 8

type ProductListingGridProps = {
  products: ProductSummary[]
  loading: boolean
  skeletonCount?: number
}

export default function ProductListingGrid({
  products,
  loading,
  skeletonCount = DEFAULT_SKELETON_COUNT,
}: ProductListingGridProps) {
  return (
    <div
      aria-busy={loading}
      className="grid grid-cols-2 gap-x-1 gap-y-10 md:grid-cols-4"
    >
      {loading
        ? Array.from({ length: skeletonCount }, (_, index) => (
            <ProductCardSkeleton key={index} fullBleed />
          ))
        : products.map((product) => (
            <ProductCard key={product.id} product={product} fullBleed />
          ))}
    </div>
  )
}
