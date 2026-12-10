import { useState, type SubmitEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { requestLoginLink } from '../api/auth'
import AuthLayout from '../components/AuthLayout'
import FormMessage from '../components/FormMessage'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { CHECKOUT_REGISTER_ROUTE, REGISTER_ROUTE } from '../constants/routes'
import type { LoginLinkResult } from '../types/auth'
import type { EmailRouteState } from '../types/routeState'
import { isCheckoutFlow } from '../utils/checkoutFlow'
import { returnToFor } from '../utils/returnTo'

type LoginState =
  | { status: 'idle' }
  | { status: 'sending' }
  | (LoginLinkResult & { email: string })

export default function LoginPage() {
  const { pathname, state: locationState } = useLocation()
  const routeState = locationState as EmailRouteState | null
  const [email, setEmail] = useState(routeState?.email ?? '')
  const [state, setState] = useState<LoginState>({ status: 'idle' })
  const registerRoute = isCheckoutFlow(pathname)
    ? CHECKOUT_REGISTER_ROUTE
    : REGISTER_ROUTE

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const submittedEmail = email.trim()
    setState({ status: 'sending' })
    const result = await requestLoginLink(submittedEmail, returnToFor(pathname))
    setState({ ...result, email: submittedEmail })
  }

  const { status } = state

  return (
    <AuthLayout title="Login">
      <form onSubmit={submit}>
        <TextField
          label="Enter your email address to continue"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={
            state.status === 'invalid-email'
              ? (state.message ?? 'Please enter a valid email address.')
              : undefined
          }
        />
        <SubmitButton pending={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Continue'}
        </SubmitButton>
      </form>

      {status === 'sent' && (
        <FormMessage tone="info">
          A login link has been sent to your email address. Please check your
          inbox.
        </FormMessage>
      )}
      {state.status === 'user-not-found' && (
        <FormMessage tone="info">
          Your email address isn’t registered in our system. Please{' '}
          <Link
            to={registerRoute}
            state={{ email: state.email } satisfies EmailRouteState}
            className="text-foreground hover:text-primary-hover underline"
          >
            register
          </Link>{' '}
          to continue.
        </FormMessage>
      )}
      {status === 'rate-limited' && (
        <FormMessage tone="error">
          Too many login attempts. Please try again later.
        </FormMessage>
      )}
      {status === 'failed' && (
        <FormMessage tone="error">
          Something went wrong. Please try again later.
        </FormMessage>
      )}

      <p className="text-foreground-muted mt-8 text-center text-sm">
        New here?{' '}
        <Link
          to={registerRoute}
          className="text-foreground hover:text-primary-hover underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
