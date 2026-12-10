import { useCallback } from 'react'
import { addToAccountCart } from '../api/cart'
import { isSessionExpiredError } from '../api/client'
import { clearAuthSession, readAuthToken } from '../utils/authCookie'
import {
  addToGuestCart,
  dispatchCartChanged,
  guestCartQuantity,
} from '../utils/cart'

export function useAddToCart(productId: string) {
  return useCallback(() => {
    void addToCart(productId)
  }, [productId])
}

async function addToCart(productId: string): Promise<void> {
  const token = readAuthToken()
  if (token) {
    try {
      const after = await addToAccountCart(token, productId, 1)
      dispatchCartChanged({ productId, quantity: after, quantityChange: 1 })
      return
    } catch (error) {
      if (!isSessionExpiredError(error)) return
      // The login is over: from here on this is a guest.
      clearAuthSession()
    }
  }

  const before = guestCartQuantity(productId)
  const after = addToGuestCart(productId)
  if (after !== before) {
    dispatchCartChanged({
      productId,
      quantity: after,
      quantityChange: after - before,
    })
  }
}
