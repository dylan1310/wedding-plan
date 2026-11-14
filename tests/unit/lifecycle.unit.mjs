// P1.2a/b lifecycle: flush pending native writes on background, re-check write status on resume.
// Native storage is simulated with an in-memory fake of @capacitor/preferences whose writes resolve
// only when the test releases them, so "the flush waited for the write" is observable. No sleeps:
// the only timer-based case uses the lifecycle's own timeout with a hung write.
// Run: node --test tests/unit/lifecycle.unit.mjs
import test from 'node:test'
import assert from 'node:assert/strict'

const web = new Map()
globalThis.localStorage = { getItem: (k) => (web.has(k) ? web.get(k) : null), setItem: (k, v) => void web.set(k, String(v)), removeItem: (k) => void web.delete(k), key: (i) => [...web.keys()][i], get length() { return web.size } }

const st = await import('../../src/storage.js')
const { registerLifecycle } = await import('../../src/platform/lifecycle.js')

// Preferences fake with manually released writes (release all, or the oldest one).
// The disk starts as an already-imported install (pc-native-imported present), so initStorage does no write of its own.
function slowPrefs() {
  const disk = new Map([[st.NATIVE_IMPORTED_KEY, '2026-01-01T00:00:00.000Z']]); const queue = []
  const p = { disk, queue, failWrites: false }
  p.keys = async () => ({ keys: [...disk.keys()] })
  p.get = async ({ key }) => ({ value: disk.has(key) ? disk.get(key) : null })
  p.set = ({ key, value }) => new Promise((resolve, reject) => queue.push(() => (p.failWrites ? reject(new Error('disk full')) : (disk.set(key, value), resolve()))))
  p.remove = ({ key }) => new Promise((resolve) => queue.push(() => (disk.delete(key), resolve())))
  p.release = () => { for (const f of queue.splice(0)) f() }
  p.releaseOne = () => { const f = queue.shift(); if (f) f() }
  return p
}
// Capacitor App plugin fake: records listeners, lets the test fire events; failOn makes addListener reject for one event.
function fakeApp(failOn) {
  const ls = {}
  return {
    ls,
    addListener: async (ev, fn) => {
      if (ev === failOn) throw new Error('addListener failed: ' + ev)
      ;(ls[ev] ||= []).push(fn)
      return { remove: async () => { ls[ev] = ls[ev].filter((f) => f !== fn) } }
    },
    fire: (ev, arg) => (ls[ev] || []).forEach((f) => f(arg)),
  }
}
function fakeTarget() {
  const ls = {}
  return { ls, visibilityState: 'visible', addEventListener: (ev, fn) => { (ls[ev] ||= []).push(fn) }, removeEventListener: (ev, fn) => { ls[ev] = (ls[ev] || []).filter((f) => f !== fn) }, fire(ev) { (ls[ev] || []).forEach((f) => f()) } }
}
const keychain = () => { const d = new Map(); return { keys: async () => ({ value: [...d.keys()] }), get: async ({ key }) => ({ value: d.get(key) }), set: async ({ key, value }) => void d.set(key, value), remove: async ({ key }) => void d.delete(key) } }
const tick = () => new Promise((r) => setImmediate(r))
const ticks = async (n = 5) => { for (let i = 0; i < n; i++) await tick() }
const settled = (p) => { const s = { done: false, value: undefined }; p.then((v) => { s.done = true; s.value = v }); return s }
const OK = { ok: true, timedOut: false, pending: 0, failed: 0 }

async function nativeSetup(opts = {}) {
  const prefs = slowPrefs(); await st.initStorage({ native: true, prefs, secure: keychain() })
  const app = fakeApp(); const doc = fakeTarget(); const win = fakeTarget()
  const lc = await registerLifecycle({ native: true, app, win, doc, timeoutMs: opts.timeoutMs ?? 1000 })
  return { prefs, app, doc, win, lc }
}

test('writeStatus never reports pending or failed-init writes as persisted', async () => {
  const prefs = slowPrefs(); await st.initStorage({ native: true, prefs, secure: keychain() })
  assert.deepEqual(st.writeStatus(), { ok: true, pending: 0, failed: 0 })
  st.writeRaw('k0', 'v0')
  assert.deepEqual(st.writeStatus(), { ok: false, pending: 1, failed: 0 }, 'in-flight write is not persisted')
  prefs.release(); await st.flushStorage()
  assert.deepEqual(st.writeStatus(), { ok: true, pending: 0, failed: 0 })
  const broken = { keys: async () => { throw new Error('no storage') } }
  await st.initStorage({ native: true, prefs: broken, secure: keychain() })
  assert.equal(st.storageStatus(), 'failed')
  assert.equal(st.writeStatus().ok, false, 'storage that failed to open is never ok')
})

test('background waits for the pending native write before resolving', async () => {
  const { prefs, lc } = await nativeSetup()
  st.writeRaw('plancuoi-state-v1', '{"name":"Thu"}')
  const s = settled(lc.background())
  await ticks()
  assert.equal(s.done, false, 'flush must not resolve while the write is pending')
  assert.equal(prefs.disk.has('plancuoi-state-v1'), false)
  prefs.release(); await ticks()
  assert.deepEqual(s.value, OK, 'flush reports success once persisted')
  assert.equal(prefs.disk.get('plancuoi-state-v1'), '{"name":"Thu"}')
  lc.unregister()
})

test('background waits for multiple writes', async () => {
  const { prefs, lc } = await nativeSetup()
  st.writeRaw('a', '1'); st.writeRaw('b', '2'); st.writeRaw('a', '3')
  const s = settled(lc.background())
  prefs.releaseOne(); prefs.releaseOne(); await ticks()
  assert.equal(s.done, false, 'one write still pending')
  prefs.releaseOne(); await ticks()
  assert.deepEqual(s.value, OK)
  assert.equal(prefs.disk.get('a'), '3'); assert.equal(prefs.disk.get('b'), '2')
  lc.unregister()
})

test('a write that arrives while the flush is running is also awaited', async () => {
  const { prefs, lc } = await nativeSetup()
  st.writeRaw('a', '1')
  const s = settled(lc.background())
  await tick(); st.writeRaw('b', '2')
  prefs.releaseOne(); await ticks()
  assert.equal(s.done, false, 'flush still waits for the later write')
  prefs.releaseOne(); await ticks()
  assert.deepEqual(s.value, OK)
  assert.equal(prefs.disk.get('b'), '2')
  lc.unregister()
})

test('resume before the background flush finishes waits for it', async () => {
  const { prefs, lc } = await nativeSetup()
  st.writeRaw('a', '1')
  const order = []
  const bg = lc.background().then((r) => { order.push('background'); return r })
  const rs = lc.resume().then((r) => { order.push('resume'); return r })
  await ticks()
  assert.deepEqual(order, [], 'neither resolves while the write is pending')
  prefs.release()
  assert.deepEqual(await bg, OK); assert.deepEqual(await rs, OK)
  assert.deepEqual(order, ['background', 'resume'])
  lc.unregister()
})

test('flush is time-boxed: a hung write is reported as timedOut and not ok; it completes later and recheck sees it', async () => {
  const { prefs, lc } = await nativeSetup({ timeoutMs: 20 })
  st.writeRaw('k2', 'v2')
  const r = await lc.background()
  assert.deepEqual(r, { ok: false, timedOut: true, pending: 1, failed: 0 }, 'timeout is never success')
  assert.equal(prefs.disk.has('k2'), false, 'the write was not discarded, it is still queued')
  prefs.release()
  assert.deepEqual(await lc.resume(), OK, 'final status after the write completes')
  assert.equal(prefs.disk.get('k2'), 'v2')
  lc.unregister()
})

test('flush failure is reported, re-emitted on resume, and cleared by a later successful write', async () => {
  const { prefs, lc } = await nativeSetup()
  const seen = []; const off = st.onWriteStatus((f) => seen.push(f))
  prefs.failWrites = true
  st.writeRaw('k3', 'v3'); const bg = lc.background(); prefs.release()
  assert.deepEqual(await bg, { ok: false, timedOut: false, pending: 0, failed: 1 })
  seen.length = 0
  assert.deepEqual(await lc.resume(), { ok: false, timedOut: false, pending: 0, failed: 1 })
  assert.deepEqual(seen, [true], 'resume notified listeners of the failure')
  prefs.failWrites = false; st.writeRaw('k3', 'v3'); prefs.release()
  assert.deepEqual(await lc.resume(), OK)
  assert.equal(prefs.disk.get('k3'), 'v3')
  off(); lc.unregister()
})

test('duplicate registration returns the same handle and does not duplicate listeners', async () => {
  await st.initStorage({ native: true, prefs: slowPrefs(), secure: keychain() })
  const app = fakeApp(); const doc = fakeTarget(); const win = fakeTarget()
  const deps = { native: true, app, win, doc, timeoutMs: 1000 }
  const [a, b] = await Promise.all([registerLifecycle(deps), registerLifecycle(deps)])
  const c = await registerLifecycle(deps)
  assert.equal(a, b); assert.equal(a, c)
  for (const ev of ['appStateChange', 'pause', 'resume']) assert.equal(app.ls[ev].length, 1, ev)
  assert.equal(doc.ls.visibilitychange.length, 1); assert.equal(win.ls.pagehide.length, 1)
  a.unregister()
  for (const ev of ['appStateChange', 'pause', 'resume']) assert.equal(app.ls[ev].length, 0, ev + ' removed')
  const d = await registerLifecycle(deps)
  assert.notEqual(d, a, 'after unregister a new registration is made')
  assert.equal(app.ls.appStateChange.length, 1)
  a.unregister() // a stale handle must not clear the newer registration
  assert.equal(await registerLifecycle(deps), d)
  d.unregister()
})

test('partial registration failure removes what was registered, rejects, and is not cached', async () => {
  await st.initStorage({ native: true, prefs: slowPrefs(), secure: keychain() })
  const bad = fakeApp('pause'); const doc = fakeTarget(); const win = fakeTarget()
  await assert.rejects(registerLifecycle({ native: true, app: bad, win, doc }), (e) => /vòng đời/.test(e.message) && /pause/.test(e.cause.message))
  assert.equal(bad.ls.appStateChange.length, 0, 'listener registered before the failure was removed')
  assert.equal(doc.ls.visibilitychange, undefined); assert.equal(win.ls.pagehide, undefined)
  const good = fakeApp()
  const lc = await registerLifecycle({ native: true, app: good, win, doc })
  for (const ev of ['appStateChange', 'pause', 'resume']) assert.equal(good.ls[ev].length, 1, ev)
  lc.unregister()
})

test('native handlers: pause and appStateChange(false) flush; resume and appStateChange(true) re-check', async () => {
  const { prefs, app, lc } = await nativeSetup()
  const seen = []; const off = st.onWriteStatus((f) => seen.push(f))
  assert.equal(await lc.lastBackground(), null)
  for (const [ev, arg] of [['pause'], ['appStateChange', { isActive: false }]]) {
    const before = lc.lastBackground()
    st.writeRaw('k-' + ev, ev); app.fire(ev, arg)
    const s = settled(lc.lastBackground())
    assert.notEqual(lc.lastBackground(), before, ev + ' started a flush')
    await ticks(); assert.equal(s.done, false, ev + ' flush waits for the write')
    prefs.release(); await ticks()
    assert.deepEqual(s.value, OK, ev)
  }
  for (const [ev, arg] of [['resume'], ['appStateChange', { isActive: true }]]) {
    seen.length = 0; app.fire(ev, arg); await ticks()
    assert.deepEqual(seen, [false], ev + ' re-emitted the write status')
  }
  off(); lc.unregister()
})

test('web: visibilitychange hidden / pagehide flush, visible re-checks; no Capacitor needed', async () => {
  await st.initStorage({ native: false })
  const doc = fakeTarget(); const win = fakeTarget()
  const lc = await registerLifecycle({ native: false, win, doc, timeoutMs: 1000 })
  const seen = []; const off = st.onWriteStatus((f) => seen.push(f))
  assert.equal(doc.ls.visibilitychange.length, 1); assert.equal(win.ls.pagehide.length, 1)
  st.writeRaw('w', '1')
  let before = lc.lastBackground()
  doc.visibilityState = 'hidden'; doc.fire('visibilitychange')
  assert.notEqual(lc.lastBackground(), before, 'hidden started a flush')
  assert.deepEqual(await lc.lastBackground(), OK, 'web localStorage writes are synchronous')
  before = lc.lastBackground(); win.fire('pagehide')
  assert.notEqual(lc.lastBackground(), before, 'pagehide started a flush')
  assert.deepEqual(await lc.lastBackground(), OK)
  before = lc.lastBackground(); doc.visibilityState = 'visible'; doc.fire('visibilitychange'); await ticks()
  assert.equal(lc.lastBackground(), before, 'visible does not start a background flush')
  assert.deepEqual(seen, [false], 'visible re-emitted the write status')
  assert.equal(localStorage.getItem('w'), '1')
  off(); lc.unregister()
  assert.equal(doc.ls.visibilitychange.length, 0); assert.equal(win.ls.pagehide.length, 0)
})
