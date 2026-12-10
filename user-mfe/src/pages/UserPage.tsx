import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { fetchUserOrders, orderTotal } from '../api/orders'
import { fetchUserDetails } from '../api/user'
import PageMessage from '../components/PageMessage'
import { LOGIN_ROUTE } from '../constants/routes'
import type { StoredAuthSession } from '../types/auth'
import type { Order, OrderStatus } from '../types/orders'
import type { UserDetails } from '../types/user'
import { clearAuthSession, readAuthSession } from '../utils/authCookie'
import { formatDate, formatPrice } from '../utils/format'

export default function UserPage() {
  const [session] = useState(readAuthSession)
  console.log('SESSION: ', session)

  if (!session) return <Navigate to={LOGIN_ROUTE} replace />
  return <Account session={session} />
}

type AccountState =
  | { status: 'loading' }
  | { status: 'ready'; user: UserDetails; orders: Order[] }
  | { status: 'expired' } // the backend rejected the token
  | { status: 'failed' }

function Account({ session }: { session: StoredAuthSession }) {
  const { token, userId } = session
  const [state, setState] = useState<AccountState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    Promise.all([
      fetchUserDetails({ token, userId }, signal),
      fetchUserOrders({ token, userId }, signal),
    ]).then(
      ([user, orders]) => {
        if (signal.aborted) return
        setState({ status: 'ready', user, orders })
      },
      (reason: unknown) => {
        if (signal.aborted) return
        if (reason instanceof ApiError && reason.status === 401) {
          clearAuthSession()
          setState({ status: 'expired' })
          return
        }
        setState({ status: 'failed' })
      },
    )
    return () => controller.abort()
  }, [token, userId])

  if (state.status === 'loading') {
    return <PageMessage title="Loading your account…" />
  }

  if (state.status === 'expired') {
    return <Navigate to={LOGIN_ROUTE} replace />
  }

  if (state.status === 'failed') {
    return (
      <PageMessage title="We couldn't load your account">
        Something went wrong. Please try again later.
      </PageMessage>
    )
  }

  const { user, orders } = state

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-foreground font-serif text-3xl tracking-wide uppercase">
          My account
        </h1>
        <LogOutLink />
      </div>

      <Section title="Details">
        <dl className="divide-border divide-y">
          <Detail label="Email" value={user.email} />
          <Detail label="Phone number" value={user.phoneNumber} />
          <Detail
            label="Recovery phone number"
            value={user.recoveryPhoneNumber}
          />
          <Detail
            label="Address"
            value={`${user.streetName} ${user.houseNumber}, ${user.postalCode} ${user.country}`}
          />
          <Detail label="Member since" value={formatDate(user.dateJoined)} />
        </dl>
      </Section>

      <Section title={`Orders${orders.length ? ` (${orders.length})` : ''}`}>
        {orders.length === 0 ? (
          <p className="text-foreground-muted text-sm">
            You haven't placed an order yet.
          </p>
        ) : (
          <ul className="space-y-10">
            {orders.map((order) => (
              <OrderCard key={order.orderId} order={order} />
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}

// Logging out only drops the cookies: the backend has no logout endpoint, so
// the auth token itself stays valid until it expires. A button rather than a
// link, because it acts instead of navigating on its own.
function LogOutLink() {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => {
        clearAuthSession()
        navigate('/', { replace: true })
      }}
      className="text-foreground hover:text-primary-hover text-sm underline"
    >
      Log out
    </button>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-foreground border-border border-b pb-3 text-sm tracking-wide uppercase">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-3 gap-4 py-3 sm:grid-cols-4">
      <dt className="text-foreground-muted text-sm">{label}</dt>
      <dd className="text-foreground col-span-2 text-sm wrap-break-word sm:col-span-3">
        {value.trim() || '—'}
      </dd>
    </div>
  )
}

const statusClass: Record<OrderStatus, string> = {
  pending: 'text-warning',
  completed: 'text-success',
  cancelled: 'text-error',
}

function OrderCard({ order }: { order: Order }) {
  return (
    <li className="border-border border">
      <div className="border-border bg-background-alt flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b px-4 py-3">
        <div>
          <p className="text-foreground-muted text-xs tracking-wide uppercase">
            Order
          </p>
          <p className="text-foreground mt-1 font-mono text-sm break-all">
            {order.orderId}
          </p>
        </div>
        <div className="text-right">
          <p className="text-foreground-muted text-xs">
            {formatDate(order.createdDate)}
          </p>
          <p
            className={`mt-1 text-xs tracking-wide uppercase ${statusClass[order.status]}`}
          >
            {order.status}
          </p>
        </div>
      </div>

      <ul className="divide-border divide-y px-4">
        {order.products.map((product) => (
          <li key={product.productId} className="flex gap-4 py-4">
            <div className="bg-background-alt border-border aspect-3/4 w-16 shrink-0 overflow-hidden border">
              <img
                src={product.imageUrl}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-foreground text-sm">{product.name}</p>
                <p className="text-foreground-muted mt-1 text-xs">
                  {product.quantity} × {formatPrice(product.price)}
                </p>
              </div>
              <p className="text-foreground shrink-0 text-sm">
                {formatPrice(product.price * product.quantity)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-border flex items-baseline justify-between border-t px-4 py-3">
        <span className="text-foreground-muted text-xs tracking-wide uppercase">
          Total
        </span>
        <span className="text-foreground text-base font-semibold">
          {formatPrice(orderTotal(order))}
        </span>
      </div>
    </li>
  )
}
