import { expect, test, type Page } from '@playwright/test'
import { CART_MFE_URL, USER_MFE_URL } from './env'

async function takeDown(page: Page, remoteUrl: string) {
  await page.route(`${remoteUrl}/**`, (route) => route.abort('connectionrefused'))
}

async function bringBack(page: Page, remoteUrl: string) {
  await page.unroute(`${remoteUrl}/**`)
}

function section(page: Page, mfe: string) {
  return page.locator(`section[data-mfe="${mfe}"]`)
}

async function waitForContent(page: Page) {
  await expect(page.locator('.animate-pulse')).toHaveCount(0)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
}

test.describe('a remote that fails', () => {
  test('only breaks its own section', async ({ page }) => {
    await takeDown(page, USER_MFE_URL)
    await page.goto('/30723/checkout/login')
    await waitForContent(page)

    await expect(page.getByRole('navigation', { name: 'Account' })).toBeVisible()
    await expect(section(page, 'cart')).toContainText('Please log in before proceeding to checkout.')
    await expect(section(page, 'user').getByRole('alert')).toContainText("We couldn't load the sign-in form")
    await expect(section(page, 'user').getByRole('button', { name: 'Try again' })).toBeVisible()
    await expect(section(page, 'product').getByRole('alert')).toHaveCount(0)
    await expect(page.locator('footer')).toBeVisible()

    await expect(page).toHaveScreenshot('mfe-unavailable.png', { fullPage: true })
  })

  test('loads on Try again once its server is back', async ({ page }) => {
    await takeDown(page, USER_MFE_URL)
    await page.goto('/30724/login')
    const user = section(page, 'user')
    await expect(user.getByRole('alert')).toContainText("We couldn't load your account")

    await user.getByRole('button', { name: 'Try again' }).click()
    await expect(user.getByRole('alert')).toContainText("We couldn't load your account")

    await bringBack(page, USER_MFE_URL)
    await user.getByRole('button', { name: 'Try again' }).click()
    await expect(user.getByLabel('Enter your email address to continue')).toBeVisible()
    await expect(user.getByRole('alert')).toHaveCount(0)
  })

  test('loads again after navigating once its server is back', async ({ page }) => {
    await takeDown(page, USER_MFE_URL)
    await page.goto('/30724/login')
    await expect(section(page, 'user').getByRole('alert')).toContainText("We couldn't load your account")

    await bringBack(page, USER_MFE_URL)
    await page.getByRole('link', { name: 'Account' }).click()
    await expect(section(page, 'user').getByLabel('Enter your email address to continue')).toBeVisible()
    await expect(section(page, 'user').getByRole('alert')).toHaveCount(0)
  })

  test('that crashes while rendering shows its own message', async ({ page }) => {
    await page.route(`${CART_MFE_URL}/assets/App-*.js`, (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: 'export default function App() { throw new Error("Test crash") }',
      }),
    )
    await page.goto('/30723/cart')

    await expect(section(page, 'cart').getByRole('alert')).toContainText(
      'Something went wrong with your shopping bag',
    )
    await expect(page.getByRole('navigation', { name: 'Account' })).toBeVisible()
    await expect(section(page, 'product').getByRole('alert')).toHaveCount(0)
  })
})
