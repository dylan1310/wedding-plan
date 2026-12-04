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
  // Explicit save: nothing is written until "Lưu"; success is only reported after set().
  expect((await state(page)).name || '').toBe('')
  await page.getByRole('button', { name: 'Lưu', exact: true }).click()
  await expect(page.getByText('Đã cập nhật thông tin cưới')).toBeVisible()
  await page.reload()
  const s = await state(page)
  expect(s).toMatchObject({ name: 'Hoa & Nam', weddingDate: '2030-06-15', budget: 250000000, region: 'Hà Nội' })
  await expect(page.getByText('Hoa & Nam').first()).toBeVisible()
})

test('guest add / confirm / delete persists', async ({ page }) => {
  await page.goto('/guests')
  await expect(page.locator('main h1')).toHaveText('Danh sách khách')
  await page.getByLabel('Tên khách mời').fill('Nguyễn Văn A')
  await page.getByLabel('Bên', { exact: true }).selectOption('Nhà gái')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await expect(page.getByRole('cell', { name: 'Nguyễn Văn A', exact: true })).toBeVisible()
  await page.getByLabel('Xác nhận Nguyễn Văn A').check()
  await page.reload()
  await expect(page.getByRole('cell', { name: 'Nguyễn Văn A', exact: true })).toBeVisible()
  expect((await state(page)).guests).toEqual([{ n: 'Nguyễn Văn A', side: 'Nhà gái', ok: true }])
  await expect(page.getByText('Đã xác nhận').first()).toBeVisible()
  await page.locator('tbody tr', { hasText: 'Nguyễn Văn A' }).getByRole('button', { name: 'Xoá Nguyễn Văn A' }).click()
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

test('minimal top bar: heart -> favorites, no bell/search/points', async ({ page }) => {
  await page.goto('/')
  const bar = page.getByTestId('app-sticky-header')
  await expect(bar.getByRole('link', { name: /thông báo/i })).toHaveCount(0)
  await expect(bar.getByRole('textbox')).toHaveCount(0)
  await bar.getByRole('link', { name: 'Yêu thích' }).click()
  await expect(page).toHaveURL(/\/favorites/)
  await bar.getByRole('button', { name: 'Quay lại' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('Back on a deep link falls back to the parent route', async ({ page }) => {
  await page.goto('/budget')
  await page.getByTestId('app-sticky-header').getByRole('button', { name: 'Quay lại' }).click()
  await expect(page).toHaveURL(/\/prep$/)
})

test('gamification is gone: retired routes redirect home, no points/streak/deals UI', async ({ page }) => {
  for (const p of ['/points', '/points/history', '/shop', '/store', '/coupons', '/events', '/event/1', '/deals', '/deals/0', '/referral', '/merge-game', '/wrapped', '/beta']) {
    await page.goto(p)
    await expect(page, p).toHaveURL(/\/$/)
  }
  await expect(page.locator('[aria-label="Sự kiện đang diễn ra"]')).toHaveCount(0)
  for (const route of ['/', '/me', '/prep', '/explore']) {
    await page.goto(route)
    await expect(page.locator('body'), route).not.toContainText(/điểm danh|chuỗi ngày|tích điểm|đổi quà|mã giảm giá|ưu đãi/i)
  }
})

test('guest delete can be undone at the same position', async ({ page }) => {
  await page.goto('/guests')
  for (const n of ['A1', 'B2', 'C3']) { await page.getByLabel('Tên khách mời').fill(n); await page.getByRole('button', { name: 'Thêm', exact: true }).click() }
  await page.getByRole('button', { name: 'Xoá B2' }).click()
  await expect.poll(async () => (await state(page)).guests.map((g) => g.n)).toEqual(['A1', 'C3'])
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect.poll(async () => (await state(page)).guests.map((g) => g.n)).toEqual(['A1', 'B2', 'C3'])
})

test('schedule delete is labelled and can be undone', async ({ page }) => {
  await page.goto('/schedule')
  await page.getByLabel('Nội dung').fill('Thử váy')
  await page.getByLabel('Ngày').fill('2030-01-02')
  await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  await page.getByRole('button', { name: 'Xoá lịch hẹn Thử váy' }).click()
  await expect.poll(async () => ((await state(page)).schedule || []).length).toBe(0)
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect.poll(async () => ((await state(page)).schedule || []).map((x) => x.t)).toEqual(['Thử váy'])
})

// Defect 7.4: diary delete now follows the app's undo pattern (Lịch hẹn, Khách mời) instead of a confirm dialog.
test('diary entry can be deleted, restored with Hoàn tác, and deleted for good', async ({ page }) => {
  await page.goto('/couple-diary')
  await page.getByRole('textbox').first().fill('Đi xem nhà hàng')
  await page.locator('main form').first().getByRole('button').first().click()
  await expect.poll(async () => ((await state(page)).diary || []).length).toBe(1)
  await page.getByRole('button', { name: /^Xoá/ }).first().click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect.poll(async () => ((await state(page)).diary || []).length).toBe(0)
  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  await expect.poll(async () => ((await state(page)).diary || []).map((x) => x.txt)).toEqual(['Đi xem nhà hàng'])
  await expect(page.locator('main')).toContainText('Đi xem nhà hàng')
  await page.getByRole('button', { name: /^Xoá/ }).first().click()
  await expect.poll(async () => ((await state(page)).diary || []).length).toBe(0)
  await page.reload()
  await expect(page.locator('main')).not.toContainText('Đi xem nhà hàng')
  await expect(page.getByRole('button', { name: 'Hoàn tác' })).toHaveCount(0)
})

test('seating shows guest names (regression: g.name was undefined)', async ({ page }) => {
  await page.goto('/')
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, guests: [{ n: 'Lan', side: 'Nhà gái', ok: false }] })), KEY)
  await page.goto('/guests/seating')
  await expect(page.locator('main')).toContainText('Lan')
})

test('fake online-service screens redirect home and keep the data they stored', async ({ page }) => {
  await page.goto('/')
  const legacy = { 'pc-notif': '{"remind":true,"comm":true}', 'pc-blocked': '["TEST-user"]', 'pc-email': 'test@example.invalid' }
  await page.evaluate((l) => { for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v) }, legacy)
  for (const p of ['/auth', '/join?mode=signup', '/business/apply', '/notifications', '/notifications/inbox', '/community/notifications', '/settings/blocked', '/contact', '/support', '/gallery', '/tips', '/my-deliveries/1']) {
    await page.goto(p)
    await expect(page, p).toHaveURL(/\/$/)
    await expect(page.getByTestId('page-error')).toHaveCount(0)
  }
  await page.goto('/couple-diary/write')
  await expect(page).toHaveURL(/\/couple-diary$/)
  expect(await page.evaluate((ks) => Object.fromEntries(ks.map((k) => [k, localStorage.getItem(k)])), Object.keys(legacy))).toEqual(legacy)
  // Bản sao lưu vẫn mang theo các khoá cũ (không mất dữ liệu người dùng).
  await page.goto('/me')
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
  const data = JSON.parse(await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8')).data
  for (const [k, v] of Object.entries(legacy)) expect(data[k], k).toBe(v)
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

