import { AUTH_TOKEN_COOKIE, AUTH_USER_ID_COOKIE } from '../constants/auth'
import type { AuthSession } from '../types/auth'

function readCookie(name: string): string {
  const prefix = `${name}=`
  const cookie = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : ''
}

export function readAuthSession(): AuthSession | null {
  const token = readCookie(AUTH_TOKEN_COOKIE)
  const userId = readCookie(AUTH_USER_ID_COOKIE)
  return token && userId ? { token, userId } : null
}

export function clearAuthSession(): void {
  for (const name of [AUTH_TOKEN_COOKIE, AUTH_USER_ID_COOKIE]) {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
  }
}
