import { AUTH_TOKEN_COOKIE, AUTH_USER_ID_COOKIE } from '../constants/auth'

function readCookie(name: string): string {
  const prefix = `${name}=`
  const cookie = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : ''
}

export function readAuthToken(): string | null {
  return readCookie(AUTH_TOKEN_COOKIE) || null
}

export function clearAuthSession(): void {
  for (const name of [AUTH_TOKEN_COOKIE, AUTH_USER_ID_COOKIE]) {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
  }
}
