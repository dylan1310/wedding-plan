import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useStore } from '../store.jsx'
import { STAGES, daysTo, lunar } from '../data.js'

const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const pad = (n) => String(n).padStart(2, '0')
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const lunarLabel = (d) => { const l = lunar(d); return l.day === 1 ? `1/${l.month}` : l.day }

export default function Prep() {
  const { s, set } = useStore()
  const [open, setOpen] = useState(1)
  const [text, setText] = useState('')
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [sel, setSel] = useState(new Date())
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const toggle = (k) => set((p) => ({ done: { ...p.done, [k]: !p.done[k] } }))
  const total = STAGES.reduce((a, st) => a + st.tasks.length, 0)
  const doneN = Object.entries(s.done).filter(([k, v]) => v && !k.startsWith('x')).length
  const spent = Object.values(s.spent).reduce((a, b) => a + (+b || 0), 0)
  const pct = Math.round((doneN / total) * 100)

  const first = month.getDay()
  const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...[...Array(dim)].map((_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  const tasksOn = (d) => s.extraTasks.filter((t) => t.date === key(d))
  const selTasks = s.extraTasks.map((t, i) => ({ ...t, i })).filter((t) => t.date === key(sel))
  const lu = lunar(sel)

  return (
    <div className="page">
      <h1 className="ptitle">Chuẩn bị cưới</h1>
      <div className="grid2">
        <div className="card">
          <h3>
            <span>Tháng {month.getMonth() + 1}/{month.getFullYear()}</span>
            <span style={{ display: 'flex', gap: 6 }}>
              <button className="circ" aria-label="Tháng trước" style={{ width: 44, height: 44 }} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
              <button className="circ" aria-label="Tháng sau" style={{ width: 44, height: 44 }} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
            </span>
          </h3>
          <div className="cal">
            {DOW.map((d) => <i key={d} className="dh">{d}</i>)}
            {cells.map((d, i) => d ? (
              <button key={i} className={'day' + (key(d) === key(new Date()) ? ' today' : '') + (key(d) === key(sel) ? ' sel' : '') + (s.weddingDate === key(d) ? ' wed' : '')} onClick={() => setSel(d)}>
                {d.getDate()}<small>{lunarLabel(d)}</small>
                {tasksOn(d).length > 0 && <u />}
              </button>
            ) : <span key={i} />)}
          </div>
          <div className="legend"><span><i className="g" /> Đã xong</span><span><i className="r" /> Có việc</span><span><i className="o" /> Quá hạn</span><span>Số nhỏ là ngày âm lịch</span></div>
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 12, paddingTop: 12 }}>
            <b>{DOW[sel.getDay()]}, {pad(sel.getDate())}/{pad(sel.getMonth() + 1)} · {lu.day}/{lu.month} ÂL</b>
            {selTasks.map((t) => (
              <label key={t.i} className={'task' + (s.done['x' + t.i] ? ' d' : '')} style={{ paddingLeft: 0 }}>
                <input type="checkbox" checked={!!s.done['x' + t.i]} onChange={() => toggle('x' + t.i)} /><span>{t.title}</span>
              </label>
            ))}
            <form className="ask" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); if (text.trim()) { set((p) => ({ extraTasks: [...p.extraTasks, { title: text.trim(), date: key(sel) }] })); setText('') } }}>
              <input aria-label="Thêm việc cho ngày này" value={text} onChange={(e) => setText(e.target.value)} placeholder="Thêm việc cho ngày này" />
              <button aria-label="Thêm"><Plus size={18} /></button>
            </form>
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Đến ngày cưới</h3>
            {days === null ? (<><p style={{ fontWeight: 600 }}>Chưa có ngày</p><p style={{ color: 'var(--mut)', margin: '4px 0 12px' }}>Đặt ngày để Hoa lên lịch việc cần làm theo từng giai đoạn, kèm ngày âm lịch.</p><Link to="/me" className="btn sm">Đặt ngày cưới</Link></>)
              : <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--red)' }}>{days >= 0 ? `Còn ${days} ngày` : 'Đã qua'}</p>}
            <p style={{ margin: '14px 0 6px', fontWeight: 600 }}>Tiến độ chuẩn bị <span style={{ float: 'right' }}>{pct}%</span></p>
            <div className="bar"><i style={{ width: pct + '%' }} /></div>
          </div>
          <div className="card">
            <h3>Lịch sắp tới <Link to="/prep">Xem tất cả</Link></h3>
            {s.extraTasks.length === 0 ? <p style={{ color: 'var(--mut)' }}>Chưa có việc nào. Đặt ngày cưới để nhận danh sách việc gợi ý.</p>
              : s.extraTasks.slice(0, 4).map((t, i) => <div key={i} className="row" style={{ fontWeight: 500 }}><span className="grow">{t.title}</span><span className="tag">{t.date.split('-').reverse().slice(0, 2).join('/')}</span></div>)}
          </div>
          <Link to="/budget" className="card" style={{ display: 'block' }}>
            <h3 style={{ marginBottom: 8 }}>Tình hình chi tiêu <ChevronRight size={16} /></h3>
            <div className="bar"><i style={{ width: s.budget ? Math.min(100, (spent / s.budget) * 100) + '%' : 0 }} /></div>
            <p style={{ marginTop: 8, color: 'var(--mut)', fontWeight: 600, textAlign: 'right' }}>{s.budget ? `Đã chi ${spent.toLocaleString('vi-VN')}đ / ${s.budget.toLocaleString('vi-VN')}đ` : 'Chưa đặt ngân sách'}</p>
          </Link>
        </div>
      </div>

      <div className="card">
        <h3>Chuẩn bị theo giai đoạn</h3>
        {STAGES.map((st) => {
          const n = st.tasks.filter((_, i) => s.done[`${st.id}-${i}`]).length
          return (
            <div className="stage" key={st.id}>
              <div className="hd" onClick={() => setOpen(open === st.id ? 0 : st.id)}>
                <span className="n">{st.id}</span>
                <div className="grow">
                  <b>{st.title}</b>
                  <div style={{ color: 'var(--mut)', fontSize: 12, margin: '2px 0 6px' }}>{st.id === 5 ? '29 ngày cuối trước ngày cưới' : `Còn ${st.from} đến ${st.to} ngày`}</div>
                  <div className="bar"><i style={{ width: (n / st.tasks.length) * 100 + '%' }} /></div>
                </div>
                <span style={{ fontSize: 12, color: 'var(--mut)' }}>{n === 0 ? 'Chưa có việc' : `${n}/${st.tasks.length}`}</span>
                {open === st.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
              {open === st.id && st.tasks.map((t, i) => {
                const k = `${st.id}-${i}`
                return <label key={k} className={'task' + (s.done[k] ? ' d' : '')}><input type="checkbox" checked={!!s.done[k]} onChange={() => toggle(k)} /><span>{t}</span></label>
              })}
            </div>
          )
        })}
      </div>

      <div className="card">
        <h3>Cùng chuẩn bị</h3>
        <div className="chips" style={{ marginBottom: 18 }}>
          {[['Ngày hai nhà', '/guests'], ['Kết nối người ấy', '/me'], ['Danh sách việc', '/prep'], ['Thiệp cưới', '/thiep-cuoi'], ['Bình chọn', '/vote'], ['Bảng nhà cung cấp', '/explore?fav=1']].map(([l, to]) => <Link key={l} to={to} className="chip2">{l}</Link>)}
        </div>
        <h3 style={{ fontSize: 17 }}>Công cụ chuẩn bị</h3>
        <p style={{ color: 'var(--mut)', marginBottom: 8 }}>Thiệp cưới, danh sách khách, nhật ký đôi, bình chọn</p>
        {[['Thiệp cưới online', 'Chọn mẫu thiệp cùng ZenLove, nhiều mẫu miễn phí', '/thiep-cuoi'], ['Danh sách khách', 'Khách nhà trai, nhà gái và số người dự', '/guests'],
          ['Nhật ký đôi', 'Nhật ký chuẩn bị cưới của hai người', '/diary'], ['Bình chọn', 'Hai người cùng chọn khi còn phân vân', '/vote']].map(([t, d, to]) => (
          <Link key={t} to={to} className="row"><span className="grow"><b>{t}</b><br /><span style={{ fontWeight: 400, color: 'var(--mut)', fontSize: 13 }}>{d}</span></span><ChevronRight size={16} /></Link>
        ))}
      </div>
    </div>
  )
}
