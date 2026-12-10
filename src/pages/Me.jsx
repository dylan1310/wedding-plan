import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Lock } from 'lucide-react'
import { useStore } from '../store.jsx'
import { daysTo } from '../data.js'
import { useUi } from '../ui.jsx'
import { COUPLE } from '../couple.js'
import { digitsOf, groupDigits } from '../money.js'
import BackupCard from './Backup.jsx'
import { flushStorage } from '../storage.js'
import { NAME_MAX, clearInfoDraft, infoFromState, infoPatch, readInfoDraft, sameInfo, validateInfo, writeInfoDraft } from '../draft.js'
import { versionLabel } from '../version.js'

// Only routes that do something real on this device. Fake services (mail, business, push, blocked users,
// contact form, partner invite) are not linked from here.
const SECTIONS = [
  ['Kế hoạch', [
    ['Danh sách khách', 'Khách hai nhà và xác nhận tham dự', '/guests'],
    ['Ngân sách', 'Dự kiến và thực chi', '/budget'],
    ['Lịch hẹn', 'Xem váy, thử món, chụp ảnh…', '/schedule'],
    ['Tài liệu chuẩn bị cưới', 'Báo cáo ngân sách, lịch trình, kịch bản MC, mẫu tin nhắn', '/documents'],
    ['Nhạc cưới', 'Nghe thử, chốt playlist theo từng mục của tiệc', '/nhac-cuoi'],
    ['Thiệp cưới', 'Làm thiệp xem trên máy, ghi khách xác nhận', '/thiep-cuoi'],
  ]],
  ['Ứng dụng', [
    ['Thông tin cá nhân', 'Quản lý hồ sơ trên thiết bị, xoá toàn bộ dữ liệu', '/profile'],
    ['Cài đặt', 'Sao lưu và xoá dữ liệu', '/settings'],
  ]],
]
const REGIONS = ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'Tỉnh khác']

// Nháp đã lưu từ lần trước (nếu khác dữ liệu đã xác nhận) -> mở lại form đúng như lúc rời đi.
function restoreDraft(s) {
  const d = readInfoDraft()
  if (!d) return null
  if (sameInfo(d, infoFromState(s, ''))) { clearInfoDraft(); return null }
  return d
}

export default function Me() {
  const { s, set, commit } = useStore()
  const { toast } = useUi()
  const loc = useLocation()
  const [restored] = useState(() => restoreDraft(s))
  const [draft, setDraft] = useState(restored)
  const [wasRestored, setWasRestored] = useState(!!restored)
  const [errs, setErrs] = useState({})
  const [saveErr, setSaveErr] = useState('')
  const [draftWarn, setDraftWarn] = useState(false)
  const [busy, setBusy] = useState(false)
  // Mở form: giữ nguyên nháp đang có (không bao giờ ghi đè nội dung người dùng đang nhập).
  const open = () => setDraft((d) => d ?? infoFromState(s, ''))
  useEffect(() => {
    if (loc.hash === '#info') open()
    if (loc.hash === '#backup') document.getElementById('backup')?.scrollIntoView()
  }, [loc.hash]) // eslint-disable-line react-hooks/exhaustive-deps
  // Mỗi thay đổi được ghi vào khoá nháp riêng, không đụng tới dữ liệu kế hoạch.
  const edit = (k, v) => {
    const next = { ...draft, [k]: v }
    setDraft(next); setSaveErr('')
    if (errs[k]) setErrs((p) => { const n = { ...p }; delete n[k]; return n })
    const ok = sameInfo(next, infoFromState(s, '')) ? clearInfoDraft() : writeInfoDraft(next)
    setDraftWarn(!ok)
  }
  const close = () => { setDraft(null); setErrs({}); setSaveErr(''); setDraftWarn(false); setWasRestored(false) }
  const cancel = () => { clearInfoDraft(); close() }
  // Lưu: kiểm tra -> ghi kế hoạch và chờ kho xác nhận -> chỉ khi đó mới xoá nháp và báo thành công.
  const save = async (e) => {
    e.preventDefault()
    if (busy) return
    const v = validateInfo(draft)
    setErrs(v)
    if (Object.keys(v).length) return
    setBusy(true); setSaveErr('')
    let ok = false
    try { ok = await commit(infoPatch(draft)) } catch { ok = false }
    if (!ok) {
      setBusy(false)
      setSaveErr('Chưa lưu được thông tin cưới (bộ nhớ thiết bị báo lỗi). Bản nháp vẫn được giữ, hãy thử lại.')
      return
    }
    clearInfoDraft(); await flushStorage() // nháp còn sót cũng vô hại: lần mở sau trùng dữ liệu đã lưu sẽ tự bỏ
    setBusy(false); close()
    toast('Đã cập nhật thông tin cưới')
  }
  const left = s.weddingDate ? daysTo(s.weddingDate) : null
  const stats = [['Khách mời', s.guests.length, '/guests'], ['Yêu thích', s.favs.length, '/favorites'], ['Đã chốt', Object.keys(s.picks).length, '/explore']]
  return (
    <div className="page">
      <h1 className="ptitle">Của tôi</h1>
      <section className="card profile" aria-label="Hồ sơ của hai bạn" data-testid="profile-card">
        <div className="pf-mono" aria-hidden="true">{COUPLE.shortA[0]}<span>&amp;</span>{COUPLE.shortB[0]}</div>
        <div className="pf-body">
          <p className="pf-name">{COUPLE.full}</p>
          {s.name && s.name.trim() && s.name.trim() !== COUPLE.full && <><small className="pf-lbl">Tên trên thiệp và tài liệu</small><p className="pf-alt">{s.name}</p></>}
          <p className="muted pf-meta">
            {left !== null ? (left >= 0 ? `Còn ${left} ngày · ${new Date(s.weddingDate + 'T00:00').toLocaleDateString('vi-VN')}` : 'Ngày cưới đã qua') : 'Chưa có ngày cưới'}{s.region ? ' · ' + s.region : ''}
          </p>
        </div>
        <button className="btn sm" onClick={open}>Nhập thông tin cưới</button>
      </section>

      {draft && (
        <form className="card" id="info" onSubmit={save} noValidate aria-busy={busy}>
          <h3>Thông tin cưới</h3>
          {wasRestored && <p className="muted" role="status" data-testid="draft-restored" style={{ fontSize: 14 }}>Đã khôi phục bản nháp chưa lưu. Bấm Lưu để cập nhật, hoặc Huỷ để bỏ bản nháp.</p>}
          <label className="field">Tên<input value={draft.name} onChange={(e) => edit('name', e.target.value)} placeholder="Tên của hai bạn" autoComplete="off" maxLength={NAME_MAX + 20} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'name-hint err-name' : 'name-hint'} /></label>
          <p id="name-hint" className="muted" style={{ fontSize: 13, marginTop: -4 }}>Tuỳ chọn. Hiện trên thiệp và tài liệu; để trống thì dùng {COUPLE.full}.</p>
          {errs.name && <p id="err-name" className="form-err">{errs.name}</p>}
          <label className="field">Ngày cưới dự kiến<input type="date" value={draft.weddingDate} onChange={(e) => edit('weddingDate', e.target.value)} aria-invalid={!!errs.weddingDate} aria-describedby={errs.weddingDate ? 'err-date' : undefined} /></label>
          {errs.weddingDate && <p id="err-date" className="form-err">{errs.weddingDate}</p>}
          <label className="field">Khu vực
            <select value={draft.region} onChange={(e) => edit('region', e.target.value)}>
              <option value="">Chưa chọn</option>
              {(draft.region && !REGIONS.includes(draft.region) ? [...REGIONS, draft.region] : REGIONS).map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="field">Ngân sách dự kiến (đồng)<input type="text" inputMode="numeric" autoComplete="off" placeholder="Vd: 300.000.000" value={groupDigits(draft.budget)} onChange={(e) => edit('budget', digitsOf(e.target.value))} aria-invalid={!!errs.budget} aria-describedby={errs.budget ? 'err-budget' : undefined} /></label>
          {errs.budget && <p id="err-budget" className="form-err">{errs.budget}</p>}
          {draftWarn && <p className="form-err">Chưa ghi được bản nháp vào bộ nhớ thiết bị. Nội dung vẫn còn trên màn hình.</p>}
          {saveErr && <p role="alert" className="form-err" data-testid="info-save-error">{saveErr}</p>}
          <div className="form-actions"><button className="btn sm" disabled={busy}>Lưu</button><button type="button" className="btn sm secondary" onClick={cancel} disabled={busy}>Huỷ</button></div>
        </form>
      )}

      {stats.some(([, v]) => v > 0)
        ? <div className="stat" aria-label="Số liệu của hai bạn">
          {stats.map(([l, v, to]) => <Link key={l} to={to}><b>{v}</b>{l}</Link>)}
        </div>
        : <p className="muted" data-testid="me-stats-empty" style={{ margin: '0 0 16px' }}>Chưa có khách mời hay nhà cung cấp nào. Bắt đầu với <Link to="/guests" className="textlink">danh sách khách</Link> hoặc <Link to="/explore" className="textlink">tìm nhà cung cấp</Link>.</p>}

      <div className="card">
        <h3>Hoàn cảnh riêng</h3>
        <p className="muted" style={{ marginBottom: 10, fontSize: 14 }}>Chọn mục phù hợp để ghi nhớ cho kế hoạch của hai bạn. Chỉ lưu trên thiết bị này.</p>
        <div className="chips">
          {['Mang thai', 'Tái hôn', 'Tự tổ chức', 'Cưới ở quê', 'Cưới ở nước ngoài'].map((c) => {
            const on = (s.tags || []).includes(c)
            return <button key={c} aria-pressed={on} className={'chip2' + (on ? ' on' : '')} onClick={() => set((p) => ({ tags: on ? (p.tags || []).filter((x) => x !== c) : [...(p.tags || []), c] }))}>{c}</button>
          })}
        </div>
      </div>

      {SECTIONS.map(([title, items]) => (
        <div key={title} className="card">
          <h3>{title}</h3>
          {items.map(([t, d, to]) => <Link key={t} to={to} className="row"><span className="grow"><b style={{ fontWeight: 600 }}>{t}</b><br /><small>{d}</small></span><ChevronRight size={16} aria-hidden="true" /></Link>)}
        </div>
      ))}

      <BackupCard />
      <p className="muted" style={{ textAlign: 'center', fontSize: 14, display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center' }}><Lock size={14} aria-hidden="true" />Không tài khoản, không máy chủ · {versionLabel()}</p>
    </div>
  )
}
