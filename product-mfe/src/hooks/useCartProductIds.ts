import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { fetchAccountCart } from '../api/cart'
import { CART_CHANGED_EVENT } from '../constants/cart'
import { readAuthToken } from '../utils/authCookie'
import { readGuestCart, subscribeToCart } from '../utils/cart'

const ID_SEPARATOR = ','

export function useCartProductIds(): string[] {
  const [token] = useState(readAuthToken)

  const guestSnapshot = useSyncExternalStore(subscribeToCart, () =>
    readGuestCart()
      .map(({ productId }) => productId)
      .join(ID_SEPARATOR),
  )
  const accountSnapshot = useAccountCartSnapshot(token)

  const snapshot = token ? accountSnapshot : guestSnapshot
  return useMemo(
    () => (snapshot ? snapshot.split(ID_SEPARATOR) : []),
    [snapshot],
  )
}

function useAccountCartSnapshot(token: string | null): string {
  const [settled, setSettled] = useState<{
    token: string
    snapshot: string
  } | null>(null)

  useEffect(() => {
    if (!token) return
    let controller = new AbortController()

    const load = () => {
      controller.abort()
      controller = new AbortController()
      fetchAccountCart(token, controller.signal).then(
        (entries) =>
          setSettled({
            token,
            snapshot: entries
              .map(({ productId }) => productId)
              .join(ID_SEPARATOR),
          }),
        () => undefined,
      )
    }

    load()
    window.addEventListener(CART_CHANGED_EVENT, load)
    return () => {
      controller.abort()
      window.removeEventListener(CART_CHANGED_EVENT, load)
    }
  }, [token])

  return settled?.token === token ? settled.snapshot : ''
}
