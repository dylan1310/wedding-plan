// Bản nháp form "Thông tin cưới": lưu tách riêng khỏi dữ liệu đã xác nhận (STATE_KEY).
// - Không bao giờ ghi đè dữ liệu kế hoạch; chỉ nút Lưu mới ghi vào kế hoạch.
// - Sống qua điều hướng, tải lại, nền/tắt app (cùng kho lưu trữ với dữ liệu chính).
// - Không nằm trong tệp sao lưu (không thuộc DATA_KEYS); bị xoá khi "Xoá toàn bộ dữ liệu" (thuộc WIPE_KEYS).
import { readRaw, removeRaw, writeJSON } from './storage.js'

export const INFO_DRAFT_KEY = 'pc-draft-info'
export const INFO_DRAFT_VERSION = 1
export const INFO_FIELDS = ['name', 'weddingDate', 'region', 'budget']
export const NAME_MAX = 100
export const BUDGET_MAX = 1e13 // 10 nghìn tỷ đồng: chặn số vô lý / tràn hiển thị
const STR_MAX = 200

// Chuẩn hoá dữ liệu form về chuỗi (input HTML luôn là chuỗi). Trả về null nếu sai cấu trúc.
export function normalizeInfo(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null
  const out = {}
  for (const k of INFO_FIELDS) {
    const v = d[k] ?? ''
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = String(v)
    else if (typeof v === 'string' && v.length <= STR_MAX) out[k] = v
    else return null
  }
  return out
}

// Đọc chuỗi thô của khoá nháp. Trả về dữ liệu nháp hoặc null nếu không có / hỏng / sai phiên bản.
export function parseInfoDraft(raw) {
  if (typeof raw !== 'string') return null
  let v
  try { v = JSON.parse(raw) } catch { return null }
  if (!v || typeof v !== 'object' || v.v !== INFO_DRAFT_VERSION) return null
  return normalizeInfo(v.data)
}

// Dữ liệu form tương ứng với kế hoạch đã lưu.
export const infoFromState = (s, defaultRegion) => ({ name: s.name || '', weddingDate: s.weddingDate || '', region: s.region || defaultRegion, budget: s.budget ? String(s.budget) : '' })
export const sameInfo = (a, b) => INFO_FIELDS.every((k) => String(a[k] ?? '') === String(b[k] ?? ''))

// Kiểm tra trước khi Lưu. Trả về {} nếu hợp lệ, ngược lại { field: thông báo }.
export function validateInfo(d) {
  const e = {}
  if (d.name.trim().length > NAME_MAX) e.name = `Tên tối đa ${NAME_MAX} ký tự.`
  if (d.weddingDate) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.weddingDate)
    const dt = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
    if (!m || dt.getUTCMonth() !== +m[2] - 1 || dt.getUTCDate() !== +m[3]) e.weddingDate = 'Ngày cưới không hợp lệ.'
  }
  const b = String(d.budget).trim()
  if (b !== '') {
    const n = Number(b)
    if (!Number.isFinite(n) || n < 0) e.budget = 'Ngân sách phải là số không âm.'
    else if (n > BUDGET_MAX) e.budget = 'Ngân sách quá lớn.'
  }
  return e
}

// Dữ liệu sẽ ghi vào kế hoạch khi Lưu (đã qua validateInfo).
export const infoPatch = (d) => ({ name: d.name.trim(), weddingDate: d.weddingDate, region: d.region, budget: Math.round(Number(String(d.budget).trim() || 0)) })

// --- Kho lưu trữ (qua lớp storage duy nhất của app) ---
// Đọc nháp; nháp hỏng hoặc phiên bản lạ bị bỏ (xoá) để không chặn form.
export function readInfoDraft() {
  const raw = readRaw(INFO_DRAFT_KEY)
  if (raw === null) return null
  const d = parseInfoDraft(raw)
  if (!d) removeRaw(INFO_DRAFT_KEY)
  return d
}
export const writeInfoDraft = (data) => writeJSON(INFO_DRAFT_KEY, { v: INFO_DRAFT_VERSION, at: new Date().toISOString(), data })
export const clearInfoDraft = () => removeRaw(INFO_DRAFT_KEY)
