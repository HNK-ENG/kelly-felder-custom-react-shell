import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { isSessionExpiredError } from '../api/client'
import { fetchAccountFavorites } from '../api/favorites'
import { fetchProductsByIds } from '../api/products'
import PageMessage from '../components/PageMessage'
import ProductListingGrid from '../components/ProductListingGrid'
import { useFavoriteIds } from '../hooks/useFavoriteIds'
import { useFetch } from '../hooks/useFetch'
import type { ProductSummary } from '../types/catalog'
import { clearAuthSession, readAuthToken } from '../utils/authCookie'
import { replaceAccountFavorites } from '../utils/favorites'

const MAX_SKELETON_COUNT = 8

export default function FavoritesPage() {
  const [token, setToken] = useState(readAuthToken)
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleSessionExpired = useCallback(() => {
    clearAuthSession()
    setToken(null)
    setSessionExpired(true)
  }, [])

  return (
    <>
      <h1 className="text-foreground px-3 pt-8 text-xl font-bold uppercase sm:px-4 sm:text-2xl">
        Favourites
      </h1>
      {sessionExpired && (
        <SessionExpiredMessage onClose={() => setSessionExpired(false)} />
      )}
      {token ? (
        <AccountFavorites
          token={token}
          onSessionExpired={handleSessionExpired}
        />
      ) : (
        <GuestFavorites />
      )}
    </>
  )
}

type AccountFavoritesProps = {
  token: string
  onSessionExpired: () => void
}

function AccountFavorites({ token, onSessionExpired }: AccountFavoritesProps) {
  const favoriteIds = useFavoriteIds()

  const fetchFavorites = useCallback(
    async (signal: AbortSignal) => {
      const products = await fetchAccountFavorites(token, signal)
      replaceAccountFavorites(
        token,
        products.map(({ id }) => id),
      )
      return products
    },
    [token],
  )
  const result = useFetch(fetchFavorites)

  const expired =
    result.status === 'error' && isSessionExpiredError(result.error)

  useEffect(() => {
    if (expired) onSessionExpired()
  }, [expired, onSessionExpired])

  if (result.status === 'error') {
    if (expired) return null
    return (
      <PageMessage title="Favourites couldn't be loaded">
        Please try again later.
      </PageMessage>
    )
  }

  return (
    <FavoritesListing
      loading={result.status === 'loading'}
      skeletonCount={MAX_SKELETON_COUNT}
      products={
        result.status === 'success'
          ? result.data.filter(({ id }) => favoriteIds.includes(id))
          : []
      }
    />
  )
}

function GuestFavorites() {
  const favoriteIds = useFavoriteIds()

  const [initialIds] = useState(() => [...favoriteIds].reverse())

  const fetchFavorites = useCallback(
    (signal: AbortSignal) => fetchProductsByIds(initialIds, signal),
    [initialIds],
  )
  const result = useFetch(fetchFavorites)

  if (result.status === 'error') {
    return (
      <PageMessage title="Favourites couldn't be loaded">
        Please try again later.
      </PageMessage>
    )
  }

  return (
    <FavoritesListing
      loading={result.status === 'loading'}
      skeletonCount={Math.min(initialIds.length, MAX_SKELETON_COUNT)}
      products={
        result.status === 'success'
          ? result.data.filter(({ id }) => favoriteIds.includes(id))
          : []
      }
    />
  )
}

// Not an error, just why these are the favourites saved on this device.
function SessionExpiredMessage({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="status"
      className="border-border bg-background-alt mx-3 mt-4 flex items-start justify-between gap-4 border px-4 py-3 sm:mx-4"
    >
      <p className="text-foreground-muted text-sm">
        Your session has expired. Please log in again, or continue as a guest.
      </p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="text-foreground-muted hover:text-primary-hover shrink-0"
      >
        <X size={16} strokeWidth={1.5} />
      </button>
    </div>
  )
}

type FavoritesListingProps = {
  loading: boolean
  skeletonCount: number
  products: ProductSummary[]
}

function FavoritesListing({
  loading,
  skeletonCount,
  products,
}: FavoritesListingProps) {
  if (!loading && products.length === 0) {
    return (
      <PageMessage title="No favourites yet">
        Tap the heart on a product to save it here.
      </PageMessage>
    )
  }

  return (
    <div className="pb-16">
      <p className="text-foreground-muted px-3 py-4 text-sm sm:px-4">
        {loading ? ' ' : `${products.length} products`}
      </p>
      <ProductListingGrid
        loading={loading}
        skeletonCount={skeletonCount}
        products={products}
      />
    </div>
  )
}
