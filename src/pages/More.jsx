import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { guestName } from '../plan.js'

export function Seating() {
  const { s, set } = useStore()
  const all = s.guests || []
  const okCount = all.filter((g) => g && g.ok).length
  // Mặc định chỉ xếp khách đã xác nhận khi đã có người xác nhận; chưa ai xác nhận thì xếp cả danh sách.
  const [onlyOk, setOnlyOk] = useState(okCount > 0)
  const guests = onlyOk ? all.filter((g) => g && g.ok) : all
  const per = 10
  const need = Math.max(1, Math.ceil(guests.length / per))
  // Số bàn hai bạn tự đặt được lưu trong kế hoạch (seatTables); chưa đặt thì theo số khách.
  const tables = Math.max(1, +s.seatTables || need)
  // Ô nhập giữ chuỗi nháp: xoá trắng để gõ lại không bị nhảy về 1; chỉ lưu khi là số 1–200, chuẩn hoá lúc rời ô.
  const [draft, setDraft] = useState(null)
  const [tableNote, setTableNote] = useState('')
  const MAXT = 200
  const typeTables = (v) => {
    setDraft(v); setTableNote('')
    const n = Math.floor(+v)
    if (v !== '' && n >= 1 && n <= MAXT) set({ seatTables: n })
  }
  const commitTables = () => {
    if (draft === null) return
    const n = Math.floor(+draft)
    if (draft === '' || !(n >= 1)) setTableNote('Số bàn tối thiểu là 1. Đã giữ ' + tables + ' bàn.')
    else if (n > MAXT) { set({ seatTables: MAXT }); setTableNote('Tối đa ' + MAXT + ' bàn.') }
    setDraft(null)
  }
  const over = guests.length > tables * per
  if (all.length === 0) return (
    <div className="page">
      <h1 className="ptitle">Sơ đồ bàn tiệc</h1>
      <div className="card" data-testid="seating-empty" style={{ textAlign: 'center', padding: 32 }}>
        <h3>Chưa có khách để xếp bàn</h3>
        <p className="muted">Thêm khách mời trước, sơ đồ sẽ tự chia {per} người một bàn.</p>
        <Link to="/guests" className="btn sm">Thêm khách mời</Link>
      </div>
    </div>
  )
  return (
    <div className="page">
      <h1 className="ptitle">Sơ đồ bàn tiệc</h1>
      <div className="card">
        <label className="field">Số bàn<input type="number" inputMode="numeric" min="1" max={MAXT} value={draft ?? tables} onChange={(e) => typeTables(e.target.value)} onBlur={commitTables} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} aria-describedby={tableNote ? 'seat-note' : undefined} /></label>
        {tableNote && <p id="seat-note" className="muted" role="status" data-testid="seat-note" style={{ fontSize: 14, marginTop: -4 }}>{tableNote}</p>}
        <label className="checkline"><input type="checkbox" checked={onlyOk} onChange={(e) => setOnlyOk(e.target.checked)} /> Chỉ xếp khách đã xác nhận ({okCount}/{all.length})</label>
        <p className="muted" data-testid="seating-summary">{guests.length} khách, {per} người/bàn → cần khoảng {need} bàn.{s.seatTables && +s.seatTables !== need ? <> <button type="button" className="linkbtn" onClick={() => set({ seatTables: need })}>Đặt lại {need} bàn</button></> : null}</p>
        {over && <p className="form-err" role="status">{guests.length - tables * per} khách chưa có chỗ: tăng số bàn.</p>}
        <p className="muted" style={{ fontSize: 14 }}>Chia theo thứ tự danh sách khách để xem nhanh. Số bàn được lưu; muốn đổi thứ tự thì sắp lại ở <Link to="/guests" className="link">Danh sách khách</Link>.</p>
      </div>
      <div className="grid2">
        {Array.from({ length: tables }, (_, i) => {
          const at = guests.slice(i * per, (i + 1) * per)
          return (
            <div key={i} className="card" data-testid="seat-table">
              <h3>Bàn {i + 1} <small className="muted">({at.length}/{per})</small></h3>
              {at.length ? at.map((g, j) => <div key={j} className="row">{guestName(g)}</div>) : <p className="muted">Bàn trống</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

