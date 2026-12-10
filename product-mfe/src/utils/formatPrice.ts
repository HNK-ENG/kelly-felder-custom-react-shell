const priceFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
})

export function formatPrice(price: number): string {
  return priceFormatter.format(price)
}
