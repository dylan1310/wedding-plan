import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY)

// Mỗi test chạy trong context mới (localStorage trống) và tắt popup sự kiện.
test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('app loads and sidebar navigation works', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main')).toBeVisible()
  for (const [name, url] of [['Chuẩn bị', /\/prep/], ['Nhà cung cấp', /\/explore/], ['Tiệc cưới', /\/tiec-cuoi/], ['Chụp ảnh', /\/chup-anh/], ['Trang phục & làm đẹp', /\/trang-phuc/], ['Nhẫn & trang sức', /\/nhan-trang-suc/], ['Hoa & tráp', /\/hoa/], ['Wedding planner', /\/wedding-planner/], ['Của tôi', /\/me/], ['Trang chủ', /\/$/]]) {
    await page.locator('aside').getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(url)
    await expect(page.locator('main h1')).toHaveCount(1)
  }
})

test('unknown route shows a page, not a blank screen', async ({ page }) => {
  await page.goto('/khong-ton-tai-123')
  await expect(page.locator('main')).not.toBeEmpty()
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
  await expect(page.getByLabel('Tổng ngân sách (đồng)')).toHaveValue('100.000.000')
  const first = page.locator('tbody input').first()
  await first.fill('25000000')
  await expect(first).toHaveValue('25.000.000')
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
  await page.goto('/explore?q=a')
  await page.getByRole('button', { name: 'Yêu thích' }).first().click()
  await expect.poll(async () => ((await state(page)).favs || []).length).toBe(1)
  await page.getByRole('link', { name: 'Yêu thích' }).first().click().catch(() => {})
  await page.goto('/favorites')
  await expect(page.locator('.deal')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.deal')).toHaveCount(1)
})

test('favorites are not capped (regression: only last 3 were kept)', async ({ page }) => {
  await page.goto('/explore?q=a')
  const hearts = page.getByRole('button', { name: 'Yêu thích' })
  for (let i = 0; i < 5; i++) await hearts.nth(i).click()
  await expect.poll(async () => ((await state(page)).favs || []).length).toBe(5)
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

test('schedule groups appointments by month in date order', async ({ page }) => {
  await page.goto('/schedule')
  for (const [t, d] of [['Thử món', '2030-02-14'], ['Thử váy', '2030-01-20'], ['Chụp ảnh', '2030-01-05']]) {
    await page.getByLabel('Nội dung').fill(t)
    await page.getByLabel('Ngày').fill(d)
    await page.getByRole('button', { name: 'Thêm', exact: true }).click()
  }
  const months = page.getByTestId('schedule-month')
  await expect(months).toHaveCount(2)
  await expect(months.nth(0).getByRole('heading')).toHaveText('Tháng 1/2030')
  await expect(months.nth(0).locator('.row')).toHaveText([/Chụp ảnh/, /Thử váy/])
  await expect(months.nth(1).getByRole('heading')).toHaveText('Tháng 2/2030')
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
  await expect(page).toHaveURL(/\/$/)
  expect(await page.evaluate((ks) => Object.fromEntries(ks.map((k) => [k, localStorage.getItem(k)])), Object.keys(legacy))).toEqual(legacy)
  // Bản sao lưu vẫn mang theo các khoá cũ (không mất dữ liệu người dùng).
  await page.goto('/me')
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất dữ liệu (JSON)' }).click()])
  const data = JSON.parse(await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8')).data
  for (const [k, v] of Object.entries(legacy)) expect(data[k], k).toBe(v)
})

test('RSVP: add confirmed guest shows in guest list, no duplicates, unknown card is not found', async ({ page }) => {
  await page.goto('/invitation/demo/rsvp')
  await expect(page.getByRole('heading', { name: 'Không tìm thấy thiệp' })).toBeVisible()
  await page.goto('/')
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, invites: [{ id: 7, theme: 0, groom: 'A', bride: 'B', date: '', place: '', msg: '' }], guests: [{ n: 'Lê C', side: 'Nhà trai', ok: false }] })), KEY)
  await page.goto('/invitation/7/rsvp')
  await page.getByLabel('Tên khách xác nhận tham dự').fill('Trần B')
  await page.getByLabel('Tên khách xác nhận tham dự').press('Enter')
  await expect(page.getByText('1 khách đã xác nhận')).toBeVisible()
  await page.getByLabel('Tên khách xác nhận tham dự').fill('tran b')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await expect(page.getByRole('alert')).toContainText('đã có trong danh sách xác nhận')
  await page.getByLabel('Tên khách xác nhận tham dự').fill('Le C')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await expect(page.getByText('2 khách đã xác nhận')).toBeVisible()
  await expect(page.getByTestId('rsvp-recent')).toContainText('Lê C')
  expect((await state(page)).guests.length).toBe(2)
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


test('invitation: empty names show placeholders, view has edit, date is not shifted, old /i links explain', async ({ page }) => {
  await page.goto('/')
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, invites: [{ id: 9, theme: 1, groom: '', bride: '', date: '2027-03-01', place: '', msg: 'Mời' }] })), KEY)
  await page.goto('/invitation/9/edit')
  const card = page.locator('.invcard')
  await expect(card).toContainText('[tên thứ nhất]')
  await expect(card).not.toContainText('Hiếu')
  await expect(card).toContainText('1 tháng 3')
  await expect(page.getByLabel('Địa điểm')).toHaveJSProperty('tagName', 'TEXTAREA')
  await page.getByRole('link', { name: 'Xem để chụp màn hình' }).click()
  await expect(page).toHaveURL(/\/invitation\/9\/mobile$/)
  await page.getByRole('link', { name: 'Sửa thiệp' }).click()
  await expect(page).toHaveURL(/\/invitation\/9\/edit$/)
  await page.goto('/i/abc')
  await expect(page.getByRole('heading', { name: 'Link thiệp này không còn dùng' })).toBeVisible()
  await expect(page.getByTestId('my-invite')).toHaveCount(0)
})

test('profile: phone uses tel keyboard, bad email is flagged, delete link is a 44px danger link', async ({ page }) => {
  await page.goto('/profile')
  await expect(page.getByLabel('Số điện thoại')).toHaveAttribute('type', 'tel')
  await page.getByLabel('Email').fill('abc@')
  await expect(page.getByText('Email chưa đúng dạng')).toBeVisible()
  await page.getByLabel('Email').fill('abc@gmail.com')
  await expect(page.getByText('Email chưa đúng dạng')).toHaveCount(0)
  const del = page.getByRole('link', { name: 'Xoá toàn bộ dữ liệu trên thiết bị' })
  expect((await del.boundingBox()).height).toBeGreaterThanOrEqual(44)
  const [c, danger] = await del.evaluate((e) => [getComputedStyle(e).color, getComputedStyle(document.documentElement).getPropertyValue('--danger')])
  expect(c).not.toBe(await page.evaluate(() => getComputedStyle(document.querySelector('a.link') || document.body).color))
  expect(danger.trim()).not.toBe('')
})

test('seating: empty state links to guests; table count persists; only confirmed guests when asked', async ({ page }) => {
  await page.goto('/guests/seating')
  await expect(page.getByTestId('seating-empty')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Thêm khách mời' })).toHaveAttribute('href', /\/guests$/)
  const guests = Array.from({ length: 12 }, (_, i) => ({ n: 'Khách ' + (i + 1), side: 'Chung', ok: i < 3 }))
  await page.evaluate(([k, g]) => localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, guests: g })), [KEY, guests])
  await page.goto('/guests/seating')
  // Đã có người xác nhận: mặc định chỉ xếp 3 khách đó vào 1 bàn.
  await expect(page.getByTestId('seating-summary')).toContainText('3 khách')
  await expect(page.getByTestId('seat-table')).toHaveCount(1)
  await page.getByLabel(/Chỉ xếp khách đã xác nhận/).uncheck()
  await expect(page.getByTestId('seating-summary')).toContainText('12 khách')
  await page.getByLabel('Số bàn').fill('4')
  await expect(page.getByTestId('seat-table')).toHaveCount(4)
  await page.reload()
  await expect(page.getByLabel('Số bàn')).toHaveValue('4')
  await expect.poll(async () => (await state(page)).seatTables).toBe(4)
})

test('group page: search, saved filter and sort on long lists; Chọn is explained', async ({ page }) => {
  await page.goto('/trang-phuc')
  const items = page.getByTestId('group-item')
  await items.first().waitFor()
  const total = await items.count()
  expect(total).toBeGreaterThan(6)
  await expect(page.getByText('đánh dấu nhà cung cấp hai bạn đã chốt')).toBeVisible()
  const first = await items.first().locator('.gi-name').innerText()
  await page.getByPlaceholder('Tìm theo tên hoặc khu vực').fill(first.slice(0, 6))
  await expect(items.first().locator('.gi-name')).toHaveText(first)
  expect(await items.count()).toBeLessThan(total)
  await page.getByPlaceholder('Tìm theo tên hoặc khu vực').fill('zzzz-khong-co')
  await expect(page.getByTestId('group-none')).toBeVisible()
  await page.getByRole('button', { name: 'Xoá bộ lọc' }).click()
  await expect(items).toHaveCount(total)
  await page.getByRole('button', { name: /Đã lưu \(0\)/ }).click()
  await expect(items).toHaveCount(0)
  await page.getByRole('button', { name: /Đã lưu/ }).click()
  await page.getByLabel('Sắp xếp').selectOption('name')
  const names = await items.locator('.gi-name').allInnerTexts()
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'vi')))
})

test('invitation templates show a preview before creating; settings shows the build version', async ({ page }) => {
  await page.goto('/thiep-cuoi')
  const tiles = page.getByTestId('inv-theme')
  await expect(tiles).toHaveCount(4)
  await expect(tiles.first()).toContainText('Dùng mẫu này')
  await expect(tiles.first().locator('.inv-mini')).toContainText('&')
  await page.goto('/settings')
  await expect(page.getByTestId('app-version')).toHaveText(/^Phiên bản \d+\.\d+\.\d+/)
})

test('review 4: prep agenda includes appointments; templates use saved names; seating input keeps a draft', async ({ page }) => {
  const d = new Date(Date.now() + 5 * 864e5)
  const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  const guests = Array.from({ length: 12 }, (_, i) => ({ n: 'Khách ' + (i + 1), side: 'Chung', ok: true }))
  await page.goto('/')
  await page.evaluate(([k, st]) => localStorage.setItem(k, JSON.stringify(st)), [KEY, { schemaVersion: 2, name: 'Minh & Lan', guests, schedule: [{ id: 1, t: 'Thử váy', d: iso }] }])
  await page.goto('/prep')
  await expect(page.locator('[data-kind="appt"]', { hasText: 'Thử váy' })).toBeVisible()
  await page.goto('/thiep-cuoi')
  await expect(page.getByTestId('inv-theme').first()).toContainText('Minh & Lan')
  await page.getByTestId('inv-theme').first().click()
  await expect.poll(async () => (await state(page)).invites?.[0]?.groom).toBe('Minh')
  expect((await state(page)).invites[0].bride).toBe('Lan')
  await page.goto('/guests/seating')
  const box = page.getByLabel('Số bàn')
  await box.fill('')
  await expect(box).toHaveValue('')
  await box.fill('5')
  await expect(page.getByTestId('seat-table')).toHaveCount(5)
  await box.fill('1000'); await box.blur()
  await expect(page.getByTestId('seat-note')).toHaveText('Tối đa 200 bàn.')
  await expect.poll(async () => (await state(page)).seatTables).toBe(200)
  await box.fill(''); await box.blur()
  await expect(box).toHaveValue('200')
  await expect(page.getByTestId('seat-note')).toContainText('tối thiểu là 1')
})

test('review 4: empty saved filter explains the heart; seeded pick badge is not "Yêu thích"; wipe shows a notice', async ({ page }) => {
  await page.goto('/trang-phuc')
  await page.getByRole('button', { name: /Đã lưu \(0\)/ }).click()
  await expect(page.getByTestId('group-none')).toContainText('Nhấn nút tim')
  await page.getByRole('button', { name: 'Xem tất cả' }).click()
  await expect(page.getByTestId('fav-badge').first()).toHaveText('Gợi ý')
  await expect(page.getByText('Bạn đánh dấu yêu thích')).toHaveCount(0)
  await page.goto('/account-deletion')
  page.once('dialog', (dl) => dl.accept())
  await page.getByRole('button', { name: 'Xoá vĩnh viễn' }).click()
  await expect(page.getByTestId('wiped-notice')).toBeVisible()
  await page.reload()
  await expect(page.getByTestId('wiped-notice')).toHaveCount(0)
})

test('review 4: backup counts appointments as data, so replace asks first', async ({ page }) => {
  await page.goto('/')
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ schemaVersion: 2, schedule: [{ id: 1, t: 'Thử món', d: '2030-01-01' }] })), KEY)
  await page.goto('/me')
  await page.getByTestId('import-file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'plan-cuoi', version: 1, exportedAt: new Date().toISOString(), data: { 'plancuoi-state-v1': JSON.stringify({ schemaVersion: 2, name: 'X' }) } })) })
  await expect(page.getByTestId('import-preview')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Gộp vào dữ liệu hiện tại' })).toBeVisible()
  let asked = false
  page.once('dialog', (dl) => { asked = true; dl.dismiss() })
  await page.getByRole('button', { name: 'Thay thế dữ liệu hiện tại' }).click()
  expect(asked).toBe(true)
})
