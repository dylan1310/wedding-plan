// Priority 0 data-safety regressions (web UI). Native-only paths are covered by tests/unit/datasafety.unit.mjs
// and the XCUITest suite.
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const A = { schemaVersion: 2, name: 'Plan A', guests: [{ n: 'Khách A', side: 'Nhà trai', ok: true }] }
const B = { schemaVersion: 2, name: 'Plan B', guests: [{ n: 'Khách B', side: 'Nhà gái', ok: false }] }
const backupText = (data, extra = {}, over = {}) => JSON.stringify({ app: 'plan-cuoi', version: 1, exportedAt: new Date().toISOString(), data: { [KEY]: JSON.stringify(data), ...extra }, ...over })
const upload = (page, text) => page.getByTestId('import-file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(text) })
const readState = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)
const planKeys = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k !== 'pc-ai' && k !== 'evt').sort())
const UNDO = 'Hoàn tác lần nhập gần nhất'

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

// Seed the plan state the way a previous session would have left it.
// The app renders only after initStorage() resolves (it lazily imports @capacitor/core), so page.goto's "load"
// can return before the app has read and re-saved its initial state. A write landing between that read and the
// first save is overwritten by the app. Wait until the app has rendered AND written its initial state (the only
// writer of KEY in a fresh context) before seeding; after that nothing writes KEY without user action.
async function seedState(page, state) {
  await page.goto('/me')
  await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY)
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(state)])
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
  expect((await readState(page)).name).toBe(state.name) // seed really landed
}

async function importReplace(page) {
  await seedState(page, A)
  await upload(page, backupText(B))
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Thay thế dữ liệu hiện tại' }).click()
  await expect.poll(async () => (await readState(page)).name, { timeout: 8000 }).toBe('Plan B')
  await page.waitForLoadState('load')
  await expect(page.getByRole('button', { name: UNDO })).toBeVisible()
}

test.describe('D1 permanent delete cannot be undone', () => {
  test('import -> undo still works (control)', async ({ page }) => {
    await importReplace(page)
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: UNDO }).click()
    await expect.poll(async () => (await readState(page)).name, { timeout: 8000 }).toBe('Plan A')
  })

  for (const [label, run] of [
    ['Backup "Xoá dữ liệu…"', async (page) => { await page.getByRole('link', { name: 'Xoá dữ liệu…' }).click(); page.once('dialog', (d) => d.accept()); await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click() }],
    ['"Xoá vĩnh viễn"', async (page) => { await page.goto('/account-deletion'); page.once('dialog', (d) => d.accept()); await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click() }],
  ]) {
    test(`${label}: no undo afterwards, also after restart`, async ({ page }) => {
      await importReplace(page)
      await page.evaluate(() => { localStorage.setItem('pc-migrate-prev', '{"name":"old"}'); localStorage.setItem('pc-corrupt-last', 'x') })
      await run(page)
      await page.waitForURL(/\/$/)
      // only the new empty state written by the app on start may exist
      expect((await planKeys(page)).filter((k) => k !== KEY)).toEqual([])
      expect((await readState(page)).name || '').toBe('')
      for (let i = 0; i < 2; i++) { // restart twice
        await page.goto('/me')
        await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
        await expect(page.getByRole('button', { name: UNDO })).toHaveCount(0)
        expect(await page.evaluate(() => localStorage.getItem('pc-backup-prev'))).toBeNull()
        expect((await readState(page)).name || '').toBe('')
      }
    })
  }
})

test.describe('D5 corrupt backups and stored values never blank the app', () => {
  for (const [name, text] of [
    ['malformed JSON', '{"app": "plan-cuoi", '],
    ['missing fields', JSON.stringify({ app: 'plan-cuoi', version: 1 })],
    ['invalid types', backupText({ schemaVersion: 2, guests: 'nope' })],
    ['bad pc-notif', backupText(B, { 'pc-notif': 'not json' })],
    ['bad pc-blocked', backupText(B, { 'pc-blocked': '{"x":1}' })],
    ['unsupported version', backupText(B, {}, { version: 99 })],
  ]) {
    test(`import ${name}: rejected with message, data preserved`, async ({ page }) => {
      await seedState(page, A)
      await upload(page, text)
      await expect(page.getByTestId('backup-msg')).toBeVisible()
      await expect(page.getByTestId('backup-msg')).toHaveAttribute('role', 'alert')
      await expect(page.getByTestId('import-preview')).toHaveCount(0)
      expect((await readState(page)).name).toBe('Plan A')
      // Màn "Cài đặt thông báo" / "Danh sách chặn" đã gỡ (giả lập dịch vụ online): kiểm thẳng kho, bản nhập bị từ chối không ghi khoá nào.
      expect(await page.evaluate(() => [localStorage.getItem('pc-notif'), localStorage.getItem('pc-blocked')])).toEqual([null, null])
      await page.goto('/me'); await expect(page.getByRole('heading', { name: 'Sao lưu dữ liệu' })).toBeVisible()
    })
  }

  test('corrupt stored pc-notif / pc-blocked never crash the app and are not silently deleted', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => { localStorage.setItem('pc-notif', 'not json'); localStorage.setItem('pc-blocked', '{"x":1}') })
    // Hai màn đọc các khoá này đã gỡ; đường dẫn cũ về Trang chủ, app vẫn chạy, dữ liệu cũ vẫn nằm nguyên.
    for (const p of ['/notifications', '/settings/blocked', '/me']) {
      await page.goto(p)
      await expect(page.locator('main h1').first()).toBeVisible()
      await expect(page.getByTestId('page-error')).toHaveCount(0)
    }
    expect(await page.evaluate(() => [localStorage.getItem('pc-notif'), localStorage.getItem('pc-blocked')])).toEqual(['not json', '{"x":1}'])
  })
})

test.describe('D2 export message reflects the real outcome (web)', () => {
  test('web export says the file was created, not more', async ({ page }) => {
    await page.goto('/me')
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
    expect(dl.suggestedFilename()).toMatch(/^plan-cuoi-backup-.*\.json$/)
    await expect(page.getByTestId('backup-msg')).toHaveText('Đã tạo tệp sao lưu, trình duyệt đang tải xuống.')
  })
})
