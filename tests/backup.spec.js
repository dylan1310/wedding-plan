import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const KEY = 'plancuoi-state-v1'
const populated = { name: 'Test A', weddingDate: '2027-05-01', budget: 300000000, guests: [{ n: 'Khách 1', side: 'Nhà trai', ok: true }, { n: 'Khách 2', side: 'Nhà gái', ok: false }], favs: [1, 2], done: { t1: true } }
const other = { name: 'Test B', weddingDate: '2028-01-01', budget: 100000000, guests: [{ n: 'Khách 9', side: 'Nhà gái', ok: false }], favs: [3], done: {} }

const seed = async (page, state) => {
  await page.goto('/me')
  await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, state])
  await page.reload()
}
const readState = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)
const backupText = (data, over = {}) => JSON.stringify({ app: 'plan-cuoi', version: 1, exportedAt: new Date().toISOString(), data: { [KEY]: JSON.stringify(data) }, ...over })
const upload = (page, text, name = 'b.json') => page.getByTestId('import-file').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) })

test.describe('backup / restore', () => {
  test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })
  test('export populated data -> valid JSON, no AI keys', async ({ page }) => {
    await seed(page, populated)
    await page.evaluate(() => localStorage.setItem('pc-ai', JSON.stringify({ keys: { openai: 'sk-SECRET' } })))
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
    expect(dl.suggestedFilename()).toMatch(/\.json$/)
    const txt = fs.readFileSync(await dl.path(), 'utf8')
    const j = JSON.parse(txt)
    expect(j.app).toBe('plan-cuoi'); expect(j.version).toBe(1); expect(j.exportedAt).toBeTruthy()
    expect(JSON.parse(j.data[KEY]).guests).toHaveLength(2)
    expect(txt).not.toContain('sk-SECRET')
    expect(txt).not.toContain('pc-ai')
    await expect(page.getByTestId('last-export')).not.toContainText('chưa từng')
  })

  test('export empty data -> valid, re-importable', async ({ page }) => {
    await page.goto('/me')
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
    const j = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'))
    expect(j.app).toBe('plan-cuoi')
    await upload(page, JSON.stringify(j))
    await expect(page.getByTestId('import-preview')).toBeVisible()
  })

  test('valid import into empty app -> preview then restored after reload', async ({ page }) => {
    await page.goto('/me')
    await upload(page, backupText(populated))
    await expect(page.getByTestId('import-preview')).toContainText('Khách mời')
    expect(await readState(page)).not.toHaveProperty('name', 'Test A') // chưa ghi trước khi xác nhận
    await page.getByRole('button', { name: 'Nhập dữ liệu' }).click()
    await page.waitForURL(/\/me/); await page.waitForLoadState('load')
    await expect.poll(async () => (await readState(page)).name).toBe('Test A')
    const st = await readState(page)
    expect(st.guests).toHaveLength(2); expect(st.favs).toEqual([1, 2]); expect(st.budget).toBe(300000000)
    await page.goto('/guests'); await expect(page.getByText('Khách 1')).toBeVisible()
    await page.goto('/budget'); await expect(page.locator('input[type=number]').first()).toHaveValue('300000000')
  })

  test('invalid JSON -> error, data untouched', async ({ page }) => {
    await seed(page, populated)
    await upload(page, '{ not json')
    await expect(page.getByTestId('backup-msg')).toBeVisible()
    await expect(page.getByTestId('import-preview')).toHaveCount(0)
    expect((await readState(page)).name).toBe('Test A')
  })

  test('wrong app / missing data -> rejected', async ({ page }) => {
    await seed(page, populated)
    await upload(page, JSON.stringify({ hello: 'world' }))
    await expect(page.getByTestId('backup-msg')).toBeVisible()
    await expect(page.getByTestId('import-preview')).toHaveCount(0)
    expect((await readState(page)).name).toBe('Test A')
  })

  test('newer version -> rejected with clear message', async ({ page }) => {
    await seed(page, populated)
    await upload(page, backupText(other, { version: 99 }))
    await expect(page.getByTestId('backup-msg')).toContainText('mới hơn')
    await expect(page.getByTestId('import-preview')).toHaveCount(0)
    expect((await readState(page)).name).toBe('Test A')
  })

  test('replace into populated data needs confirm; dismiss keeps data', async ({ page }) => {
    await seed(page, populated)
    await upload(page, backupText(other))
    await expect(page.getByTestId('import-preview')).toContainText('Hiện tại trên thiết bị')
    page.once('dialog', (d) => d.dismiss())
    await page.getByRole('button', { name: 'Thay thế dữ liệu hiện tại' }).click()
    // confirm() và applyBackup() chạy đồng bộ trong handler click, nên khi click xong quyết định đã xong: không cần chờ.
    await expect(page.getByTestId('import-preview')).toBeVisible() // vẫn ở bước xem trước, không tải lại
    await expect(page.getByRole('button', { name: 'Hoàn tác lần nhập gần nhất' })).toHaveCount(0) // không có bản chụp => không ghi
    expect((await readState(page)).name).toBe('Test A')
  })

  test('replace confirmed -> new data, then undo restores previous', async ({ page }) => {
    await seed(page, populated)
    await upload(page, backupText(other))
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Thay thế dữ liệu hiện tại' }).click()
    await expect.poll(async () => (await readState(page)).name, { timeout: 8000 }).toBe('Test B')
    await page.waitForLoadState('load')
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Hoàn tác lần nhập gần nhất' }).click()
    await expect.poll(async () => (await readState(page)).name, { timeout: 8000 }).toBe('Test A')
    expect((await readState(page)).guests).toHaveLength(2)
  })

  test('merge keeps existing and adds new', async ({ page }) => {
    await seed(page, populated)
    await upload(page, backupText(other))
    await page.getByRole('button', { name: 'Gộp vào dữ liệu hiện tại' }).click()
    await expect.poll(async () => (await readState(page)).guests?.length, { timeout: 8000 }).toBe(3)
    const st = await readState(page)
    expect(st.name).toBe('Test A')
    expect(st.favs).toEqual(expect.arrayContaining([1, 2, 3]))
  })

  // Backup Merge P1 (2026-11-16): lịch hẹn, thiệp, trạng thái NCC, bài đã lưu, thẻ, sở thích trong tệp không bị bỏ
  // khi máy đã có dữ liệu; mục trùng id khác nội dung được giữ cả hai và người dùng được báo trước khi tải lại.
  test('merge adds incoming schedule/invites/vstatus/bookmarks/tags/taste and reports same-id conflicts', async ({ page }) => {
    const dev = { ...populated, schedule: [{ id: 1, t: 'TEST-Trên máy', d: '2027-01-10T09:00' }], invites: [{ id: 11, theme: 'TEST-Hoa' }], vstatus: { 1: 'Đã đặt lịch' }, bookmarks: [1], tags: ['TEST-Thẻ máy'], taste: { q1: 'TEST-Máy' } }
    const inc = { ...other, schedule: [{ id: 1, t: 'TEST-Trong tệp', d: '2027-01-11T09:00' }, { id: 2, t: 'TEST-Mới', d: '2027-02-01T08:00' }], invites: [{ id: 12, theme: 'TEST-Lá' }], vstatus: { 1: 'Chưa chọn', 2: 'Đang báo giá' }, bookmarks: [2], tags: ['TEST-Thẻ tệp'], taste: { q2: 'TEST-Tệp' } }
    await seed(page, dev)
    await upload(page, backupText(inc))
    let alert = ''
    page.once('dialog', (d) => { alert = d.message(); d.accept() })
    await page.getByRole('button', { name: 'Gộp vào dữ liệu hiện tại' }).click()
    await expect.poll(async () => (await readState(page)).schedule?.length, { timeout: 8000 }).toBe(3)
    expect(alert).toContain('lịch hẹn trùng mã nhưng khác nội dung')
    expect(alert).toContain('trạng thái nhà cung cấp')
    const st = await readState(page)
    expect(st.schedule.map((x) => x.t)).toEqual(['TEST-Trên máy', 'TEST-Trong tệp', 'TEST-Mới'])
    expect(new Set(st.schedule.map((x) => x.id)).size).toBe(3)
    expect(st.invites.map((x) => x.id)).toEqual([11, 12])
    expect(st.vstatus).toEqual({ 1: 'Đã đặt lịch', 2: 'Đang báo giá' })
    expect(st.bookmarks).toEqual([1, 2]); expect(st.tags).toEqual(['TEST-Thẻ máy', 'TEST-Thẻ tệp']); expect(st.taste).toEqual({ q1: 'TEST-Máy', q2: 'TEST-Tệp' })
    await page.goto('/schedule')
    for (const t of ['TEST-Trên máy', 'TEST-Trong tệp', 'TEST-Mới']) await expect(page.getByText(t)).toBeVisible()
  })

  test('AI keys survive import', async ({ page }) => {
    await seed(page, populated)
    await page.evaluate(() => localStorage.setItem('pc-ai', JSON.stringify({ keys: { openai: 'sk-KEEP' } })))
    await upload(page, backupText(other))
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Thay thế dữ liệu hiện tại' }).click()
    await expect.poll(async () => (await readState(page)).name, { timeout: 8000 }).toBe('Test B')
    expect(await page.evaluate(() => localStorage.getItem('pc-ai'))).toContain('sk-KEEP')
  })

  test('wipe asks confirm and keeps AI keys', async ({ page }) => {
    await seed(page, populated)
    await page.evaluate(() => localStorage.setItem('pc-ai', JSON.stringify({ keys: { openai: 'sk-KEEP' } })))
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Xóa dữ liệu' }).click()
    await page.waitForURL('**/')
    expect((await readState(page)).guests || []).toHaveLength(0)
    expect(await page.evaluate(() => localStorage.getItem('pc-ai'))).toContain('sk-KEEP')
  })
})
