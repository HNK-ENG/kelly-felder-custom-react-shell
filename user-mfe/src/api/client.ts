const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

if (!API_BASE_URL) {
  throw new Error(
    'VITE_API_BASE_URL is not set. Define it in .env or the build environment.',
  )
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type RequestOptions = {
  signal?: AbortSignal
  authToken?: string
}

async function request<T>(
  method: 'GET' | 'POST',
  path: string,
  body: unknown,
  { signal, authToken }: RequestOptions,
): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`)

  const response = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(authToken && { Authorization: `Token ${authToken}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  })

  if (!response.ok) {
    const errorBody: unknown = await response.json().catch(() => null)
    throw new ApiError(
      `${method} ${url.pathname} failed with status ${response.status}`,
      response.status,
      errorBody,
    )
  }

  return (await response.json()) as T
}

export function apiGet<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return request<T>('GET', path, undefined, options)
}

export function apiPost<T>(
  path: string,
  body: unknown,
  options: RequestOptions = {},
): Promise<T> {
  return request<T>('POST', path, body, options)
}
