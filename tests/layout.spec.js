// Bố cục đáp ứng: số tiền không gãy giữa chữ số, không cuộn ngang, các trang chính hiển thị đủ ở 7 độ rộng.
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const WIDTHS = [320, 360, 390, 430, 768, 1024, 1440]
const PAGES = ['/', '/prep', '/guests', '/budget', '/schedule', '/me', '/settings', '/explore', '/couple-diary', '/guests/seating']

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

async function seedBig(page) {
  await page.goto('/budget')
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.budget = 2_345_678_901
    s.spent = { 'Nhà hàng tiệc cưới': '1987654321', 'Váy cưới, vest, áo dài': '123456789' }
    s.name = 'TEST-Layout'; s.weddingDate = '2031-06-01'
    s.guests = [{ n: 'TEST-L Nguyễn Thị Phương Thảo Một Cái Tên Rất Dài', side: 'Nhà gái', ok: true }]
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
}

// Số dòng mà phần chữ của phần tử chiếm (đếm theo toạ độ dòng của từng ký tự).
const lineCounts = (page, sel) => page.$$eval(sel, (els) => els.map((el) => {
  const tops = new Set()
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    for (let i = 0; i < n.length; i++) {
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1)
      for (const rect of r.getClientRects()) if (rect.width > 0) tops.add(Math.round(rect.top))
    }
  }
  return { text: el.textContent.trim(), lines: tops.size }
}))

for (const w of WIDTHS) {
  test(`budget amounts never break inside a number at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 })
    await seedBig(page)
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Ngân sách cưới' })).toBeVisible()
    const amounts = [...await lineCounts(page, '.stat.money b'), ...await lineCounts(page, '.tbl td.num'), ...await lineCounts(page, '.tbl td small')]
    expect(amounts.length).toBeGreaterThan(5)
    for (const a of amounts) expect(a.lines, `"${a.text}" wraps at ${w}px`).toBe(1)
    await page.goto('/')
    await expect(page.getByRole('link', { name: /Đã chi \// })).toBeVisible()
    const home = await lineCounts(page, '.homesum a b')
    expect(home.map((a) => a.text)).toContain('2.111.111.110đ') // số thật từ dữ liệu: tổng thực chi
    for (const a of home) expect(a.lines, `Home "${a.text}" wraps at ${w}px`).toBe(1)
  })

  test(`no horizontal page scroll on main pages at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 })
    await seedBig(page)
    for (const p of PAGES) {
      await page.goto(p)
      await expect(page.locator('main h1').first()).toBeVisible()
      const { over, culprits } = await page.evaluate(() => {
        const W = document.documentElement.clientWidth
        // Bỏ qua phần tử nằm trong vùng cuộn ngang có chủ đích (overflow-x khác visible).
        const clipped = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return true; return false }
        const culprits = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > W + 0.5 && !clipped(e))
          .slice(0, 5).map((e) => `${e.tagName.toLowerCase()}.${e.className} "${(e.textContent || '').trim().slice(0, 30)}"`)
        return { over: document.documentElement.scrollWidth - W, culprits }
      })
      expect(over, `${p} overflows horizontally at ${w}px: ${culprits.join(' | ')}`).toBeLessThanOrEqual(0)
    }
  })
}
