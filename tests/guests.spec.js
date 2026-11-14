// Danh sách khách: thêm, sửa, xác nhận tham dự, tìm (không dấu), lọc theo bên/trạng thái, xoá + hoàn tác, lưu bền, dữ liệu cũ.
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

async function openGuests(page, guests) {
  await page.goto('/guests')
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY)
  if (guests) {
    await page.evaluate(([k, g]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), guests: g })), [KEY, guests])
    await page.reload()
  }
  await expect(page.getByLabel('Tên khách mời')).toBeVisible()
}
const names = async (page) => (await page.locator('table.tbl tbody tr td:nth-child(2)').allInnerTexts()).map((t) => t.trim())

test('add, RSVP and edit a guest; everything persists after reload', async ({ page }) => {
  await openGuests(page, [])
  await page.getByLabel('Tên khách mời').fill('TEST-G Nguyễn Văn An')
  await page.getByLabel('Bên', { exact: true }).selectOption('Nhà gái')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByRole('checkbox', { name: 'Xác nhận TEST-G Nguyễn Văn An' }).check()
  expect((await state(page)).guests).toEqual([{ n: 'TEST-G Nguyễn Văn An', side: 'Nhà gái', ok: true }])

  await page.getByRole('button', { name: 'Sửa TEST-G Nguyễn Văn An' }).click()
  await page.getByLabel('Sửa tên khách').fill(' ')
  await expect(page.getByRole('button', { name: 'Lưu khách' })).toBeDisabled()
  await page.getByLabel('Sửa tên khách').fill('TEST-G Nguyễn Văn Bình')
  await page.getByLabel('Sửa bên').selectOption('Chung')
  await page.getByRole('button', { name: 'Lưu khách' }).click()
  expect((await state(page)).guests).toEqual([{ n: 'TEST-G Nguyễn Văn Bình', side: 'Chung', ok: true }]) // RSVP giữ nguyên

  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Xác nhận TEST-G Nguyễn Văn Bình' })).toBeChecked()
  await expect(page.locator('table.tbl')).toContainText('Chung')
})

test('cancel edit changes nothing', async ({ page }) => {
  await openGuests(page, [{ n: 'TEST-G Lan', side: 'Nhà trai', ok: false }])
  await page.getByRole('button', { name: 'Sửa TEST-G Lan' }).click()
  await page.getByLabel('Sửa tên khách').fill('TEST-G Đổi')
  await page.getByRole('button', { name: 'Huỷ', exact: true }).click()
  expect((await state(page)).guests).toEqual([{ n: 'TEST-G Lan', side: 'Nhà trai', ok: false }])
  await expect(page.getByRole('checkbox', { name: 'Xác nhận TEST-G Lan' })).toBeVisible()
})

test('search ignores Vietnamese accents; side and RSVP filters combine; edits act on the right guest', async ({ page }) => {
  await openGuests(page, [
    { n: 'TEST-G Nguyễn Thị Hoa', side: 'Nhà gái', ok: true },
    { n: 'TEST-G Trần Đức', side: 'Nhà trai', ok: false },
    { n: 'TEST-G Nguyên Khang', side: 'Nhà trai', ok: true },
    { n: 'TEST-G Lê Mai', side: 'Chung', ok: false },
  ])
  await page.getByLabel('Tìm khách theo tên').fill('nguyen')
  expect(await names(page)).toEqual(['TEST-G Nguyễn Thị Hoa', 'TEST-G Nguyên Khang'])
  await expect(page.getByRole('status').filter({ hasText: 'Đang hiện' })).toHaveText('Đang hiện 2/4 khách.')
  await page.getByLabel('Lọc theo bên').selectOption('Nhà trai')
  expect(await names(page)).toEqual(['TEST-G Nguyên Khang'])
  await page.getByLabel('Tìm khách theo tên').fill('duc')
  expect(await names(page)).toEqual(['TEST-G Trần Đức'])
  await page.getByLabel('Lọc theo xác nhận').selectOption('ok')
  await expect(page.getByTestId('guests-no-match')).toBeVisible()

  await page.getByLabel('Tìm khách theo tên').fill('')
  await page.getByLabel('Lọc theo bên').selectOption('all')
  await page.getByLabel('Lọc theo xác nhận').selectOption('no')
  expect(await names(page)).toEqual(['TEST-G Trần Đức', 'TEST-G Lê Mai'])
  // Xác nhận trong danh sách đã lọc phải cập nhật đúng khách (chỉ số gốc), không phải hàng thứ n của bảng lọc.
  // click (không phải check): hàng rời khỏi bộ lọc "Chưa xác nhận" ngay khi được xác nhận.
  await page.getByRole('checkbox', { name: 'Xác nhận TEST-G Lê Mai' }).click()
  await expect(page.getByRole('checkbox', { name: 'Xác nhận TEST-G Lê Mai' })).toHaveCount(0)
  const g = (await state(page)).guests
  expect(g.map((x) => x.ok)).toEqual([true, false, true, true])
  expect(await names(page)).toEqual(['TEST-G Trần Đức'])
})

test('delete with undo restores the guest at the same position', async ({ page }) => {
  await openGuests(page, [{ n: 'TEST-G A', side: 'Nhà trai', ok: false }, { n: 'TEST-G B', side: 'Nhà gái', ok: true }, { n: 'TEST-G C', side: 'Chung', ok: false }])
  await page.getByRole('button', { name: 'Xoá TEST-G B' }).click()
  await expect(page.getByText('Đã xoá TEST-G B')).toBeVisible()
  expect((await state(page)).guests.map((x) => x.n)).toEqual(['TEST-G A', 'TEST-G C'])
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  expect((await state(page)).guests).toEqual([{ n: 'TEST-G A', side: 'Nhà trai', ok: false }, { n: 'TEST-G B', side: 'Nhà gái', ok: true }, { n: 'TEST-G C', side: 'Chung', ok: false }])
})

test('undo of a delete while another guest is being edited still saves the edit to that guest', async ({ page }) => {
  await openGuests(page, [{ n: 'TEST-G A', side: 'Nhà trai', ok: false }, { n: 'TEST-G B', side: 'Nhà gái', ok: false }, { n: 'TEST-G C', side: 'Chung', ok: false }])
  await page.getByRole('button', { name: 'Xoá TEST-G A' }).click()
  await page.getByRole('button', { name: 'Sửa TEST-G C' }).click()
  await page.getByRole('button', { name: 'Hoàn tác' }).click() // A quay lại vị trí 0, các chỉ số dời đi
  await page.getByLabel('Sửa tên khách').fill('TEST-G C mới')
  await page.getByRole('button', { name: 'Lưu khách' }).click()
  expect((await state(page)).guests.map((x) => x.n)).toEqual(['TEST-G A', 'TEST-G B', 'TEST-G C mới'])
})

test('legacy guest records keep their extra fields through RSVP and edit', async ({ page }) => {
  await openGuests(page, [{ n: 'TEST-G Cũ', side: 'Nhà trai', ok: false, table: 3, note: 'ăn chay' }])
  await page.getByRole('checkbox', { name: 'Xác nhận TEST-G Cũ' }).check()
  await page.getByRole('button', { name: 'Sửa TEST-G Cũ' }).click()
  await page.getByLabel('Sửa tên khách').fill('TEST-G Cũ Mới')
  await page.getByRole('button', { name: 'Lưu khách' }).click()
  expect((await state(page)).guests).toEqual([{ n: 'TEST-G Cũ Mới', side: 'Nhà trai', ok: true, table: 3, note: 'ăn chay' }])
})
