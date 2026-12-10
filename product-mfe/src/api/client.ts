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

type QueryParams = Record<string, string | number | undefined>

type RequestOptions = {
  params?: QueryParams
  signal?: AbortSignal
  authToken?: string
}

async function request(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body: unknown,
  { params, signal, authToken }: RequestOptions,
): Promise<Response> {
  const url = new URL(`${API_BASE_URL}${path}`)
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }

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

  return response
}

export async function apiGet<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await request('GET', path, undefined, options)
  return (await response.json()) as T
}

export async function apiPost<T>(
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const response = await request('POST', path, body, options)
  return (await response.json()) as T
}

export async function apiDelete(
  path: string,
  options: RequestOptions = {},
): Promise<void> {
  await request('DELETE', path, undefined, options)
}

export function isSessionExpiredError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}
