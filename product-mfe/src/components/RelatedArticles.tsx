import type { TopSellingBasis } from '../api/products'
import { useTopSellingProducts } from '../hooks/useTopSellingProducts'
import ArticleCarousel from './ArticleCarousel'

type RelatedArticlesProps = {
  title: string
  basedOn: TopSellingBasis
  categoryIds: string[]
  excludedProductIds: string[]
}

export default function RelatedArticles({
  title,
  basedOn,
  categoryIds,
  excludedProductIds,
}: RelatedArticlesProps) {
  const products = useTopSellingProducts(basedOn, categoryIds)

  return (
    <ArticleCarousel
      title={title}
      state={
        products.status === 'success'
          ? {
              status: 'success',
              data: products.data.filter(
                ({ id }) => !excludedProductIds.includes(id),
              ),
            }
          : products
      }
    />
  )
}
