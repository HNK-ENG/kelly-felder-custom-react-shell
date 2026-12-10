import { useCategories } from '../../hooks/useCategories'
import CategoryNavItem from './CategoryNavItem'

function CategoryNav() {
  const categories = useCategories()

  return (
    <nav aria-label="Main">
      <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 whitespace-nowrap">
        {categories.map((category) => (
          <CategoryNavItem key={category.id} category={category} />
        ))}
      </ul>
    </nav>
  )
}

export default CategoryNav
