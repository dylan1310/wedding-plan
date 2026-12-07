import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Plus, Users, Pencil, ChevronRight } from 'lucide-react'
import { useStore } from '../store.jsx'
import { BUDGET_ITEMS, VENDORS, EXPLORE_CATS, fmt } from '../data.js'
import { useUi, EmptyState } from '../ui.jsx'
import { tapLight } from '../platform/native.js'
import { insightFor } from '../insights.js'
import { guestName, removeAt, insertAt, GUEST_SIDES, sideLabel } from '../plan.js'

const SIDE_OPTIONS = GUEST_SIDES.map(([v, l]) => <option key={v} value={v}>{l}</option>)

// Ô tiền: chỉ giữ chữ số, hiển thị có dấu chấm ngăn nghìn (300.000.000) ngay khi gõ.
const digitsOf = (v) => String(v ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 15)
const groupDigits = (v) => { const d = digitsOf(v); return d && +d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '' }

export function Budget() {
  const { s, set } = useStore()
  const spent = Object.values(s.spent).reduce((a, b) => a + (+b || 0), 0)
  const left = s.budget - spent
  const over = s.budget > 0 && left < 0
  const pct = s.budget > 0 ? Math.min(100, (spent / s.budget) * 100) : 0
  return (
    <div className="page">
      <h1 className="ptitle">Ngân sách cưới</h1>
      <div className="card">
        <label className="field">Tổng ngân sách (đồng)<input type="text" inputMode="numeric" autoComplete="off" placeholder="Vd: 300.000.000" value={groupDigits(s.budget)} onChange={(e) => set({ budget: +digitsOf(e.target.value) || 0 })} /></label>
        <p className="muted" style={{ fontSize: 14, marginBottom: 8 }}>Cũng có thể đổi ở Của tôi › Thông tin cưới.</p>
        {(s.budget > 0 || spent > 0) && <>
          <div className="stat money">
            <div><b>{fmt(s.budget)}</b>Tổng ngân sách</div>
            <div><b>{fmt(spent)}</b>Đã chi</div>
            <div className={over ? 'over' : ''}><b>{fmt(Math.abs(left))}</b>{over ? 'Vượt ngân sách' : 'Còn lại'}</div>
          </div>
          <div className={'bar' + (over ? ' over' : '')} role="progressbar" aria-label="Đã chi so với ngân sách" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: pct + '%' }} /></div>
        </>}
        {over && <p className="notice danger" role="status" style={{ marginTop: 12 }}>Tổng thực chi đã vượt ngân sách {fmt(-left)}.</p>}
        {!s.budget && <p className="muted" style={{ marginTop: 12, fontSize: 14 }}>Nhập tổng ngân sách để xem số tiền gợi ý cho từng hạng mục.</p>}
      </div>
      <div className="card">
        <h3>Theo hạng mục</h3>
        <table className="tbl">
          <thead><tr><th>Hạng mục</th><th className="num">Gợi ý</th><th style={{ width: '40%' }}>Thực chi (đồng)</th></tr></thead>
          <tbody>
            {BUDGET_ITEMS.map(([n, pct]) => {
              const plan = s.budget ? (s.budget * pct) / 100 : 0
              const act = +s.spent[n] || 0
              const itemOver = plan > 0 && act > plan
              return (
                <tr key={n}><td>{n}{itemOver && <><br /><span className="tag danger">Vượt {fmt(act - plan)}</span></>}</td><td className="num">{s.budget ? fmt(plan) : pct + '%'}</td>
                  <td><input className="money-in" type="text" inputMode="numeric" autoComplete="off" placeholder="0" aria-label={'Đã chi: ' + n} value={groupDigits(s.spent[n])} onChange={(e) => { const v = digitsOf(e.target.value); set((p) => ({ spent: { ...p.spent, [n]: v } })) }} /></td></tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Guests() {
  const { s, set } = useStore()
  const { toast } = useUi()
  const [n, setN] = useState('')
  const [side, setSide] = useState('Nhà trai')
  const add = (e) => { e.preventDefault(); if (n.trim()) { set((p) => ({ guests: [...p.guests, { n: n.trim(), side, ok: false }] })); setN('') } }
  const upd = (i, patch) => set((p) => ({ guests: p.guests.map((g, j) => (j === i ? { ...g, ...patch } : g)) }))
  const del = (i) => {
    const g = s.guests[i]
    set((p) => ({ guests: removeAt(p.guests, i)[0] }))
    toast('Đã xoá ' + guestName(g), { action: { label: 'Hoàn tác', run: () => set((p) => ({ guests: insertAt(p.guests, i, g) })) } })
  }
  const [q, setQ] = useState('')
  const [fSide, setFSide] = useState('all')
  const [fOk, setFOk] = useState('all')
  const [edit, setEdit] = useState(null) // { ref, n, side } — ref = chính đối tượng khách đang sửa (chỉ số có thể dời khi Hoàn tác xoá)
  const saveEdit = (e) => {
    e.preventDefault()
    const name = edit.n.trim()
    if (!name) return
    set((p) => ({ guests: p.guests.map((g) => (g === edit.ref ? { ...g, n: name, side: edit.side } : g)) }))
    setEdit(null)
  }
  const norm = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
  const rows = s.guests.map((g, i) => ({ g, i })).filter(({ g }) =>
    (!q.trim() || norm(guestName(g)).includes(norm(q.trim()))) && (fSide === 'all' || g.side === fSide) && (fOk === 'all' || !!g.ok === (fOk === 'ok')))
  const filtering = q.trim() || fSide !== 'all' || fOk !== 'all'
  const confirmed = s.guests.filter((g) => g.ok).length
  return (
    <div className="page">
      <h1 className="ptitle">Danh sách khách</h1>
      <div className="card">
        <div className="stat"><div><b>{s.guests.length}</b>khách</div><div><b>{confirmed}</b>đã xác nhận</div><div><b>{s.guests.filter((g) => g.side === 'Nhà trai').length} · {s.guests.filter((g) => g.side === 'Nhà gái').length}</b>nhóm 1 · nhóm 2</div></div>
        <form className="ask" onSubmit={add}>
          <input aria-label="Tên khách mời" value={n} onChange={(e) => setN(e.target.value)} placeholder="Tên khách mời" />
          <select aria-label="Bên" value={side} onChange={(e) => setSide(e.target.value)} style={{ border: 0, background: 'none', maxWidth: 110 }}>{SIDE_OPTIONS}</select>
          <button aria-label="Thêm"><Plus size={18} /></button>
        </form>
        {s.guests.length === 0
          ? <EmptyState icon={Users} title="Chưa có khách mời">Thêm tên khách ở ô phía trên. Khách hai bạn ghi ở mục Ghi khách xác nhận (trong Thiệp cưới) cũng hiện ở đây.</EmptyState>
          : <>
            <div className="guest-filters" role="search" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
              <input type="search" aria-label="Tìm khách theo tên" placeholder="Tìm khách theo tên" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: '1 1 160px', minWidth: 0 }} />
              <select aria-label="Lọc theo bên" value={fSide} onChange={(e) => setFSide(e.target.value)}><option value="all">Mọi nhóm</option>{SIDE_OPTIONS}</select>
              <select aria-label="Lọc theo xác nhận" value={fOk} onChange={(e) => setFOk(e.target.value)}><option value="all">Mọi trạng thái</option><option value="ok">Đã xác nhận</option><option value="no">Chưa xác nhận</option></select>
            </div>
            {filtering && <p className="muted" role="status" style={{ fontSize: 14, marginBottom: 6 }}>Đang hiện {rows.length}/{s.guests.length} khách.</p>}
            {rows.length === 0 ? <p className="muted" data-testid="guests-no-match">Không có khách nào khớp bộ lọc.</p> : <table className="tbl">
            <thead><tr><th><span className="sr-only">Đã xác nhận</span></th><th>Tên</th><th>Nhóm · trạng thái</th><th><span className="sr-only">Sửa, xoá</span></th></tr></thead>
            <tbody>
              {rows.map(({ g, i }) => edit && edit.ref === g ? (
                <tr key={i}><td colSpan={4}>
                  <form onSubmit={saveEdit} aria-label={'Sửa khách ' + guestName(g)} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input aria-label="Sửa tên khách" value={edit.n} onChange={(e) => setEdit({ ...edit, n: e.target.value })} autoFocus required style={{ flex: '1 1 140px', minWidth: 0 }} />
                    <select aria-label="Sửa bên" value={edit.side} onChange={(e) => setEdit({ ...edit, side: e.target.value })}>{SIDE_OPTIONS}</select>
                    <button className="btn sm" disabled={!edit.n.trim()}>Lưu khách</button>
                    <button type="button" className="btn sm secondary" onClick={() => setEdit(null)}>Huỷ</button>
                  </form>
                </td></tr>
              ) : (
                <tr key={i}><td style={{ width: 48, padding: 0 }}><label className="hit"><input type="checkbox" aria-label={'Xác nhận ' + guestName(g)} checked={!!g.ok} onChange={() => { if (!g.ok) tapLight(); upd(i, { ok: !g.ok }) }} /></label></td><td style={{ overflowWrap: 'anywhere' }}>{guestName(g)}</td>
                  <td><span className="tag">{g.side ? sideLabel(g.side) : 'Chưa chọn nhóm'}</span> {g.ok ? <span className="tag ok">Đã xác nhận</span> : <span className="tag">Chưa xác nhận</span>}</td>
                  <td style={{ width: 96, whiteSpace: 'nowrap' }}><button className="iconbtn" aria-label={'Sửa ' + guestName(g)} onClick={() => setEdit({ ref: g, n: guestName(g), side: ['Nhà trai', 'Nhà gái', 'Chung'].includes(g.side) ? g.side : 'Chung' })}><Pencil size={18} /></button><button className="iconbtn danger" aria-label={'Xoá ' + guestName(g)} onClick={() => { setEdit(null); del(i) }}><Trash2 size={18} /></button></td></tr>
              ))}
            </tbody>
          </table>}
            <Link to="/guests/seating" className="row">Xếp bàn cho khách<ChevronRight size={16} aria-hidden="true" /></Link>
          </>}
      </div>
    </div>
  )
}

const bullets = (a) => a.length ? <ul style={{ margin: 0, paddingLeft: 16 }}>{a.map((t) => <li key={t}>{t}</li>)}</ul> : '—'
const TYPE_LABEL = Object.fromEntries(EXPLORE_CATS.map(([k, l]) => [k, l]))
export function Compare() {
  const { s } = useStore()
  const list = VENDORS.filter((v) => s.compare.includes(v.id))
  return (
    <div className="page">
      <h1 className="ptitle">So sánh nhà cung cấp</h1>
      <div className="card">
        {list.length < 2 ? <p>Chọn ít nhất 2 nhà cung cấp ở mục Nhà cung cấp bằng nút "So sánh".</p> : (
          <table className="tbl">
            <thead><tr><th></th>{list.map((v) => <th key={v.id}>{v.name}</th>)}</tr></thead>
            <tbody>
              {[['Loại', (v) => TYPE_LABEL[v.type] || v.type], ['Khu vực', (v) => v.area],
                ['Giá tham khảo', (v) => insightFor(v).price || 'Chưa có, hai bạn tự hỏi'],
                ['Điểm mạnh', (v) => bullets(insightFor(v).pros)], ['Cần hỏi kỹ', (v) => bullets(insightFor(v).cons)],
                ['Concept', (v) => { const n = insightFor(v); return n.tags.length ? n.tags.join(', ') : '—' }],
                ['Nguồn', (v) => { const n = insightFor(v); return n.src.length ? n.src.map((x, i) => <span key={x.url}>{i > 0 && ' · '}<a className="link" href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a></span>) : 'Chưa tìm được nguồn' }],
              ].map(([l, f]) => (
                <tr key={l}><td><b>{l}</b></td>{list.map((v) => <td key={v.id} style={{ verticalAlign: 'top' }}>{f(v)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
