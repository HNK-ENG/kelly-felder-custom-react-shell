// Shared with the app shell, which reads the same storage key and listens for
// the same event, and user-mfe, which merges the list into the account at
// login and then removes it — change both sides together.

// localStorage key holding a guest's favorite product ids (JSON string array).
export const GUEST_FAVORITES_STORAGE_KEY = 'fav-list'

// Window event dispatched on every favorite toggle. Its detail is a
// FavoritesChangedDetail.
export const FAVORITES_CHANGED_EVENT = 'favorites:changed'
