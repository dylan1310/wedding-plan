import { test, expect } from '@playwright/test'

// Defect 7.4: diary delete uses the app's undo pattern. "Đã xoá" is only shown after the store confirmed the write;
// Hoàn tác restores the entry at its old position; once the 10-second undo window ends the entry is gone for good.
const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)
const texts = async (page) => ((await state(page)).diary || []).map((x) => x.txt)
const ENTRIES = [
  { id: 3, d: '03/01/2030', txt: 'TEST-Ba' },
  { id: 2, d: '02/01/2030', txt: 'TEST-Hai' },
  { id: 1, d: '01/01/2030', txt: 'TEST-Một' },
]

test.beforeEach(async ({ page }) => {
  await page.addInitScript(([k, entries]) => {
    sessionStorage.setItem('evt', '1')
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, diary: entries }))
    // Simulated storage failure for the plan key, switched on with window.__failState = true.
    const orig = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, v) {
      if (window.__failState && key === k) throw new DOMException('quota', 'QuotaExceededError')
      return orig.call(this, key, v)
    }
  }, [KEY, ENTRIES])
})

test('undo puts the deleted entry back at its original position', async ({ page }) => {
  await page.goto('/couple-diary')
  await page.getByRole('button', { name: 'Xoá nhật ký ngày 02/01/2030' }).click()
  await expect(page.locator('.toasts')).toContainText('Đã xoá trang nhật ký ngày 02/01/2030')
  await expect.poll(() => texts(page)).toEqual(['TEST-Ba', 'TEST-Một'])
  await expect(page.locator('main')).not.toContainText('TEST-Hai')
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect.poll(() => texts(page)).toEqual(['TEST-Ba', 'TEST-Hai', 'TEST-Một'])
  await expect(page.locator('main p')).toContainText(['TEST-Ba', 'TEST-Hai', 'TEST-Một'])
})

test('undo stays available for 10 seconds, then the delete is permanent and survives restart', async ({ page }) => {
  await page.clock.install()
  await page.goto('/couple-diary')
  await page.getByRole('button', { name: 'Xoá nhật ký ngày 03/01/2030' }).click()
  await expect.poll(() => texts(page)).toEqual(['TEST-Hai', 'TEST-Một'])
  await page.clock.fastForward(9000)
  await expect(page.getByRole('button', { name: 'Hoàn tác' })).toBeVisible()
  await page.clock.fastForward(1500)
  await expect(page.getByRole('button', { name: 'Hoàn tác' })).toHaveCount(0)
  await page.reload()
  await expect(page.locator('main')).toContainText('TEST-Hai')
  await expect(page.locator('main')).not.toContainText('TEST-Ba')
  expect(await texts(page)).toEqual(['TEST-Hai', 'TEST-Một'])
})

test('restarting during the undo window keeps the delete (no hidden copy comes back)', async ({ page }) => {
  await page.goto('/couple-diary')
  await page.getByRole('button', { name: 'Xoá nhật ký ngày 01/01/2030' }).click()
  await expect.poll(() => texts(page)).toEqual(['TEST-Ba', 'TEST-Hai'])
  await page.reload()
  await expect(page.getByRole('button', { name: 'Hoàn tác' })).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('TEST-Một')
  expect(JSON.stringify(await state(page))).not.toContain('TEST-Một')
})

test('closing the toast without undo keeps the delete; cancelling an edit changes nothing', async ({ page }) => {
  await page.goto('/couple-diary')
  await page.getByRole('button', { name: 'Sửa nhật ký ngày 02/01/2030' }).click()
  await page.getByLabel('Sửa nhật ký', { exact: true }).fill('TEST-Không lưu')
  await page.getByRole('button', { name: 'Huỷ' }).click()
  expect(await texts(page)).toEqual(['TEST-Ba', 'TEST-Hai', 'TEST-Một'])
  await page.getByRole('button', { name: 'Xoá nhật ký ngày 02/01/2030' }).click()
  await page.getByRole('button', { name: 'Đóng thông báo' }).click()
  await expect(page.getByRole('button', { name: 'Hoàn tác' })).toHaveCount(0)
  expect(await texts(page)).toEqual(['TEST-Ba', 'TEST-Một'])
})

test('a failed write does not report the delete and keeps the entry', async ({ page }) => {
  await page.goto('/couple-diary')
  await expect(page.locator('main')).toContainText('TEST-Hai')
  await page.evaluate(() => { window.__failState = true })
  await page.getByRole('button', { name: 'Xoá nhật ký ngày 02/01/2030' }).click()
  await expect(page.locator('.toasts')).toContainText('Chưa lưu được thay đổi')
  await expect(page.locator('.toasts')).not.toContainText('Đã xoá')
  await expect(page.getByRole('button', { name: 'Hoàn tác' })).toHaveCount(0)
  await expect(page.locator('main')).toContainText('TEST-Hai')
  await page.evaluate(() => { window.__failState = false })
  expect(await texts(page)).toEqual(['TEST-Ba', 'TEST-Hai', 'TEST-Một'])
})
