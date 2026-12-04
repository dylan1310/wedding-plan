// Chạy: node --test tests/unit/plan.unit.mjs — helper kế hoạch thuần (không React).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { STAGES } from '../../src/data.js'
import { currentStage, nextTasks, upcomingExtra, upcomingAgenda, guestName, GUEST_SIDES, sideLabel, removeAt, insertAt, deleteExtraTask, restoreExtraTask, listExtra, EXTRA_FILTERS } from '../../src/plan.js'
import { backFallback, isRootTab, RETIRED_ROUTES, FAKE_ROUTES } from '../../src/nav.js'

test('guestName: stored shape {n}, legacy {name}, plain string (seating regression)', () => {
  assert.equal(guestName({ n: 'Lan', side: 'Nhà gái', ok: true }), 'Lan')
  assert.equal(guestName({ name: 'Cũ' }), 'Cũ')
  assert.equal(guestName('Chuỗi'), 'Chuỗi')
  assert.equal(guestName(null), '')
  const seating = readFileSync(new URL('../../src/pages/More.jsx', import.meta.url), 'utf8')
  assert.ok(!/g\.name\b/.test(seating), 'Seating must not read g.name (guests are stored as {n})')
})

test('currentStage: far future -> stage 1, past -> null, boundaries', () => {
  assert.equal(currentStage(400).id, 1)
  assert.equal(currentStage(365).id, 1)
  assert.equal(currentStage(0).id, STAGES[STAGES.length - 1].id)
  assert.equal(currentStage(-1), null)
  assert.equal(currentStage(null), null)
  for (const st of STAGES) assert.equal(currentStage(st.to).id, st.id)
})

test('nextTasks skips done tasks and continues into later stages', () => {
  const st = STAGES[0]
  const done = Object.fromEntries(st.tasks.map((_, i) => [`${st.id}-${i}`, true]))
  const next = nextTasks(done, st, 2)
  assert.equal(next.length, 2)
  assert.ok(next.every((t) => t.stage !== st.id))
})

test('upcomingExtra keeps original index, sorts, drops past/undated', () => {
  const today = new Date(2030, 0, 10)
  const list = [{ title: 'cũ', date: '2030-01-01' }, { title: 'b', date: '2030-02-01' }, { title: 'không ngày' }, { title: 'a', date: '2030-01-10' }]
  assert.deepEqual(upcomingExtra(list, 5, today).map((x) => [x.title, x.i]), [['a', 3], ['b', 1]])
})

test('removeAt/insertAt restore the same position (undo)', () => {
  const [rest, item] = removeAt(['a', 'b', 'c'], 1)
  assert.deepEqual(rest, ['a', 'c']); assert.equal(item, 'b')
  assert.deepEqual(insertAt(rest, 1, item), ['a', 'b', 'c'])
  assert.deepEqual(insertAt([], 5, 'x'), ['x'])
})

test('deleteExtraTask shifts done flags; restoreExtraTask is its exact inverse', () => {
  const tasks = [{ title: 't0' }, { title: 't1' }, { title: 't2' }, { title: 't3' }]
  const done = { x0: true, x1: true, x3: true, '1-0': true }
  const d = deleteExtraTask(tasks, done, 1)
  assert.deepEqual(d.extraTasks.map((t) => t.title), ['t0', 't2', 't3'])
  assert.deepEqual(d.done, { x0: true, x2: true, '1-0': true }) // t3 keeps its tick, t2 stays unticked
  assert.equal(d.wasDone, true)
  const r = restoreExtraTask(d.extraTasks, d.done, 1, d.removed, d.wasDone)
  assert.deepEqual(r.extraTasks, tasks)
  assert.deepEqual(r.done, done)
  // deleting the last item and an unticked item
  const e = deleteExtraTask(tasks, done, 2)
  assert.deepEqual(e.done, { x0: true, x1: true, x2: true, '1-0': true })
  assert.deepEqual(restoreExtraTask(e.extraTasks, e.done, 2, e.removed, e.wasDone).done, done)
})

test('navigation: root tabs, Back fallback, retired gamification routes', () => {
  assert.ok(isRootTab('/') && isRootTab('/me/') && !isRootTab('/budget'))
  assert.equal(backFallback('/guests/seating'), '/guests')
  assert.equal(backFallback('/budget'), '/prep')
  assert.equal(backFallback('/vendor/3'), '/explore')
  assert.equal(backFallback('/settings'), '/me')
  assert.equal(backFallback('/khong-ro'), '/')
  for (const p of ['/points', '/shop', '/coupons', '/events', '/referral', '/merge-game', '/wrapped']) assert.ok(RETIRED_ROUTES.includes(p), p)
  for (const p of ['/auth', '/join', '/business/*', '/notifications', '/settings/blocked', '/contact', '/support', '/gallery', '/tips']) assert.ok(FAKE_ROUTES.includes(p), p)
})

test('native helpers are silent no-ops on the web (no Capacitor)', async () => {
  const { initStatusBar, tapLight } = await import('../../src/platform/native.js')
  assert.equal(await initStatusBar(), undefined)
  assert.equal(await tapLight(), undefined)
  const cfg = JSON.parse(readFileSync(new URL('../../capacitor.config.json', import.meta.url), 'utf8'))
  assert.equal(cfg.appId, 'com.weddingplan.app')
  assert.equal(cfg.plugins.StatusBar.style, 'LIGHT', 'light background needs dark status-bar text')
})

test('listExtra: filter by status, sort by due date then priority, keep original index', () => {
  const tasks = [
    { title: 'C', date: '2030-05-02' },
    { title: 'A', date: '2030-05-01' },
    { title: 'B', date: '2030-05-01', pri: 'high' },
    { title: 'D' },
  ]
  const done = { x0: true, 'x9': true, '1-0': true }
  assert.deepEqual(listExtra(tasks, done, 'open').map((t) => [t.title, t.i]), [['B', 2], ['A', 1], ['D', 3]])
  assert.deepEqual(listExtra(tasks, done, 'done').map((t) => t.title), ['C'])
  assert.deepEqual(listExtra(tasks, done, 'all').map((t) => t.title), ['B', 'A', 'C', 'D'])
  assert.deepEqual(listExtra([], {}, 'all'), [])
  assert.deepEqual(listExtra(undefined, undefined), [])
  assert.deepEqual(EXTRA_FILTERS, ['open', 'done', 'all'])
})

test('upcomingAgenda merges /schedule appointments with dated custom tasks (Home ⇄ Schedule, defect 7.1)', () => {
  const today = new Date(2030, 0, 10)
  const schedule = [{ id: 7, t: 'Thử váy', d: '2030-01-12' }, { id: 8, t: 'Đã qua', d: '2030-01-01' }, { id: 9, t: 'Hôm nay', d: '2030-01-10' }]
  const extra = [{ title: 'Đặt cọc', date: '2030-01-12' }, { title: 'Không ngày' }, { title: 'Trễ', date: '2030-01-05' }, { title: 'Xong rồi', date: '2030-01-11' }]
  const out = upcomingAgenda(extra, schedule, { x3: true }, 10, today)
  assert.deepEqual(out.map((x) => [x.kind, x.title, x.date, x.overdue]), [
    ['task', 'Trễ', '2030-01-05', true], // overdue unfinished task first
    ['appt', 'Hôm nay', '2030-01-10', false],
    ['appt', 'Thử váy', '2030-01-12', false], // appointment before task on the same day
    ['task', 'Đặt cọc', '2030-01-12', false],
  ])
  assert.deepEqual(out.map((x) => x.key), ['task-2', 'appt-9', 'appt-7', 'task-0'])
})

test('upcomingAgenda tolerates missing / malformed data and does not mutate inputs', () => {
  const today = new Date(2030, 0, 10)
  assert.deepEqual(upcomingAgenda(undefined, undefined, undefined, 5, today), [])
  assert.deepEqual(upcomingAgenda('x', { a: 1 }, null, 5, today), [])
  const schedule = [null, { id: 1, d: '2030-02-01' }, { id: 2, t: 'Sai ngày', d: '01/02/2030' }, { id: 3, t: 'Đúng', d: '2030-02-01' }]
  const copy = JSON.stringify(schedule)
  assert.deepEqual(upcomingAgenda([], schedule, {}, 5, today).map((x) => x.title), ['Đúng'])
  assert.equal(JSON.stringify(schedule), copy)
  assert.equal(upcomingAgenda([], Array.from({ length: 9 }, (_, i) => ({ id: i, t: 'a' + i, d: '2030-03-0' + (i + 1) })), {}, 5, today).length, 5)
})

test('guest group labels are presentation only: stored values map to neutral labels', () => {
  assert.deepEqual(GUEST_SIDES.map(([v]) => v), ['Nhà trai', 'Nhà gái', 'Chung'])
  assert.equal(sideLabel('Nhà trai'), 'Nhóm 1')
  assert.equal(sideLabel('Nhà gái'), 'Nhóm 2')
  assert.equal(sideLabel('Chung'), 'Chung')
  // Unknown or legacy values are shown as stored, never guessed.
  assert.equal(sideLabel('Khác'), 'Khác')
  assert.equal(sideLabel(undefined), undefined)
  for (const [, label] of GUEST_SIDES) assert.doesNotMatch(label, /Hiếu|Trúc|trai|gái|cô dâu|chú rể/)
})
