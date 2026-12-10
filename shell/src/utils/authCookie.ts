import { AUTH_TOKEN_COOKIE } from '../constants/auth'

export function readAuthToken(): string | null {
  const prefix = `${AUTH_TOKEN_COOKIE}=`
  const cookie = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) || null : null
}
