import { expect, test, type Page } from '@playwright/test'

const PRODUCT_HREF = 'a[href^="/30722/p/"]'
const PRODUCT_LINK = `h3 ${PRODUCT_HREF}`


const DAMEN_BY_NAME = [
  ['Bootcut Jeans', 'Classic Straight Leg Jeans', 'Cropped Straight Jeans', 'Distressed Boyfriend Jeans'],
  ['Flare Jeans', 'Mom Jeans', 'Skinny Ankle Jeans', 'Slim Fit High-Waist Jeans'],
  ['Stretch Comfort Jeans', 'Wide Leg Jeans'],
]

async function waitForContent(page: Page) {
  await expect(page.locator('.animate-pulse')).toHaveCount(0)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
}

function productNames(page: Page) {
  return page.locator(PRODUCT_LINK)
}

async function productPrices(page: Page): Promise<number[]> {
  const texts = await page
    .locator(`h3:has(${PRODUCT_HREF}) + p`)
    .allTextContents()
  return texts.map((text) => Number(text.replace(/[^\d,]/g, '').replace(',', '.')))
}

function mainNav(page: Page) {
  return page.getByRole('navigation', { name: 'Main' })
}

async function openCategory(page: Page, category: string) {
  await page.goto('/')
  await mainNav(page).getByRole('link', { name: category, exact: true }).click()
  await expect(page).toHaveURL(/\/30722\/csc\/[0-9a-f-]+$/)
  await waitForContent(page)
}

async function openSubcategory(page: Page, category: string, subcategory: string) {
  await page.goto('/')
  const item = mainNav(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: category, exact: true }) })
  await item.hover()
  await item.getByRole('link', { name: subcategory, exact: true }).click()
  await expect(page).toHaveURL(/\/30722\/csc\/[0-9a-f-]+\/[0-9a-f-]+$/)
  await waitForContent(page)
}

async function openFilters(page: Page) {
  await page.getByRole('button', { name: /^Filter/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Filter' })
  await expect(drawer).toBeVisible()
  await waitForContent(page)
  return drawer
}

test.beforeEach(async ({ context }) => {
  const cookies = await context.cookies()
  expect(cookies.find(({ name }) => name === 'auth-token')).toBeUndefined()
})

test.describe('landing page', () => {
  test('shows each main category with its top sellers', async ({ page }) => {
    await page.goto('/')
    await waitForContent(page)

    for (const category of ['Damen', 'Herren', 'Kinder']) {
      const section = page.getByRole('region', { name: category })
      await expect(section.getByRole('heading', { name: category })).toBeVisible()
      await expect(section.locator(PRODUCT_LINK)).toHaveCount(4)
    }

    await expect(
      page.getByRole('region', { name: 'Damen' }).locator(PRODUCT_LINK),
    ).toHaveText([
      'Bootcut Jeans',
      'Cropped Straight Jeans',
      'Skinny Ankle Jeans',
      'Stretch Comfort Jeans',
    ])

    await expect(page).toHaveScreenshot('landing-page.png', { fullPage: true })
  })
})

test.describe('category listings', () => {
  test('a main category lists its products', async ({ page }) => {
    await openCategory(page, 'Damen')

    await expect(page.getByRole('heading', { name: 'Damen' })).toBeVisible()
    await expect(page.getByText('10 products')).toBeVisible()
    await expect(productNames(page)).toHaveCount(4)
  })

  test('a subcategory lists its products, an empty one says so', async ({ page }) => {
    await openSubcategory(page, 'Damen', 'Jeans')

    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toContainText('Damen')
    await expect(heading).toContainText('Jeans')
    await expect(page.getByText('10 products')).toBeVisible()

    await openSubcategory(page, 'Damen', 'Dresses')
    await expect(page.getByText('No products found')).toBeVisible()
  })

  test('pagination moves through every page', async ({ page }) => {
    await openCategory(page, 'Damen')
    const drawer = await openFilters(page)
    await drawer.getByRole('radio', { name: 'Name: ascending' }).click()
    await expect(page).toHaveURL(/sortBy=name&sortOrder=asc/)
    await drawer.getByRole('button', { name: 'Close' }).click()
    await waitForContent(page)

    const pagination = page.getByRole('navigation', { name: 'Pagination' })
    const current = pagination.locator('[aria-current="page"]')

    await expect(current).toHaveText('1')
    await expect(productNames(page)).toHaveText(DAMEN_BY_NAME[0])

    await pagination.getByRole('link', { name: 'Next page' }).click()
    await waitForContent(page)
    await expect(page).toHaveURL(/[?&]page=2/)
    await expect(current).toHaveText('2')
    await expect(productNames(page)).toHaveText(DAMEN_BY_NAME[1])

    await pagination.getByRole('link', { name: 'Page 3' }).click()
    await waitForContent(page)
    await expect(current).toHaveText('3')
    await expect(productNames(page)).toHaveText(DAMEN_BY_NAME[2])
    await expect(pagination.getByRole('link', { name: 'Next page' })).toHaveCount(0)

    await pagination.getByRole('link', { name: 'Previous page' }).click()
    await waitForContent(page)
    await expect(current).toHaveText('2')
    await expect(productNames(page)).toHaveText(DAMEN_BY_NAME[1])
  })
})

test.describe('search and filters', () => {
  test('search narrows the listing and can be cleared', async ({ page }) => {
    await openCategory(page, 'Damen')
    const search = page.getByRole('search')

    await search.getByRole('button', { name: 'Search' }).click()
    await search.getByRole('textbox', { name: 'Search products' }).fill('wide')
    await expect(page).toHaveURL(/[?&]q=wide/)
    await waitForContent(page)
    await expect(page.getByText('1 products')).toBeVisible()
    await expect(productNames(page)).toHaveText(['Wide Leg Jeans'])

    await search.getByRole('textbox', { name: 'Search products' }).fill('xyz')
    await expect(page.getByText('No products found')).toBeVisible()
    await expect(page.getByText('Nothing matches “xyz”.')).toBeVisible()

    await search.getByRole('button', { name: 'Clear search' }).click()
    await expect(page).not.toHaveURL(/[?&]q=/)
    await waitForContent(page)
    await expect(page.getByText('10 products')).toBeVisible()
  })

  test('sorting by price orders the products', async ({ page }) => {
    await openCategory(page, 'Damen')
    const drawer = await openFilters(page)

    const priceAscending = drawer.getByRole('radio', { name: 'Price: ascending' })
    await priceAscending.click()
    await expect(page).toHaveURL(/sortBy=price&sortOrder=asc/)
    await expect(priceAscending).toBeChecked()
    await drawer.getByRole('button', { name: 'Close' }).click()
    await waitForContent(page)
    await expect(productNames(page)).toHaveCount(4)

    const prices = await productPrices(page)
    expect(prices).toEqual([44.99, 45.99, 47.99, 48.99])
    await expect(page.getByRole('button', { name: 'Filter (active)' })).toBeVisible()
  })

  test('the price range filters the products and can be cleared', async ({ page }) => {
    await openCategory(page, 'Damen')
    const drawer = await openFilters(page)

    const maxPrice = drawer.getByRole('slider', { name: 'Maximum price' })
    await maxPrice.focus()
    for (let step = 0; step < 10; step++) await maxPrice.press('ArrowLeft')
    await expect(page).toHaveURL(/priceRange=44%7C50/)
    await drawer.getByRole('button', { name: 'Close' }).click()
    await waitForContent(page)

    await expect(page.getByText('5 products')).toBeVisible()
    await expect(productNames(page)).toHaveCount(4)
    const prices = await productPrices(page)
    expect(prices).toHaveLength(4)
    for (const price of prices) {
      expect(price).toBeLessThanOrEqual(50)
    }

    const reopened = await openFilters(page)
    await reopened.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page).not.toHaveURL(/priceRange=/)
    await reopened.getByRole('button', { name: 'Close' }).click()
    await waitForContent(page)
    await expect(page.getByText('10 products')).toBeVisible()
  })
})

test.describe('product detail', () => {
  test('shows name, price, image and sizes', async ({ page }) => {
    await openCategory(page, 'Damen')
    const search = page.getByRole('search')
    await search.getByRole('button', { name: 'Search' }).click()
    await search.getByRole('textbox', { name: 'Search products' }).fill('wide')
    await waitForContent(page)
    await expect(productNames(page)).toHaveText(['Wide Leg Jeans'])

    await page.getByRole('link', { name: 'Wide Leg Jeans' }).click()
    await expect(page).toHaveURL(/\/30722\/p\/[0-9a-f-]+$/)
    await waitForContent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'Wide Leg Jeans' })).toBeVisible()
    await expect(page.getByText('59,99 €', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('img', { name: 'Wide Leg Jeans' }).first()).toBeAttached()

    for (const size of ['XXS', 'XS', 'M', 'L', 'XL']) {
      await expect(page.getByRole('button', { name: size, exact: true })).toBeEnabled()
    }
    await expect(page.getByRole('button', { name: 'S', exact: true })).toBeDisabled()
    await expect(page.getByRole('button', { name: /add to shopping bag/i })).toBeEnabled()

    await expect(page).toHaveScreenshot("product-detail.png", {
      fullPage: true,
    });
  })
})
