import { lazy, Suspense, useState, type ComponentType } from 'react'
import { matchPath, useLocation } from 'react-router'
import {
  CART,
  PRODUCT,
  PRODUCT_PAGES,
  shellRoutes,
  USER,
  USER_PAGES,
  type MfeName,
  type Mount,
} from './shellRoutes'
import MfeSkeleton from './MfeSkeleton'
import MfeErrorBoundary from './MfeErrorBoundary'
import { RemoteLoadError } from './remoteLoadError'
import { resetRemote } from './resetRemote'

type RemoteModule<P> = { default: ComponentType<P> }

const loadProduct = () => import('productMfe/App')
const loadCart = () => import('cartMfe/App')
const loadUser = () => import('userMfe/App')

// React.lazy keeps a failed import forever, so each attempt needs a new one.
function lazyRemote<P>(mfe: MfeName, load: () => Promise<RemoteModule<P>>) {
  return lazy(() =>
    load().catch((cause: unknown) => {
      throw new RemoteLoadError(mfe, cause)
    }),
  )
}

type RemoteProps<P> = {
  mfe: MfeName
  label: string
  load: () => Promise<RemoteModule<P>>
  props: P
}

function Remote<P extends object>({ mfe, label, load, props }: RemoteProps<P>) {
  const { pathname } = useLocation()
  const [remote, setRemote] = useState(() => ({
    attempt: 0,
    App: lazyRemote(mfe, load),
  }))

  const retry = (error: unknown) => {
    if (error instanceof RemoteLoadError) resetRemote(mfe)
    setRemote(({ attempt }) => ({
      attempt: attempt + 1,
      App: lazyRemote(mfe, load),
    }))
  }

  return (
    <MfeErrorBoundary
      key={remote.attempt}
      mfe={mfe}
      label={label}
      resetKey={pathname}
      onRetry={retry}
    >
      <Suspense fallback={<MfeSkeleton name={mfe} />}>
        <remote.App {...props} />
      </Suspense>
    </MfeErrorBoundary>
  )
}

function RemoteApp(mount: Mount) {
  switch (mount.mfe) {
    case PRODUCT:
      return (
        <Remote
          mfe={PRODUCT}
          label={
            mount.page === PRODUCT_PAGES.RECOMMENDATION
              ? 'the recommendations'
              : 'the products'
          }
          load={loadProduct}
          props={{ page: mount.page }}
        />
      )
    case CART:
      return (
        <Remote
          mfe={CART}
          label="your shopping bag"
          load={loadCart}
          props={{}}
        />
      )
    case USER:
      return (
        <Remote
          mfe={USER}
          label={
            mount.page === USER_PAGES.LOGIN
              ? 'the sign-in form'
              : mount.page === USER_PAGES.REGISTER
                ? 'the registration form'
                : 'your account'
          }
          load={loadUser}
          props={{ page: mount.page }}
        />
      )
  }
}

export default function MfeOutlet() {
  const { pathname } = useLocation()
  const matched = shellRoutes.find((route) => matchPath(route.path, pathname))

  if (!matched) return null

  return matched.mount.map((mount) => (
    <section key={mount.mfe} data-mfe={mount.mfe}>
      {RemoteApp(mount)}
    </section>
  ))
}
