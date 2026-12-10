export type UserDetails = {
  id: string
  email: string
  phoneNumber: string
  recoveryPhoneNumber: string // optional at signup, '' when not given
  streetName: string
  houseNumber: string
  postalCode: string
  country: string
  dateJoined: string // ISO 8601
}
