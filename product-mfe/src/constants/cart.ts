// Shared with cart-mfe and the app shell, which read and write the
// same storage key and dispatch/listen for the same event — change all sides
// together.

// localStorage key holding a guest's cart: JSON array of CartEntry
// ({ productId, quantity }).
export const GUEST_CART_STORAGE_KEY = 'cart-list'

// Window event dispatched whenever the cart changes. Its detail is a
// CartChangedDetail.
export const CART_CHANGED_EVENT = 'cart:changed'
