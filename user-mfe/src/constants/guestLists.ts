// The lists a guest builds before logging in. Shared contract: these keys and
// their JSON shapes are written by product-mfe and
// cart-mfe and read by the app shell's header counts — change all
// sides together.

// JSON array of product id strings.
export const GUEST_FAVORITES_STORAGE_KEY = 'fav-list'

// JSON array of CartEntry ({ productId, quantity }).
export const GUEST_CART_STORAGE_KEY = 'cart-list'
