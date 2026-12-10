export function isCheckoutFlow(pathname: string): boolean {
  return pathname.includes('/checkout')
}
