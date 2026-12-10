import { Heart } from 'lucide-react'
import { useFavorite } from '../hooks/useFavorite'

type FavoriteButtonProps = {
  productId: string
  className?: string
}

export default function FavoriteButton({
  productId,
  className = '',
}: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavorite(productId)

  return (
    <button
      type="button"
      aria-label="Save to favorites"
      aria-pressed={isFavorite}
      onClick={toggle}
      className={`${isFavorite ? 'text-brand' : 'text-foreground hover:text-primary-hover'} ${className}`}
    >
      <Heart
        size={20}
        strokeWidth={1.5}
        fill={isFavorite ? 'currentColor' : 'none'}
      />
    </button>
  )
}
