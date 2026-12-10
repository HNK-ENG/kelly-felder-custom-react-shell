import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchAccountCart } from '../api/cart'
import { isSessionExpiredError } from '../api/client'
import { fetchProductsByIds } from '../api/products'
import CartItem, { CartItemSkeleton } from '../components/CartItem'
import OrderSummary from '../components/OrderSummary'
import PageMessage from '../components/PageMessage'
import { useAccountCart } from '../hooks/useAccountCart'
import { useFetch } from '../hooks/useFetch'
import { useCheckout } from '../hooks/useCheckout'
import { useGuestCart } from '../hooks/useGuestCart'
import type { CartEntry } from '../types/cart'
import type { Product } from '../types/catalog'
import { clearAuthSession, readAuthSession } from '../utils/authCookie'

const MAX_SKELETON_COUNT = 4

const ACCOUNT_CART_SKELETON_COUNT = 2

type CartLine = {
  product: Product
  quantity: number
}

type SetQuantity = (productId: string, quantity: number) => void

export default function CartPage() {
  const [token, setToken] = useState(() => readAuthSession()?.token ?? null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleSessionExpired = useCallback(() => {
    clearAuthSession()
    setToken(null)
  }, [])

  return token ? (
    <AccountCart token={token} onSessionExpired={handleSessionExpired} />
  ) : (
    <GuestCart />
  )
}

type AccountCartProps = {
  token: string
  onSessionExpired: () => void
}

function AccountCart({ token, onSessionExpired }: AccountCartProps) {
  const fetchCart = useCallback(
    (signal: AbortSignal) => fetchAccountCart(token, signal),
    [token],
  )
  const result = useFetch(fetchCart)

  const expired =
    result.status === 'error' && isSessionExpiredError(result.error)

  useEffect(() => {
    if (expired) onSessionExpired()
  }, [expired, onSessionExpired])

  if (result.status === 'error') {
    return expired ? null : <CartLoadError />
  }

  if (result.status === 'loading') {
    return <CartSkeleton count={ACCOUNT_CART_SKELETON_COUNT} />
  }

  return (
    <AccountCartLines
      token={token}
      initialEntries={result.data}
      onSessionExpired={onSessionExpired}
    />
  )
}

type AccountCartLinesProps = AccountCartProps & {
  initialEntries: CartEntry[]
}

function AccountCartLines({
  token,
  initialEntries,
  onSessionExpired,
}: AccountCartLinesProps) {
  const { entries, setQuantity } = useAccountCart(
    token,
    initialEntries,
    onSessionExpired,
  )
  return <CartContents entries={entries} setQuantity={setQuantity} />
}

function GuestCart() {
  const { entries, setQuantity } = useGuestCart()
  return <CartContents entries={entries} setQuantity={setQuantity} />
}

type CartContentsProps = {
  entries: CartEntry[]
  setQuantity: SetQuantity
}

function CartContents({ entries, setQuantity }: CartContentsProps) {
  const [initialIds] = useState(() => entries.map(({ productId }) => productId))

  const fetchCartProducts = useCallback(
    (signal: AbortSignal) => fetchProductsByIds(initialIds, signal),
    [initialIds],
  )
  const result = useFetch(fetchCartProducts)

  const loading = result.status === 'loading'
  const lines =
    result.status === 'success' ? toCartLines(entries, result.data) : []

  const { startCheckout, pending, error } = useCheckout(() => {
    for (const { product } of lines) setQuantity(product.id, 0)
  })

  if (result.status === 'error') return <CartLoadError />

  if (!loading && lines.length === 0) {
    return (
      <>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CartHeading />
        </div>
        <PageMessage title="Your shopping bag is empty">
          <Link
            to="/"
            className="text-foreground hover:text-primary-hover underline"
          >
            Continue shopping
          </Link>
        </PageMessage>
      </>
    )
  }

  const itemCount = lines.reduce((sum, { quantity }) => sum + quantity, 0)
  const orderValue = lines.reduce(
    (sum, { product, quantity }) => 1.49 + sum + product.price * quantity,
    0,
  )

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <CartHeading />
      <p className="text-foreground-muted py-4 text-sm">
        {loading ? ' ' : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      </p>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-16">
        <ul
          className="border-border border-t lg:col-span-2"
          aria-busy={loading}
        >
          {loading
            ? Array.from(
                { length: Math.min(initialIds.length, MAX_SKELETON_COUNT) },
                (_, index) => <CartItemSkeleton key={index} />,
              )
            : lines.map(({ product, quantity }) => (
                <CartItem
                  key={product.id}
                  product={product}
                  quantity={quantity}
                  onQuantityChange={(next) => setQuantity(product.id, next)}
                />
              ))}
        </ul>

        <div>
          <OrderSummary
            orderValue={orderValue}
            onCheckout={() =>
              startCheckout(
                lines.map(({ product, quantity }) => ({
                  productId: product.id,
                  quantity,
                })),
              )
            }
            checkoutDisabled={loading}
            checkingOut={pending}
            checkoutError={error}
          />
        </div>
      </div>
    </div>
  )
}

function CartLoadError() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CartHeading />
      </div>
      <PageMessage title="Shopping bag couldn't be loaded">
        Please try again later.
      </PageMessage>
    </>
  )
}

function CartSkeleton({ count }: { count: number }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <CartHeading />
      <p className="text-foreground-muted py-4 text-sm"> </p>
      <ul className="border-border border-t lg:w-2/3" aria-busy>
        {Array.from({ length: count }, (_, index) => (
          <CartItemSkeleton key={index} />
        ))}
      </ul>
    </div>
  )
}

function CartHeading() {
  return (
    <h1 className="text-foreground pt-8 text-xl font-bold uppercase sm:text-2xl">
      Shopping bag
    </h1>
  )
}

function toCartLines(entries: CartEntry[], products: Product[]): CartLine[] {
  const productsById = new Map(products.map((product) => [product.id, product]))
  return entries.flatMap(({ productId, quantity }) => {
    const product = productsById.get(productId)
    return product ? [{ product, quantity }] : []
  })
}
