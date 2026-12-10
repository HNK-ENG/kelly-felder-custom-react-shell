// Shared with product-mfe, which writes the same storage key and
// dispatches the same event — change both sides together.

// localStorage key holding a guest's favorite product ids (JSON string array).
export const GUEST_FAVORITES_STORAGE_KEY = 'fav-list'

// Window event dispatched on every favorite toggle. Its detail is a
// FavoritesChangedDetail.
export const FAVORITES_CHANGED_EVENT = 'favorites:changed'
