import CategorySection from '../components/CategorySection'
import { fetchMainCategories } from '../api/categories'
import { categoryTiles } from '../constants/categories'
import { useFetch, type FetchState } from '../hooks/useFetch'
import type { Category } from '../types/catalog'

function resolveCategoryId(
  categories: FetchState<Category[]>,
  name: string,
): FetchState<string> {
  if (categories.status !== 'success') return categories
  const category = categories.data.find((item) => item.name === name)
  return category
    ? { status: 'success', data: category.id }
    : {
        status: 'error',
        error: new Error(`Main category "${name}" not found in API response`),
      }
}

export default function LandingPage() {
  const categories = useFetch(fetchMainCategories)

  return (
    <>
      {categoryTiles.map((tile) => (
        <CategorySection
          key={tile.name}
          tile={tile}
          categoryId={resolveCategoryId(categories, tile.name)}
        />
      ))}
    </>
  )
}
