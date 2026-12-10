import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { API_URL, E2E_USER_EMAIL } from './env'

const PRODUCT_LINK = 'h3 a[href^="/30722/p/"]'
const FAVORITES_PATH = '/30722/fav'

const WIDE_LEG = 'Wide Leg Jeans'
const MOM = 'Mom Jeans'

let productIds: Map<string, string> | null = null

async function productId(request: APIRequestContext, name: string): Promise<string> {
  if (!productIds) {
    const categories = await (await request.get(`${API_URL}/api/categories/`)).json()
    const damen = categories.results.find((category: { name: string }) => category.name === 'Damen')
    productIds = new Map()
    for (let page = 1; ; page++) {
      const response = await request.get(
        `${API_URL}/api/products/?category=${damen.id}&page=${page}`,
      )
      const body = await response.json()
      for (const product of body.products) productIds.set(product.name, product.id)
      if (page >= body.totalPages) break
    }
  }
  const id = productIds.get(name)
  if (!id) throw new Error(`No seeded product named "${name}"`)
  return id
}

async function waitForContent(page: Page) {
  await expect(page.locator('.animate-pulse')).toHaveCount(0)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
}

function badge(page: Page) {
  return page.locator(`a[href="${FAVORITES_PATH}"] span.bg-notification`)
}

function productHeart(page: Page) {
  return page.locator('div:has(> h1)').getByRole('button', { name: 'Save to favorites' })
}

function cardHeart(page: Page, name: string) {
  return page
    .locator('div.group', { has: page.getByRole('link', { name, exact: true }) })
    .getByRole('button', { name: 'Save to favorites' })
}

function favoriteNames(page: Page) {
  return page.locator(PRODUCT_LINK)
}

async function openProduct(page: Page, request: APIRequestContext, name: string) {
  await page.goto(`/30722/p/${await productId(request, name)}`)
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
  await waitForContent(page)
}

async function heartProduct(page: Page, request: APIRequestContext, name: string) {
  await openProduct(page, request, name)
  await productHeart(page).click()
  await expect(productHeart(page)).toHaveAttribute('aria-pressed', 'true')
}

async function openFavorites(page: Page) {
  await page.goto(FAVORITES_PATH)
  await waitForContent(page)
}

function storedFavorites(page: Page) {
  return page.evaluate(() => localStorage.getItem('fav-list'))
}

async function loginUrl(request: APIRequestContext, returnTo: string): Promise<string> {
  const response = await request.post(`${API_URL}/api/auth/login/`, {
    data: { email: E2E_USER_EMAIL, returnTo },
  })
  expect(response.ok()).toBeTruthy()
  return ((await response.json()) as { loginUrl: string }).loginUrl
}

async function accountToken(request: APIRequestContext): Promise<string> {
  const linkToken = new URL(await loginUrl(request, '/')).searchParams.get('token')
  const response = await request.get(`${API_URL}/api/auth/verify/`, {
    params: { token: linkToken ?? '' },
  })
  expect(response.ok()).toBeTruthy()
  return ((await response.json()) as { token: string }).token
}

async function accountFavoriteIds(request: APIRequestContext, token: string): Promise<string[]> {
  const response = await request.get(`${API_URL}/api/favorites/`, {
    headers: { Authorization: `Token ${token}` },
  })
  expect(response.ok()).toBeTruthy()
  return ((await response.json()) as { id: string }[]).map(({ id }) => id)
}

async function removeAccountFavorites(request: APIRequestContext) {
  const token = await accountToken(request)
  for (const id of await accountFavoriteIds(request, token)) {
    const response = await request.delete(`${API_URL}/api/favorites/${id}/`, {
      headers: { Authorization: `Token ${token}` },
    })
    expect(response.ok()).toBeTruthy()
  }
  expect(await accountFavoriteIds(request, token)).toEqual([])
}

test.describe('guest favourites', () => {
  test('a heart fills, the badge goes up, the product is on the Favourites page', async ({
    page,
    request,
  }) => {
    await openProduct(page, request, WIDE_LEG)
    await expect(productHeart(page)).toHaveAttribute('aria-pressed', 'false')
    await expect(badge(page)).toHaveCount(0)

    await productHeart(page).click()
    await expect(productHeart(page)).toHaveAttribute('aria-pressed', 'true')
    await expect(badge(page)).toHaveText('1')

    await openFavorites(page)
    await expect(favoriteNames(page)).toHaveText([WIDE_LEG])
    await expect(page.getByText('1 products')).toBeVisible()
  })

  test('un-hearting on the Favourites page hides the card', async ({ page, request }) => {
    await heartProduct(page, request, WIDE_LEG)
    await heartProduct(page, request, MOM)
    await expect(badge(page)).toHaveText('2')

    await openFavorites(page)
    await expect(favoriteNames(page)).toHaveCount(2)

    await cardHeart(page, MOM).click()
    await expect(favoriteNames(page)).toHaveText([WIDE_LEG])
    await expect(badge(page)).toHaveText('1')

    await page.reload()
    await waitForContent(page)
    await expect(favoriteNames(page)).toHaveText([WIDE_LEG])
  })

  test('favourites survive a reload', async ({ page, request }) => {
    await heartProduct(page, request, WIDE_LEG)

    await page.reload()
    await waitForContent(page)
    await expect(productHeart(page)).toHaveAttribute('aria-pressed', 'true')
    await expect(badge(page)).toHaveText('1')

    await openFavorites(page)
    await expect(favoriteNames(page)).toHaveText([WIDE_LEG])
  })

  test('favourites sync across tabs', async ({ context, page, request }) => {
    const otherTab = await context.newPage()
    await openProduct(page, request, WIDE_LEG)
    await openProduct(otherTab, request, WIDE_LEG)

    await productHeart(page).click()
    await expect(productHeart(otherTab)).toHaveAttribute('aria-pressed', 'true')
    await expect(badge(otherTab)).toHaveText('1')

    await productHeart(otherTab).click()
    await expect(productHeart(page)).toHaveAttribute('aria-pressed', 'false')
    await expect(badge(page)).toHaveCount(0)
  })
})

test.describe('favourites at login', () => {
  test.beforeEach(async ({ request }) => {
    await removeAccountFavorites(request)
  })

  test.afterEach(async ({ request }) => {
    await removeAccountFavorites(request)
  })

  test('a guest\'s favourites move to the account and leave localStorage', async ({
    page,
    request,
  }) => {
    await heartProduct(page, request, WIDE_LEG)
    await heartProduct(page, request, MOM)
    expect(JSON.parse((await storedFavorites(page)) ?? '[]')).toHaveLength(2)

    await page.goto(await loginUrl(request, FAVORITES_PATH))
    await expect(page).toHaveURL(new RegExp(`${FAVORITES_PATH}$`))
    await waitForContent(page)

    expect(await storedFavorites(page)).toBeNull()

    await expect(favoriteNames(page)).toHaveText([MOM, WIDE_LEG])
    for (const name of [WIDE_LEG, MOM]) {
      await expect(cardHeart(page, name)).toHaveAttribute('aria-pressed', 'true')
    }
    await expect(badge(page)).toHaveText('2')

    const cookies = await page.context().cookies()
    const token = cookies.find(({ name }) => name === 'auth-token')?.value
    expect(token).toBeTruthy()
    expect((await accountFavoriteIds(request, decodeURIComponent(token!))).sort()).toEqual(
      [await productId(request, WIDE_LEG), await productId(request, MOM)].sort(),
    )

    await expect(page).toHaveScreenshot('favourites-logged-in.png', { fullPage: true })
  })
})
