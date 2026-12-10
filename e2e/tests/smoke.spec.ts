import { expect, test } from '@playwright/test'
import { API_URL, E2E_USER_EMAIL } from './env'

test('the shell loads with its navbar', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('a[href="/30723/cart"]').first()).toBeVisible()
})

test('the test user can log in with a login link', async ({ page, request }) => {
  const response = await request.post(`${API_URL}/api/auth/login/`, {
    data: { email: E2E_USER_EMAIL, returnTo: '/30724/user' },
  })
  expect(response.ok()).toBeTruthy()
  const { loginUrl } = (await response.json()) as { loginUrl: string }

  await page.goto(loginUrl)
  await expect(page).toHaveURL(/\/30724\/user$/)
  await expect(page.getByText(E2E_USER_EMAIL)).toBeVisible()
})
