import { test, expect } from '@playwright/test'
import { ROUTES } from './routes.js'

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } }
const ignoreReq = /fonts\.(googleapis|gstatic)|plancuoi\.com|google/

for (const [vp, size] of Object.entries(VIEWPORTS)) {
  test.describe(`smoke ${vp}`, () => {
    test.use({ viewport: size })
    for (const r of ROUTES) {
      test(`${r}`, async ({ page }) => {
        const errs = []; const failed = []
        page.on('pageerror', (e) => errs.push('pageerror: ' + e.message))
        page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()) })
        page.on('requestfailed', (q) => { if (!ignoreReq.test(q.url())) failed.push(q.url()) })
        page.on('response', (q) => { if (q.status() >= 400 && !ignoreReq.test(q.url())) failed.push(q.status() + ' ' + q.url()) })
        await page.goto(r)
        await expect(page.locator('main')).toBeVisible()
        await expect(page.locator('main')).not.toBeEmpty()
        expect(errs, 'console/page errors').toEqual([])
        expect(failed, 'failed requests').toEqual([])
        const ovf = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        expect(ovf, 'horizontal overflow').toBeLessThanOrEqual(0)
        expect(await page.title()).toMatch(/Plan Cưới/)
        // a11y cơ bản
        await expect(page.locator('main h1')).toHaveCount(1)
        const unnamed = await page.evaluate(() => [...document.querySelectorAll('button,a[href]')].filter((e) => e.offsetParent && !(e.getAttribute('aria-label') || e.innerText || e.title || '').trim()).length)
        expect(unnamed, 'controls without accessible name').toBe(0)
        const unlabeled = await page.evaluate(() => [...document.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'hidden' && e.offsetParent && !e.closest('label') && !e.getAttribute('aria-label')).length)
        expect(unlabeled, 'inputs without label').toBe(0)
      })
    }
  })
}
