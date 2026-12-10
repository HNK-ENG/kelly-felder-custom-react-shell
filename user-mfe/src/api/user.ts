import { apiGet } from './client'
import type { StoredAuthSession } from '../types/auth'
import type { UserDetails } from '../types/user'

export async function fetchUserDetails(
  { token, userId }: StoredAuthSession,
  signal?: AbortSignal,
): Promise<UserDetails> {
  return apiGet<UserDetails>(
    `/api/users/?userId=${encodeURIComponent(userId)}`,
    { authToken: token, signal },
  )
}
