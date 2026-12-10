import { formatPrice } from '../utils/formatPrice'

type OrderSummaryProps = {
  orderValue: number
  onCheckout: () => void
  checkoutDisabled?: boolean // e.g. while the cart loads
  checkingOut?: boolean // an order is being placed
  checkoutError?: string | null // shown under the button
}

export default function OrderSummary({
  orderValue,
  onCheckout,
  checkoutDisabled = false,
  checkingOut = false,
  checkoutError = null,
}: OrderSummaryProps) {
  return (
    <section
      aria-labelledby="order-summary-heading"
      className="bg-background-alt p-6 lg:sticky lg:top-8"
    >
      <h2
        id="order-summary-heading"
        className="text-foreground text-base font-semibold tracking-wide uppercase"
      >
        Order summary
      </h2>

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-foreground">Order value</dt>
          <dd className="text-foreground">{formatPrice(orderValue)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-foreground">Estimated delivery fee</dt>
          <dd className="text-foreground-muted">{formatPrice(1.49)}</dd>
        </div>
        <div className="border-border flex justify-between gap-4 border-t pt-6 text-base font-semibold">
          <dt className="text-foreground uppercase">Total</dt>
          <dd className="text-foreground">{formatPrice(orderValue)}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={onCheckout}
        disabled={checkoutDisabled || checkingOut}
        aria-busy={checkingOut}
        className="bg-primary text-background hover:bg-primary-hover disabled:bg-foreground-disabled mt-6 w-full py-4 text-sm font-semibold tracking-wide uppercase"
      >
        {checkingOut ? 'Placing order…' : 'Proceed to checkout'}
      </button>

      {checkoutError && (
        <p role="alert" className="text-error mt-3 text-xs">
          {checkoutError}
        </p>
      )}
    </section>
  )
}
