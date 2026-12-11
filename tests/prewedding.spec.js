// Studio pre-wedding từ cẩm nang Canva: hiện ở Khám phá, trang chi tiết có fanpage + nguồn, Bảng nhà cung cấp
// theo dõi đủ 25 studio, đổi trạng thái thì lưu lại sau khi tải lại trang.
import { test, expect } from '@playwright/test'
import { PREWEDDING_STUDIOS } from '../src/studios.js'
import { fmt } from '../src/data.js'

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('studio detail shows fanpage, source and every package with its price', async ({ page }) => {
  const v = PREWEDDING_STUDIOS[0]
  await page.goto('/vendor/' + v.id)
  await expect(page.getByRole('heading', { level: 1, name: v.name })).toBeVisible()
  await expect(page.getByTestId('vendor-link')).toHaveAttribute('href', v.link)
  await expect(page.getByTestId('vendor-link')).toHaveAttribute('rel', /noopener/)
  await expect(page.locator('main')).toContainText('Như Quỳnh')
  const photos = page.getByTestId('vendor-photos').locator('img')
  await expect(photos).toHaveCount(v.photos.length)
  for (const img of await photos.all()) { await img.scrollIntoViewIfNeeded(); await expect.poll(() => img.evaluate((e) => e.complete && e.naturalWidth), { timeout: 15000 }).toBeGreaterThan(0) }
  const pkgs = page.getByTestId('vendor-pkgs')
  await expect(pkgs.getByTestId('pkg-row')).toHaveCount(v.pkgs.length)
  await expect(pkgs).toContainText(fmt(v.priceFrom))
  await expect(pkgs.getByTestId('studio-price-note')).toContainText('chưa xác minh')
})

test('comparison page lists every package, filters by kind and budget, sorts by price', async ({ page }) => {
  const all = PREWEDDING_STUDIOS.flatMap((v) => v.pkgs.map((k) => ({ ...k, studio: v.name })))
  await page.goto('/so-sanh-studio')
  const rows = page.getByTestId('pkg-row')
  await expect(rows).toHaveCount(Math.min(15, all.length))
  await page.getByRole('button', { name: `Hiện tất cả ${all.length} gói` }).click()
  await expect(rows).toHaveCount(all.length)
  const min = Math.min(...all.map((k) => k.price))
  await expect(rows.first()).toContainText(fmt(min))
  await page.getByLabel('Sắp xếp').selectOption('desc')
  await expect(rows.first()).toContainText(fmt(Math.max(...all.map((k) => k.price))))
  await page.getByRole('button', { name: /^Studio \(/ }).click()
  await expect(rows).toHaveCount(all.filter((k) => k.kind === 'studio').length)
  await page.getByRole('button', { name: /^Tất cả/ }).click()
  await page.getByLabel('Mức giá').selectOption({ label: 'Đến 10 triệu' })
  await expect(rows).toHaveCount(all.filter((k) => k.price <= 10e6).length)
  await rows.first().getByRole('link').click()
  await expect(page).toHaveURL(/\/vendor\/\d+$/)
})

test('Explore studio filter lists the pre-wedding studios', async ({ page }) => {
  await page.goto('/explore?type=studio')
  for (const v of PREWEDDING_STUDIOS.slice(0, 3)) await expect(page.getByText(v.name, { exact: true }).first()).toBeVisible()
})

test('Board tracks every pre-wedding studio; status persists and filters', async ({ page }) => {
  await page.goto('/board')
  const tracker = page.getByTestId('prewedding-tracker')
  await expect(tracker.getByTestId('prewedding-studio')).toHaveCount(PREWEDDING_STUDIOS.length)
  const v = PREWEDDING_STUDIOS[4]
  await tracker.getByLabel('Trạng thái ' + v.name).selectOption('Đang báo giá')
  await page.reload()
  await expect(page.getByTestId('prewedding-tracker').getByLabel('Trạng thái ' + v.name)).toHaveValue('Đang báo giá')
  await page.getByTestId('prewedding-tracker').getByRole('button', { name: 'Đang báo giá (1)' }).click()
  await expect(page.getByTestId('prewedding-tracker').getByTestId('prewedding-studio')).toHaveCount(1)
  await expect(page.getByTestId('prewedding-tracker')).toContainText('từ ' + fmt(v.priceFrom))
  await page.getByTestId('open-studio-compare').click()
  await expect(page).toHaveURL(/\/so-sanh-studio$/)
})

test('researched vendor shows at least 5 real photos credited to its official source', async ({ page }) => {
  await page.goto('/vendor/201')
  const fig = page.getByTestId('vendor-photos')
  await fig.locator('img').first().waitFor({ state: 'attached' })
  expect(await fig.locator('img').count()).toBeGreaterThanOrEqual(5)
  await expect(fig.locator('figcaption a')).toHaveAttribute('href', /whitepalace\.com\.vn/)
  await expect.poll(() => fig.locator('img').first().evaluate((e) => e.complete && e.naturalWidth), { timeout: 15000 }).toBeGreaterThan(0)
  await expect(page.getByTestId('vendor-contact')).toBeVisible()
})

test('clicking a studio in Explore opens its detail: concepts in a lightbox, price sheets, similar studios', async ({ page }) => {
  const v = PREWEDDING_STUDIOS[1]
  await page.goto('/explore?type=studio')
  await page.getByRole('link', { name: v.name, exact: true }).click()
  await expect(page).toHaveURL(new RegExp('/vendor/' + v.id + '$'))
  await expect(page.getByTestId('studio-facts')).toContainText(fmt(v.priceFrom))
  await page.getByRole('button', { name: /Xem lớn ảnh concept/ }).first().click()
  const box = page.getByTestId('lightbox')
  await expect(box).toBeVisible()
  await expect(box).toContainText('1 / ' + v.photos.length)
  await page.keyboard.press('ArrowRight')
  await expect(box).toContainText('2 / ' + v.photos.length)
  await page.keyboard.press('Escape')
  await expect(box).toHaveCount(0)
  await expect(page.getByTestId('vendor-sheets').locator('img')).toHaveCount(v.sheets.length)
  await page.getByRole('button', { name: /Xem lớn bảng giá/ }).first().click()
  await expect(page.getByTestId('lightbox')).toBeVisible()
  await page.getByRole('button', { name: 'Đóng' }).click()
  const other = page.getByTestId('similar-studios').getByRole('link').first()
  const href = await other.getAttribute('href')
  await other.click()
  await expect(page).toHaveURL(new RegExp(href + '$'))
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(v.name)
})

test('every group card name links to its detail page', async ({ page }) => {
  await page.goto('/tiec-cuoi')
  await page.getByRole('link', { name: 'Riverside Palace', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Riverside Palace' })).toBeVisible()
})

test('detail shows strengths, things to ask, price range and concept, with sources or an honest gap', async ({ page }) => {
  const studio = PREWEDDING_STUDIOS[0]
  await page.goto('/vendor/' + studio.id)
  const box = page.getByTestId('vendor-insight')
  await expect(box.getByTestId('insight-pros')).toContainText('Điểm mạnh')
  // Giá chỉ hiện một lần (studio-facts), khối insight không lặp lại.
  await expect(page.getByTestId('studio-facts')).toContainText(fmt(studio.priceFrom))
  await expect(box).not.toContainText('Giá tham khảo')
  await expect(box.getByTestId('insight-concept').locator('.tag').first()).toBeVisible()
  await expect(box.getByRole('link', { name: /Cẩm nang/ }).first()).toHaveAttribute('href', /canva\.com/)
  await box.page().getByRole('button', { name: 'So sánh', exact: true }).click()

  await page.goto('/vendor/201')
  await expect(page.getByTestId('vendor-facts')).toBeVisible()
  await expect(page.getByTestId('vendor-insight')).toBeVisible()
  await page.getByRole('button', { name: 'So sánh', exact: true }).click()

  await page.goto('/compare')
  const table = page.locator('table')
  for (const row of ['Giá tham khảo', 'Điểm mạnh', 'Cần hỏi kỹ', 'Concept', 'Nguồn']) await expect(table.getByRole('row').filter({ hasText: row }).first()).toBeVisible()
  await expect(table.getByRole('row').filter({ hasText: 'Giá tham khảo' })).toContainText(fmt(studio.priceFrom))
  await expect(table.getByRole('row').filter({ hasText: 'Điểm mạnh' }).locator('li').first()).toBeVisible()
})
