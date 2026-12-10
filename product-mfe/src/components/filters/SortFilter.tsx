import { useId } from 'react'
import { SORT_OPTIONS } from '../../constants/sortOptions'
import type { ProductSort } from '../../types/catalog'
import { isSameSort } from '../../utils/productSort'

type SortFilterProps = {
  value: ProductSort
  onChange: (value: ProductSort) => void
}

export default function SortFilter({ value, onChange }: SortFilterProps) {
  const groupName = useId()

  return (
    <fieldset>
      <legend className="text-sm font-semibold tracking-wide uppercase">
        Sort by
      </legend>
      <div className="mt-4 flex flex-col gap-3">
        {SORT_OPTIONS.map(({ label, sortBy, sortOrder }) => (
          <label
            key={label}
            className="text-foreground hover:text-primary-hover flex cursor-pointer items-center gap-3 text-sm uppercase"
          >
            <input
              type="radio"
              name={groupName}
              checked={isSameSort({ sortBy, sortOrder }, value)}
              onChange={() => onChange({ sortBy, sortOrder })}
              className="accent-foreground size-4 shrink-0 cursor-pointer"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
