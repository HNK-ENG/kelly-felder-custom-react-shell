import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  accountCart,
  accountToken,
  clearAccountCart,
  deleteOrders,
  deleteUser,
  productId,
} from './api'
import { E2E_USER_EMAIL } from './env'

const CART_PATH = '/30723/cart'

const DISTRESSED = { name: 'Distressed Denim Jeans', price: '53,99 €' }
const STRAIGHT = { name: 'Straight Leg Jeans', price: '52,99 €' }
const TODDLER = { name: 'Toddler Stretch Jeans', price: '19,99 €' }
const KIDS_STRAIGHT = { name: 'Kids Straight Leg Jeans', price: '21,99 €' }

type CartLine = { name: string; quantity: number }

async function waitForContent(page: Page) {
  await expect(page.locator('.animate-pulse')).toHaveCount(0)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
}

function cartBadge(page: Page) {
  return page.locator(`a[href="${CART_PATH}"] span.bg-notification`)
}

function cartLine(page: Page, name: string) {
  return page.getByRole('listitem').filter({ has: page.getByRole('link', { name, exact: true }) })
}

function lineQuantity(page: Page, name: string) {
  return cartLine(page, name).locator('[aria-label^="Quantity "]')
}

function mountedMfes(page: Page) {
  return page.locator('section[data-mfe]')
}

async function addToCart(page: Page, request: APIRequestContext, name: string, times: number) {
  await page.goto(`/30722/p/${await productId(request, name)}`)
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
  const add = page.getByRole('button', { name: /add to shopping bag/i })
  for (let click = 1; click <= times; click++) {
    const before = Number((await cartBadge(page).count()) ? await cartBadge(page).textContent() : 0)
    await add.click()
    await expect(cartBadge(page)).toHaveText(String(before + 1))
  }
}

async function openCart(page: Page) {
  await page.goto(CART_PATH)
  await waitForContent(page)
}

async function expectCart(page: Page, lines: CartLine[]) {
  await expect(page.locator('main li a[href^="/30722/p/"]:not([tabindex="-1"])')).toHaveText(
    lines.map(({ name }) => name),
  )
  for (const { name, quantity } of lines) {
    await expect(lineQuantity(page, name)).toHaveText(String(quantity))
  }
  const items = lines.reduce((sum, { quantity }) => sum + quantity, 0)
  await expect(cartBadge(page)).toHaveText(String(items))
  await expect(page.getByText(`${items} ${items === 1 ? 'item' : 'items'}`)).toBeVisible()
}

async function proceedToCheckoutAsGuest(page: Page) {
  await page.getByRole('button', { name: 'Proceed to checkout' }).click()
  await expect(page).toHaveURL(/\/30723\/checkout\/login$/)
  await waitForContent(page)
  await expect(mountedMfes(page)).toHaveCount(3)
  await expect(page.locator('section[data-mfe="cart"]')).toContainText(
    'Please log in before proceeding to checkout.',
  )
  await expect(page.locator('section[data-mfe="user"]').getByLabel('Enter your email address to continue')).toBeVisible()
}

function emailField(page: Page) {
  return page.getByLabel('Enter your email address to continue')
}

async function placeOrder(page: Page) {
  await page.getByRole('button', { name: 'Proceed to checkout' }).click()
  await expect(page).toHaveURL(/\/30723\/checkout\/success$/)
  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible()
  await expect(page.getByText(/^Order ID:/)).toBeVisible()
  await expect(cartBadge(page)).toHaveCount(0)
}

function orderId(page: Page) {
  return page.locator('p', { hasText: 'Order ID:' }).locator('span')
}

test.describe('checkout as an existing customer', () => {
  test.beforeEach(async ({ request }) => {
    await clearAccountCart(request, E2E_USER_EMAIL)
    await deleteOrders(request, E2E_USER_EMAIL)
  })

  test.afterEach(async ({ request }) => {
    await clearAccountCart(request, E2E_USER_EMAIL)
    await deleteOrders(request, E2E_USER_EMAIL)
  })

  test('a guest builds a cart, logs in at checkout and places the order', async ({
    page,
    request,
  }) => {
    const guestCart: CartLine[] = [
      { name: DISTRESSED.name, quantity: 1 },
      { name: STRAIGHT.name, quantity: 2 },
    ]

    await test.step('adding to the bag twice gives quantity 2', async () => {
      await addToCart(page, request, DISTRESSED.name, 2)
      await openCart(page)
      await expectCart(page, [{ name: DISTRESSED.name, quantity: 2 }])
      await expect(cartLine(page, DISTRESSED.name)).toContainText('107,98 €')
    })

    await test.step('a second product adds a second line', async () => {
      await addToCart(page, request, STRAIGHT.name, 1)
      await openCart(page)
      await expectCart(page, [
        { name: DISTRESSED.name, quantity: 2 },
        { name: STRAIGHT.name, quantity: 1 },
      ])
    })

    await test.step('increase and decrease change the quantities', async () => {
      await cartLine(page, STRAIGHT.name)
        .getByRole('button', { name: `Increase quantity of ${STRAIGHT.name}` })
        .click()
      await expect(lineQuantity(page, STRAIGHT.name)).toHaveText('2')
      await expect(cartLine(page, STRAIGHT.name)).toContainText('105,98 €')

      await cartLine(page, DISTRESSED.name)
        .getByRole('button', { name: `Decrease quantity of ${DISTRESSED.name}` })
        .click()
      await expect(lineQuantity(page, DISTRESSED.name)).toHaveText('1')
      await expect(cartLine(page, DISTRESSED.name)).toContainText(DISTRESSED.price)

      await expectCart(page, guestCart)
    })

    await test.step('the guest cart, with recommendations from product-mfe', async () => {
      await page.reload()
      await waitForContent(page)
      await expectCart(page, guestCart)
      await expect(page.locator('section[data-mfe="cart"]')).toBeVisible()
      await expect(page.locator('section[data-mfe="product"]')).toBeVisible()
      await expect(page).toHaveScreenshot('cart.png', { fullPage: true })
    })

    await test.step('checkout asks a guest to log in', async () => {
      await proceedToCheckoutAsGuest(page)
      await expect(page).toHaveScreenshot('checkout-login.png', { fullPage: true })
    })

    let loginLink = ''
    await test.step('a known email gets a login link', async () => {
      await emailField(page).fill(E2E_USER_EMAIL)
      const loginResponse = page.waitForResponse(
        (response) =>
          response.url().endsWith('/api/auth/login/') && response.request().method() === 'POST',
      )
      await page.getByRole('button', { name: 'Continue' }).click()
      const response = await loginResponse
      expect(response.status()).toBe(200)
      loginLink = ((await response.json()) as { loginUrl: string }).loginUrl
      await expect(page.getByText(/A login link has been sent to your email address/)).toBeVisible()
      await expect(page).toHaveScreenshot('checkout-login-link-sent.png', { fullPage: true })
    })

    await test.step('the login link returns to the same cart', async () => {
      // In production this link is sent to the customer by email; the test
      // takes it from the API response instead.
      await page.goto(loginLink)
      await expect(page).toHaveURL(new RegExp(`${CART_PATH}$`))
      await waitForContent(page)
      await expectCart(page, guestCart)
      expect(await page.evaluate(() => localStorage.getItem('cart-list'))).toBeNull()
    })

    await test.step('placing the order shows the success page and empties the cart', async () => {
      await placeOrder(page)
      await expect(page).toHaveScreenshot('checkout-success.png', {
        fullPage: true,
        mask: [orderId(page)],
      })
      const token = await accountToken(request, E2E_USER_EMAIL)
      expect(await accountCart(request, token)).toEqual([])
    })
  })
})

test.describe('checkout as a new customer', () => {
  const newEmail = `new-customer-${Date.now()}@example.com`

  test.afterEach(async ({ request }) => {
    await deleteUser(request, newEmail)
  })

  test('a guest registers at checkout and places the order', async ({ page, request }) => {
    const guestCart: CartLine[] = [
      { name: TODDLER.name, quantity: 1 },
      { name: KIDS_STRAIGHT.name, quantity: 1 },
    ]

    await test.step('a guest fills the cart', async () => {
      await addToCart(page, request, TODDLER.name, 1)
      await addToCart(page, request, KIDS_STRAIGHT.name, 1)
      await openCart(page)
      await expectCart(page, guestCart)
    })

    await test.step('an unknown email is asked to register', async () => {
      await proceedToCheckoutAsGuest(page)
      await emailField(page).fill(newEmail)
      await page.getByRole('button', { name: 'Continue' }).click()
      const notRegistered = page.getByText(/isn’t registered in our system/)
      await expect(notRegistered).toBeVisible()
      await expect(page).toHaveScreenshot('checkout-not-registered.png', {
        fullPage: true,
        mask: [emailField(page)],
      })
      await notRegistered.getByRole('link', { name: 'register' }).click()
    })

    let loginLink = ''
    await test.step('registering sends a login link', async () => {
      await expect(page).toHaveURL(/\/30723\/checkout\/register$/)
      await waitForContent(page)
      await expect(page.getByLabel('Email address')).toHaveValue(newEmail)
      await page.getByLabel('Phone number', { exact: true }).fill('+31612345678')
      await page.getByLabel('Street name').fill('Teststraat')
      await page.getByLabel('House number').fill('12')
      await page.getByLabel('Postal code').fill('1011AB')
      const country = page.getByLabel('Country')
      if ((await country.evaluate((element) => element.tagName)) === 'SELECT') {
        await country.selectOption({ index: 1 })
      } else {
        await country.fill('NL')
      }
      await expect(page).toHaveScreenshot('checkout-register.png', {
        fullPage: true,
        mask: [page.getByLabel('Email address')],
      })

      const signupResponse = page.waitForResponse(
        (response) =>
          response.url().endsWith('/api/auth/signup/') && response.request().method() === 'POST',
      )
      await page.getByRole('button', { name: 'Register' }).click()
      const response = await signupResponse
      expect(response.status()).toBe(201)
      loginLink = ((await response.json()) as { loginUrl: string }).loginUrl
      await expect(page.getByText(/Your account has been created/)).toBeVisible()
      await expect(page).toHaveScreenshot('checkout-account-created.png', { fullPage: true })
    })

    await test.step('the login link returns to the same cart', async () => {
      // In production this link is sent to the customer by email; the test
      // takes it from the API response instead.
      await page.goto(loginLink)
      await expect(page).toHaveURL(new RegExp(`${CART_PATH}$`))
      await waitForContent(page)
      await expectCart(page, guestCart)
      expect(await page.evaluate(() => localStorage.getItem('cart-list'))).toBeNull()
    })

    await test.step('placing the order shows the success page', async () => {
      await placeOrder(page)
    })
  })
})
