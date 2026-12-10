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
  authToken?: string // sent as 'Authorization: Token <token>'
}

async function request<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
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

  if (response.status === 204) return undefined as T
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

export function apiPatch<T>(
  path: string,
  body: unknown,
  options: RequestOptions = {},
): Promise<T> {
  return request<T>('PATCH', path, body, options)
}

export function apiDelete(
  path: string,
  options: RequestOptions = {},
): Promise<void> {
  return request<void>('DELETE', path, undefined, options)
}

export function isSessionExpiredError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function errorMessage(error: unknown): string | null {
  if (!(error instanceof ApiError)) return null
  const { body } = error
  if (typeof body === 'object' && body !== null && 'message' in body) {
    return typeof body.message === 'string' ? body.message : null
  }
  return null
}
