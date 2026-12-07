// Bản nháp form "Thông tin cưới" (quyết định sản phẩm: giữ nút Lưu bắt buộc, nhưng không mất nội dung đang nhập).
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const DRAFT = 'pc-draft-info'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)
const draft = (page) => page.evaluate((k) => { const v = localStorage.getItem(k); return v === null ? null : JSON.parse(v) }, DRAFT)
const SAVED = 'Đã cập nhật thông tin cưới'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('evt', '1')
    // Giả lập bộ nhớ báo lỗi khi ghi dữ liệu kế hoạch (bật bằng window.__failState = true).
    const orig = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (window.__failState && k === 'plancuoi-state-v1') throw new DOMException('quota', 'QuotaExceededError')
      return orig.call(this, k, v)
    }
  })
})

async function openMe(page) {
  await page.goto('/me')
  await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY) // app đã ghi state ban đầu
}
async function typeDraft(page) {
  await page.getByRole('button', { name: 'Nhập thông tin cưới' }).click()
  await page.getByLabel('Tên').fill('TEST-Draft Lan')
  await page.getByLabel('Ngày cưới dự kiến').fill('2031-03-20')
  await page.getByLabel('Khu vực').selectOption('Đà Nẵng')
  await page.getByLabel('Ngân sách dự kiến (đồng)').fill('180000000')
}
const EXPECT_DRAFT = { name: 'TEST-Draft Lan', weddingDate: '2031-03-20', region: 'Đà Nẵng', budget: '180000000' }
async function expectFormHasDraft(page) {
  await expect(page.getByTestId('draft-restored')).toBeVisible()
  await expect(page.getByLabel('Tên')).toHaveValue(EXPECT_DRAFT.name)
  await expect(page.getByLabel('Ngày cưới dự kiến')).toHaveValue(EXPECT_DRAFT.weddingDate)
  await expect(page.getByLabel('Khu vực')).toHaveValue(EXPECT_DRAFT.region)
  await expect(page.getByLabel('Ngân sách dự kiến (đồng)')).toHaveValue('180.000.000')
}

test('draft is stored separately and never changes committed data before Lưu', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  expect((await draft(page)).data).toEqual(EXPECT_DRAFT)
  expect((await draft(page)).v).toBe(1)
  const s = await state(page)
  expect(s.name || '').toBe(''); expect(s.weddingDate || '').toBe(''); expect(s.budget || 0).toBe(0)
})

test('draft survives in-app navigation and is restored exactly', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  await page.locator('aside').getByRole('link', { name: 'Chuẩn bị', exact: true }).click()
  await expect(page).toHaveURL(/\/prep/)
  await page.locator('aside').getByRole('link', { name: 'Của tôi', exact: true }).click()
  await expectFormHasDraft(page)
  expect((await state(page)).name || '').toBe('')
})

test('draft survives reload (restart) and Home CTA reopens the same draft', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  await page.reload()
  await expectFormHasDraft(page)
  await page.goto('/')
  await page.getByRole('link', { name: 'Nhập thông tin cưới' }).click()
  await expectFormHasDraft(page)
})

test('Lưu persists, then clears the draft, then reports success', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByText(SAVED)).toBeVisible()
  expect(await draft(page)).toBeNull()
  expect(await state(page)).toMatchObject({ name: 'TEST-Draft Lan', weddingDate: '2031-03-20', region: 'Đà Nẵng', budget: 180000000 })
  await page.reload()
  await expect(page.getByTestId('draft-restored')).toHaveCount(0)
  await expect(page.locator('form#info')).toHaveCount(0)
})

test('persist failure keeps the draft, shows no success, and retry works', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  await page.evaluate(() => { window.__failState = true })
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByTestId('info-save-error')).toBeVisible()
  await expect(page.getByText(SAVED)).toHaveCount(0)
  expect((await draft(page)).data).toEqual(EXPECT_DRAFT)
  expect((await state(page)).name || '').toBe('')
  await expect(page.getByLabel('Tên')).toHaveValue(EXPECT_DRAFT.name) // form vẫn mở, không mất nội dung
  await page.evaluate(() => { window.__failState = false })
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByText(SAVED)).toBeVisible()
  await expect(page.getByTestId('info-save-error')).toHaveCount(0)
  expect(await draft(page)).toBeNull()
  expect((await state(page)).name).toBe('TEST-Draft Lan')
})

test('validation blocks Lưu without touching committed data or the draft', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  await page.getByLabel('Ngân sách dự kiến (đồng)').fill('99999999999999')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByText('Ngân sách quá lớn.')).toBeVisible()
  await expect(page.getByLabel('Ngân sách dự kiến (đồng)')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByText(SAVED)).toHaveCount(0)
  expect((await state(page)).name || '').toBe('')
  expect((await draft(page)).data.budget).toBe('99999999999999')
})

test('Huỷ discards the draft; committed data stays', async ({ page }) => {
  await openMe(page)
  await typeDraft(page)
  await page.getByRole('button', { name: 'Huỷ', exact: true }).click()
  expect(await draft(page)).toBeNull()
  await page.reload()
  await expect(page.locator('form#info')).toHaveCount(0)
  expect((await state(page)).name || '').toBe('')
})

test('corrupt or unknown-version draft is discarded safely', async ({ page }) => {
  for (const raw of ['{oops', JSON.stringify({ v: 7, data: EXPECT_DRAFT })]) {
    await openMe(page)
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [DRAFT, raw])
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
    await expect(page.locator('form#info')).toHaveCount(0)
    expect(await draft(page)).toBeNull()
  }
})

test('Lưu stays visible above the bottom nav and above an open keyboard (phone)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 })
  await openMe(page)
  await page.getByRole('button', { name: 'Nhập thông tin cưới' }).click()
  const save = page.getByRole('button', { name: 'Lưu', exact: true })
  const nav = await page.locator('aside').boundingBox()
  let box = await save.boundingBox()
  expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1)
  await expect(save).toBeInViewport()
  // Bàn phím 300px (giá trị --kb mà platform/keyboard.js đặt khi bàn phím mở). Như iOS, ô đang nhập được cuộn
  // lên trên bàn phím; Lưu phải nằm trong phần còn thấy và không che ô đang nhập.
  for (const label of ['Tên', 'Ngân sách dự kiến (đồng)']) {
    const field = page.getByLabel(label)
    await page.evaluate(() => { const r = document.documentElement; r.style.setProperty('--kb', '300px'); r.classList.add('kb-open') })
    await field.focus()
    await field.evaluate((el) => { const r = el.getBoundingClientRect(); window.scrollBy(0, r.bottom - (560 - 300 - 80)) }) // ô nằm ngay trên thanh Lưu
    box = await save.boundingBox()
    const f = await field.boundingBox()
    expect(box.y + box.height, label).toBeLessThanOrEqual(560 - 300 + 1)
    expect(box.y, label).toBeGreaterThanOrEqual(0)
    expect(f.y + f.height, label + ' not covered by Lưu').toBeLessThanOrEqual(box.y + 1)
  }
})
