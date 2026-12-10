import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '../api/client'
import { verifyLoginToken } from '../api/auth'
import PageMessage from '../components/PageMessage'
import { LOGIN_ROUTE } from '../constants/routes'
import type { AuthSession } from '../types/auth'
import { saveAuthSession } from '../utils/authCookie'
import { mergeGuestLists } from '../utils/mergeGuestLists'

const verifications = new Map<string, Promise<AuthSession>>()

function verifyOnce(token: string): Promise<AuthSession> {
  let verification = verifications.get(token)
  if (!verification) {
    verification = verifyLoginToken(token)
    verifications.set(token, verification)
  }
  return verification
}

const mergesByAuthToken = new Map<string, Promise<void>>()

function mergeGuestListsOnce(authToken: string): Promise<void> {
  let merge = mergesByAuthToken.get(authToken)
  if (!merge) {
    merge = mergeGuestLists(authToken)
    mergesByAuthToken.set(authToken, merge)
  }
  return merge
}

function safeReturnPath(returnTo: string | null): string {
  if (!returnTo) return '/'
  try {
    const url = new URL(returnTo, window.location.origin)
    if (url.origin !== window.location.origin) return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}

export default function VerifyLoginPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const returnPath = safeReturnPath(searchParams.get('returnTo'))
  const navigate = useNavigate()
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!token) return
    let active = true
    verifyOnce(token).then(
      async (session) => {
        saveAuthSession(session)
        await mergeGuestListsOnce(session.token).catch(() => undefined)
        if (active) navigate(returnPath, { replace: true })
      },
      (reason: unknown) => {
        if (active) setError(reason)
      },
    )
    return () => {
      active = false
    }
  }, [token, returnPath, navigate])

  if (!token || (error instanceof ApiError && error.status === 400)) {
    return (
      <PageMessage title="This login link is not valid">
        It may have expired or already been used.{' '}
        <Link
          to={LOGIN_ROUTE}
          className="text-foreground hover:text-primary-hover underline"
        >
          Request a new login link
        </Link>
      </PageMessage>
    )
  }

  if (error) {
    return (
      <PageMessage title="We couldn't log you in">
        Something went wrong. Please contact the System admin
      </PageMessage>
    )
  }

  return <PageMessage title="Logging you in…" />
}
