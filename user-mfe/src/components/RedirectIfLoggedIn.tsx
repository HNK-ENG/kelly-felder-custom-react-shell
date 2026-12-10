import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { readAuthToken } from '../utils/authCookie'

type RedirectIfLoggedInProps = {
  children: ReactNode // the page for users who aren't logged in
}

export default function RedirectIfLoggedIn({
  children,
}: RedirectIfLoggedInProps) {
  if (readAuthToken()) return <Navigate to="/" replace />
  return children
}
