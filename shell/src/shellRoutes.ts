import {
  CART_MFE_PATH,
  PRODUCT_MFE_PATH,
  USER_MFE_PATH,
} from './constants/navigation'

export const PRODUCT = 'product'
export const CART = 'cart'
export const USER = 'user'

export type MfeName = typeof PRODUCT | typeof CART | typeof USER

export const PRODUCT_PAGES = {
  RECOMMENDATION: 'recommendation',
} as const

export const USER_PAGES = {
  LOGIN: 'login',
  REGISTER: 'register',
} as const

export type ProductPageName = (typeof PRODUCT_PAGES)[keyof typeof PRODUCT_PAGES]
export type UserPageName = (typeof USER_PAGES)[keyof typeof USER_PAGES]
export type SharedPageName = ProductPageName | UserPageName

export type Mount =
  | { mfe: typeof PRODUCT; page?: ProductPageName }
  | { mfe: typeof CART }
  | { mfe: typeof USER; page?: UserPageName }

export type ShellRoute = {
  path: string
  mount: Mount[]
}

/**
 * The shell's layout config: one entry per URL pattern, listing the MFEs to
 * mount there in the order their regions appear on screen, top to bottom.
 * This is the only place that decides which MFEs are on a page; each MFE's
 * own <Routes> then decides what it renders. The first matching entry wins,
 * so the specific /30723 routes have to come before the /30723/* catch-all.
 */
export const shellRoutes: ShellRoute[] = [
  { path: '/', mount: [{ mfe: PRODUCT }] },

  { path: `${PRODUCT_MFE_PATH}/*`, mount: [{ mfe: PRODUCT }] },

  { path: `${USER_MFE_PATH}/*`, mount: [{ mfe: USER }] },

  /* horizontal splitting */
  {
    path: `${CART_MFE_PATH}/cart`,
    mount: [
      { mfe: CART },
      { mfe: PRODUCT, page: PRODUCT_PAGES.RECOMMENDATION },
    ],
  },
  {
    path: `${CART_MFE_PATH}/checkout/login`,
    mount: [
      { mfe: CART },
      { mfe: USER, page: USER_PAGES.LOGIN },
      { mfe: PRODUCT, page: PRODUCT_PAGES.RECOMMENDATION },
    ],
  },
  {
    path: `${CART_MFE_PATH}/checkout/register`,
    mount: [
      { mfe: CART },
      { mfe: USER, page: USER_PAGES.REGISTER },
      { mfe: PRODUCT, page: PRODUCT_PAGES.RECOMMENDATION },
    ],
  },
  {
    path: `${CART_MFE_PATH}/checkout/success`,
    mount: [
      { mfe: CART },
      { mfe: PRODUCT, page: PRODUCT_PAGES.RECOMMENDATION },
    ],
  },
]
