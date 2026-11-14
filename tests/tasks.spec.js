// Việc riêng (trang Chuẩn bị): tạo, sửa (tên, hạn, ưu tiên), hoàn thành, xoá + hoàn tác, lọc/sắp xếp, trạng thái trống, lưu bền.
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

async function openPrep(page) {
  await page.goto('/prep')
  await expect(page.getByRole('group', { name: 'Xem việc riêng' })).toBeVisible()
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY)
}
// Ghi dữ liệu mẫu vào state đã có rồi tải lại (giống mở lại app với dữ liệu cũ).
async function seed(page, patch) {
  await page.evaluate(([k, p]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), ...p })), [KEY, patch])
  await page.reload()
  await expect(page.getByRole('group', { name: 'Xem việc riêng' })).toBeVisible()
}
const rows = (page) => page.locator('label.task', { hasText: 'TEST-T' })
const titles = async (page) => (await rows(page).allInnerTexts()).map((t) => t.split('\n')[0].trim())

test('create a task for the selected day, edit title/due date/priority, and it persists', async ({ page }) => {
  await openPrep(page)
  await page.getByLabel('Thêm việc cho ngày này').fill('TEST-T Đặt nhẫn')
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: /TEST-T Đặt nhẫn/ })).toBeVisible()
  const added = (await state(page)).extraTasks.find((x) => x.title === 'TEST-T Đặt nhẫn')
  expect(added.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)

  await page.getByRole('button', { name: 'Sửa việc TEST-T Đặt nhẫn' }).click()
  await page.getByLabel('Sửa tên việc').fill('   ')
  await expect(page.getByRole('button', { name: 'Lưu việc' })).toBeDisabled() // tên trống không lưu được
  await page.getByLabel('Sửa tên việc').fill('TEST-T Đặt nhẫn cưới')
  await page.getByLabel('Hạn việc').fill('2031-02-14')
  await page.getByLabel('Mức ưu tiên').selectOption('high')
  await page.getByRole('button', { name: 'Lưu việc' }).click()

  expect((await state(page)).extraTasks.find((x) => x.title === 'TEST-T Đặt nhẫn cưới')).toEqual({ title: 'TEST-T Đặt nhẫn cưới', date: '2031-02-14', pri: 'high' })
  await page.reload()
  await page.getByRole('button', { name: 'Tất cả việc riêng' }).click()
  const row = rows(page).filter({ hasText: 'TEST-T Đặt nhẫn cưới' })
  await expect(row).toContainText('14/02/2031')
  await expect(row).toContainText('Ưu tiên cao')

  // Hạ ưu tiên về Thường -> trường pri bị bỏ, dữ liệu khác giữ nguyên.
  await page.getByRole('button', { name: 'Sửa việc TEST-T Đặt nhẫn cưới' }).click()
  await page.getByLabel('Mức ưu tiên').selectOption('normal')
  await page.getByRole('button', { name: 'Lưu việc' }).click()
  expect((await state(page)).extraTasks.find((x) => x.title === 'TEST-T Đặt nhẫn cưới')).toEqual({ title: 'TEST-T Đặt nhẫn cưới', date: '2031-02-14' })
})

test('all-tasks view: sorted by due date then priority, filters and empty states', async ({ page }) => {
  await openPrep(page)
  await seed(page, {
    extraTasks: [{ title: 'TEST-T Muộn', date: '2031-01-05' }, { title: 'TEST-T Sớm', date: '2031-01-02' }, { title: 'TEST-T Gấp', date: '2031-01-05', pri: 'high' }, { title: 'TEST-T Xong', date: '2031-01-01' }],
    done: { x3: true },
  })
  await page.getByRole('button', { name: 'Tất cả việc riêng' }).click()
  await expect(page.getByRole('button', { name: 'Chưa xong' })).toHaveAttribute('aria-pressed', 'true') // mặc định
  expect(await titles(page)).toEqual(['TEST-T Sớm', 'TEST-T Gấp', 'TEST-T Muộn'])
  await page.getByRole('button', { name: 'Đã xong' }).click()
  expect(await titles(page)).toEqual(['TEST-T Xong'])
  await page.getByRole('button', { name: 'Tất cả', exact: true }).click()
  expect(await titles(page)).toEqual(['TEST-T Xong', 'TEST-T Sớm', 'TEST-T Gấp', 'TEST-T Muộn'])

  await seed(page, { extraTasks: [], done: {} })
  await page.getByRole('button', { name: 'Tất cả việc riêng' }).click()
  await expect(page.getByTestId('tasks-empty')).toBeVisible()
  await page.getByRole('button', { name: 'Đã xong' }).click()
  await expect(page.getByTestId('tasks-empty')).toHaveText('Chưa có việc nào đã xong.')
  await page.getByRole('button', { name: 'Ngày đã chọn' }).click()
  await expect(page.getByTestId('tasks-empty')).toHaveText('Chưa có việc cho ngày này.')
})

test('undo of a delete while another task is being edited still saves the edit to that task', async ({ page }) => {
  await openPrep(page)
  await seed(page, { extraTasks: [{ title: 'TEST-T A', date: '2031-01-01' }, { title: 'TEST-T B', date: '2031-01-02' }, { title: 'TEST-T C', date: '2031-01-03' }], done: {} })
  await page.getByRole('button', { name: 'Tất cả việc riêng' }).click()
  await page.getByRole('button', { name: 'Xoá việc TEST-T A' }).click()
  await page.getByRole('button', { name: 'Sửa việc TEST-T C' }).click()
  await page.getByRole('button', { name: 'Hoàn tác' }).click() // A quay lại vị trí 0, các chỉ số dời đi
  await page.getByLabel('Sửa tên việc').fill('TEST-T C mới')
  await page.getByRole('button', { name: 'Lưu việc' }).click()
  expect((await state(page)).extraTasks.map((x) => x.title)).toEqual(['TEST-T A', 'TEST-T B', 'TEST-T C mới'])
})

test('complete persists; delete removes task and its done flag; undo restores both', async ({ page }) => {
  await openPrep(page)
  await seed(page, { extraTasks: [{ title: 'TEST-T Một', date: '2031-01-01' }, { title: 'TEST-T Hai', date: '2031-01-02' }], done: {} })
  await page.getByRole('button', { name: 'Tất cả việc riêng' }).click()
  await page.getByRole('button', { name: 'Tất cả', exact: true }).click()
  await page.getByRole('checkbox', { name: /TEST-T Hai/ }).check()
  expect((await state(page)).done.x1).toBe(true)
  await page.reload()
  await page.getByRole('button', { name: 'Tất cả việc riêng' }).click()
  await page.getByRole('button', { name: 'Tất cả', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: /TEST-T Hai/ })).toBeChecked()

  await page.getByRole('button', { name: 'Xoá việc TEST-T Một' }).click()
  await expect(page.getByText('Đã xoá việc')).toBeVisible()
  let s = await state(page)
  expect(s.extraTasks.map((x) => x.title)).toEqual(['TEST-T Hai'])
  expect(s.done.x0).toBe(true) // cờ hoàn thành dời theo việc còn lại
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  s = await state(page)
  expect(s.extraTasks.map((x) => x.title)).toEqual(['TEST-T Một', 'TEST-T Hai'])
  expect(!!s.done.x0).toBe(false); expect(s.done.x1).toBe(true)
  await expect(page.getByRole('checkbox', { name: /TEST-T Hai/ })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: /TEST-T Một/ })).not.toBeChecked()
})
