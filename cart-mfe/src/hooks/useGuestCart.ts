import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { CartEntry } from '../types/cart'
import {
  dispatchCartChanged,
  guestCartQuantity,
  readGuestCart,
  setGuestCartQuantity,
  subscribeToCart,
} from '../utils/cart'

export function useGuestCart() {
  const snapshot = useSyncExternalStore(subscribeToCart, () =>
    JSON.stringify(readGuestCart()),
  )
  const entries = useMemo(() => JSON.parse(snapshot) as CartEntry[], [snapshot])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const before = guestCartQuantity(productId)
    const after = setGuestCartQuantity(productId, quantity)
    if (after !== before) {
      dispatchCartChanged({
        productId,
        quantity: after,
        quantityChange: after - before,
      })
    }
  }, [])

  return { entries, setQuantity }
}
