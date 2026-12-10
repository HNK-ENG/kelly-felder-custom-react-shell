import { useState } from 'react'
import { useNavigate } from 'react-router'
import { checkout } from '../api/checkout'
import { ApiError, errorMessage } from '../api/client'
import {
  CHECKOUT_LOGIN_ROUTE,
  CHECKOUT_SUCCESS_ROUTE,
} from '../constants/routes'
import type { CartEntry } from '../types/cart'
import type { CheckoutSuccessState } from '../types/checkout'
import { clearAuthSession, readAuthSession } from '../utils/authCookie'

export function useCheckout(onOrdered: () => void) {
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function startCheckout(entries: CartEntry[]) {
    const session = readAuthSession()
    if (!session) {
      navigate(CHECKOUT_LOGIN_ROUTE)
      return
    }

    setPending(true)
    setError(null)
    try {
      const orderId = await checkout(session, entries)
      onOrdered()
      const state: CheckoutSuccessState = { orderId }
      navigate(CHECKOUT_SUCCESS_ROUTE, { state })
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        clearAuthSession()
        navigate(CHECKOUT_LOGIN_ROUTE)
        return
      }
      setError(
        errorMessage(reason) ?? 'Checkout failed. Please try again later.',
      )
    } finally {
      setPending(false)
    }
  }

  return { startCheckout, pending, error }
}
