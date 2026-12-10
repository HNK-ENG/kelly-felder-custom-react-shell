import { expect, type APIRequestContext } from '@playwright/test'
import { API_URL } from './env'

type Product = { id: string; name: string }

const productIds = new Map<string, string>()

export async function productId(request: APIRequestContext, name: string): Promise<string> {
  if (productIds.size === 0) {
    const categories = await (await request.get(`${API_URL}/api/categories/`)).json()
    for (const category of categories.results as Product[]) {
      for (let page = 1; ; page++) {
        const response = await request.get(`${API_URL}/api/products/`, {
          params: { category: category.id, page, sortBy: 'name', sortOrder: 'asc' },
        })
        if (response.status() === 404) break
        expect(response.ok()).toBeTruthy()
        const body = await response.json()
        for (const product of body.products as Product[]) productIds.set(product.name, product.id)
        if (page >= body.totalPages) break
      }
    }
  }
  const id = productIds.get(name)
  if (!id) throw new Error(`No seeded product named "${name}"`)
  return id
}

export async function loginUrl(
  request: APIRequestContext,
  email: string,
  returnTo: string,
): Promise<string> {
  const response = await request.post(`${API_URL}/api/auth/login/`, {
    data: { email, returnTo },
  })
  expect(response.ok()).toBeTruthy()
  return ((await response.json()) as { loginUrl: string }).loginUrl
}

export async function accountSession(
  request: APIRequestContext,
  email: string,
): Promise<{ token: string; userId: string }> {
  const linkToken = new URL(await loginUrl(request, email, '/')).searchParams.get('token')
  const response = await request.get(`${API_URL}/api/auth/verify/`, {
    params: { token: linkToken ?? '' },
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as { token: string; userId: string }
}

export async function accountToken(request: APIRequestContext, email: string): Promise<string> {
  return (await accountSession(request, email)).token
}

export async function placeOrder(
  request: APIRequestContext,
  email: string,
  items: { productId: string; quantity: number }[],
): Promise<string> {
  const { token, userId } = await accountSession(request, email)
  const response = await request.post(`${API_URL}/api/checkout/`, {
    headers: { Authorization: `Token ${token}` },
    data: {
      user_id: userId,
      items: items.map(({ productId, quantity }) => ({ product_id: productId, quantity })),
    },
  })
  expect(response.status()).toBe(201)
  return ((await response.json()) as { id: string }).id
}

export async function accountCart(
  request: APIRequestContext,
  token: string,
): Promise<{ productId: string; quantity: number }[]> {
  const response = await request.get(`${API_URL}/api/cart/`, {
    headers: { Authorization: `Token ${token}` },
  })
  expect(response.ok()).toBeTruthy()
  return response.json()
}

export async function clearAccountCart(request: APIRequestContext, email: string) {
  const token = await accountToken(request, email)
  for (const { productId } of await accountCart(request, token)) {
    await request.delete(`${API_URL}/api/cart/items/${productId}/`, {
      headers: { Authorization: `Token ${token}` },
    })
  }
  expect(await accountCart(request, token)).toEqual([])
}

// Test-only backend API (ENABLE_TEST_API, test stack only): deletes the
// user's orders and gives the products their stock and sales volume back.
export async function deleteOrders(request: APIRequestContext, email: string) {
  const response = await request.delete(
    `${API_URL}/api/test/users/${encodeURIComponent(email)}/orders/`,
  )
  expect(response.ok()).toBeTruthy()
}

// Test-only backend API: deletes the user with their orders, cart, favourites
// and auth token. A user that doesn't exist (404) is fine.
export async function deleteUser(request: APIRequestContext, email: string) {
  const response = await request.delete(`${API_URL}/api/test/users/${encodeURIComponent(email)}/`)
  expect([204, 404]).toContain(response.status())
}
