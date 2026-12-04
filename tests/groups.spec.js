// Menu nhà cung cấp tách thành 6 nhóm: mỗi nhóm một trang, trang tổng /explore dẫn tới các nhóm.
import { test, expect } from '@playwright/test'

const GROUPS = [
  ['/tiec-cuoi', 'Tiệc cưới'], ['/chup-anh', 'Chụp ảnh'], ['/trang-phuc', 'Trang phục & làm đẹp'],
  ['/nhan-trang-suc', 'Nhẫn & trang sức'], ['/hoa', 'Hoa & tráp'], ['/wedding-planner', 'Wedding planner'],
]

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('hub lists the 6 groups and each group page has vendors with photos', async ({ page }) => {
  await page.goto('/explore')
  await expect(page.getByTestId('group-hub').getByRole('link')).toHaveCount(6)
  for (const [path, label] of GROUPS) {
    await page.goto(path)
    await expect(page.locator('main h1')).toHaveText(label)
    expect(await page.getByTestId('group-item').count()).toBeGreaterThan(1)
    // Studio có 4 ảnh concept từ cẩm nang; các nhóm còn lại đủ 5 ảnh trên thẻ.
    const n = await page.getByTestId('group-item').first().locator('img').count()
    expect(n).toBeGreaterThanOrEqual(path === '/chup-anh' ? 3 : 5)
  }
})

test('sub-type chips filter the group', async ({ page }) => {
  await page.goto('/nhan-trang-suc')
  await expect(page.getByTestId('group-item').first()).toBeVisible()
  const all = await page.getByTestId('group-item').count()
  await page.getByRole('button', { name: /^Nhẫn cầu hôn/ }).click()
  await expect(page).toHaveURL(/type=propose/)
  await expect.poll(() => page.getByTestId('group-item').count()).toBeLessThan(all)
  expect(await page.getByTestId('group-item').count()).toBeGreaterThan(0)
  await expect(page.getByText('Aurora Saigon', { exact: false }).first()).toBeVisible()
})

test('favourite makeup artist is marked and listed first', async ({ page }) => {
  await page.goto('/trang-phuc?type=makeup')
  const first = page.getByTestId('group-item').first()
  await expect(first).toContainText('La Rosa')
  await expect(first.getByTestId('fav-badge')).toBeVisible()
})

test('mobile bar has 5 items; group pages highlight Nhà cung cấp', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/hoa')
  const visible = page.locator('aside a:visible')
  await expect(visible).toHaveCount(5)
  await expect(page.locator('aside a.nav.hub')).toHaveClass(/\bon\b/)
})
