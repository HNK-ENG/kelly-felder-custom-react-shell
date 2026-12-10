const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

export async function apiGet<T>(
  path: string,
  signal?: AbortSignal,
  authToken?: string, // sent as 'Authorization: Token <token>'
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      'VITE_API_BASE_URL is not set. Define it in .env or the build environment.',
    )
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(authToken && { Authorization: `Token ${authToken}` }),
    },
    signal,
  })
  if (!response.ok) {
    throw new Error(`GET ${path} failed with status ${response.status}`)
  }

  return (await response.json()) as T
}
