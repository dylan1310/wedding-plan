import { test, expect } from '@playwright/test'

// Phase 2 personalization: couple identity, Home overview, and Home ⇄ /schedule consistency (defect 7.1).
const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

const agenda = (page) => page.getByTestId('home-agenda')

async function addAppt(page, t, d) {
  await page.goto('/schedule')
  await page.getByLabel('Nội dung').fill(t)
  await page.getByLabel('Ngày').fill(d)
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  await expect.poll(async () => ((await state(page)).schedule || []).map((x) => x.t)).toContain(t)
}

test('Home shows the couple identity and no generic stat tiles on a fresh install', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trung Hiếu & Xuân Trúc')
  await expect(page.getByTestId('app-sticky-header')).toContainText('Plan Cưới')
  await expect(page.locator('main .stat')).toHaveCount(0)
  // No invented figures: empty data shows setup text, not zeros or percentages.
  const sum = page.getByRole('region', { name: 'Làm nhanh' })
  await expect(sum).toContainText('Chưa có danh sách khách')
  await expect(sum).toContainText('Chưa đặt ngân sách')
  await expect(page.locator('main')).not.toContainText('0%')
  await expect(page.locator('main')).not.toContainText('anh chị')
  await expect(page.getByRole('region', { name: 'Đếm ngược' })).toHaveCount(0)
})

test('Home agenda reflects /schedule create, edit, delete and undo from the same stored list', async ({ page }) => {
  await addAppt(page, 'TEST-Thử váy', '2090-03-04')
  await page.goto('/')
  await expect(agenda(page)).toContainText('TEST-Thử váy')
  await expect(agenda(page)).toContainText('04/03')
  await expect(agenda(page).locator('[data-kind="appt"]')).toHaveCount(1)

  // Edit on /schedule → Home shows the new title and date.
  await page.goto('/schedule')
  await page.getByRole('button', { name: 'Sửa lịch hẹn TEST-Thử váy' }).click()
  const form = page.getByRole('form', { name: 'Sửa lịch hẹn TEST-Thử váy' })
  await form.getByLabel('Nội dung').fill('TEST-Thử món')
  await form.getByLabel('Ngày').fill('2090-05-06')
  await form.getByRole('button', { name: 'Lưu' }).click()
  await expect.poll(async () => (await state(page)).schedule.map((x) => [x.t, x.d])).toEqual([['TEST-Thử món', '2090-05-06']])
  await page.goto('/')
  await expect(agenda(page)).toContainText('TEST-Thử món')
  await expect(agenda(page)).toContainText('06/05')
  await expect(agenda(page)).not.toContainText('TEST-Thử váy')

  // Delete → gone from Home; undo → back on Home.
  await page.goto('/schedule')
  await page.getByRole('button', { name: 'Xoá lịch hẹn TEST-Thử món' }).click()
  await expect.poll(async () => ((await state(page)).schedule || []).length).toBe(0)
  await page.goto('/')
  await expect(agenda(page)).not.toContainText('TEST-Thử món')
  await expect(agenda(page)).toContainText('Chưa có lịch hẹn hay việc nào có ngày')

  await addAppt(page, 'TEST-Chụp ảnh', '2090-07-08')
  await page.getByRole('button', { name: 'Xoá lịch hẹn TEST-Chụp ảnh' }).click()
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect.poll(async () => (await state(page)).schedule.map((x) => x.t)).toEqual(['TEST-Chụp ảnh'])
  await page.goto('/')
  await expect(agenda(page)).toContainText('TEST-Chụp ảnh')
})

test('Home agenda survives reload and does not keep a second copy of appointments', async ({ page }) => {
  await addAppt(page, 'TEST-Gặp nhà hàng', '2090-09-10')
  await page.reload()
  await page.goto('/')
  await expect(agenda(page)).toContainText('TEST-Gặp nhà hàng')
  const s = await state(page)
  const keys = Object.keys(s).filter((k) => JSON.stringify(s[k]).includes('TEST-Gặp nhà hàng'))
  expect(keys).toEqual(['schedule'])
})

test('Home agenda ignores past appointments and malformed entries', async ({ page }) => {
  await page.addInitScript((k) => {
    if (localStorage.getItem(k)) return
    localStorage.setItem(k, JSON.stringify({ schedule: [{ id: 1, t: 'TEST-Đã qua', d: '2001-01-01' }, { id: 2, t: 'TEST-Sắp tới', d: '2090-01-02' }, { id: 3, d: '2090-01-03' }, null] }))
  }, KEY)
  await page.goto('/')
  await expect(agenda(page)).toContainText('TEST-Sắp tới')
  await expect(agenda(page)).not.toContainText('TEST-Đã qua')
  await expect(agenda(page).locator('.row')).toHaveCount(1)
})

// Defect 7.3: no region is assumed. Fresh installs show "Chưa chọn"; saved regions are kept as they are.
test.describe('region is never assumed', () => {
  async function openInfo(page) {
    await page.goto('/me')
    await page.getByRole('button', { name: 'Nhập thông tin cưới' }).click()
    return page.getByLabel('Khu vực')
  }
  test('fresh install: no region stored, form shows Chưa chọn, saving keeps it empty', async ({ page }) => {
    const sel = await openInfo(page)
    await expect(sel).toHaveValue('')
    await expect(sel.locator('option').first()).toHaveText('Chưa chọn')
    expect((await state(page)).region).toBe('')
    await page.getByLabel('Ngày cưới dự kiến').fill('2090-02-03')
    await page.getByRole('button', { name: 'Lưu', exact: true }).click()
    await expect.poll(async () => (await state(page)).weddingDate).toBe('2090-02-03')
    expect((await state(page)).region).toBe('')
    await expect(page.locator('main')).not.toContainText('TP.HCM')
  })
  for (const region of ['TP.HCM', 'Hà Nội', 'TEST-Đà Lạt']) {
    test(`saved region "${region}" is preserved`, async ({ page }) => {
      await page.addInitScript(([k, r]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, region: r })) }, [KEY, region])
      const sel = await openInfo(page)
      await expect(sel).toHaveValue(region)
      await page.getByRole('button', { name: 'Lưu', exact: true }).click()
      await expect.poll(async () => (await state(page)).region).toBe(region)
    })
  }
})

// Decision D-1: neutral address ("hai bạn"), no groom/bride roles assigned to the couple.
test.describe('neutral wording', () => {
  for (const path of ['/', '/prep', '/explore', '/hoa', '/me', '/couple-diary', '/board', '/documents', '/faq', '/thiep-cuoi', '/settings', '/khong-co-trang-nay']) {
    test(`no "anh chị" on ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('main')).toBeVisible()
      await expect(page.locator('main')).not.toContainText(/anh chị/i)
    })
  }
  test('document templates name the couple, never as cô dâu / chú rể', async ({ page }) => {
    await page.goto('/documents')
    const cards = page.locator('button.doccard')
    await cards.first().waitFor()
    const n = await cards.count()
    expect(n).toBeGreaterThan(5)
    for (let i = 0; i < n; i++) {
      await cards.nth(i).click()
      await expect(page.locator('.docpaper')).toBeVisible()
      const text = await page.locator('.docpaper').innerText()
      expect(text, await cards.nth(i).innerText()).not.toMatch(/cô dâu|chú rể|nhà trai|nhà gái|anh chị|tại \./i)
    }
    await page.getByRole('button', { name: 'Kịch bản cho MC dẫn tiệc' }).click()
    await expect(page.locator('.docpaper')).toContainText('Trung Hiếu & Xuân Trúc')
  })
  test('a new invitation starts with the couple names and neutral field labels', async ({ page }) => {
    await page.goto('/thiep-cuoi')
    await page.getByRole('button', { name: /Tạo thiệp mẫu/ }).first().click()
    await expect(page.getByLabel('Tên thứ nhất')).toHaveValue('Trung Hiếu')
    await expect(page.getByLabel('Tên thứ hai')).toHaveValue('Xuân Trúc')
    await expect(page.locator('main')).not.toContainText(/cô dâu|chú rể/i)
  })
})
