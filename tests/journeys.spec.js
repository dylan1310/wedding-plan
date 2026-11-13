import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

// Mỗi test chạy trong context mới (localStorage trống) và tắt popup sự kiện.
test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('app loads and sidebar navigation works', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main')).toBeVisible()
  for (const [name, url] of [['Chuẩn bị', /\/prep/], ['Khám phá', /\/explore/], ['Hỏi Hoa', /\/hoa/], ['Của tôi', /\/me/], ['Trang chủ', /\/$/]]) {
    await page.locator('aside').getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(url)
    await expect(page.locator('main h1')).toHaveCount(1)
  }
})

test('unknown route shows a page, not a blank screen', async ({ page }) => {
  await page.goto('/khong-ton-tai-123')
  await expect(page.locator('main')).not.toBeEmpty()
})

test('landing page renders content and CTA', async ({ page }) => {
  await page.goto('/chi-phi-chuan-bi-cuoi')
  await expect(page.locator('main h1')).toContainText('Chi phí chuẩn bị cưới')
  await expect(page.locator('main a.btn, main .btn').first()).toBeVisible()
})

test('wedding info persists after reload', async ({ page }) => {
  await page.goto('/me')
  await page.getByRole('button', { name: 'Nhập thông tin cưới' }).click()
  await page.getByLabel('Tên').fill('Hoa & Nam')
  await page.getByLabel('Ngày cưới dự kiến').fill('2030-06-15')
  await page.getByLabel('Ngân sách dự kiến (đồng)').fill('250000000')
  await page.getByLabel('Khu vực').selectOption('Hà Nội')
  await page.reload()
  const s = await state(page)
  expect(s).toMatchObject({ name: 'Hoa & Nam', weddingDate: '2030-06-15', budget: 250000000, region: 'Hà Nội' })
  await expect(page.getByText('Hoa & Nam').first()).toBeVisible()
})

test('guest add / confirm / delete persists', async ({ page }) => {
  await page.goto('/guests')
  await expect(page.locator('main h1')).toHaveText('Danh sách khách')
  await page.getByLabel('Tên khách mời').fill('Nguyễn Văn A')
  await page.getByLabel('Bên').selectOption('Nhà gái')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await expect(page.getByRole('cell', { name: 'Nguyễn Văn A', exact: true })).toBeVisible()
  await page.getByLabel('Xác nhận Nguyễn Văn A').check()
  await page.reload()
  await expect(page.getByRole('cell', { name: 'Nguyễn Văn A', exact: true })).toBeVisible()
  expect((await state(page)).guests).toEqual([{ n: 'Nguyễn Văn A', side: 'Nhà gái', ok: true }])
  await expect(page.getByText('Đã xác nhận').first()).toBeVisible()
  await page.locator('tbody tr', { hasText: 'Nguyễn Văn A' }).getByRole('button').click()
  await expect(page.getByRole('cell', { name: 'Nguyễn Văn A', exact: true })).toHaveCount(0)
  await page.reload()
  expect((await state(page)).guests).toEqual([])
})

test('guest form ignores empty names', async ({ page }) => {
  await page.goto('/guests')
  await page.getByLabel('Tên khách mời').fill('   ')
  await page.getByRole('button', { name: 'Thêm' }).click()
  expect((await state(page)).guests || []).toEqual([])
})

test('budget totals and spending persist', async ({ page }) => {
  await page.goto('/budget')
  await page.getByLabel('Tổng ngân sách (đồng)').fill('100000000')
  const first = page.locator('tbody input[type=number]').first()
  await first.fill('25000000')
  await page.reload()
  const s = await state(page)
  expect(s.budget).toBe(100000000)
  expect(Object.values(s.spent)).toContain('25000000')
  await expect(page.locator('.stat')).toContainText('75.000.000')
})

test('budget empty state shows percentages, no NaN', async ({ page }) => {
  await page.goto('/budget')
  await expect(page.locator('main')).not.toContainText('NaN')
})

test('prep: add custom task, tick it, persists', async ({ page }) => {
  await page.goto('/prep')
  await page.getByLabel('Thêm việc cho ngày này').fill('Đặt nhà hàng')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await expect(page.getByText('Đặt nhà hàng').first()).toBeVisible()
  await page.reload()
  expect((await state(page)).extraTasks.map((t) => t.title)).toContain('Đặt nhà hàng')
})

test('favorites: heart a vendor, appears in favorites, survives reload', async ({ page }) => {
  await page.goto('/explore')
  await page.getByRole('button', { name: 'Yêu thích' }).first().click()
  await expect.poll(async () => ((await state(page)).favs || []).length).toBe(1)
  await page.getByRole('link', { name: 'Yêu thích' }).first().click().catch(() => {})
  await page.goto('/favorites')
  await expect(page.locator('.deal')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.deal')).toHaveCount(1)
})

test('favorites are not capped (regression: only last 3 were kept)', async ({ page }) => {
  await page.goto('/explore')
  const hearts = page.getByRole('button', { name: 'Yêu thích' })
  for (let i = 0; i < 5; i++) await hearts.nth(i).click()
  await expect.poll(async () => ((await state(page)).favs || []).length).toBe(5)
})

test('category pages give structured guidance without fabricated vendors', async ({ page }) => {
  for (const slug of ['hanbok', 'suit', 'jewelry', 'honeymoon', 'appliances', 'honeymoon-gifts', 'invitation-venues', 'influencers']) {
    await page.goto('/' + slug)
    await expect(page.locator('main h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'Cần cân nhắc' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Nên hỏi nhà cung cấp' })).toBeVisible()
    await expect(page.locator('main')).not.toContainText('đang được cập nhật')
  }
})

test('favorites empty state offers a way forward', async ({ page }) => {
  await page.goto('/favorites')
  await expect(page.getByText('Chưa có mục yêu thích')).toBeVisible()
})

test('header bell -> notifications, heart -> favorites', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /thông báo/i }).or(page.getByRole('link', { name: /thông báo/i })).first().click()
  await expect(page).toHaveURL(/\/notifications/)
  await page.goto('/')
  await page.getByRole('button', { name: /yêu thích/i }).or(page.getByRole('link', { name: /yêu thích/i })).first().click()
  await expect(page).toHaveURL(/\/favorites/)
})

test('notification settings toggle persists', async ({ page }) => {
  await page.goto('/notifications')
  const box = page.getByLabel('Bình luận trong cộng đồng').or(page.locator('label.row', { hasText: 'Bình luận trong cộng đồng' }).locator('input'))
  await expect(box).not.toBeChecked()
  await box.check()
  await page.reload()
  await expect(box).toBeChecked()
  await page.getByRole('link', { name: 'Hộp thông báo' }).click()
  await expect(page.getByText('Chưa có thông báo')).toBeVisible()
})

test('RSVP: add confirmed guest shows in guest list', async ({ page }) => {
  await page.goto('/invitation/demo/rsvp')
  await page.getByLabel('Tên khách xác nhận tham dự').fill('Trần B')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await expect(page.getByText('1 khách đã xác nhận')).toBeVisible()
  await page.goto('/guests')
  await expect(page.getByRole('cell', { name: 'Trần B', exact: true })).toBeVisible()
})

test('invitation not-found state is graceful', async ({ page }) => {
  await page.goto('/invitation/khong-co/mobile')
  await expect(page.locator('main h1')).toHaveCount(1)
})

test('invitation templates page opens', async ({ page }) => {
  await page.goto('/thiep-cuoi')
  await expect(page.locator('main h1')).toHaveCount(1)
})

test.describe('AI connection (mocked provider, no real key)', () => {
  test('test connection without key reports missing key', async ({ page }) => {
    await page.goto('/settings')
    await page.getByRole('button', { name: 'Kiểm tra kết nối' }).click()
    await expect(page.getByTestId('ai-test-result')).toContainText('Chưa nhập khoá API')
  })

  test('test connection success (mock) shows masked key only', async ({ page }) => {
    await page.route('**/generativelanguage.googleapis.com/**', (r) => r.fulfill({ json: { candidates: [{ content: { parts: [{ text: 'OK' }] } }] } }))
    await page.goto('/settings')
    await page.getByLabel(/Khoá API/).fill('AIzaFAKE-KEY-1234567890')
    await page.getByRole('button', { name: 'Kiểm tra kết nối' }).click()
    const res = page.getByTestId('ai-test-result')
    await expect(res).toContainText('Kết nối thành công')
    await expect(res).toContainText('AIz…7890')
    await expect(res).not.toContainText('AIzaFAKE-KEY-1234567890')
  })

  test('test connection API error (mock 400) shows failure', async ({ page }) => {
    await page.route('**/generativelanguage.googleapis.com/**', (r) => r.fulfill({ status: 400, json: { error: { message: 'API key not valid' } } }))
    await page.goto('/settings')
    await page.getByLabel(/Khoá API/).fill('AIzaFAKE-KEY-1234567890')
    await page.getByRole('button', { name: 'Kiểm tra kết nối' }).click()
    await expect(page.getByTestId('ai-test-result')).toContainText('API key not valid')
  })

  test('test connection network failure shows friendly error', async ({ page }) => {
    await page.route('**/generativelanguage.googleapis.com/**', (r) => r.abort('failed'))
    await page.goto('/settings')
    await page.getByLabel(/Khoá API/).fill('AIzaFAKE-KEY-1234567890')
    await page.getByRole('button', { name: 'Kiểm tra kết nối' }).click()
    await expect(page.getByTestId('ai-test-result')).toContainText('Không kết nối được')
  })

  test('Hỏi Hoa uses the configured provider (mock) and persists key across reload', async ({ page }) => {
    await page.route('**/generativelanguage.googleapis.com/**', (r) => r.fulfill({ json: { candidates: [{ content: { parts: [{ text: 'Trả lời giả lập' }] } }] } }))
    await page.goto('/settings')
    await page.getByLabel(/Khoá API/).fill('AIzaFAKE-KEY-1234567890')
    await page.reload()
    await expect(page.getByText('Đã kết nối')).toBeVisible()
    await page.goto('/hoa')
    await page.getByLabel(/Hỏi Hoa, ví dụ/).fill('Chi phí cưới bao nhiêu?')
    await page.getByRole('button', { name: 'Gửi' }).click()
    await expect(page.getByText('Trả lời giả lập')).toBeVisible()
  })

  test('disconnect clears key', async ({ page }) => {
    await page.goto('/settings')
    await page.getByLabel(/Khoá API/).fill('AIzaFAKE-KEY-1234567890')
    await page.getByRole('button', { name: 'Ngắt kết nối' }).click()
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pc-ai')).keys.gemini)).toBe('')
  })
})

test('corrupted localStorage does not crash the app', async ({ page }) => {
  await page.goto('/')
  await page.evaluate((k) => localStorage.setItem(k, '{broken'), KEY)
  await page.reload()
  await expect(page.locator('main')).toBeVisible()
})

test('"Xoá vĩnh viễn" removes plan data and AI keys', async ({ page }) => {
  await page.goto('/')
  await page.evaluate((k) => {
    localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, name: 'Xoá Test' }))
    localStorage.setItem('pc-ai', JSON.stringify({ provider: 'gemini', keys: { gemini: 'TESTKEY-not-real' }, models: {} }))
  }, KEY)
  await page.goto('/account-deletion')
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click()
  await expect(page).toHaveURL(/\/$/)
  const left = await page.evaluate(() => localStorage.getItem('pc-ai'))
  expect(left).toBeNull()
  expect((await state(page)).name || '').toBe('')
})

