// Data-integrity and UX-copy regressions (2026-11-16):
// - the reference vendors carry no fabricated ratings, review counts or prices anywhere in the UI;
// - the couple can record their own vendors (add, edit, status, delete + undo, persists, in backup);
// - invitation copy promises no link / online sharing that does not exist;
// - the destructive Profile action is named for what it does, lists what is deleted and only wipes on confirm.
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const readState = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

// Same wait as datasafety.spec.js: seed only after the app has rendered and written its initial state.
async function seed(page, state, extra = {}) {
  await page.goto('/me')
  await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY)
  await page.evaluate(([k, v, x]) => { localStorage.setItem(k, v); for (const [a, b] of Object.entries(x)) localStorage.setItem(a, b) }, [KEY, JSON.stringify(state), extra])
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
}

// Values that used to be shown as facts (git show 8fd02f2:src/data.js), e.g. White Palace 4.8 / 1203 / 8.000.000đ/bàn.
const FABRICATED = [/★/, /\d[.,]\d\s*\(\s*\d+/, /·\s*[3-5][.,]\d\b/, /đ\/bàn/, /đ\/cặp/, /1203|1410|982|855/, /lượt đánh giá/i, /Đánh giá tối thiểu/]
async function expectNoFabricated(page) {
  const text = await page.locator('main').innerText()
  for (const re of FABRICATED) expect(text, `${re} must not appear`).not.toMatch(re)
}

test.describe('reference vendors are not presented as verified facts', () => {
  test('Explore: source note, every card marked unverified, no rating/price, no rating filter', async ({ page }) => {
    await page.goto('/explore')
    await expect(page.getByTestId('vendor-note')).toContainText('link nguồn')
    await page.getByRole('button', { name: 'Bộ lọc' }).click()
    await expect(page.getByText('Đánh giá tối thiểu')).toHaveCount(0)
    await expectNoFabricated(page)
    await expect(page.getByTestId('vendor-note').getByRole('link', { name: 'Thêm nhà cung cấp của hai bạn' })).toHaveAttribute('href', '/board')
  })

  test('Vendor detail shows the source note and no rating or price', async ({ page }) => {
    await page.goto('/vendor/201')
    await expect(page.getByRole('heading', { name: /White Palace/ })).toBeVisible()
    await expect(page.getByTestId('vendor-note')).toBeVisible()
    await expectNoFabricated(page)
  })

  test('Compare: real category labels, price/rating marked as unknown', async ({ page }) => {
    await seed(page, { schemaVersion: 2, compare: [201, 101] })
    await page.goto('/compare')
    const table = page.locator('table')
    // Old Compare labelled every non-venue as "Studio" and vice versa; the "Loại" row must use the real category.
    const row = table.getByRole('row').filter({ hasText: 'Loại' })
    await expect(row.getByRole('rowheader')).toHaveText('Loại')
    await expect(row.getByRole('cell')).toHaveText(['Nhà hàng tiệc cưới', 'Studio pre-wedding'])
    await expectNoFabricated(page)
  })

  test('Favorites list shows no rating', async ({ page }) => {
    await seed(page, { schemaVersion: 2, favs: [201, 202] })
    await page.goto('/favorites')
    await expect(page.getByText(/White Palace/)).toBeVisible()
    await expectNoFabricated(page)
  })
})

test('my vendors: add, validate, edit, status, delete + undo, persists, exported in backup', async ({ page }) => {
  await page.goto('/board')
  const box = page.getByTestId('my-vendors')
  await box.getByRole('button', { name: 'Thêm nhà cung cấp' }).click()
  await expect(box.getByRole('alert')).toHaveText('Nhập tên nhà cung cấp.')
  await expect(box.getByTestId('my-vendor')).toHaveCount(0)

  await box.getByLabel('Tên nhà cung cấp').fill('TEST-Nhà hàng A')
  await box.getByLabel('Giá đã báo').fill('TEST-6.000.000đ')
  await box.getByLabel('Liên hệ (số điện thoại, email, trang web)').fill('TEST-0900')
  await box.getByRole('button', { name: 'Thêm nhà cung cấp' }).click()
  await box.getByLabel('Tên nhà cung cấp').fill('TEST-Studio B')
  await box.getByLabel('Loại').selectOption('studio')
  await box.getByRole('button', { name: 'Thêm nhà cung cấp' }).click()
  await expect(box.getByTestId('my-vendor')).toHaveCount(2)
  await expect(box.getByTestId('my-vendor').first()).toContainText('Giá đã báo: TEST-6.000.000đ')

  await box.getByRole('button', { name: 'Sửa TEST-Nhà hàng A' }).click()
  await box.getByLabel('Tên nhà cung cấp').fill('TEST-Nhà hàng A2')
  await box.getByRole('button', { name: 'Lưu thay đổi' }).click()
  await box.getByLabel('Trạng thái TEST-Nhà hàng A2').selectOption('Đã đặt lịch')

  await box.getByRole('button', { name: 'Xoá TEST-Studio B' }).click()
  await expect(box.getByTestId('my-vendor')).toHaveCount(1)
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect(box.getByTestId('my-vendor')).toHaveCount(2)
  await expect(box.getByTestId('my-vendor').nth(1)).toContainText('TEST-Studio B')

  await expect.poll(async () => (await readState(page)).myVendors?.length).toBe(2)
  await page.reload()
  await expect(box.getByTestId('my-vendor')).toHaveCount(2)
  await expect(box.getByLabel('Trạng thái TEST-Nhà hàng A2')).toHaveValue('Đã đặt lịch')
  const s = await readState(page)
  expect(s.myVendors.map((x) => x.name)).toEqual(['TEST-Nhà hàng A2', 'TEST-Studio B'])
  expect(s.myVendors[0]).toMatchObject({ price: 'TEST-6.000.000đ', contact: 'TEST-0900', status: 'Đã đặt lịch' })
  // Export/import of myVendors is covered by tests/unit/backup.unit.mjs (buildBackup copies this key verbatim).
})

test.describe('invitation copy promises no sharing that does not exist', () => {
  const PROMISES = [/Thiệp cưới online/, /chia sẻ link/i, /gửi link/i, /trang xác nhận/i, /Phản hồi của khách/, /xác nhận qua trang thiệp/]
  for (const path of ['/help/thiep', '/thiep-cuoi', '/invitation/1/rsvp', '/', '/prep', '/me', '/guests']) {
    test(`no link/online promise on ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('main')).toBeVisible()
      const text = await page.locator('main').innerText()
      for (const re of PROMISES) expect(text, `${re} on ${path}`).not.toMatch(re)
    })
  }
  test('invitation page says the card stays on this device', async ({ page }) => {
    await page.goto('/thiep-cuoi')
    await expect(page.getByTestId('invite-note')).toBeVisible()
  })
})

test.describe('Profile destructive action', () => {
  const PLAN = { schemaVersion: 2, name: 'TEST-Giữ lại', guests: [{ n: 'TEST-Khách', side: 'Chung', ok: false }] }
  const AI = JSON.stringify({ provider: 'gemini', keys: { gemini: 'TESTKEY-not-real-integrity' }, models: {} })

  test('link is named for what it does and the page lists what is deleted', async ({ page }) => {
    await page.goto('/profile')
    await expect(page.getByText('Xoá tài khoản')).toHaveCount(0)
    await page.getByRole('link', { name: 'Xoá toàn bộ dữ liệu trên thiết bị' }).click()
    await expect(page).toHaveURL(/\/account-deletion$/)
    const list = page.getByTestId('wipe-list')
    for (const t of ['kế hoạch cưới', 'Email, số điện thoại', 'Bản nháp', 'hoàn tác']) await expect(list).toContainText(t)
    // Tính năng đã gỡ không được nhắc tới; khoá AI chỉ nhắc khi máy còn giữ khoá cũ.
    for (const t of ['nhật ký', 'tin nhắn với Hoa', 'Khoá AI']) await expect(list).not.toContainText(t)
    await expect(page.locator('main')).toContainText('Không bị xoá:')
  })

  test('an old AI key still on the device is listed for deletion', async ({ page }) => {
    await seed(page, PLAN, { 'pc-ai': AI })
    await page.goto('/account-deletion')
    await expect(page.getByTestId('wipe-list')).toContainText('Khoá AI')
  })

  test('dismissing the confirmation keeps all data', async ({ page }) => {
    await seed(page, PLAN, { 'pc-ai': AI })
    await page.goto('/account-deletion')
    let msg = ''
    page.once('dialog', (d) => { msg = d.message(); d.dismiss() })
    await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click()
    await expect.poll(() => msg).toContain('khoá AI')
    expect(msg).toContain('Không thể hoàn tác')
    await expect(page).toHaveURL(/\/account-deletion$/)
    await expect(page.getByRole('button', { name: 'Xoá vĩnh viễn' })).toBeEnabled()
    expect((await readState(page)).name).toBe('TEST-Giữ lại')
    expect(await page.evaluate(() => localStorage.getItem('pc-ai'))).toBe(AI)
  })

  test('accepting the confirmation wipes plan data and AI keys, then leaves the page', async ({ page }) => {
    await seed(page, PLAN, { 'pc-ai': AI })
    await page.goto('/account-deletion')
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click()
    await page.waitForURL(/\/$/)
    expect(await page.evaluate(() => localStorage.getItem('pc-ai'))).toBeNull()
    expect((await readState(page)).name || '').toBe('')
    expect((await readState(page)).guests || []).toEqual([])
  })
})
