import { CART_PATH } from '../constants/routes'
import { isCheckoutFlow } from './checkoutFlow'

export function returnToFor(pathname: string): string {
  return isCheckoutFlow(pathname) ? CART_PATH : '/'
}
