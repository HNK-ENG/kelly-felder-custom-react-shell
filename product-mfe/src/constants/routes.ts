export const PRODUCTS_PATH = '/30722'

export const PRODUCTS_LISTING_ROUTE = `${PRODUCTS_PATH}/csc/:categoryId/:subcategoryId?`

export const FAV_PRODUCTS_LISTING_ROUTE = `${PRODUCTS_PATH}/fav`

export function productsListingPath(
  categoryId: string,
  subcategoryId?: string,
): string {
  const path = `${PRODUCTS_PATH}/csc/${categoryId}`
  return subcategoryId ? `${path}/${subcategoryId}` : path
}

export function productDetailPath(productId: string): string {
  return `${PRODUCTS_PATH}/p/${productId}`
}
