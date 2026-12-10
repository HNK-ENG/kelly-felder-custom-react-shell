import { useCallback, useRef, useState } from 'react'
import { isSessionExpiredError } from '../api/client'
import { setAccountCartQuantity } from '../api/cart'
import type { CartEntry } from '../types/cart'
import { dispatchCartChanged } from '../utils/cart'

export function useAccountCart(
  token: string,
  initialEntries: CartEntry[],
  onSessionExpired: () => void,
) {
  const [entries, setEntries] = useState(initialEntries)

  const entriesRef = useRef(entries)
  const update = useCallback((next: CartEntry[]) => {
    entriesRef.current = next
    setEntries(next)
  }, [])

  const setQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const before = quantityOf(entriesRef.current, productId)
      if (Math.max(quantity, 0) === before) return

      update(withQuantity(entriesRef.current, productId, quantity))
      try {
        const after = await setAccountCartQuantity(token, productId, quantity)
        update(withQuantity(entriesRef.current, productId, after))
        if (after !== before) {
          dispatchCartChanged({
            productId,
            quantity: after,
            quantityChange: after - before,
          })
        }
      } catch (error) {
        update(withQuantity(entriesRef.current, productId, before))
        if (isSessionExpiredError(error)) onSessionExpired()
      }
    },
    [token, update, onSessionExpired],
  )

  return { entries, setQuantity }
}

function quantityOf(entries: CartEntry[], productId: string): number {
  return entries.find((entry) => entry.productId === productId)?.quantity ?? 0
}

function withQuantity(
  entries: CartEntry[],
  productId: string,
  quantity: number,
): CartEntry[] {
  if (quantity < 1) {
    return entries.filter((entry) => entry.productId !== productId)
  }
  return entries.some((entry) => entry.productId === productId)
    ? entries.map((entry) =>
        entry.productId === productId ? { ...entry, quantity } : entry,
      )
    : [...entries, { productId, quantity }]
}
