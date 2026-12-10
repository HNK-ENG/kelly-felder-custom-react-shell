import { Link } from 'react-router'
import { productDetailPath } from '../constants/routes'
import type { ProductSummary } from '../types/catalog'
import { formatPrice } from '../utils/formatPrice'
import FavoriteButton from './FavoriteButton'

type ProductCardProps = {
  product: ProductSummary
  fullBleed?: boolean
}

export default function ProductCard({ product, fullBleed }: ProductCardProps) {
  return (
    <div className="group relative">
      <div className="bg-background-alt border-border aspect-3/4 overflow-hidden border">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div
        className={`mt-3 flex items-start justify-between gap-3 ${fullBleed ? 'px-3 sm:px-4' : ''}`}
      >
        <div className="min-w-0">
          <h3 className="text-foreground group-hover:text-primary-hover text-base">
            <Link
              to={productDetailPath(product.id)}
              className="after:absolute after:inset-0"
            >
              {product.name}
            </Link>
          </h3>
          <p className="text-foreground mt-1 text-base font-semibold">
            {formatPrice(product.price)}
          </p>
        </div>
        <FavoriteButton
          productId={product.id}
          className="relative z-10 shrink-0"
        />
      </div>
    </div>
  )
}

export function ProductCardSkeleton({ fullBleed }: { fullBleed?: boolean }) {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="bg-background-alt border-border aspect-3/4 border" />
      <div className={fullBleed ? 'px-3 sm:px-4' : undefined}>
        <div className="bg-background-alt mt-3 h-4 w-2/3" />
        <div className="bg-background-alt mt-2 h-4 w-1/4" />
      </div>
    </div>
  )
}
