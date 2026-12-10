import styles from './CountIndicator.module.css'

type CountBadgeProps = {
  count: number
  popKey: number
}

function CountBadge({ count, popKey }: CountBadgeProps) {
  if (count === 0) return null

  return (
    <span
      key={popKey}
      aria-hidden="true"
      className={`bg-notification absolute top-full left-1/2 mt-0.5 flex h-3.5 min-w-3.5 -translate-x-1/2 items-center justify-center rounded-full px-1 text-[0.625rem] leading-none font-semibold text-white ${popKey > 0 ? styles.pop : ''}`}
    >
      {count}
    </span>
  )
}

export default CountBadge
