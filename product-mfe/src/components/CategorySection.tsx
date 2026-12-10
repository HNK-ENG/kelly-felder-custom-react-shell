import CategoryTile from './CategoryTile'
import ProductGrid from './ProductGrid'
import type { FetchState } from '../hooks/useFetch'
import { useTopSellingProducts } from '../hooks/useTopSellingProducts'
import type { CategoryTileData } from '../constants/categories'

const TOP_SELLING_LIMIT = 4

type CategorySectionProps = {
  tile: CategoryTileData
  categoryId: FetchState<string>
}

export default function CategorySection({
  tile,
  categoryId,
}: CategorySectionProps) {
  return (
    <section aria-label={tile.name}>
      <CategoryTile
        label={tile.name}
        image={tile.image}
        focalPosition={tile.focalPosition}
      />
      {categoryId.status === 'success' ? (
        <TopSellingProducts categoryId={categoryId.data} />
      ) : (
        <ProductGrid state={categoryId} skeletonCount={TOP_SELLING_LIMIT} />
      )}
    </section>
  )
}

function TopSellingProducts({ categoryId }: { categoryId: string }) {
  const products = useTopSellingProducts(
    'mainProduct',
    [categoryId],
    TOP_SELLING_LIMIT,
  )

  return <ProductGrid state={products} skeletonCount={TOP_SELLING_LIMIT} />
}
