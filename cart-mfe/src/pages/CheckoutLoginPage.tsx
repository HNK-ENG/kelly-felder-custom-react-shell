import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { readAuthSession } from '../utils/authCookie'

export default function CheckoutLoginPage() {
  const session = readAuthSession()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (session) return <Navigate to="/" replace />

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 text-center sm:px-6 lg:px-8">
      <h1 className="text-foreground pt-8 text-xl font-bold uppercase sm:text-2xl">
        CHECKOUT
      </h1>
      <p className="text-foreground-muted mt-4 text-sm">
        Please log in before proceeding to checkout.
      </p>
    </div>
  )
}
