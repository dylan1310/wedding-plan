// Studio pre-wedding từ cẩm nang Canva: hiện ở Khám phá, trang chi tiết có fanpage + nguồn, Bảng nhà cung cấp
// theo dõi đủ 25 studio, đổi trạng thái thì lưu lại sau khi tải lại trang.
import { test, expect } from '@playwright/test'
import { PREWEDDING_STUDIOS } from '../src/studios.js'

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('studio detail shows the fanpage link and the guide as source, no price', async ({ page }) => {
  const v = PREWEDDING_STUDIOS[0]
  await page.goto('/vendor/' + v.id)
  await expect(page.getByRole('heading', { level: 1, name: v.name })).toBeVisible()
  await expect(page.getByTestId('vendor-link')).toHaveAttribute('href', v.link)
  await expect(page.getByTestId('vendor-link')).toHaveAttribute('rel', /noopener/)
  await expect(page.locator('main')).toContainText('Như Quỳnh')
  await expect(page.locator('main')).not.toContainText(/\d\.\d{3}\.\d{3}\s*đ/)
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
})
