import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { useStore } from '../store.jsx'
import { STAGES, daysTo, lunar } from '../data.js'
import { useUi } from '../ui.jsx'
import { tapLight } from '../platform/native.js'
import { deleteExtraTask, restoreExtraTask, upcomingExtra, listExtra } from '../plan.js'

const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const pad = (n) => String(n).padStart(2, '0')
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const lunarLabel = (d) => { const l = lunar(d); return l.day === 1 ? `1/${l.month}` : l.day }

export default function Prep() {
  const { s, set } = useStore()
  const { toast } = useUi()
  const [open, setOpen] = useState(1)
  const [text, setText] = useState('')
  const [edit, setEdit] = useState(null) // { ref, title, date, pri } — ref = chính đối tượng việc đang sửa (chỉ số có thể dời khi Hoàn tác xoá)
  const [view, setView] = useState('day') // 'day' = việc của ngày đang chọn, 'all' = tất cả việc riêng
  const [filter, setFilter] = useState('open')
  const startEdit = (t) => setEdit({ ref: s.extraTasks[t.i], title: t.title, date: t.date || '', pri: t.pri === 'high' ? 'high' : 'normal' })
  const saveEdit = (e) => {
    e.preventDefault()
    const t = edit.title.trim()
    if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(edit.date)) return
    set((p) => ({ extraTasks: p.extraTasks.map((x) => {
      if (x !== edit.ref) return x
      const n = { ...x, title: t, date: edit.date }
      if (edit.pri === 'high') n.pri = 'high'; else delete n.pri
      return n
    }) }))
    setEdit(null)
  }
  const delTask = (i) => {
    let undo = null
    set((p) => { const r = deleteExtraTask(p.extraTasks, p.done, i); undo = r; return { extraTasks: r.extraTasks, done: r.done } })
    toast('Đã xoá việc', { action: { label: 'Hoàn tác', run: () => { if (undo) set((p) => restoreExtraTask(p.extraTasks, p.done, i, undo.removed, undo.wasDone)) } } })
  }
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [sel, setSel] = useState(new Date())
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const toggle = (k) => { if (!s.done[k]) tapLight(); set((p) => ({ done: { ...p.done, [k]: !p.done[k] } })) }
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
  const upcoming = upcomingExtra(s.extraTasks, 4)
  const [today] = useState(() => key(new Date()))
  const allTasks = listExtra(s.extraTasks, s.done, filter)
  const shown = view === 'day' ? selTasks : allTasks
  const fmtDate = (d) => (d ? d.split('-').reverse().join('/') : 'Chưa có hạn')

  return (
    <div className="page">
      <h1 className="ptitle">Chuẩn bị cưới</h1>
      <div className="grid2">
        <div className="card">
          <h3>
            <span>Tháng {month.getMonth() + 1}/{month.getFullYear()}</span>
            <span style={{ display: 'flex', gap: 6 }}>
              <button className="iconbtn" aria-label="Tháng trước" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
              <button className="iconbtn" aria-label="Tháng sau" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
            </span>
          </h3>
          <div className="cal">
            {DOW.map((d) => <i key={d} className="dh">{d}</i>)}
            {cells.map((d, i) => d ? (
              <button key={i} aria-label={`${d.getDate()}/${d.getMonth() + 1}${tasksOn(d).length ? ', có ' + tasksOn(d).length + ' việc' : ''}${s.weddingDate === key(d) ? ', ngày cưới' : ''}`} aria-pressed={key(d) === key(sel)} className={'day' + (key(d) === key(new Date()) ? ' today' : '') + (key(d) === key(sel) ? ' sel' : '') + (s.weddingDate === key(d) ? ' wed' : '')} onClick={() => setSel(d)}>
                {d.getDate()}<small>{lunarLabel(d)}</small>
                {tasksOn(d).length > 0 && <u />}
              </button>
            ) : <span key={i} />)}
          </div>
          <div className="legend"><span><i className="r" /> Có việc</span><span><i className="y" /> Ngày cưới</span><span>Số nhỏ là ngày âm lịch</span></div>
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 12, paddingTop: 12 }}>
            <div className="chips" role="group" aria-label="Xem việc riêng" style={{ marginBottom: 8 }}>
              <button type="button" className={'chip2' + (view === 'day' ? ' on' : '')} aria-pressed={view === 'day'} onClick={() => { setView('day'); setEdit(null) }}>Ngày đã chọn</button>
              <button type="button" className={'chip2' + (view === 'all' ? ' on' : '')} aria-pressed={view === 'all'} onClick={() => { setView('all'); setEdit(null) }}>Tất cả việc riêng</button>
            </div>
            {view === 'day' ? <b>{DOW[sel.getDay()]}, {pad(sel.getDate())}/{pad(sel.getMonth() + 1)} · {lu.day}/{lu.month} ÂL</b> : (
              <div className="chips" role="group" aria-label="Lọc việc riêng">
                {[['open', 'Chưa xong'], ['done', 'Đã xong'], ['all', 'Tất cả']].map(([f, l]) => <button key={f} type="button" className={'chip2' + (filter === f ? ' on' : '')} aria-pressed={filter === f} onClick={() => setFilter(f)}>{l}</button>)}
              </div>
            )}
            {shown.length === 0 && <p className="muted" data-testid="tasks-empty" style={{ fontSize: 14, marginTop: 6 }}>{view === 'day' ? 'Chưa có việc cho ngày này.' : filter === 'done' ? 'Chưa có việc nào đã xong.' : filter === 'open' ? 'Không còn việc nào chưa xong.' : 'Chưa có việc riêng. Chọn một ngày trên lịch để thêm việc.'}</p>}
            {shown.map((t) => edit && edit.ref === s.extraTasks[t.i] ? (
              <form key={t.i} className="card" style={{ margin: '6px 0', padding: 12 }} onSubmit={saveEdit} aria-label={'Sửa việc ' + t.title}>
                <label className="field">Tên việc<input aria-label="Sửa tên việc" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} autoFocus required /></label>
                <label className="field">Hạn<input type="date" aria-label="Hạn việc" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} required /></label>
                <label className="field">Mức ưu tiên<select aria-label="Mức ưu tiên" value={edit.pri} onChange={(e) => setEdit({ ...edit, pri: e.target.value })}><option value="normal">Thường</option><option value="high">Cao</option></select></label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn sm" aria-label="Lưu việc" disabled={!edit.title.trim() || !edit.date}><Check size={16} aria-hidden="true" /> Lưu</button>
                  <button type="button" className="btn sm secondary" aria-label="Huỷ sửa" onClick={() => setEdit(null)}><X size={16} aria-hidden="true" /> Huỷ</button>
                </div>
              </form>
            ) : (
              <div key={t.i} style={{ display: 'flex', alignItems: 'center' }}>
                <label className={'task' + (s.done['x' + t.i] ? ' d' : '')} style={{ paddingLeft: 0, flex: 1, minWidth: 0 }}>
                  <input type="checkbox" checked={!!s.done['x' + t.i]} onChange={() => toggle('x' + t.i)} />
                  <span style={{ overflowWrap: 'anywhere' }}>{t.title}
                    {(view === 'all' || t.pri === 'high') && <small style={{ display: 'block', color: 'var(--ink-3)' }}>
                      {view === 'all' && <span>{fmtDate(t.date)}</span>}
                      {view === 'all' && !s.done['x' + t.i] && t.date && t.date < today && <span style={{ color: 'var(--danger)' }}> · Quá hạn</span>}
                      {t.pri === 'high' && <span style={{ color: 'var(--brand-strong)', fontWeight: 600 }}>{view === 'all' ? ' · ' : ''}Ưu tiên cao</span>}
                    </small>}
                  </span>
                </label>
                <button className="iconbtn" aria-label={'Sửa việc ' + t.title} onClick={() => startEdit(t)}><Pencil size={18} /></button>
                <button className="iconbtn danger" aria-label={'Xoá việc ' + t.title} onClick={() => { setEdit(null); delTask(t.i) }}><Trash2 size={18} /></button>
              </div>
            ))}
            {view === 'day' && <form className="ask" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); if (text.trim()) { set((p) => ({ extraTasks: [...p.extraTasks, { title: text.trim(), date: key(sel) }] })); setText('') } }}>
              <input aria-label="Thêm việc cho ngày này" value={text} onChange={(e) => setText(e.target.value)} placeholder="Thêm việc cho ngày này" />
              <button aria-label="Thêm"><Plus size={18} /></button>
            </form>}
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Đến ngày cưới</h3>
            {days === null ? (<><p style={{ fontWeight: 600 }}>Chưa có ngày</p><p style={{ color: 'var(--mut)', margin: '4px 0 12px' }}>Đặt ngày để Hoa lên lịch việc cần làm theo từng giai đoạn, kèm ngày âm lịch.</p><Link to="/me" className="btn sm">Đặt ngày cưới</Link></>)
              : <p className="big-num" style={{ fontSize: 28 }}>{days >= 0 ? `Còn ${days} ngày` : 'Đã qua'}</p>}
            <p style={{ margin: '14px 0 6px', fontWeight: 600 }}>Tiến độ chuẩn bị <span style={{ float: 'right' }}>{pct}%</span></p>
            <div className="bar" role="progressbar" aria-label="Tiến độ chuẩn bị" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: pct + '%' }} /></div>
          </div>
          <div className="card">
            <h3>Lịch sắp tới</h3>
            {upcoming.length === 0 ? <p className="muted">Chưa có việc nào sắp tới. Chọn một ngày trên lịch để thêm việc.</p>
              : upcoming.map((t) => <button key={t.i} className="row" style={{ width: '100%', textAlign: 'left' }} onClick={() => { const d = new Date(t.date + 'T00:00'); setSel(d); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)) }}><span className="grow">{t.title}</span><span className="tag">{t.date.split('-').reverse().slice(0, 2).join('/')}</span></button>)}
          </div>
          <Link to="/budget" className="card" style={{ display: 'block' }}>
            <h3 style={{ marginBottom: 8 }}>Tình hình chi tiêu <ChevronRight size={16} aria-hidden="true" /></h3>
            <div className={'bar' + (s.budget && spent > s.budget ? ' over' : '')}><i style={{ width: s.budget ? Math.min(100, (spent / s.budget) * 100) + '%' : 0 }} /></div>
            <p style={{ marginTop: 8, color: s.budget && spent > s.budget ? 'var(--danger)' : 'var(--ink-3)', fontWeight: 600, textAlign: 'right' }}>{s.budget ? `Đã chi ${spent.toLocaleString('vi-VN')}đ / ${s.budget.toLocaleString('vi-VN')}đ` : 'Chưa đặt ngân sách'}</p>
          </Link>
        </div>
      </div>

      <div className="card">
        <h3>Chuẩn bị theo giai đoạn</h3>
        {STAGES.map((st) => {
          const n = st.tasks.filter((_, i) => s.done[`${st.id}-${i}`]).length
          return (
            <div className="stage" key={st.id}>
              <button type="button" className="hd" aria-expanded={open === st.id} aria-controls={'stage-' + st.id} onClick={() => setOpen(open === st.id ? 0 : st.id)}>
                <span className={'n' + (n === st.tasks.length ? ' done' : '')} aria-hidden="true">{n === st.tasks.length ? <Check size={16} /> : st.id}</span>
                <span className="grow">
                  <b style={{ display: 'block' }}>{st.title}</b>
                  <span style={{ display: 'block', color: 'var(--ink-3)', fontSize: 12, margin: '2px 0 6px' }}>{st.id === 5 ? '29 ngày cuối trước ngày cưới' : `Còn ${st.from} đến ${st.to} ngày`}</span>
                  <span className="bar" style={{ display: 'block' }}><i style={{ width: (n / st.tasks.length) * 100 + '%' }} /></span>
                </span>
                <span style={{ fontSize: 12, color: 'var(--ink-3)', whiteSpace: 'nowrap' }}>{n}/{st.tasks.length}</span>
                {open === st.id ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
              </button>
              <div id={'stage-' + st.id} hidden={open !== st.id}>
              {st.tasks.map((t, i) => {
                const k = `${st.id}-${i}`
                return <label key={k} className={'task' + (s.done[k] ? ' d' : '')}><input type="checkbox" checked={!!s.done[k]} onChange={() => toggle(k)} /><span>{t}</span></label>
              })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h3>Cùng chuẩn bị</h3>
        <div className="chips" style={{ marginBottom: 18 }}>
          {[['Khách hai nhà', '/guests'], ['Ngân sách', '/budget'], ['Lịch trình ngày cưới', '/schedule'], ['Thiệp cưới', '/thiep-cuoi'], ['Bình chọn', '/couple-vote'], ['Nhà cung cấp đã lưu', '/explore?fav=1']].map(([l, to]) => <Link key={l} to={to} className="chip2">{l}</Link>)}
        </div>
        <h3 style={{ fontSize: 17 }}>Công cụ chuẩn bị</h3>
        <p style={{ color: 'var(--mut)', marginBottom: 8 }}>Thiệp cưới, danh sách khách, nhật ký đôi, bình chọn</p>
        {[['Thiệp cưới online', 'Tạo thiệp và trang xác nhận tham dự', '/thiep-cuoi'], ['Danh sách khách', 'Khách nhà trai, nhà gái và số người dự', '/guests'],
          ['Nhật ký đôi', 'Nhật ký chuẩn bị cưới của hai người', '/couple-diary'], ['Bình chọn', 'Hai người cùng chọn khi còn phân vân', '/couple-vote']].map(([t, d, to]) => (
          <Link key={t} to={to} className="row"><span className="grow"><b>{t}</b><br /><span style={{ fontWeight: 400, color: 'var(--mut)', fontSize: 13 }}>{d}</span></span><ChevronRight size={16} aria-hidden="true" /></Link>
        ))}
      </div>
    </div>
  )
}
