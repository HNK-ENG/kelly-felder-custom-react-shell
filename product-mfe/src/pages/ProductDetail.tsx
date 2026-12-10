import { useCallback, useEffect } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { fetchProduct } from '../api/products'
import { availableSizes } from '../constants/products'
import { productsListingPath } from '../constants/routes'
import FavoriteButton from '../components/FavoriteButton'
import RelatedArticles from '../components/RelatedArticles'
import { useAddToCart } from '../hooks/useAddToCart'
import { useFetch } from '../hooks/useFetch'
import type { Product } from '../types/catalog'
import { formatPrice } from '../utils/formatPrice'

export default function ProductDetail() {
  const { productId = '' } = useParams<{ productId: string }>()
  const fetchProductById = useCallback(
    (signal: AbortSignal) => fetchProduct(productId, signal),
    [productId],
  )
  const product = useFetch(fetchProductById)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [productId])

  if (product.status === 'loading') return <ProductDetailSkeleton />

  if (product.status === 'error') {
    const notFound =
      product.error instanceof ApiError && product.error.status === 404
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-foreground font-serif text-2xl tracking-wide uppercase">
          {notFound ? 'Product not found' : "Product couldn't be loaded"}
        </h1>
        {!notFound && (
          <p className="text-foreground-muted mt-4 text-sm">
            Please try again later.
          </p>
        )}
      </div>
    )
  }

  return <ProductView product={product.data} />
}

function ProductView({ product }: { product: Product }) {
  const addToCart = useAddToCart(product.id)

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ProductBreadcrumb product={product} />
        <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="bg-background-alt border-border aspect-3/4 overflow-hidden border">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-foreground text-lg font-semibold tracking-wide uppercase">
                {product.name}
              </h1>
              <FavoriteButton productId={product.id} className="shrink-0" />
            </div>

            <p className="text-foreground mt-2 text-sm font-semibold">
              {formatPrice(product.price)}
            </p>

            <p className="text-foreground-muted mt-4 text-sm">
              {product.description}
            </p>

            <div className="mt-8">
              <div className="grid grid-cols-5 gap-2">
                {availableSizes.map((size) => (
                  <button
                    key={size.label}
                    type="button"
                    disabled={!size.available}
                    className={
                      size.available
                        ? 'border-border text-foreground hover:border-primary flex h-12 items-center justify-center border text-sm'
                        : 'border-border text-foreground-disabled flex h-12 items-center justify-center border text-sm line-through'
                    }
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={addToCart}
              className="border-primary text-foreground hover:bg-background-hover mt-8 w-full border py-4 text-sm font-semibold tracking-wide uppercase"
            >
              Add to shopping bag
            </button>
          </div>
        </div>
      </div>

      <RelatedArticles
        title="Similar popular articles"
        basedOn="subProduct"
        categoryIds={[product.subcategory.id]}
        excludedProductIds={[product.id]}
      />
      <RelatedArticles
        title="Other People have bought these Products"
        basedOn="mainProduct"
        categoryIds={[product.mainCategory.id]}
        excludedProductIds={[product.id]}
      />
    </div>
  )
}

function ProductBreadcrumb({ product }: { product: Product }) {
  const { mainCategory, subcategory } = product
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-foreground-muted flex flex-wrap items-center gap-x-1 text-xs tracking-wide uppercase">
        <li>
          <Link
            to={productsListingPath(mainCategory.id)}
            className="hover:text-primary-hover"
          >
            {mainCategory.name}
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="size-3.5" strokeWidth={2} />
        </li>
        <li>
          <Link
            to={productsListingPath(mainCategory.id, subcategory.id)}
            className="hover:text-primary-hover"
          >
            {subcategory.name}
          </Link>
        </li>
      </ol>
    </nav>
  )
}

function ProductDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
    >
      <div className="grid animate-pulse grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="bg-background-alt border-border aspect-3/4 border" />
        <div aria-hidden="true">
          <div className="bg-background-alt h-5 w-2/3" />
          <div className="bg-background-alt mt-3 h-3 w-1/5" />
          <div className="bg-background-alt mt-6 h-3 w-full" />
          <div className="bg-background-alt mt-2 h-3 w-4/5" />
          <div className="bg-background-alt mt-8 h-12 w-full" />
        </div>
      </div>
    </div>
  )
}
