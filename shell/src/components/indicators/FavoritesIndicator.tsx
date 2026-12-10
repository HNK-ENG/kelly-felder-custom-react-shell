import { useFavoritesCount } from '../../hooks/useFavoritesCount'
import { subscribeToFavoritesDeltas } from '../../utils/favorites'
import CountIndicator from './CountIndicator'

function FavoritesIndicator() {
  return (
    <CountIndicator
      count={useFavoritesCount()}
      subscribeToChanges={subscribeToFavoritesDeltas}
    />
  )
}

export default FavoritesIndicator
