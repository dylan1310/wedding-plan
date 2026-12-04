// Phase 7 — luồng đầu-cuối trên web: mở lần đầu -> nhập thông tin -> việc -> khách -> hỏi giá -> ngân sách
// -> lịch -> rời trang/quay lại -> nền -> đóng/mở lại -> xuất -> không có khoá AI -> nhập -> kiểm tra -> xoá+hoàn tác -> xoá dữ liệu.
// "Đóng/mở lại" trên web = đóng tab và mở tab mới cùng hồ sơ trình duyệt (dữ liệu localStorage còn lại).
import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const KEY = 'plancuoi-state-v1'
const FAKE_AI = 'TESTKEY-not-real-e2e'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

test('end-to-end user flow (web)', async ({ context }) => {
  test.setTimeout(90_000)
  await context.addInitScript(() => sessionStorage.setItem('evt', '1'))
  let page = await context.newPage()
  page.on('dialog', (d) => d.accept())

  // 1. Mở lần đầu: chưa có ngày cưới -> màn hình bắt đầu.
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Bắt đầu' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trung Hiếu & Xuân Trúc')

  // 2. Nhập thông tin cưới (Lưu bắt buộc).
  await page.getByRole('link', { name: 'Nhập thông tin cưới' }).click()
  await page.getByLabel('Tên', { exact: true }).fill('TEST-E2E Lan')
  await page.getByLabel('Ngày cưới dự kiến').fill('2031-06-01')
  await page.getByLabel('Ngân sách dự kiến (đồng)').fill('300000000')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByText('Đã cập nhật thông tin cưới')).toBeVisible()
  expect(await state(page)).toMatchObject({ name: 'TEST-E2E Lan', weddingDate: '2031-06-01', budget: 300000000 })

  // 3–4. Tạo việc rồi hoàn thành.
  await page.goto('/prep')
  await page.getByLabel('Thêm việc cho ngày này').fill('TEST-E2E Đặt nhẫn')
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  const task = page.getByRole('checkbox', { name: /TEST-E2E Đặt nhẫn/ })
  await task.check()
  await expect(task).toBeChecked()
  let s = await state(page)
  const ti = s.extraTasks.findIndex((x) => x.title === 'TEST-E2E Đặt nhẫn')
  expect(ti).toBeGreaterThanOrEqual(0)
  expect(s.done['x' + ti]).toBe(true)

  // 5–6. Thêm khách, cập nhật xác nhận tham dự.
  await page.goto('/guests')
  await page.getByLabel('Tên khách mời').fill('TEST-E2E Khách Một')
  await page.getByLabel('Bên', { exact: true }).selectOption('Nhà gái')
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  await page.getByLabel('Tên khách mời').fill('TEST-E2E Khách Hai')
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Xác nhận TEST-E2E Khách Một' }).check()
  expect((await state(page)).guests).toEqual([
    { n: 'TEST-E2E Khách Một', side: 'Nhà gái', ok: true },
    expect.objectContaining({ n: 'TEST-E2E Khách Hai', ok: false }),
  ])

  // 7. Tạo mục hỏi giá từ trang nhà cung cấp.
  await page.goto('/vendor/201')
  await page.getByRole('button', { name: 'Thêm vào danh sách hỏi giá' }).click()
  await page.waitForURL(/\/quote$/)
  await expect(page.getByRole('link', { name: /White Palace Hoàng Văn Thụ/ })).toBeVisible()
  expect((await state(page)).quotes).toEqual([expect.objectContaining({ id: 201, name: 'White Palace Hoàng Văn Thụ' })])

  // 8. Cập nhật ngân sách và khoản đã chi.
  await page.goto('/budget')
  await page.getByLabel('Tổng ngân sách (đồng)').fill('350000000')
  await page.getByLabel('Đã chi: Nhà hàng tiệc cưới').fill('120000000')
  s = await state(page)
  expect(s.budget).toBe(350000000)
  expect(String(s.spent['Nhà hàng tiệc cưới'])).toBe('120000000')

  // 9. Lịch hẹn.
  await page.goto('/schedule')
  await page.getByLabel('Nội dung').fill('TEST-E2E Thử váy')
  await page.getByLabel('Ngày', { exact: true }).fill('2031-03-10')
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  await expect(page.getByText('TEST-E2E Thử váy')).toBeVisible()
  await expect(page.getByText('10/3/2031')).toBeVisible()

  // 10. Rời trang rồi quay lại: dữ liệu còn.
  await page.goto('/explore')
  await page.goBack()
  await expect(page.getByText('TEST-E2E Thử váy')).toBeVisible()

  // 11. Ứng dụng xuống nền (tab ẩn) rồi trở lại.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('pagehide'))
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.getByText('TEST-E2E Thử váy')).toBeVisible()

  // 12. Đóng hẳn rồi mở lại (tab mới, cùng hồ sơ trình duyệt).
  await page.close()
  page = await context.newPage()
  page.on('dialog', (d) => d.accept())
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chào TEST-E2E Lan')
  await expect(page.getByRole('region', { name: 'Đếm ngược' })).toBeVisible()
  const before = await state(page)
  expect(before.guests).toHaveLength(2)
  expect(before.schedule).toEqual([expect.objectContaining({ t: 'TEST-E2E Thử váy', d: '2031-03-10' })])

  // 13–14. Xuất dữ liệu; bản xuất không chứa khoá AI.
  await page.evaluate((v) => localStorage.setItem('pc-ai', JSON.stringify({ keys: { openai: v } })), FAKE_AI)
  await page.goto('/me')
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
  const txt = fs.readFileSync(await dl.path(), 'utf8')
  const backup = JSON.parse(txt)
  expect(backup).toMatchObject({ app: 'plan-cuoi', version: 1 })
  expect(txt).not.toContain(FAKE_AI)
  expect(txt).not.toContain('pc-ai')
  const exported = JSON.parse(backup.data[KEY])
  expect(exported.name).toBe('TEST-E2E Lan')

  // 15–16. Làm thay đổi dữ liệu, rồi nhập lại bản sao lưu (thay thế) -> dữ liệu khớp bản xuất.
  await page.goto('/guests')
  await page.getByRole('button', { name: 'Xoá TEST-E2E Khách Hai' }).click()
  expect((await state(page)).guests).toHaveLength(1)
  await page.goto('/me')
  await page.getByTestId('import-file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(txt) })
  await expect(page.getByTestId('import-preview')).toBeVisible()
  await page.getByRole('button', { name: 'Thay thế dữ liệu hiện tại' }).click()
  await page.waitForURL(/\/me/); await page.waitForLoadState('load')
  await expect.poll(async () => (await state(page)).guests?.length).toBe(2)
  const after = await state(page)
  for (const k of ['name', 'weddingDate', 'budget', 'spent', 'guests', 'extraTasks', 'done', 'quotes', 'schedule']) expect(after[k], k).toEqual(before[k])
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('pc-ai'))).keys.openai).toBe(FAKE_AI) // nhập không đụng khoá AI

  // 17. Xoá một mục rồi hoàn tác.
  await page.goto('/schedule')
  await page.getByRole('button', { name: /^Xoá lịch hẹn/ }).click()
  await expect(page.getByText('Chưa có lịch hẹn')).toBeVisible()
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect(page.getByText('TEST-E2E Thử váy')).toBeVisible()
  expect((await state(page)).schedule).toEqual(before.schedule)

  // 18. Xoá toàn bộ dữ liệu (kèm khoá AI) -> app trở về trạng thái mở lần đầu.
  await page.goto('/settings')
  await page.getByRole('link', { name: 'Xoá toàn bộ dữ liệu' }).click()
  await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click()
  await page.waitForURL((u) => u.pathname === '/')
  await expect(page.getByRole('region', { name: 'Bắt đầu' })).toBeVisible()
  const wiped = await state(page)
  expect(wiped.name || '').toBe('')
  expect(wiped.guests || []).toEqual([])
  expect(await page.evaluate(() => localStorage.getItem('pc-ai'))).toBeNull()
  await page.goto('/me')
  await expect(page.getByRole('button', { name: 'Hoàn tác lần nhập gần nhất' })).toHaveCount(0) // bản chụp hoàn tác đã bị xoá
})
