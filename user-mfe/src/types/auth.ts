export type Registration = {
  email: string
  phoneNumber: string
  recoveryPhoneNumber: string // optional, may be ''
  streetName: string
  houseNumber: string
  postalCode: string
  country: string
}

export type LoginLinkResult =
  | { status: 'sent' } // 200
  | { status: 'user-not-found' } // 404
  | { status: 'invalid-email'; message?: string } // 400
  | { status: 'rate-limited' } // 429
  | { status: 'failed' } // any other code, or no response

export type AuthSession = {
  token: string // long-lived; send as 'Authorization: Token <token>'
  userId: string
  email: string
}

export type StoredAuthSession = Pick<AuthSession, 'token' | 'userId'>
