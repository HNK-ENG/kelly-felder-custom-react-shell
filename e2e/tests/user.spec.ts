import { expect, test, type Page } from '@playwright/test'
import { deleteOrders, deleteUser, loginUrl, placeOrder, productId } from './api'
import { E2E_USER_EMAIL } from './env'

const LOGIN_PATH = '/30724/login'
const REGISTER_PATH = '/30724/register'
const ACCOUNT_PATH = '/30724/user'

// What seed_test_user stores for the e2e user.
const E2E_USER_DETAILS = {
  'Phone number': '+31600000001',
  'Recovery phone number': '+31600000002',
  Address: 'Teststraat 1, 1011AB NL',
}

const NEW_USER_DETAILS = {
  phone: '+31612345678',
  recoveryPhone: '+31687654321',
  street: 'Registerweg',
  houseNumber: '7',
  postalCode: '3511AB',
  country: 'NL',
}

function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`
}

async function waitForContent(page: Page) {
  await expect(page.locator('.animate-pulse')).toHaveCount(0)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
}

function emailField(page: Page) {
  return page.getByLabel('Enter your email address to continue')
}

async function authCookies(page: Page) {
  const cookies = await page.context().cookies()
  return cookies.filter(({ name }) => name === 'auth-token' || name === 'auth-user-id')
}

function detail(page: Page, label: string) {
  return page.locator('dl > div', { has: page.getByText(label, { exact: true }) }).locator('dd')
}

async function logInInBrowser(page: Page, email: string, returnTo: string) {
  await page.goto(await loginUrl(page.request, email, returnTo))
}

test.describe('login', () => {
  test('the account page sends a guest to the login page', async ({ page }) => {
    await page.goto('/')
    await page.locator(`a[href="${ACCOUNT_PATH}"]`).click()
    await expect(page).toHaveURL(new RegExp(`${LOGIN_PATH}$`))
    await expect(emailField(page)).toBeVisible()
  })

  test('logging in with a login link lands on the landing page', async ({ page }) => {
    await page.goto(LOGIN_PATH)
    await waitForContent(page)
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()
    await expect(page).toHaveScreenshot('login.png', { fullPage: true })

    await emailField(page).fill(E2E_USER_EMAIL)
    const loginResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/auth/login/') && response.request().method() === 'POST',
    )
    await page.getByRole('button', { name: 'Continue' }).click()
    const response = await loginResponse
    expect(response.status()).toBe(200)
    const link = ((await response.json()) as { loginUrl: string }).loginUrl
    await expect(page.getByText(/A login link has been sent to your email address/)).toBeVisible()

    // In production this link is sent to the customer by email; the test
    // takes it from the API response instead.
    await page.goto(link)
    await expect(page).toHaveURL(/\/$/)
    expect((await authCookies(page)).map(({ name }) => name).sort()).toEqual([
      'auth-token',
      'auth-user-id',
    ])

    await page.locator(`a[href="${ACCOUNT_PATH}"]`).click()
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible()

    await page.goto(LOGIN_PATH)
    await expect(page).toHaveURL(/\/$/)
  })

  test('a broken or missing login link is rejected', async ({ page }) => {
    await page.goto(`${LOGIN_PATH}/verify?token=broken`)
    await waitForContent(page)
    await expect(page.getByRole('heading', { name: 'This login link is not valid' })).toBeVisible()
    await expect(page.getByText('It may have expired or already been used.')).toBeVisible()
    await expect(page).toHaveScreenshot('login-link-invalid.png', { fullPage: true })
    expect(await authCookies(page)).toEqual([])

    await page.goto(`${LOGIN_PATH}/verify`)
    await expect(page.getByRole('heading', { name: 'This login link is not valid' })).toBeVisible()

    await page.getByRole('link', { name: 'Request a new login link' }).click()
    await expect(page).toHaveURL(new RegExp(`${LOGIN_PATH}$`))
  })

  test('an unknown email is sent to the register page', async ({ page }) => {
    await page.goto(LOGIN_PATH)
    await emailField(page).fill(uniqueEmail('unknown'))
    await page.getByRole('button', { name: 'Continue' }).click()

    const notRegistered = page.getByText(/isn’t registered in our system/)
    await expect(notRegistered).toBeVisible()
    await expect(notRegistered.getByRole('link', { name: 'register' })).toHaveAttribute(
      'href',
      REGISTER_PATH,
    )
  })

  test('an invalid email is refused', async ({ page }) => {
    await page.goto(LOGIN_PATH)
    let requests = 0
    page.on('request', (request) => {
      if (request.url().endsWith('/api/auth/login/')) requests++
    })

    await emailField(page).fill('not-an-email')
    await page.getByRole('button', { name: 'Continue' }).click()
    expect(await emailField(page).evaluate((input: HTMLInputElement) => input.validity.valid)).toBe(
      false,
    )
    expect(requests).toBe(0)

    await emailField(page).fill('someone@nodomain')
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(emailField(page)).toHaveAttribute('aria-invalid', 'true')
    expect(requests).toBe(1)
  })

  test('a login link never leads to another site', async ({ page, baseURL }) => {
    for (const returnTo of ['//evil.example.com', 'https://evil.example.com/steal']) {
      await page.context().clearCookies()
      await logInInBrowser(page, E2E_USER_EMAIL, returnTo)
      await expect(page).toHaveURL(`${baseURL}/`)
    }
  })
})

test.describe('registration', () => {
  const createdEmails: string[] = []

  test.afterEach(async ({ request }) => {
    while (createdEmails.length) await deleteUser(request, createdEmails.pop()!)
  })

  test('a new customer registers and sees their details', async ({ page }) => {
    const email = uniqueEmail('new-user')
    createdEmails.push(email)

    await page.goto(LOGIN_PATH)
    await page.getByRole('link', { name: 'Create an account' }).click()
    await expect(page).toHaveURL(new RegExp(`${REGISTER_PATH}$`))
    await expect(page.getByRole('heading', { name: 'Register' })).toBeVisible()

    await page.getByLabel('Email address').fill(email)
    await page.getByLabel('Phone number', { exact: true }).fill(NEW_USER_DETAILS.phone)
    await page.getByLabel('Recovery phone number (optional)').fill(NEW_USER_DETAILS.recoveryPhone)
    await page.getByLabel('Street name').fill(NEW_USER_DETAILS.street)
    await page.getByLabel('House number').fill(NEW_USER_DETAILS.houseNumber)
    await page.getByLabel('Postal code').fill(NEW_USER_DETAILS.postalCode)
    await page.getByLabel('Country').fill(NEW_USER_DETAILS.country)

    const signupResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/auth/signup/') && response.request().method() === 'POST',
    )
    await page.getByRole('button', { name: 'Register' }).click()
    const response = await signupResponse
    expect(response.status()).toBe(201)
    const link = ((await response.json()) as { loginUrl: string }).loginUrl
    await expect(page.getByText(/Your account has been created/)).toBeVisible()

    // In production this link is sent to the customer by email; the test
    // takes it from the API response instead.
    await page.goto(link)
    await expect(page).toHaveURL(/\/$/)

    await page.locator(`a[href="${ACCOUNT_PATH}"]`).click()
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible()
    await expect(detail(page, 'Email')).toHaveText(email)
    await expect(detail(page, 'Phone number')).toHaveText(NEW_USER_DETAILS.phone)
    await expect(detail(page, 'Recovery phone number')).toHaveText(NEW_USER_DETAILS.recoveryPhone)
    await expect(detail(page, 'Address')).toHaveText(
      `${NEW_USER_DETAILS.street} ${NEW_USER_DETAILS.houseNumber}, ${NEW_USER_DETAILS.postalCode} ${NEW_USER_DETAILS.country}`,
    )
    await expect(page.getByText("You haven't placed an order yet.")).toBeVisible()
  })

  test('an email that is already registered is refused', async ({ page }) => {
    await page.goto(REGISTER_PATH)
    await page.getByLabel('Email address').fill(E2E_USER_EMAIL)
    await page.getByLabel('Phone number', { exact: true }).fill(NEW_USER_DETAILS.phone)
    await page.getByLabel('Street name').fill(NEW_USER_DETAILS.street)
    await page.getByLabel('House number').fill(NEW_USER_DETAILS.houseNumber)
    await page.getByLabel('Postal code').fill(NEW_USER_DETAILS.postalCode)
    await page.getByLabel('Country').fill(NEW_USER_DETAILS.country)
    await page.getByRole('button', { name: 'Register' }).click()

    await expect(page.getByLabel('Email address')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByText(/with this email already exists/i)).toBeVisible()
    await expect(page.getByText('Please check the highlighted fields.')).toBeVisible()
  })

  test('the form does not submit with required fields missing', async ({ page }) => {
    await page.goto(REGISTER_PATH)
    let requests = 0
    page.on('request', (request) => {
      if (request.url().endsWith('/api/auth/signup/')) requests++
    })

    await page.getByRole('button', { name: 'Register' }).click()
    expect(
      await page
        .getByLabel('Email address')
        .evaluate((input: HTMLInputElement) => input.validity.valueMissing),
    ).toBe(true)
    expect(requests).toBe(0)
    await expect(page).toHaveURL(new RegExp(`${REGISTER_PATH}$`))
  })
})

test.describe('account details', () => {
  test.beforeEach(async ({ request }) => {
    await deleteOrders(request, E2E_USER_EMAIL)
  })

  test.afterEach(async ({ request }) => {
    await deleteOrders(request, E2E_USER_EMAIL)
  })

  test('shows the seeded details and no orders', async ({ page }) => {
    await logInInBrowser(page, E2E_USER_EMAIL, ACCOUNT_PATH)
    await expect(page).toHaveURL(new RegExp(`${ACCOUNT_PATH}$`))
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible()

    await expect(detail(page, 'Email')).toHaveText(E2E_USER_EMAIL)
    for (const [label, value] of Object.entries(E2E_USER_DETAILS)) {
      await expect(detail(page, label)).toHaveText(value)
    }
    await expect(detail(page, 'Member since')).not.toHaveText('—')
    await expect(page.getByRole('heading', { name: 'Orders', exact: true })).toBeVisible()
    await expect(page.getByText("You haven't placed an order yet.")).toBeVisible()
  })

  test('lists an order the customer placed', async ({ page, request }) => {
    const orderId = await placeOrder(request, E2E_USER_EMAIL, [
      { productId: await productId(request, 'Light Wash Jeans'), quantity: 1 },
    ])

    await logInInBrowser(page, E2E_USER_EMAIL, ACCOUNT_PATH)
    await expect(page.getByRole('heading', { name: 'Orders (1)' })).toBeVisible()
    const order = page.getByRole('listitem').filter({ hasText: orderId })
    await expect(order).toContainText('Light Wash Jeans')
    await expect(order).toContainText('1 × 45,99 €')
    await expect(order).toContainText('completed')
    await waitForContent(page)

    await expect(page).toHaveScreenshot('account.png', {
      fullPage: true,
      mask: [
        detail(page, 'Member since'),
        order.locator('p.font-mono'),
        order.locator('.text-right p').first(),
      ],
    })
  })

  test('logging out ends the session', async ({ page }) => {
    await logInInBrowser(page, E2E_USER_EMAIL, ACCOUNT_PATH)
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible()

    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/$/)
    expect(await authCookies(page)).toEqual([])

    await page.goto(ACCOUNT_PATH)
    await expect(page).toHaveURL(new RegExp(`${LOGIN_PATH}$`))
  })

  test('an invalid session is dropped and sent to login', async ({ page, baseURL }) => {
    await page.context().addCookies([
      { name: 'auth-token', value: 'not-a-real-token', url: baseURL! },
      { name: 'auth-user-id', value: '00000000-0000-4000-8000-000000000000', url: baseURL! },
    ])

    await page.goto(ACCOUNT_PATH)
    await expect(page).toHaveURL(new RegExp(`${LOGIN_PATH}$`))
    expect(await authCookies(page)).toEqual([])
  })
})
