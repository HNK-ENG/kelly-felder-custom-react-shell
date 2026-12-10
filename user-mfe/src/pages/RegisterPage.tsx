import { useState, type SubmitEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { errorMessage, fieldErrors, register } from '../api/auth'
import AuthLayout from '../components/AuthLayout'
import FormMessage from '../components/FormMessage'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { CHECKOUT_LOGIN_ROUTE, LOGIN_ROUTE } from '../constants/routes'
import type { Registration } from '../types/auth'
import type { EmailRouteState } from '../types/routeState'
import { isCheckoutFlow } from '../utils/checkoutFlow'
import { returnToFor } from '../utils/returnTo'

type RegisterState =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'sent' }
  | {
      status: 'error'
      message: string
      fields: Partial<Record<keyof Registration, string>>
    }

export default function RegisterPage() {
  const { pathname, state: locationState } = useLocation()
  const routeState = locationState as EmailRouteState | null
  const [form, setForm] = useState<Registration>(() => ({
    email: routeState?.email ?? '',
    phoneNumber: '',
    recoveryPhoneNumber: '',
    streetName: '',
    houseNumber: '',
    postalCode: '',
    country: '',
  }))
  const [state, setState] = useState<RegisterState>({ status: 'idle' })
  const loginRoute = isCheckoutFlow(pathname)
    ? CHECKOUT_LOGIN_ROUTE
    : LOGIN_ROUTE

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setState({ status: 'sending' })
    const trimmed = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()]),
    ) as Registration
    try {
      await register(trimmed, returnToFor(pathname))
      setState({ status: 'sent' })
    } catch (error) {
      const fields = fieldErrors(error)
      setState({
        status: 'error',
        fields,
        message:
          Object.keys(fields).length > 0
            ? 'Please check the highlighted fields.'
            : (errorMessage(error) ??
              'Something went wrong. Please try again later.'),
      })
    }
  }

  if (state.status === 'sent') {
    return (
      <AuthLayout title="Register">
        <FormMessage tone="info">
          Your account has been created. A login link has been sent to your
          email address. Please check your inbox.
        </FormMessage>
      </AuthLayout>
    )
  }

  const errors = state.status === 'error' ? state.fields : {}
  const field = (name: keyof Registration) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [name]: event.target.value })),
  })

  return (
    <AuthLayout title="Register">
      <form onSubmit={submit} className="space-y-5">
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          required
          {...field('email')}
        />
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          required
          maxLength={20}
          {...field('phoneNumber')}
        />
        <TextField
          label="Recovery phone number (optional)"
          type="tel"
          maxLength={20}
          {...field('recoveryPhoneNumber')}
        />
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <TextField
              label="Street name"
              autoComplete="address-line1"
              required
              maxLength={255}
              {...field('streetName')}
            />
          </div>
          <TextField
            label="House number"
            required
            maxLength={20}
            {...field('houseNumber')}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Postal code"
            autoComplete="postal-code"
            required
            maxLength={20}
            {...field('postalCode')}
          />
          <TextField
            label="Country"
            autoComplete="country-name"
            required
            maxLength={100}
            {...field('country')}
          />
        </div>
        <SubmitButton pending={state.status === 'sending'}>
          {state.status === 'sending' ? 'Creating account…' : 'Register'}
        </SubmitButton>
      </form>

      {state.status === 'error' && (
        <FormMessage tone="error">{state.message}</FormMessage>
      )}

      <p className="text-foreground-muted mt-8 text-center text-sm">
        Already have an account?{' '}
        <Link
          to={loginRoute}
          state={{ email: form.email.trim() } satisfies EmailRouteState}
          className="text-foreground hover:text-primary-hover underline"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
