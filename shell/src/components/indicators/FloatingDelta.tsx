import styles from './CountIndicator.module.css'

type FloatingDeltaProps = {
  delta: number // never 0
  onDone: () => void
}

function FloatingDelta({ delta, onDone }: FloatingDeltaProps) {
  return (
    <span
      aria-hidden="true"
      onAnimationEnd={onDone}
      className={`pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 text-xs font-semibold ${delta > 0 ? 'text-notification' : 'text-foreground-muted'} ${styles.floatUp}`}
    >
      {/* U+2212 minus sign: as wide as "+", unlike a hyphen. */}
      {delta > 0 ? `+${delta}` : `−${-delta}`}
    </span>
  )
}

export default FloatingDelta
