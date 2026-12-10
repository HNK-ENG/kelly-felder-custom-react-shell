export type FavoritesChangedDetail = {
  productId: string
  isFavorite: boolean
}

declare global {
  interface WindowEventMap {
    'favorites:changed': CustomEvent<FavoritesChangedDetail>
  }
}
