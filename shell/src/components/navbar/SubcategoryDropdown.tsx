import { Link } from 'react-router'
import { categoryPath } from '../../constants/navigation'
import { useSubcategories } from '../../hooks/useCategories'

type SubcategoryDropdownProps = {
  categoryId: string
}

function SubcategoryDropdown({ categoryId }: SubcategoryDropdownProps) {
  const subcategories = useSubcategories(categoryId)

  if (subcategories.length === 0) return null

  return (
    <div className="invisible absolute top-full left-0 z-20 translate-y-1 pt-2 opacity-0 transition-[opacity,translate,visibility] duration-300 ease-out group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
      <ul className="border-border bg-background min-w-48 border py-2 shadow-sm">
        {subcategories.map(({ id, name }) => (
          <li key={id}>
            <Link
              to={categoryPath(categoryId, id)}
              className="text-foreground hover:bg-background-alt hover:text-primary-hover block px-4 py-2 text-[0.875rem] tracking-wide uppercase"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SubcategoryDropdown
