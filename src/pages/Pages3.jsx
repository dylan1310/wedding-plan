import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { coupleNames } from '../couple.js'
import { useStore } from '../store.jsx'
import { readRaw, writeRaw, flushStorage } from '../storage.js'
import { wipeAllData } from '../backup.js'
import { clearAi, loadAi } from '../ai.js'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { VENDORS, EXPLORE_CATS, daysTo, fmt } from '../data.js'
import { PREWEDDING_STUDIOS, PREWEDDING_GUIDE } from '../studios.js'
import { useUi } from '../ui.jsx'
import { removeAt, insertAt } from '../plan.js'

const Back = ({ title }) => <h1 className="ptitle">{title}</h1>
const Card = ({ title, h1, children }) => <div className="card">{title && (h1 ? <h1 className="ptitle">{title}</h1> : <h3>{title}</h3>)}{children}</div>
const Empty = ({ title, text, h1 }) => <div className="card" style={{ textAlign: 'center', padding: 32 }}>{h1 ? <h1 className="ptitle">{title}</h1> : <h3>{title}</h3>}{text && <p className="muted">{text}</p>}</div>
const ls = (k, d = '') => readRaw(k) ?? d
const lset = (k, v) => { writeRaw(k, v) }

export function Profile() {
  const { s, set } = useStore()
  const [email, setEmail] = useState(ls('pc-email')); const [phone, setPhone] = useState(ls('pc-phone'))
  const emailBad = email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  return (
    <div className="page"><Back title="Thông tin cá nhân" />
      <Card>
        <label className="field">Tên<input value={s.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label className="field">Email<input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); lset('pc-email', e.target.value) }} aria-invalid={emailBad} aria-describedby={emailBad ? 'err-email' : undefined} /></label>
        {emailBad && <p id="err-email" className="form-err">Email chưa đúng dạng, ví dụ: ten@gmail.com</p>}
        <label className="field">Số điện thoại<input type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => { setPhone(e.target.value); lset('pc-phone', e.target.value) }} /></label>
        <Link to="/account-deletion" className="danger-link">Xoá toàn bộ dữ liệu trên thiết bị</Link>
      </Card>
    </div>
  )
}

export function AccountDeletion() {
  const [err, setErr] = useState('')
  // Tính năng AI đã gỡ khỏi giao diện; khoá cũ (nếu còn) vẫn bị xoá, nhưng chỉ nhắc tới khi máy thật sự còn giữ.
  const [hasAi] = useState(() => Object.values(loadAi().keys || {}).some(Boolean))
  const [busy, setBusy] = useState(false)
  const del = async () => {
    if (!window.confirm('Xoá vĩnh viễn toàn bộ dữ liệu cưới, bản nháp, bản chụp hoàn tác' + (hasAi ? ' và khoá AI' : '') + ' trên thiết bị này? Không thể hoàn tác. Tệp sao lưu đã xuất ra ngoài không bị xoá.')) return
    setBusy(true); setErr('')
    const r = await wipeAllData(); clearAi()
    const keysOk = await flushStorage()
    if (!r.ok || !keysOk) { setBusy(false); return setErr('Chưa xoá được hết dữ liệu (bộ nhớ thiết bị báo lỗi). Hãy thử lại.') }
    try { sessionStorage.setItem('pc-wiped', '1') } catch { /* không có sessionStorage: bỏ qua thông báo */ }
    location.href = import.meta.env.BASE_URL
  }
  return (
    <div className="page"><Back title="Xoá toàn bộ dữ liệu trên thiết bị" />
      <Card>
        <p style={{ marginBottom: 8 }}>Plan Cưới không có tài khoản. Mọi thứ chỉ nằm trên thiết bị này, nên thao tác dưới đây xoá dữ liệu trên máy, không xoá tài khoản nào.</p>
        <p style={{ marginBottom: 4 }}><b>Sẽ bị xoá vĩnh viễn, không khôi phục được:</b></p>
        <ul data-testid="wipe-list" style={{ margin: '0 0 8px 20px' }}>
          <li>Toàn bộ kế hoạch cưới: thông tin cưới, việc cần làm, khách mời, ngân sách, nhà cung cấp, thiệp, lịch hẹn, nhạc cưới</li>
          <li>Email, số điện thoại đã nhập ở trang này và các cài đặt khác của Plan Cưới</li>
          <li>Bản nháp thông tin cưới chưa lưu</li>
          <li>Bản chụp để hoàn tác lần nhập sao lưu gần nhất (nút Hoàn tác sẽ không dùng được nữa)</li>
          {hasAi && <li>Khoá AI còn lưu từ phiên bản cũ (trên iPhone/iPad là khoá trong Keychain)</li>}
        </ul>
        <p style={{ marginBottom: 12 }}><b>Không bị xoá:</b> các tệp sao lưu hai bạn đã xuất ra (trong Tệp, Tải về hoặc nơi hai bạn đã gửi). Nên xuất một bản sao lưu ở Của tôi › Sao lưu dữ liệu trước khi xoá.</p>
        <button className="btn sm danger" disabled={busy} aria-busy={busy} onClick={del}>Xoá vĩnh viễn</button>
        {err && <p role="alert" data-testid="delete-error" style={{ marginTop: 8, color: 'var(--danger)' }}>{err}</p>}</Card>
    </div>
  )
}

export function Schedule() {
  const { s, set } = useStore(); const [t, setT] = useState(''); const [d, setD] = useState('')
  const [editing, setEditing] = useState(null) // { id, t, d } while one appointment is being edited
  const { toast } = useUi()
  const saveEdit = (e) => {
    e.preventDefault()
    if (!editing.t.trim() || !editing.d) return
    set((p) => ({ schedule: (p.schedule || []).map((x) => (x.id === editing.id ? { ...x, t: editing.t.trim(), d: editing.d } : x)) }))
    setEditing(null); toast('Đã cập nhật lịch hẹn')
  }
  const add = (ev) => {
    ev.preventDefault()
    if (!t.trim() || !d) return
    set((p) => ({ schedule: [...(p.schedule || []), { id: Date.now(), t: t.trim(), d }] })); setT(''); setD(''); toast('Đã thêm lịch hẹn')
  }
  const list = [...(s.schedule || [])].sort((a, b) => a.d.localeCompare(b.d))
  // Nhóm theo tháng (d dạng YYYY-MM-DD...), danh sách đã sắp nên các tháng liền nhau.
  const months = list.reduce((acc, e) => {
    const k = e.d.slice(0, 7)
    if (acc.at(-1)?.k !== k) acc.push({ k, items: [] })
    acc.at(-1).items.push(e)
    return acc
  }, [])
  const del = (e) => {
    const i = (s.schedule || []).findIndex((x) => x.id === e.id)
    if (i < 0) return
    set((p) => ({ schedule: removeAt(p.schedule || [], i)[0] }))
    toast('Đã xoá lịch hẹn “' + e.t + '”', { action: { label: 'Hoàn tác', run: () => set((p) => ({ schedule: insertAt(p.schedule || [], i, e) })) } })
  }
  return (
    <div className="page"><Back title="Lịch hẹn" />
      <Card title="Thêm lịch hẹn (xem váy, thử món, chụp ảnh...)">
        <form onSubmit={add} aria-label="Thêm lịch hẹn">
          <label className="field">Nội dung<input value={t} onChange={(e) => setT(e.target.value)} placeholder="Ví dụ: Thử váy ở studio" /></label>
          <label className="field">Ngày<input type="date" value={d} onChange={(e) => setD(e.target.value)} /></label>
          <button className="btn sm" disabled={!t.trim() || !d}>Thêm</button>
          {(!t.trim() || !d) && <span className="muted" style={{ fontSize: 13, marginLeft: 8 }}>Nhập nội dung và chọn ngày để thêm.</span>}
        </form>
      </Card>
      {list.length === 0 ? <Empty title="Chưa có lịch hẹn" text="Thêm lịch để không bỏ lỡ việc quan trọng." /> :
        <Card>{months.map((m) => <section key={m.k} className="sched-month" aria-label={'Tháng ' + +m.k.slice(5) + '/' + m.k.slice(0, 4)} data-testid="schedule-month">
          <h2 className="sech">Tháng {+m.k.slice(5)}/{m.k.slice(0, 4)}</h2>
          {m.items.map((e) => editing && editing.id === e.id ? (
          <form key={e.id} onSubmit={saveEdit} aria-label={'Sửa lịch hẹn ' + e.t}>
            <label className="field">Nội dung<input value={editing.t} onChange={(ev) => setEditing({ ...editing, t: ev.target.value })} /></label>
            <label className="field">Ngày<input type="date" value={editing.d} onChange={(ev) => setEditing({ ...editing, d: ev.target.value })} /></label>
            <div className="chips"><button className="btn sm" disabled={!editing.t.trim() || !editing.d}>Lưu</button><button type="button" className="btn sm secondary" onClick={() => setEditing(null)}>Huỷ</button></div>
          </form>
        ) : <div key={e.id} className={'row' + (daysTo(e.d) < 0 ? ' past' : '')}><span className="grow"><b>{new Date(e.d + 'T00:00').toLocaleDateString('vi-VN')}</b> · {e.t}</span><span className={'tag' + (daysTo(e.d) >= 0 && daysTo(e.d) <= 7 ? ' warn' : '')}>{daysTo(e.d) > 0 ? 'Còn ' + daysTo(e.d) + ' ngày' : daysTo(e.d) === 0 ? 'Hôm nay' : 'Đã qua'}</span><button className="iconbtn" aria-label={'Sửa lịch hẹn ' + e.t} onClick={() => setEditing({ id: e.id, t: e.t, d: e.d })}><Pencil size={18} aria-hidden="true" /></button><button className="iconbtn danger" aria-label={'Xoá lịch hẹn ' + e.t} onClick={() => del(e)}><Trash2 size={18} aria-hidden="true" /></button></div>)}
        </section>)}</Card>}
    </div>
  )
}

// Nhà cung cấp do chính hai bạn nhập (tên, liên hệ, giá đã hỏi được). Lưu trong kế hoạch (myVendors), có trong bản sao lưu.
const MV_TYPES = EXPLORE_CATS.filter(([k]) => k !== 'all')
const MV_EMPTY = { name: '', type: 'venue', contact: '', price: '', note: '' }
function MyVendors({ cols }) {
  const { s, set } = useStore()
  const { toast } = useUi()
  const list = Array.isArray(s.myVendors) ? s.myVendors : []
  const [f, setF] = useState(MV_EMPTY)
  const [editId, setEditId] = useState(null) // nhớ theo id, không theo vị trí trong danh sách
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(list.length === 0) // có mục rồi thì thu gọn form, danh sách lên trước
  const field = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const typeLabel = (k) => (MV_TYPES.find(([t]) => t === k) || [k, k])[1]
  const cur = (p) => (Array.isArray(p.myVendors) ? p.myVendors : [])
  const save = () => {
    const v = { name: f.name.trim(), type: f.type, contact: f.contact.trim(), price: f.price.trim(), note: f.note.trim() }
    if (!v.name) return setErr('Nhập tên nhà cung cấp.')
    setErr('')
    if (editId) {
      set((p) => ({ myVendors: cur(p).map((x) => (x.id === editId ? { ...x, ...v } : x)) }))
      toast('Đã lưu ' + v.name)
    } else {
      set((p) => ({ myVendors: [...cur(p), { id: 'mv-' + Date.now(), status: cols[0], ...v }] }))
      toast('Đã thêm ' + v.name)
    }
    setF(MV_EMPTY); setEditId(null)
  }
  const edit = (x) => { setEditId(x.id); setErr(''); setF({ ...MV_EMPTY, ...x }); setOpen(true) }
  const remove = (x) => {
    const i = list.findIndex((y) => y.id === x.id)
    if (editId === x.id) { setEditId(null); setF(MV_EMPTY) }
    set((p) => ({ myVendors: cur(p).filter((y) => y.id !== x.id) }))
    toast('Đã xoá ' + x.name, { action: { label: 'Hoàn tác', run: () => set((p) => (cur(p).some((y) => y.id === x.id) ? {} : { myVendors: insertAt(cur(p), i, x) })) } })
  }
  return (
    <section aria-label="Nhà cung cấp của tôi" data-testid="my-vendors">
      <h2 style={{ fontSize: 20, margin: '8px 0' }}>Nhà cung cấp của tôi</h2>
      <Card>
        <p className="muted" style={{ marginBottom: 8 }}>Ghi lại nơi hai bạn đã liên hệ, kèm giá họ báo. Chỉ lưu trên thiết bị này và trong bản sao lưu.</p>
        {!open ? <button className="btn sm secondary" aria-expanded="false" onClick={() => setOpen(true)}>Mở form thêm nhà cung cấp</button> : <>
        <label className="field">Tên nhà cung cấp<input value={f.name} onChange={field('name')} /></label>
        <label className="field">Loại<select value={f.type} onChange={field('type')}>{MV_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="field">Liên hệ (số điện thoại, email, trang web)<input value={f.contact} onChange={field('contact')} /></label>
        <label className="field">Giá đã báo<input value={f.price} onChange={field('price')} placeholder="Ví dụ: 6.500.000đ mỗi bàn" /></label>
        <label className="field">Ghi chú<input value={f.note} onChange={field('note')} /></label>
        {err && <p role="alert" style={{ color: 'var(--danger)', marginBottom: 8 }}>{err}</p>}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn sm" onClick={save}>{editId ? 'Lưu thay đổi' : 'Thêm nhà cung cấp'}</button>
          {editId && <button className="btn sm secondary" onClick={() => { setEditId(null); setF(MV_EMPTY); setErr('') }}>Huỷ</button>}
          {!editId && list.length > 0 && <button className="btn sm secondary" aria-expanded="true" onClick={() => { setOpen(false); setErr('') }}>Thu gọn</button>}
        </div></>}
      </Card>
      {list.length === 0 ? <Empty title="Chưa có nhà cung cấp của hai bạn" text="Thêm ở form phía trên." /> :
        <div className="card">{list.map((x) => (
          <div key={x.id} className="row mv-row" data-testid="my-vendor">
            <span className="mv-info"><b>{x.name}</b><br /><small className="muted">{[typeLabel(x.type), x.contact, x.price && 'Giá đã báo: ' + x.price, x.note].filter(Boolean).join(' · ')}</small></span>
            <select className="sel" aria-label={'Trạng thái ' + x.name} value={cols.includes(x.status) ? x.status : cols[0]} onChange={(e) => set((p) => ({ myVendors: cur(p).map((y) => (y.id === x.id ? { ...y, status: e.target.value } : y)) }))}>{cols.map((c) => <option key={c}>{c}</option>)}</select>
            <button className="btn sm secondary" aria-label={'Sửa ' + x.name} onClick={() => edit(x)}>Sửa</button>
            <button className="iconbtn" aria-label={'Xoá ' + x.name} onClick={() => remove(x)}><Trash2 size={18} aria-hidden="true" /></button>
          </div>))}</div>}
    </section>
  )
}

// Theo dõi studio pre-wedding: luôn hiện đủ danh sách từ cẩm nang, trạng thái lưu chung trong vstatus (theo id).
const PW_COLS = ['Chưa xem', 'Đã xem fanpage', 'Đang báo giá', 'Đã đặt lịch', 'Không chọn']
function PreweddingTracker() {
  const { s, set } = useStore()
  const st = s.vstatus || {}
  const [only, setOnly] = useState('')
  const status = (v) => (PW_COLS.includes(st[v.id]) ? st[v.id] : ((s.quotes || []).some((q) => q.id === v.id) ? 'Đang báo giá' : 'Chưa xem'))
  const list = PREWEDDING_STUDIOS.filter((v) => !only || status(v) === only)
  const count = (c) => PREWEDDING_STUDIOS.filter((v) => status(v) === c).length
  return (
    <section aria-label="Studio pre-wedding" data-testid="prewedding-tracker">
      <h2 style={{ fontSize: 20, margin: '16px 0 8px' }}>Studio pre-wedding ({PREWEDDING_STUDIOS.length})</h2>
      <p className="muted" style={{ marginBottom: 8 }}>Từ cẩm nang <a className="link" href={PREWEDDING_GUIDE.url} target="_blank" rel="noopener noreferrer">{PREWEDDING_GUIDE.title}</a> của {PREWEDDING_GUIDE.author}. Chưa được Plan Cưới xác minh. <Link className="link" to="/so-sanh-studio" data-testid="open-studio-compare">So sánh giá và gói chụp của {PREWEDDING_STUDIOS.length} studio</Link></p>
      <div className="chips" style={{ marginBottom: 8 }}>
        <button className={'chip2' + (!only ? ' on' : '')} aria-pressed={!only} onClick={() => setOnly('')}>Tất cả</button>
        {PW_COLS.map((c) => <button key={c} className={'chip2' + (only === c ? ' on' : '')} aria-pressed={only === c} onClick={() => setOnly(c)}>{c} ({count(c)})</button>)}
      </div>
      {list.length === 0 ? <Empty title="Không có studio ở trạng thái này" text="Chọn Tất cả để xem lại toàn bộ." /> :
        <div className="card">{list.map((v) => (
          <div key={v.id} className="row" data-testid="prewedding-studio" style={{ alignItems: 'center', gap: 8 }}>
            <span style={{ flex: 1, minWidth: 0 }}><Link to={'/vendor/' + v.id}>{v.name}</Link><br /><a className="link" href={v.link} target="_blank" rel="noopener noreferrer" aria-label={"Fanpage " + v.name}>Fanpage</a> <span className="muted" style={{ fontSize: 13 }}>từ {fmt(v.priceFrom)}</span></span>
            <select className="sel" aria-label={'Trạng thái ' + v.name} value={status(v)} onChange={(e) => set({ vstatus: { ...st, [v.id]: e.target.value } })}>{PW_COLS.map((c) => <option key={c}>{c}</option>)}</select>
          </div>))}</div>}
    </section>
  )
}

export function Board() {
  const { s, set } = useStore()
  const COLS = ['Chưa chọn', 'Đang báo giá', 'Đã đặt lịch']
  const st = s.vstatus || {}
  const items = VENDORS.filter((v) => v.source !== 'prewedding' && (s.favs.includes(v.id) || (s.quotes || []).some((q) => q.id === v.id)))
  return (
    <div className="page"><Back title="Bảng nhà cung cấp" />
      <MyVendors cols={COLS} />
      <PreweddingTracker />
      <h2 style={{ fontSize: 20, margin: '16px 0 8px' }}>Từ danh sách tham khảo</h2>
      {items.length === 0 ? <Empty title="Chưa có nhà cung cấp" text="Bấm tim hoặc Thêm vào danh sách hỏi giá ở mục Nhà cung cấp để đưa vào bảng." /> :
        <div className="vgrid board-cols">
          {COLS.map((c) => <Card key={c} title={c}>{items.filter((v) => (st[v.id] || ((s.quotes || []).some((q) => q.id === v.id) ? 'Đang báo giá' : 'Chưa chọn')) === c).map((v) =>
            <div key={v.id} className="row board-row"><Link to={'/vendor/' + v.id}>{v.name}</Link>
              <select className="sel" aria-label={'Trạng thái ' + v.name} value={c} onChange={(e) => set({ vstatus: { ...st, [v.id]: e.target.value } })}>{COLS.map((x) => <option key={x}>{x}</option>)}</select></div>)}</Card>)}
        </div>}
    </div>
  )
}

const THEMES = [['Hồng pastel', '#fde7ea', '#d6243f'], ['Xanh sage', '#e4efe4', '#3f6b4a'], ['Vàng kem', '#fdf3dc', '#a16207'], ['Xanh navy', '#e0e7f5', '#1e3a8a']]
export function Invitations() {
  const { s, set } = useStore(); const nav = useNavigate()
  const list = s.invites || []
  const { toast } = useUi()
  const title = (x) => (x.groom || '').trim() && (x.bride || '').trim() ? x.groom.trim() + ' & ' + x.bride.trim() : (x.groom || x.bride || '').trim() || 'Thiệp chưa đặt tên'
  const remove = (x) => {
    const i = list.findIndex((y) => y.id === x.id)
    set((p) => ({ invites: (p.invites || []).filter((y) => y.id !== x.id) }))
    toast('Đã xoá thiệp ' + title(x), { action: { label: 'Hoàn tác', run: () => set((p) => { const cur = p.invites || []; return cur.some((y) => y.id === x.id) ? {} : { invites: insertAt(cur, i, x) } }) } })
  }
  const [nameA, nameB] = coupleNames(s.name, s.partnerName)
  const create = (i) => { const id = Date.now(); set({ invites: [...list, { id, theme: i, groom: nameA, bride: nameB, date: s.weddingDate, place: '', msg: 'Trân trọng kính mời bạn đến dự lễ cưới của chúng tôi.' }] }); nav('/invitation/' + id + '/edit') }
  return (
    <div className="page"><h1 className="ptitle">Thiệp cưới</h1>
      <p className="muted" data-testid="invite-note" style={{ marginBottom: 12 }}>Chọn mẫu để bắt đầu. Thiệp chỉ xem được trên thiết bị này; Plan Cưới chưa tạo link gửi khách. Muốn gửi, hai bạn chụp màn hình thiệp rồi gửi qua ứng dụng nhắn tin.</p>
      <div className="vgrid inv-themes">{THEMES.map(([n, bg, fg], i) => <button key={n} className="inv-theme" data-testid="inv-theme" style={{ '--tbg': bg, '--tfg': fg }} onClick={() => create(i)} aria-label={'Tạo thiệp mẫu ' + n}>
        <span className="inv-mini" aria-hidden="true"><small>Thiệp cưới</small><b>{nameB ? <>{nameA} &amp; {nameB}</> : nameA}</b><small>{s.weddingDate ? localDate(s.weddingDate).toLocaleDateString('vi-VN') : 'Ngày cưới'}</small></span>
        <span className="inv-theme-name">{n}</span><span className="inv-theme-cta">Dùng mẫu này</span>
      </button>)}</div>
      <h2 className="sech">Thiệp của tôi</h2>
      {list.length === 0 ? <Empty title="Chưa có thiệp" text="Chọn một mẫu ở trên." /> : <div className="card">{list.map((x) => <div key={x.id} className="row inv-row" data-testid="my-invite">
        <span className="grow"><b>{title(x)}</b><br /><small className="muted">Mẫu {(THEMES[x.theme] || THEMES[0])[0]}</small></span>
        <Link to={'/invitation/' + x.id + '/edit'} className="btn sm secondary" aria-label={'Sửa thiệp ' + title(x)}>Sửa</Link>
        <Link to={'/invitation/' + x.id + '/mobile'} className="btn sm secondary" aria-label={'Xem thiệp ' + title(x)}>Xem</Link>
        <button className="iconbtn danger" aria-label={'Xoá thiệp ' + title(x)} onClick={() => remove(x)}><Trash2 size={18} aria-hidden="true" /></button></div>)}</div>}
    </div>
  )
}
// 'YYYY-MM-DD' là ngày theo lịch, không phải mốc UTC: dựng theo giờ máy để không lệch một ngày.
const localDate = (d) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? d + 'T00:00' : d)
function InvCard({ x }) {
  const [, bg, fg] = THEMES[x.theme] || THEMES[0]
  return (
    <div className="invcard" style={{ background: bg, color: fg, borderRadius: 18, textAlign: 'center', maxWidth: 380, margin: '0 auto' }}>
      <p style={{ letterSpacing: '.12em', textTransform: 'uppercase', fontSize: 12 }}>Thiệp cưới</p>
      <h1 style={{ margin: '8px 0' }}>{x.groom?.trim() || <span className="inv-ph">[tên thứ nhất]</span>} & {x.bride?.trim() || <span className="inv-ph">[tên thứ hai]</span>}</h1>
      <p>{x.date ? localDate(x.date).toLocaleDateString('vi-VN', { dateStyle: 'full' }) : <span className="inv-ph">[ngày cưới]</span>}</p><p className="inv-place">{x.place || <span className="inv-ph">[địa điểm]</span>}</p>
      <p style={{ marginTop: 14, fontStyle: 'italic' }}>{x.msg}</p>
    </div>
  )
}
export function InvitationEdit() {
  const { s, set } = useStore(); const { id } = useParams(); const x = (s.invites || []).find((i) => String(i.id) === id)
  if (!x) return <div className="page"><Back title="Thiệp" /><Empty title="Không tìm thấy thiệp" text="" /></div>
  const up = (p) => set({ invites: s.invites.map((i) => (i.id === x.id ? { ...i, ...p } : i)) })
  return (
    <div className="page"><Back title="Sửa thiệp" />
      <div className="grid2 inv-edit"><Card>
        {[['groom', 'Tên thứ nhất'], ['bride', 'Tên thứ hai']].map(([k, l]) => <label key={k} className="field">{l}<input value={x[k]} onChange={(e) => up({ [k]: e.target.value })} /></label>)}
        <label className="field">Địa điểm<textarea rows="2" value={x.place} onChange={(e) => up({ place: e.target.value })} placeholder="Ví dụ: Nhà hàng …, 108 Phạm Văn Đồng, TP.HCM" /></label>
        <label className="field">Ngày cưới<input type="date" value={x.date} onChange={(e) => up({ date: e.target.value })} /></label>
        <label className="field">Lời mời<textarea rows="3" value={x.msg} onChange={(e) => up({ msg: e.target.value })} /></label>
        <label className="field">Mẫu<select value={x.theme} onChange={(e) => up({ theme: +e.target.value })}>{THEMES.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <div className="chips"><Link to={'/invitation/' + x.id + '/mobile'} className="btn sm secondary">Xem để chụp màn hình</Link><Link to={'/invitation/' + x.id + '/rsvp'} className="btn sm">Ghi khách xác nhận</Link></div>
      </Card><InvCard x={x} /></div>
    </div>
  )
}
export function InvitationView() {
  const { s } = useStore(); const { id } = useParams(); const x = (s.invites || []).find((i) => String(i.id) === id)
  if (!x) return <div className="page"><Empty h1 title="Không tìm thấy thiệp" text="Thiệp này không có trên thiết bị. Mở lại từ mục Thiệp cưới." /><Link to="/thiep-cuoi" className="btn sm">Về Thiệp cưới</Link></div>
  return (
    <div className="page invview">
      <h1 className="sr-only">Xem thiệp</h1>
      <InvCard x={x} />
      <p className="muted invview-hint">Chụp màn hình để gửi khách qua ứng dụng nhắn tin.</p>
      <div className="chips invview-actions"><Link to={'/invitation/' + x.id + '/edit'} className="btn sm secondary">Sửa thiệp</Link><Link to="/thiep-cuoi" className="btn sm secondary">Về Thiệp cưới</Link></div>
    </div>
  )
}

// Link /i/… và /i2/… cũ: Plan Cưới không có thiệp online để gửi link, nên nói rõ thay vì mở danh sách thiệp riêng của máy.
export function OldInviteLink() {
  return <div className="page"><Empty h1 title="Link thiệp này không còn dùng" text="Plan Cưới không có thiệp online. Thiệp chỉ nằm trên máy của hai bạn; muốn gửi khách thì chụp màn hình thiệp." /><Link to="/thiep-cuoi" className="btn sm">Mở Thiệp cưới</Link></div>
}
const normName = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim()
export function Rsvp() {
  const { s, set } = useStore(); const { id } = useParams(); const [n, setN] = useState(''); const [msg, setMsg] = useState('')
  const { toast } = useUi()
  const inv = (s.invites || []).find((i) => String(i.id) === id)
  if (!inv) return <div className="page"><Empty h1 title="Không tìm thấy thiệp" text="Thiệp này không có trên thiết bị. Mở lại từ mục Thiệp cưới." /><Link to="/thiep-cuoi" className="btn sm">Về Thiệp cưới</Link></div>
  const guests = s.guests || []
  const confirmed = guests.filter((g) => g && g.ok)
  const add = (e) => {
    e.preventDefault()
    const name = n.trim()
    if (!name) return setMsg('Nhập tên khách.')
    const i = guests.findIndex((g) => normName(typeof g === 'string' ? g : g.n || '') === normName(name))
    if (i >= 0) {
      if (guests[i].ok) return setMsg(name + ' đã có trong danh sách xác nhận.')
      set((p) => ({ guests: p.guests.map((g, j) => (j === i ? { ...g, ok: true } : g)) }))
      toast('Đã đánh dấu ' + name + ' xác nhận'); setN(''); setMsg(''); return
    }
    set((p) => ({ guests: [...p.guests, { n: name, side: 'Chung', ok: true }] })); setN(''); setMsg(''); toast('Đã thêm ' + name)
  }
  return (
    <div className="page"><Back title="Ghi khách xác nhận" />
      <p className="muted" style={{ marginBottom: 12 }}>Khách không tự trả lời được qua Plan Cưới. Khi khách báo sẽ đến (qua điện thoại, tin nhắn), hai bạn nhập tên ở đây. Tên đã có trong danh sách khách sẽ được đánh dấu xác nhận, không thêm trùng.</p>
      <Card>
        <form className="ask" onSubmit={add} style={{ marginBottom: 8 }}>
          <input aria-label="Tên khách xác nhận tham dự" placeholder="Tên khách xác nhận tham dự" value={n} onChange={(e) => { setN(e.target.value); setMsg('') }} aria-describedby={msg ? 'rsvp-msg' : undefined} />
          <button aria-label="Thêm khách xác nhận"><Plus size={18} aria-hidden="true" /></button>
        </form>
        {msg && <p id="rsvp-msg" role="alert" className="form-err">{msg}</p>}
        <p className="muted">{confirmed.length} khách đã xác nhận · <Link to="/guests" className="link">Danh sách khách mời</Link></p>
        {confirmed.length > 0 && <>
          <h3 style={{ fontSize: 'var(--fs-md)', margin: '12px 0 4px' }}>Mới xác nhận</h3>
          <ul data-testid="rsvp-recent" style={{ margin: 0, paddingLeft: 18 }}>{confirmed.slice(-5).reverse().map((g, k) => <li key={k}>{typeof g === 'string' ? g : g.n}</li>)}</ul>
        </>}
      </Card>
    </div>
  )
}

/* Landing / SEO pages */

