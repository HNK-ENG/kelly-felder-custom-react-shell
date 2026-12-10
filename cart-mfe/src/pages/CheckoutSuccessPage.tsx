import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { CART_ROUTE } from '../constants/routes'
import type { CheckoutSuccessState } from '../types/checkout'

export default function CheckoutSuccessPage() {
  const state = useLocation().state as Partial<CheckoutSuccessState> | null
  const orderId = typeof state?.orderId === 'string' ? state.orderId : null

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!orderId) return <Navigate to={CART_ROUTE} replace />

  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <h1 className="text-foreground font-serif text-2xl tracking-wide uppercase">
        Thank you for your order
      </h1>
      <p className="text-foreground-muted mt-4 text-sm">
        Your order has been placed successfully.
      </p>
      <p className="text-foreground mt-2 text-sm">
        Order ID: <span className="font-semibold break-all">{orderId}</span>
      </p>
      <Link
        to="/"
        className="text-foreground hover:text-primary-hover mt-8 inline-block text-sm underline"
      >
        Continue shopping
      </Link>
    </div>
  )
}
