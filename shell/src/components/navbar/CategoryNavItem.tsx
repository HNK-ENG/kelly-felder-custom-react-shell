import { Link } from 'react-router'
import type { Category } from '../../api/categories'
import { categoryPath } from '../../constants/navigation'
import SubcategoryDropdown from './SubcategoryDropdown'

type CategoryNavItemProps = {
  category: Category
}

function CategoryNavItem({ category }: CategoryNavItemProps) {
  return (
    <li className="group relative">
      <Link
        to={categoryPath(category.id)}
        className="text-foreground hover:text-primary-hover text-sm font-semibold tracking-wide uppercase"
      >
        {category.name}
      </Link>
      <SubcategoryDropdown categoryId={category.id} />
    </li>
  )
}

export default CategoryNavItem
