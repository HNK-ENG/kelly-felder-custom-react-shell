// Shared with product-mfe ("Add to shopping bag") and
// cart-mfe (quantity changes, remove), which write the same
// storage key and dispatch the same event — change all sides together.

// localStorage key holding a guest's cart: JSON array of
// { productId, quantity }.
export const GUEST_CART_STORAGE_KEY = 'cart-list'

// Window event dispatched whenever the cart changes. Its detail is a
// CartChangedDetail.
export const CART_CHANGED_EVENT = 'cart:changed'
