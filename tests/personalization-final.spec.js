import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

// Phase 2.5: neutral guest group labels (presentation only), the profile card on "Của tôi",
// and Lucide icons instead of interface emoji.
const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)
const seed = (page, data) => page.addInitScript(([k, d]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(d)) }, [KEY, data])
const backupText = (data) => JSON.stringify({ app: 'plan-cuoi', version: 1, exportedAt: new Date().toISOString(), data: { [KEY]: JSON.stringify(data) } })

// Old records keep the stored values written before Phase 2.5.
const OLD_GUESTS = [
  { n: 'TEST-Khách A', side: 'Nhà trai', ok: false },
  { n: 'TEST-Khách B', side: 'Nhà gái', ok: true },
  { n: 'TEST-Khách C', side: 'Chung', ok: false },
]

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test.describe('guest group labels are presentation only', () => {
  test('old records render as Nhóm 1 / Nhóm 2 / Chung and never as family roles', async ({ page }) => {
    await seed(page, { schemaVersion: 2, guests: OLD_GUESTS })
    await page.goto('/guests')
    const main = page.locator('main')
    await expect(main.getByRole('row', { name: /TEST-Khách A/ })).toContainText('Nhóm 1')
    await expect(main.getByRole('row', { name: /TEST-Khách B/ })).toContainText('Nhóm 2')
    await expect(main.getByRole('row', { name: /TEST-Khách C/ })).toContainText('Chung')
    // The options carry the stored values but show the neutral labels.
    const opts = await page.getByLabel('Bên', { exact: true }).locator('option').evaluateAll((o) => o.map((x) => [x.value, x.textContent]))
    expect(opts).toEqual([['Nhà trai', 'Nhóm 1'], ['Nhà gái', 'Nhóm 2'], ['Chung', 'Chung']])
    await expect(main).not.toContainText(/Nhà trai|Nhà gái|cô dâu|chú rể|Hiếu|Trúc/)
  })

  test('add, filter and edit keep the stored values unchanged', async ({ page }) => {
    await seed(page, { schemaVersion: 2, guests: OLD_GUESTS })
    await page.goto('/guests')
    await page.getByLabel('Tên khách mời').fill('TEST-Khách D')
    await page.getByLabel('Bên', { exact: true }).selectOption({ label: 'Nhóm 2' })
    await page.getByRole('button', { name: 'Thêm', exact: true }).click()
    await expect.poll(async () => (await state(page)).guests.find((g) => g.n === 'TEST-Khách D')?.side).toBe('Nhà gái')

    await page.getByLabel('Lọc theo bên').selectOption({ label: 'Nhóm 2' })
    await expect(page.locator('main tbody tr')).toHaveCount(2)
    await page.getByLabel('Lọc theo bên').selectOption('all')

    await page.getByRole('button', { name: 'Sửa TEST-Khách A' }).click()
    await expect(page.getByLabel('Sửa bên')).toHaveValue('Nhà trai')
    await page.getByLabel('Sửa bên').selectOption({ label: 'Chung' })
    await page.getByRole('button', { name: 'Lưu khách' }).click()
    await expect.poll(async () => (await state(page)).guests.find((g) => g.n === 'TEST-Khách A')?.side).toBe('Chung')
    const sides = (await state(page)).guests.map((g) => g.side)
    expect(sides.every((v) => ['Nhà trai', 'Nhà gái', 'Chung'].includes(v))).toBe(true)
  })

  test('export keeps the stored values (backup v1 unchanged)', async ({ page }) => {
    await seed(page, { schemaVersion: 2, guests: OLD_GUESTS })
    await page.goto('/me')
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
    const j = JSON.parse(readFileSync(await dl.path(), 'utf8'))
    expect(j.version).toBe(1)
    const exported = JSON.parse(j.data[KEY]).guests.map((g) => [g.n, g.side])
    expect(exported).toEqual(OLD_GUESTS.map((g) => [g.n, g.side]))
    expect(JSON.stringify(j)).not.toContain('Nhóm 1')
  })

  test('import of an old backup keeps the stored values and renders the neutral labels', async ({ page }) => {
    await page.goto('/me')
    await page.getByTestId('import-file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(backupText({ schemaVersion: 2, guests: OLD_GUESTS })) })
    await page.getByRole('button', { name: 'Nhập dữ liệu' }).click()
    await expect.poll(async () => ((await state(page)).guests || []).map((g) => g.side)).toEqual(['Nhà trai', 'Nhà gái', 'Chung'])
    await page.goto('/guests')
    await expect(page.locator('main').getByRole('row', { name: /TEST-Khách B/ })).toContainText('Nhóm 2')
  })
})

test.describe('profile card on Của tôi', () => {
  test('fresh install shows the couple, no placeholder name and no invented figures', async ({ page }) => {
    await page.goto('/me')
    const card = page.getByTestId('profile-card')
    await expect(card).toContainText('Trung Hiếu & Xuân Trúc')
    await expect(card).not.toContainText(/Chưa đặt tên|cô dâu|chú rể|Nhà trai|Nhà gái|%/)
    await expect(card.getByRole('button', { name: 'Nhập thông tin cưới' })).toBeVisible()
  })

  test('a saved display name is shown as a second line', async ({ page }) => {
    await seed(page, { schemaVersion: 2, name: 'TEST-Tên trên thiệp' })
    await page.goto('/me')
    const card = page.getByTestId('profile-card')
    await expect(card).toContainText('Trung Hiếu & Xuân Trúc')
    await expect(card.getByText('TEST-Tên trên thiệp', { exact: true })).toBeVisible()
  })

  for (const vp of [{ width: 375, height: 812 }, { width: 820, height: 1180 }, { width: 1280, height: 800 }]) {
    test(`profile card fits without horizontal overflow at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize(vp)
      await page.goto('/me')
      const card = page.getByTestId('profile-card')
      await expect(card).toBeVisible()
      const over = await card.evaluate((el) => el.scrollWidth - el.clientWidth)
      expect(over).toBeLessThanOrEqual(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    })
  }
})

test.describe('interface icons', () => {
  // Pictographic emoji used as UI glyphs. Editorial text and user data are not part of these routes' chrome.
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2705}\u{274C}\u{2728}\u{273F}]/u
  for (const path of ['/', '/prep', '/explore', '/hoa', '/me', '/settings', '/ai-studio', '/khong-co-trang-nay']) {
    test(`no emoji glyphs in the rendered screen ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('main')).toBeVisible()
      const text = await page.locator('body').innerText()
      expect(text).not.toMatch(EMOJI)
    })
  }

  test('Explore category chips and vendor cards use SVG icons hidden from screen readers', async ({ page }) => {
    await page.goto('/explore')
    await page.locator('.gtile').first().waitFor()
    expect(await page.locator('.gtile .ic[aria-hidden="true"] svg').count()).toBe(6)
    await page.goto('/explore?q=a')
    await page.locator('.vimg').first().waitFor()
    // Thẻ nhà cung cấp: ảnh (studio, ảnh minh họa) hoặc icon SVG ẩn khỏi trình đọc màn hình.
    expect(await page.locator('.vimg img, .vimg[aria-hidden="true"] svg').count()).toBeGreaterThan(0)
    expect(await page.locator('.vimg:not([aria-hidden="true"]) svg').count()).toBe(0)
  })
})
