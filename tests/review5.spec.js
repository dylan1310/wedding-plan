import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { PREWEDDING_STUDIOS } from '../src/studios.js'

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('index.html carries description, social preview, manifest and touch icon', async () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  for (const needle of ['name="description"', 'property="og:image"', 'property="og:title"', 'rel="manifest"', 'rel="apple-touch-icon"', 'name="twitter:card"']) expect(html).toContain(needle)
  const man = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'))
  expect(man.name).toBe('Plan Cưới')
  expect(man.icons.length).toBeGreaterThan(1)
})

test('skip link is the first Tab stop and moves focus to main', async ({ page }) => {
  await page.goto('/prep')
  await expect(page.locator('main h1')).toBeVisible()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Bỏ qua tới nội dung' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('main#main')).toBeFocused()
})

test('lightbox keeps focus inside and returns it to the opener', async ({ page }) => {
  const v = PREWEDDING_STUDIOS[1]
  await page.goto('/vendor/' + v.id)
  const opener = page.getByRole('button', { name: /Xem lớn ảnh concept/ }).first()
  await opener.click()
  const box = page.getByTestId('lightbox')
  await expect(box.getByRole('button', { name: 'Đóng' })).toBeFocused()
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    expect(await box.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Shift+Tab')
  expect(await box.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(box).toHaveCount(0)
  await expect(opener).toBeFocused()
})

test('budget page headings do not skip levels', async ({ page }) => {
  await page.goto('/budget')
  await expect(page.getByRole('heading', { level: 2, name: 'Theo hạng mục' })).toBeVisible()
})

test('documents: printing with no document chosen prints the list, not a blank page', async ({ page }) => {
  await page.goto('/documents')
  await expect(page.locator('main h1')).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  const visible = await page.locator('main').evaluate((m) => m.innerText.trim().length)
  expect(visible).toBeGreaterThan(50)
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(bg).toBe('rgb(255, 255, 255)')
})

test('lazy-loaded routes render and set the tab title', async ({ page }) => {
  for (const [url, re] of [['/me', /Của tôi|Plan Cưới/], ['/nhac-cuoi', /Plan Cưới/], ['/budget', /Plan Cưới/], ['/so-sanh-studio', /Plan Cưới/]]) {
    await page.goto(url)
    await expect(page.locator('main h1')).toHaveCount(1)
    await expect(page).toHaveTitle(re)
  }
  await page.goto('/budget')
  const h = (await page.locator('main h1').textContent()).trim()
  await expect(page).toHaveTitle(h + ' – Plan Cưới')
})
