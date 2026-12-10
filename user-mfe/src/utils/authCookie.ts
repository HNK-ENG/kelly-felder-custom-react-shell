import { AUTH_TOKEN_COOKIE, AUTH_USER_ID_COOKIE } from '../constants/auth'
import type { AuthSession, StoredAuthSession } from '../types/auth'

export function saveAuthSession({ token, userId }: AuthSession): void {
  writeCookie(AUTH_TOKEN_COOKIE, token)
  writeCookie(AUTH_USER_ID_COOKIE, userId)
}

function writeCookie(name: string, value: string): void {
  const secure = globalThis.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax${secure}`
}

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

export function readAuthSession(): StoredAuthSession | null {
  const token = readCookie(AUTH_TOKEN_COOKIE)
  const userId = readCookie(AUTH_USER_ID_COOKIE)
  return token && userId ? { token, userId } : null
}

export function clearAuthSession(): void {
  for (const name of [AUTH_TOKEN_COOKIE, AUTH_USER_ID_COOKIE]) {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
  }
}
