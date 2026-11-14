// Kiểm tra khả năng truy cập cơ bản (không cần thư viện ngoài): mọi control có tên, mỗi trang một h1,
// vùng chạm tối thiểu 24×24 (WCAG 2.2 – 2.5.8), ảnh có alt, lang của tài liệu là tiếng Việt.
import { test, expect } from '@playwright/test'

const KEY = 'plancuoi-state-v1'
const PAGES = ['/', '/prep', '/guests', '/budget', '/schedule', '/me', '/settings', '/explore', '/couple-diary', '/guests/seating', '/profile', '/privacy']

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('evt', '1')) })

test('main pages: named controls, single h1, 24px touch targets, image alt, lang=vi', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, KEY)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.name = 'TEST-A11y'; s.weddingDate = '2031-06-01'; s.budget = 300000000
    s.guests = [{ n: 'TEST-A Khách', side: 'Nhà trai', ok: false }]
    s.extraTasks = [{ title: 'TEST-A Việc', date: '2031-01-01' }]
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  expect(await page.getAttribute('html', 'lang')).toMatch(/^vi/)
  const problems = []
  for (const p of PAGES) {
    await page.goto(p)
    await expect(page.locator('main h1').first()).toBeVisible()
    const r = await page.evaluate(() => {
      const out = []
      const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' }
      const name = (e) => {
        if (e.getAttribute('aria-label')?.trim()) return true
        const lb = e.getAttribute('aria-labelledby'); if (lb && lb.split(/\s+/).some((id) => document.getElementById(id)?.textContent.trim())) return true
        if (e.labels && [...e.labels].some((l) => l.textContent.trim())) return true
        if (e.getAttribute('title')?.trim()) return true
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.tagName)) return false
        return !!e.textContent.trim() || [...e.querySelectorAll('img[alt]')].some((i) => i.alt.trim())
      }
      const desc = (e) => `${e.tagName.toLowerCase()}${e.type ? '[' + e.type + ']' : ''} "${(e.textContent || e.getAttribute('placeholder') || '').trim().slice(0, 25)}"`
      const ctrls = [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button]')].filter(vis)
      for (const e of ctrls) {
        if (!name(e)) out.push('no accessible name: ' + desc(e))
        const b = e.getBoundingClientRect()
        // Ngoại lệ 2.5.8: liên kết nằm trong dòng chữ, và control gốc mà trình duyệt vẽ (checkbox/radio có nhãn bao quanh).
        const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline'
        const wrapped = ['checkbox', 'radio'].includes(e.type) && e.closest('label') && e.closest('label').getBoundingClientRect().height >= 24
        if (!inline && !wrapped && (b.width < 24 || b.height < 24)) out.push(`target ${Math.round(b.width)}x${Math.round(b.height)}: ` + desc(e))
      }
      for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt')) out.push('img without alt: ' + img.src.slice(-40))
      const h1 = [...document.querySelectorAll('h1')].filter(vis).length
      if (h1 !== 1) out.push(`${h1} visible h1`)
      return out
    })
    for (const x of r) problems.push(`${p}: ${x}`)
  }
  expect(problems, problems.join('\n')).toEqual([])
})

test('keyboard: Tab reaches main navigation and focus is visible', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 })
  await page.goto('/')
  await expect(page.locator('main h1').first()).toBeVisible()
  let seen = false
  for (let i = 0; i < 40 && !seen; i++) {
    await page.keyboard.press('Tab')
    seen = await page.evaluate(() => {
      const a = document.activeElement
      if (!a || !a.closest('aside') || a.textContent.trim() !== 'Chuẩn bị') return false
      const cs = getComputedStyle(a)
      return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0
    })
  }
  expect(seen, 'Tab reaches "Chuẩn bị" in the nav with a visible focus outline').toBe(true)
})
