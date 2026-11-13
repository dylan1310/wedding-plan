import { useState } from 'react'
import { Trash2, Plus } from 'lucide-react'
import { useStore } from '../store.jsx'
import { BUDGET_ITEMS, VENDORS, fmt } from '../data.js'

export function Budget() {
  const { s, set } = useStore()
  const spent = Object.values(s.spent).reduce((a, b) => a + (+b || 0), 0)
  return (
    <div className="page">
      <div className="card">
        <h1 className="ptitle">Ngân sách cưới</h1>
        <label className="field">Tổng ngân sách (đồng)<input type="number" value={s.budget || ''} onChange={(e) => set({ budget: +e.target.value })} /></label>
        <div className="stat"><div><b>{fmt(s.budget)}</b>ngân sách</div><div><b>{fmt(spent)}</b>đã chi</div><div><b>{fmt(Math.max(0, s.budget - spent))}</b>còn lại</div></div>
        <table className="tbl">
          <thead><tr><th>Hạng mục</th><th>Gợi ý</th><th>Thực chi (đồng)</th></tr></thead>
          <tbody>
            {BUDGET_ITEMS.map(([n, pct]) => (
              <tr key={n}><td>{n}</td><td>{s.budget ? fmt((s.budget * pct) / 100) : pct + '%'}</td>
                <td><input type="number" aria-label={"Đã chi: " + n} value={s.spent[n] || ''} onChange={(e) => set((p) => ({ spent: { ...p.spent, [n]: e.target.value } }))} /></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Guests() {
  const { s, set } = useStore()
  const [n, setN] = useState('')
  const [side, setSide] = useState('Nhà trai')
  const add = (e) => { e.preventDefault(); if (n.trim()) { set((p) => ({ guests: [...p.guests, { n: n.trim(), side, ok: false }] })); setN('') } }
  const upd = (i, patch) => set((p) => ({ guests: p.guests.map((g, j) => (j === i ? { ...g, ...patch } : g)) }))
  return (
    <div className="page">
      <div className="card">
        <h1 className="ptitle">Danh sách khách</h1>
        <div className="stat"><div><b>{s.guests.length}</b>khách</div><div><b>{s.guests.filter((g) => g.side === 'Nhà trai').length}</b>nhà trai</div><div><b>{s.guests.filter((g) => g.side === 'Nhà gái').length}</b>nhà gái</div></div>
        <form className="ask" onSubmit={add}>
          <input aria-label="Tên khách mời" value={n} onChange={(e) => setN(e.target.value)} placeholder="Tên khách mời" />
          <select aria-label="Bên" value={side} onChange={(e) => setSide(e.target.value)} style={{ border: 0 }}><option>Nhà trai</option><option>Nhà gái</option></select>
          <button aria-label="Thêm"><Plus size={18} /></button>
        </form>
        <table className="tbl">
          <tbody>
            {s.guests.map((g, i) => (
              <tr key={i}><td><input type="checkbox" aria-label={"Xác nhận " + g.n} checked={g.ok} onChange={() => upd(i, { ok: !g.ok })} /></td><td>{g.n}</td><td><span className="tag">{g.side}</span></td>
                <td>{g.ok && <span className="tag ok">Đã xác nhận</span>}</td>
                <td><button onClick={() => set((p) => ({ guests: p.guests.filter((_, j) => j !== i) }))}><Trash2 size={16} /></button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Compare() {
  const { s } = useStore()
  const list = VENDORS.filter((v) => s.compare.includes(v.id))
  return (
    <div className="page">
      <div className="card">
        <h1 className="ptitle">So sánh nhà cung cấp</h1>
        {list.length < 2 ? <p>Chọn ít nhất 2 nhà cung cấp ở mục Khám phá bằng nút "So sánh".</p> : (
          <table className="tbl">
            <thead><tr><th></th>{list.map((v) => <th key={v.id}>{v.name}</th>)}</tr></thead>
            <tbody>
              {[['Loại', (v) => (v.type === 'venue' ? 'Nhà hàng' : 'Studio')], ['Khu vực', (v) => v.area], ['Đánh giá', (v) => `${v.rating}★ (${v.reviews})`], ['Giá', (v) => v.price || 'Liên hệ']].map(([l, f]) => (
                <tr key={l}><td><b>{l}</b></td>{list.map((v) => <td key={v.id}>{f(v)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
