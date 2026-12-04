// Pure planning helpers (no React) so they can be unit-tested with node --test.
import { STAGES } from './data.js'

const pad = (n) => String(n).padStart(2, '0')
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// Stage the couple is in, by days left. >365 days → stage 1, past date → null.
export function currentStage(days, stages = STAGES) {
  if (days === null || days === undefined || days < 0) return null
  if (days > stages[0].from) return stages[0]
  return stages.find((st) => days <= st.from && days >= st.to) || stages[stages.length - 1]
}

// First `n` unfinished checklist tasks, starting at the current stage and continuing forward.
export function nextTasks(done, stage, n = 3, stages = STAGES) {
  const start = stage ? stages.findIndex((st) => st.id === stage.id) : 0
  const out = []
  for (let k = 0; k < stages.length && out.length < n; k++) {
    const st = stages[(start + k) % stages.length]
    st.tasks.forEach((title, i) => { const key = `${st.id}-${i}`; if (!done[key] && out.length < n) out.push({ key, title, stage: st.id }) })
  }
  return out
}

// Dated custom tasks from today onward, soonest first. Keeps the original index (extraTasks are keyed by index).
export function upcomingExtra(extraTasks, n = 3, today = new Date()) {
  const t = dayKey(today)
  return (extraTasks || []).map((x, i) => ({ ...x, i })).filter((x) => x && typeof x.date === 'string' && x.date >= t).sort((a, b) => a.date.localeCompare(b.date)).slice(0, n)
}

// Home agenda: reads the SAME stored lists as /prep (extraTasks) and /schedule (schedule); no copy is kept.
// - appointments (schedule: { id, t, d }) from today onward;
// - unfinished dated custom tasks from today onward, plus overdue unfinished ones (flagged, listed first).
// Sorted by date, appointments before tasks on the same day. Malformed entries are skipped, never fixed up.
export function upcomingAgenda(extraTasks, schedule, done, n = 5, today = new Date()) {
  const t = dayKey(today)
  const d = done || {}
  const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
  const appts = (Array.isArray(schedule) ? schedule : [])
    .filter((x) => x && isDate(x.d) && x.d >= t && typeof x.t === 'string')
    .map((x) => ({ kind: 'appt', key: 'appt-' + x.id, title: x.t, date: x.d, overdue: false }))
  const tasks = (Array.isArray(extraTasks) ? extraTasks : [])
    .map((x, i) => ({ x, i }))
    .filter(({ x, i }) => x && isDate(x.date) && !d['x' + i])
    .map(({ x, i }) => ({ kind: 'task', key: 'task-' + i, title: x.title, date: x.date, overdue: x.date < t }))
  return [...appts, ...tasks]
    .sort((a, b) => (b.overdue - a.overdue) || a.date.localeCompare(b.date) || (a.kind === b.kind ? 0 : a.kind === 'appt' ? -1 : 1))
    .slice(0, n)
}

// All custom tasks for the "Tất cả việc riêng" view. filter: 'open' | 'done' | 'all'.
// Sorted by due date (undated last), then high priority first, then insertion order. Keeps the original index.
export const EXTRA_FILTERS = ['open', 'done', 'all']
export function listExtra(extraTasks, done, filter = 'open') {
  const d = done || {}
  const rank = (x) => (x.pri === 'high' ? 0 : 1)
  return (extraTasks || []).map((x, i) => ({ ...x, i, isDone: !!d['x' + i] }))
    .filter((x) => filter === 'all' || (filter === 'done' ? x.isDone : !x.isDone))
    .sort((a, b) => (typeof a.date === 'string' && a.date ? a.date : '9999').localeCompare(typeof b.date === 'string' && b.date ? b.date : '9999') || rank(a) - rank(b) || a.i - b.i)
}

// Guest display name. Guests are stored as { n, side, ok }; very old data may be plain strings.
export const guestName = (g) => (typeof g === 'string' ? g : (g && (g.n || g.name)) || '')

// Guest group: the stored value stays 'Nhà trai' / 'Nhà gái' / 'Chung' (backup v1, old data, no migration).
// Only the label shown on screen is neutral. The groups are never tied to either partner.
export const GUEST_SIDES = [['Nhà trai', 'Nhóm 1'], ['Nhà gái', 'Nhóm 2'], ['Chung', 'Chung']]
export const sideLabel = (v) => (GUEST_SIDES.find(([k]) => k === v) || [v, v])[1]

// Remove item at index and return [nextList, removed] — used for delete + undo at the same position.
export const removeAt = (list, i) => [list.slice(0, i).concat(list.slice(i + 1)), list[i]]
export const insertAt = (list, i, item) => list.slice(0, Math.min(i, list.length)).concat([item], list.slice(Math.min(i, list.length)))

// Custom tasks are referenced by index in done['x' + i]. Deleting one must shift later flags down,
// otherwise the next task silently inherits (or loses) its "done" tick.
export function deleteExtraTask(extraTasks, done, i) {
  const list = extraTasks.slice(0, i).concat(extraTasks.slice(i + 1))
  const next = {}
  for (const [k, v] of Object.entries(done || {})) {
    const m = /^x(\d+)$/.exec(k)
    if (!m) { next[k] = v; continue }
    const j = +m[1]
    if (j < i) next[k] = v
    else if (j > i) next['x' + (j - 1)] = v
  }
  return { extraTasks: list, done: next, removed: extraTasks[i], wasDone: !!(done || {})['x' + i] }
}

// Exact inverse of deleteExtraTask: put the task back at index i and shift later flags up.
export function restoreExtraTask(extraTasks, done, i, task, wasDone) {
  const at = Math.min(i, extraTasks.length)
  const list = extraTasks.slice(0, at).concat([task], extraTasks.slice(at))
  const next = {}
  for (const [k, v] of Object.entries(done || {})) {
    const m = /^x(\d+)$/.exec(k)
    if (!m) { next[k] = v; continue }
    const j = +m[1]
    next[j >= at ? 'x' + (j + 1) : k] = v
  }
  if (wasDone) next['x' + at] = true
  return { extraTasks: list, done: next }
}
