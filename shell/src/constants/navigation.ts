export const PRODUCT_MFE_PATH = '/30722'
export const CART_MFE_PATH = '/30723'
export const USER_MFE_PATH = '/30724'

export function categoryPath(
  categoryId: string,
  subcategoryId?: string,
): string {
  const path = `${PRODUCT_MFE_PATH}/csc/${categoryId}`
  return subcategoryId ? `${path}/${subcategoryId}` : path
}

export const accountLinks = [
  { label: 'Favorites', path: `${PRODUCT_MFE_PATH}/fav` },
  { label: 'Cart', path: `${CART_MFE_PATH}/cart` },
  { label: 'Account', path: `${USER_MFE_PATH}/user` },
]
