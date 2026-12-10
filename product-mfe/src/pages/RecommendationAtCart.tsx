import { useCallback } from 'react'
import { fetchProductsByIds } from '../api/products'
import ArticleCarousel from '../components/ArticleCarousel'
import RelatedArticles from '../components/RelatedArticles'
import { useCartProductIds } from '../hooks/useCartProductIds'
import { useFetch } from '../hooks/useFetch'

const TITLE = 'Similar popular articles based on your preference'

export default function RecommendationAtCart() {
  const productIds = useCartProductIds()
  if (productIds.length === 0) return null
  return <CartRecommendations productIds={productIds} />
}

function CartRecommendations({ productIds }: { productIds: string[] }) {
  const fetchCartProducts = useCallback(
    (signal: AbortSignal) => fetchProductsByIds(productIds, signal),
    [productIds],
  )
  const cartProducts = useFetch(fetchCartProducts)

  if (cartProducts.status !== 'success') {
    return <ArticleCarousel title={TITLE} state={cartProducts} />
  }

  const subcategoryIds = [
    ...new Set(cartProducts.data.map(({ subcategory }) => subcategory.id)),
  ]
  if (subcategoryIds.length === 0) return null

  return (
    <RelatedArticles
      title={TITLE}
      basedOn="subProduct"
      categoryIds={subcategoryIds}
      excludedProductIds={productIds}
    />
  )
}
