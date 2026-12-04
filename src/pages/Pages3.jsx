import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { COUPLE } from '../couple.js'
import { useStore } from '../store.jsx'
import { readRaw, writeRaw, flushStorage } from '../storage.js'
import { wipeAllData } from '../backup.js'
import { clearAi } from '../ai.js'
import { Pencil, Trash2 } from 'lucide-react'
import { VENDORS, TIPS, EXPLORE_CATS, daysTo, fmt } from '../data.js'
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
  return (
    <div className="page"><Back title="Thông tin cá nhân" />
      <Card>
        <label className="field">Tên<input value={s.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label className="field">Email<input type="email" value={email} onChange={(e) => { setEmail(e.target.value); lset('pc-email', e.target.value) }} /></label>
        <label className="field">Số điện thoại<input value={phone} onChange={(e) => { setPhone(e.target.value); lset('pc-phone', e.target.value) }} /></label>
        <Link to="/account-deletion" style={{ color: 'var(--red)' }}>Xoá toàn bộ dữ liệu trên thiết bị</Link>
      </Card>
    </div>
  )
}

export function Mail() {
  const [to, setTo] = useState(''), [sub, setSub] = useState(''), [body, setBody] = useState('')
  const href = `mailto:${to}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`
  return (
    <div className="page"><Back title="Hộp thư" />
      <Card title="Soạn thư cho nhà cung cấp">
        <label className="field">Đến<input value={to} onChange={(e) => setTo(e.target.value)} placeholder="email@nhacungcap.vn" /></label>
        <label className="field">Tiêu đề<input value={sub} onChange={(e) => setSub(e.target.value)} /></label>
        <label className="field">Nội dung<textarea rows="5" value={body} onChange={(e) => setBody(e.target.value)} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
        <a className="btn sm" href={href}>Mở bằng ứng dụng email</a>
      </Card>
      <p className="muted" style={{ fontSize: 14 }}>Plan Cưới không gửi thư thay hai bạn và không lưu thư. Nút trên mở ứng dụng email trên máy.</p>
    </div>
  )
}

const GUIDES = [
  ['kham-pha', 'Khám phá nhà cung cấp', 'Vào Khám phá, chọn danh mục, lọc theo khu vực và giá. Bấm tim để lưu, bấm So sánh để đặt cạnh nhau.'],
  ['chuan-bi', 'Dùng danh sách việc cần làm', 'Tab Chuẩn bị chia việc theo 5 giai đoạn. Tick khi xong, thêm việc riêng, xem lịch âm trên lịch tháng.'],
  ['ngan-sach', 'Quản lý ngân sách', 'Đặt tổng ngân sách, nhập thực chi từng hạng mục, xem báo cáo phân tích ở mục Tài liệu.'],
  ['hoi-hoa', 'Hỏi Hoa', 'Hỏi nhanh về chi phí, thứ tự lễ, thủ tục. Hoa trả lời theo thông tin hai bạn đã nhập.'],
  ['du-lieu', 'Sao lưu dữ liệu', 'Dữ liệu chỉ nằm trên thiết bị này. Vào Của tôi › Sao lưu dữ liệu để tải tệp sao lưu, và dùng Khôi phục hoặc Gộp trên thiết bị khác.'],
  ['thiep', 'Thiệp cưới', 'Chọn mẫu, nhập tên, ngày, địa điểm và lời mời, rồi bấm Xem để xem thiệp trên máy này. Plan Cưới chưa tạo được link gửi khách: thiệp chỉ nằm trên thiết bị này. Muốn gửi, hai bạn chụp màn hình thiệp rồi gửi qua ứng dụng nhắn tin.'],
]
export function Help() {
  return (
    <div className="page"><h1 className="ptitle">Hướng dẫn sử dụng</h1>
      <Card>{GUIDES.map(([id, t]) => <Link key={id} to={'/help/' + id} className="row"><b style={{ fontWeight: 600 }}>{t}</b><span aria-hidden="true">›</span></Link>)}</Card>
      <Link to="/tutorial" className="btn sm">Xem hướng dẫn nhanh</Link>
    </div>
  )
}
export function HelpGuide() {
  const { guideId } = useParams(); const g = GUIDES.find((x) => x[0] === guideId)
  return <div className="page"><Back title="Hướng dẫn" /><Card title={g ? g[1] : 'Không tìm thấy'}><p>{g ? g[2] : 'Bài hướng dẫn này không tồn tại.'}</p></Card></div>
}
export function Tutorial() {
  const steps = [['Đặt ngày cưới và ngân sách', '/me'], ['Làm theo checklist giai đoạn', '/prep'], ['Khám phá và lưu nhà cung cấp', '/explore'], ['Hỏi Hoa khi cần tư vấn', '/hoa'], ['Xuất tài liệu ngày cưới', '/documents']]
  return <div className="page"><Back title="Hướng dẫn nhanh" /><Card>{steps.map(([t, to], i) => <Link key={t} to={to} className="row"><span><b>{i + 1}.</b> {t}</span><span>›</span></Link>)}</Card></div>
}

const LEGAL = {
  terms: ['Điều khoản sử dụng', ['Plan Cưới là ứng dụng hỗ trợ lên kế hoạch cưới.', 'Plan Cưới không bán dịch vụ và không đứng giữa giao dịch. Thông tin nhà cung cấp trong ứng dụng chỉ để tham khảo; hai bạn tự liên hệ và thoả thuận với nhà cung cấp.', 'Người dùng chịu trách nhiệm về thông tin mình nhập.', 'Các công cụ xem ngày, tuổi chỉ để tham khảo.']],
  privacy: ['Chính sách bảo mật', ['Plan Cưới không có tài khoản hay máy chủ. Kế hoạch chỉ lưu trên thiết bị này (trong ứng dụng, hoặc trong trình duyệt nếu dùng bản web).', 'Plan Cưới không gửi dữ liệu kế hoạch cho ai. Chỉ khi hai bạn hỏi Hoa hoặc dùng công cụ AI bằng khoá API của mình, nội dung câu hỏi (và ảnh nếu có đính kèm) được gửi tới nhà cung cấp AI hai bạn đã chọn.', 'Khoá AI lưu riêng trên thiết bị và không nằm trong bản sao lưu.', 'Có thể xoá toàn bộ dữ liệu ở Cài đặt › Xoá toàn bộ dữ liệu.']],
  'location-terms': ['Điều khoản dịch vụ dựa trên vị trí', ['Vị trí chỉ dùng để gợi ý nhà cung cấp gần bạn.', 'Bạn có thể từ chối quyền vị trí mà vẫn dùng bình thường.']],
  'chinh-sach-bien-tap': ['Chính sách biên tập', ['Bài viết được biên soạn từ nguồn công khai và kinh nghiệm thực tế.', 'Nội dung được rà soát và cập nhật định kỳ.']],
}
export function Legal({ k }) {
  const [t, items] = LEGAL[k]
  return <div className="page"><Back title={t} /><Card title={t}><ul style={{ marginLeft: 20 }}>{items.map((i) => <li key={i} style={{ margin: '6px 0' }}>{i}</li>)}</ul></Card></div>
}

export function AccountDeletion() {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const del = async () => {
    if (!window.confirm('Xoá vĩnh viễn toàn bộ dữ liệu cưới, bản nháp, bản chụp hoàn tác và khoá AI trên thiết bị này? Không thể hoàn tác. Tệp sao lưu đã xuất ra ngoài không bị xoá.')) return
    setBusy(true); setErr('')
    const r = await wipeAllData(); clearAi()
    const keysOk = await flushStorage()
    if (!r.ok || !keysOk) { setBusy(false); return setErr('Chưa xoá được hết dữ liệu (bộ nhớ thiết bị báo lỗi). Hãy thử lại.') }
    location.href = import.meta.env.BASE_URL
  }
  return (
    <div className="page"><Back title="Xoá toàn bộ dữ liệu trên thiết bị" />
      <Card>
        <p style={{ marginBottom: 8 }}>Plan Cưới không có tài khoản. Mọi thứ chỉ nằm trên thiết bị này, nên thao tác dưới đây xoá dữ liệu trên máy, không xoá tài khoản nào.</p>
        <p style={{ marginBottom: 4 }}><b>Sẽ bị xoá vĩnh viễn, không khôi phục được:</b></p>
        <ul data-testid="wipe-list" style={{ margin: '0 0 8px 20px' }}>
          <li>Toàn bộ kế hoạch cưới: thông tin cưới, việc cần làm, khách mời, ngân sách, nhà cung cấp, thiệp, nhật ký, lịch hẹn, tin nhắn với Hoa</li>
          <li>Email, số điện thoại đã nhập ở trang này và các cài đặt khác của Plan Cưới</li>
          <li>Bản nháp thông tin cưới chưa lưu</li>
          <li>Bản chụp để hoàn tác lần nhập sao lưu gần nhất (nút Hoàn tác sẽ không dùng được nữa)</li>
          <li>Khoá AI đã lưu (trên iPhone/iPad là khoá trong Keychain)</li>
        </ul>
        <p style={{ marginBottom: 12 }}><b>Không bị xoá:</b> các tệp sao lưu hai bạn đã xuất ra (trong Tệp, Tải về hoặc nơi hai bạn đã gửi). Nên xuất một bản sao lưu ở Của tôi › Sao lưu dữ liệu trước khi xoá.</p>
        <button className="btn sm danger" disabled={busy} aria-busy={busy} onClick={del}>Xoá vĩnh viễn</button>
        {err && <p role="alert" data-testid="delete-error" style={{ marginTop: 8, color: 'var(--danger)' }}>{err}</p>}</Card>
    </div>
  )
}

export function CommunityWrite() {
  const { s, set } = useStore(); const nav = useNavigate()
  const [t, setT] = useState(''), [b, setB] = useState(''), [c, setC] = useState('Tâm sự')
  const submit = (e) => {
    e.preventDefault()
    set({ posts: [{ id: Date.now(), t: t.trim(), b, c, d: new Date().toLocaleDateString('vi-VN') }, ...(s.posts || [])] })
    nav('/community')
  }
  return (
    <div className="page"><Back title="Viết bài" />
      <Card><form onSubmit={submit}>
        <label className="field">Chuyên mục<select value={c} onChange={(e) => setC(e.target.value)}>{['Tâm sự', 'Nhà hàng tiệc cưới', 'Chụp ảnh, váy, trang điểm', 'Trăng mật', 'Sắm đồ cưới', 'Góc chú rể', 'Ảnh kỷ niệm'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">Tiêu đề<input required value={t} onChange={(e) => setT(e.target.value)} /></label>
        <label className="field">Nội dung<textarea required rows="6" value={b} onChange={(e) => setB(e.target.value)} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
        <button className="btn sm">Đăng bài</button>
        <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>Bài viết chỉ lưu trên thiết bị này, không đăng lên mạng.</p>
      </form></Card>
    </div>
  )
}
export function PostDetail() {
  const { s, set } = useStore(); const { id } = useParams(); const p = (s.posts || []).find((x) => String(x.id) === id)
  const { confirm } = useUi(); const nav = useNavigate()
  const [cm, setCm] = useState('')
  if (!p) return <div className="page"><Back title="Bài viết" /><Empty title="Không tìm thấy bài viết" text="Bài viết có thể đã bị xoá." /></div>
  const bm = (s.bookmarks || []).includes(p.id)
  return (
    <div className="page"><Back title={p.c} />
      <Card title={p.t}><small>{p.d}</small><p style={{ whiteSpace: 'pre-wrap', margin: '10px 0' }}>{p.b}</p>
        <button className="btn sm" onClick={() => set({ bookmarks: bm ? s.bookmarks.filter((x) => x !== p.id) : [...(s.bookmarks || []), p.id] })}>{bm ? 'Bỏ lưu' : 'Lưu bài'}</button>
        <button className="btn sm danger-ghost" style={{ marginLeft: 8 }} onClick={async () => { if (await confirm({ title: 'Xoá bài viết?', body: 'Bài viết và bình luận sẽ bị xoá khỏi thiết bị này.', confirmLabel: 'Xoá', danger: true })) { set((q) => ({ posts: q.posts.filter((x) => x.id !== p.id) })); nav('/community', { replace: true }) } }}>Xoá</button></Card>
      <Card title={`Bình luận (${(p.cm || []).length})`}>
        {(p.cm || []).map((x, i) => <div key={i} className="row">{x}</div>)}
        <input className="field" aria-label="Viết bình luận" value={cm} onChange={(e) => setCm(e.target.value)} placeholder="Viết bình luận" />
        <button className="btn sm" onClick={() => { if (cm) { set({ posts: s.posts.map((x) => (x.id === p.id ? { ...x, cm: [...(x.cm || []), cm] } : x)) }); setCm('') } }}>Gửi</button></Card>
    </div>
  )
}
export function Bookmarks() {
  const { s } = useStore(); const list = (s.posts || []).filter((p) => (s.bookmarks || []).includes(p.id))
  return <div className="page"><Back title="Bài đã lưu" />{list.length ? list.map((p) => <Link key={p.id} to={'/community/' + p.id} className="card" style={{ display: 'block' }}><b>{p.t}</b></Link>) : <Empty title="Chưa lưu bài nào" text="Bấm Lưu bài ở trang bài viết." />}</div>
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
  const list = [...(s.schedule || [])].sort((a, b) => a.d.localeCompare(b.d))
  const del = (e) => {
    const i = (s.schedule || []).findIndex((x) => x.id === e.id)
    if (i < 0) return
    set((p) => ({ schedule: removeAt(p.schedule || [], i)[0] }))
    toast('Đã xoá lịch hẹn “' + e.t + '”', { action: { label: 'Hoàn tác', run: () => set((p) => ({ schedule: insertAt(p.schedule || [], i, e) })) } })
  }
  return (
    <div className="page"><Back title="Lịch hẹn" />
      <Card title="Thêm lịch hẹn (xem váy, thử món, chụp ảnh...)">
        <label className="field">Nội dung<input value={t} onChange={(e) => setT(e.target.value)} /></label>
        <label className="field">Ngày<input type="date" value={d} onChange={(e) => setD(e.target.value)} /></label>
        <button className="btn sm" onClick={() => { if (t.trim() && d) { set((p) => ({ schedule: [...(p.schedule || []), { id: Date.now(), t: t.trim(), d }] })); setT(''); setD(''); toast('Đã thêm lịch hẹn') } }}>Thêm</button>
      </Card>
      {list.length === 0 ? <Empty title="Chưa có lịch hẹn" text="Thêm lịch để không bỏ lỡ việc quan trọng." /> :
        <Card>{list.map((e) => editing && editing.id === e.id ? (
          <form key={e.id} onSubmit={saveEdit} aria-label={'Sửa lịch hẹn ' + e.t}>
            <label className="field">Nội dung<input value={editing.t} onChange={(ev) => setEditing({ ...editing, t: ev.target.value })} /></label>
            <label className="field">Ngày<input type="date" value={editing.d} onChange={(ev) => setEditing({ ...editing, d: ev.target.value })} /></label>
            <div className="chips"><button className="btn sm" disabled={!editing.t.trim() || !editing.d}>Lưu</button><button type="button" className="btn sm secondary" onClick={() => setEditing(null)}>Huỷ</button></div>
          </form>
        ) : <div key={e.id} className="row"><span className="grow"><b>{new Date(e.d + 'T00:00').toLocaleDateString('vi-VN')}</b> · {e.t} <small>({daysTo(e.d) >= 0 ? 'còn ' + daysTo(e.d) + ' ngày' : 'đã qua'})</small></span><button className="iconbtn" aria-label={'Sửa lịch hẹn ' + e.t} onClick={() => setEditing({ id: e.id, t: e.t, d: e.d })}><Pencil size={18} aria-hidden="true" /></button><button className="iconbtn danger" aria-label={'Xoá lịch hẹn ' + e.t} onClick={() => del(e)}><Trash2 size={18} aria-hidden="true" /></button></div>)}</Card>}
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
  const edit = (x) => { setEditId(x.id); setErr(''); setF({ ...MV_EMPTY, ...x }) }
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
        <label className="field">Tên nhà cung cấp<input value={f.name} onChange={field('name')} /></label>
        <label className="field">Loại<select value={f.type} onChange={field('type')}>{MV_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="field">Liên hệ (số điện thoại, email, trang web)<input value={f.contact} onChange={field('contact')} /></label>
        <label className="field">Giá đã báo<input value={f.price} onChange={field('price')} placeholder="Ví dụ: 6.500.000đ/bàn" /></label>
        <label className="field">Ghi chú<input value={f.note} onChange={field('note')} /></label>
        {err && <p role="alert" style={{ color: 'var(--danger)', marginBottom: 8 }}>{err}</p>}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn sm" onClick={save}>{editId ? 'Lưu thay đổi' : 'Thêm nhà cung cấp'}</button>
          {editId && <button className="btn sm secondary" onClick={() => { setEditId(null); setF(MV_EMPTY); setErr('') }}>Huỷ</button>}
        </div>
      </Card>
      {list.length === 0 ? <Empty title="Chưa có nhà cung cấp của hai bạn" text="Thêm ở form phía trên." /> :
        <div className="card">{list.map((x) => (
          <div key={x.id} className="row" data-testid="my-vendor" style={{ alignItems: 'flex-start', gap: 8 }}>
            <span style={{ flex: 1, minWidth: 0 }}><b>{x.name}</b><br /><small className="muted">{[typeLabel(x.type), x.contact, x.price && 'Giá đã báo: ' + x.price, x.note].filter(Boolean).join(' · ')}</small></span>
            <select aria-label={'Trạng thái ' + x.name} value={cols.includes(x.status) ? x.status : cols[0]} onChange={(e) => set((p) => ({ myVendors: cur(p).map((y) => (y.id === x.id ? { ...y, status: e.target.value } : y)) }))}>{cols.map((c) => <option key={c}>{c}</option>)}</select>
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
            <select aria-label={'Trạng thái ' + v.name} value={status(v)} onChange={(e) => set({ vstatus: { ...st, [v.id]: e.target.value } })}>{PW_COLS.map((c) => <option key={c}>{c}</option>)}</select>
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
      {items.length === 0 ? <Empty title="Chưa có nhà cung cấp" text="Bấm tim hoặc Thêm vào danh sách hỏi giá ở mục Khám phá để đưa vào bảng." /> :
        <div className="vgrid">
          {COLS.map((c) => <Card key={c} title={c}>{items.filter((v) => (st[v.id] || ((s.quotes || []).some((q) => q.id === v.id) ? 'Đang báo giá' : 'Chưa chọn')) === c).map((v) =>
            <div key={v.id} className="row"><Link to={'/vendor/' + v.id}>{v.name}</Link>
              <select aria-label={'Trạng thái ' + v.name} value={c} onChange={(e) => set({ vstatus: { ...st, [v.id]: e.target.value } })}>{COLS.map((x) => <option key={x}>{x}</option>)}</select></div>)}</Card>)}
        </div>}
    </div>
  )
}

export function Magazine() {
  return <div className="page"><h1 className="ptitle">Tạp chí cưới</h1>{TIPS.map(([t, slug]) => <Link key={slug} to={'/blog/' + slug} className="card" style={{ display: 'block' }}><b>{t}</b></Link>)}</div>
}

const QUIZ = [['Phong cách tiệc?', ['Sang trọng', 'Ấm cúng', 'Hiện đại', 'Truyền thống']], ['Màu chủ đạo?', ['Hồng pastel', 'Trắng kem', 'Đỏ đô', 'Xanh sage']], ['Số khách?', ['Dưới 50', '50–150', '150–300', 'Trên 300']]]
export function Taste() {
  const { s, set } = useStore(); const [a, setA] = useState(s.taste || {})
  const pick = (q, v) => { const n = { ...a, [q]: v }; setA(n); set({ taste: n }) }
  return (
    <div className="page"><Back title="Gu thẩm mỹ" />
      {QUIZ.map(([q, opts]) => <Card key={q} title={q}><div className="chips">{opts.map((o) => <button key={o} aria-pressed={a[q] === o} className={'chip2' + (a[q] === o ? ' on' : '')} onClick={() => pick(q, o)}>{o}</button>)}</div></Card>)}
      {Object.keys(a).length === QUIZ.length && <Card title="Gu của hai bạn"><p>{Object.values(a).join(' · ')}</p><Link to="/explore" className="btn sm">Xem gợi ý phù hợp</Link></Card>}
    </div>
  )
}

/* Wedding invitations */
const THEMES = [['Hồng pastel', '#fde7ea', '#d6243f'], ['Xanh sage', '#e4efe4', '#3f6b4a'], ['Vàng kem', '#fdf3dc', '#a16207'], ['Xanh navy', '#e0e7f5', '#1e3a8a']]
export function Invitations() {
  const { s, set } = useStore(); const nav = useNavigate()
  const list = s.invites || []
  const create = (i) => { const id = Date.now(); set({ invites: [...list, { id, theme: i, groom: COUPLE.a, bride: COUPLE.b, date: s.weddingDate, place: '', msg: 'Trân trọng kính mời bạn đến dự lễ cưới của chúng tôi.' }] }); nav('/invitation/' + id + '/edit') }
  return (
    <div className="page"><h1 className="ptitle">Thiệp cưới</h1>
      <p className="muted" data-testid="invite-note" style={{ marginBottom: 12 }}>Chọn mẫu để bắt đầu. Thiệp chỉ xem được trên thiết bị này; Plan Cưới chưa tạo link gửi khách. Muốn gửi, hai bạn chụp màn hình thiệp rồi gửi qua ứng dụng nhắn tin.</p>
      <div className="vgrid">{THEMES.map(([n, bg, fg], i) => <button key={n} className="card" style={{ background: bg, color: fg, cursor: 'pointer', textAlign: 'center' }} onClick={() => create(i)}><span className="sr-only">Tạo thiệp mẫu </span><b>{n}</b></button>)}</div>
      <h3 style={{ margin: '16px 0 8px' }}>Thiệp của tôi</h3>
      {list.length === 0 ? <Empty title="Chưa có thiệp" text="Chọn một mẫu ở trên." /> : list.map((x) => <div key={x.id} className="deal"><b style={{ flex: 1 }}>{x.groom || '...'} & {x.bride || '...'}</b><Link to={'/invitation/' + x.id + '/edit'} className="btn sm">Sửa</Link> <Link to={'/invitation/' + x.id + '/mobile'} className="btn sm">Xem</Link></div>)}
    </div>
  )
}
function InvCard({ x }) {
  const [, bg, fg] = THEMES[x.theme] || THEMES[0]
  return (
    <div style={{ background: bg, color: fg, borderRadius: 18, padding: 32, textAlign: 'center', maxWidth: 380, margin: '0 auto' }}>
      <p style={{ letterSpacing: '.12em', textTransform: 'uppercase', fontSize: 12 }}>Thiệp cưới</p>
      <h1 style={{ margin: '8px 0' }}>{x.groom || COUPLE.a} & {x.bride || COUPLE.b}</h1>
      <p>{x.date ? new Date(x.date).toLocaleDateString('vi-VN', { dateStyle: 'full' }) : '[ngày cưới]'}</p><p>{x.place || '[địa điểm]'}</p>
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
      <div className="grid2"><Card>
        {[['groom', 'Tên thứ nhất'], ['bride', 'Tên thứ hai'], ['place', 'Địa điểm']].map(([k, l]) => <label key={k} className="field">{l}<input value={x[k]} onChange={(e) => up({ [k]: e.target.value })} /></label>)}
        <label className="field">Ngày cưới<input type="date" value={x.date} onChange={(e) => up({ date: e.target.value })} /></label>
        <label className="field">Lời mời<textarea rows="3" value={x.msg} onChange={(e) => up({ msg: e.target.value })} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
        <label className="field">Mẫu<select value={x.theme} onChange={(e) => up({ theme: +e.target.value })}>{THEMES.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <Link to={'/invitation/' + x.id + '/rsvp'} className="btn sm">Ghi khách xác nhận</Link>
      </Card><InvCard x={x} /></div>
    </div>
  )
}
export function InvitationView() {
  const { s } = useStore(); const { id } = useParams(); const x = (s.invites || []).find((i) => String(i.id) === id)
  return <div className="page">{x ? <InvCard x={x} /> : <Empty h1 title="Không tìm thấy thiệp" text="" />}</div>
}
export function Rsvp() {
  const { s, set } = useStore(); const [n, setN] = useState('')
  return (
    <div className="page"><Back title="Ghi khách xác nhận" />
      <p className="muted" style={{ marginBottom: 12 }}>Khách không tự trả lời được qua Plan Cưới. Khi khách báo sẽ đến (qua điện thoại, tin nhắn), hai bạn nhập tên ở đây.</p>
      <Card><div style={{ display: 'flex', gap: 8 }}><input className="field" style={{ margin: 0 }} aria-label="Tên khách xác nhận tham dự" placeholder="Tên khách xác nhận tham dự" value={n} onChange={(e) => setN(e.target.value)} />
        <button className="btn sm" onClick={() => { if (n) { set((p) => ({ guests: [...p.guests, { n, side: 'Chung', ok: true }] })); setN('') } }}>Thêm</button></div>
        <p className="muted" style={{ marginTop: 8 }}>{s.guests.filter((g) => g.ok).length} khách đã xác nhận · <Link to="/guests">Danh sách khách mời</Link></p></Card>
    </div>
  )
}

/* Landing / SEO pages */
export const LANDINGS = {
  'chi-phi-chuan-bi-cuoi': ['Chi phí chuẩn bị cưới', 'Nhà hàng chiếm khoảng 50% tổng ngân sách. Phần còn lại chia cho chụp ảnh, váy cưới, trang sức, lễ dạm ngõ, hoa và MC.', ['Đặt ngân sách tổng trước khi chọn nhà cung cấp', 'Dự phòng 5–10% cho phát sinh', 'Theo dõi chi tiêu từng hạng mục'], '/budget', 'Mở công cụ ngân sách'],
  'thu-tu-chuan-bi-dam-cuoi': ['Thứ tự chuẩn bị đám cưới', 'Chuẩn bị theo 5 giai đoạn từ 12 tháng đến ngày cưới.', ['12–6 tháng: ngân sách, ngày cưới, nhà hàng', '6–4 tháng: chụp ảnh, váy, trang điểm', '4–2 tháng: nhẫn, trang sức, lễ vật', '2 tháng–1 tháng: thiệp, tuần trăng mật', '1 tháng cuối: kiểm tra lần cuối'], '/prep', 'Xem checklist'],
  'luu-y-hop-dong-nha-hang-tiec-cuoi': ['Lưu ý hợp đồng nhà hàng tiệc cưới', 'Đọc kỹ các điều khoản trước khi đặt cọc.', ['Số bàn tối thiểu và chính sách giảm bàn', 'Phí phát sinh: rượu, trang trí, âm thanh', 'Điều kiện hoàn cọc khi đổi ngày', 'Thời gian sử dụng sảnh'], '/explore', 'Xem nhà hàng'],
  'chuan-bi-cuoi-khong-can-wedding-planner': ['Chuẩn bị cưới không cần wedding planner', 'Với checklist và công cụ phù hợp, cặp đôi có thể tự lo.', ['Dùng checklist theo giai đoạn', 'Chia việc cho hai bên gia đình', 'Dùng tài liệu soạn sẵn cho ngày cưới'], '/documents', 'Xem tài liệu'],
  'goi-y-ung-dung-cuoi': ['Gợi ý ứng dụng cưới', 'Plan Cưới gom checklist, ngân sách, khách mời và nhà cung cấp ở một nơi.', ['Checklist và lịch đếm ngược', 'Ngân sách và khách mời', 'So sánh nhà cung cấp'], '/', 'Về trang chủ'],
  'ung-dung-ai-len-ke-hoach-cuoi': ['Ứng dụng AI lên kế hoạch cưới', 'Hỏi Hoa trả lời nhanh về chi phí, thứ tự và thủ tục.', ['Trả lời theo thông tin bạn nhập', 'Cần khoá AI của hai bạn (cài ở Cài đặt)'], '/hoa', 'Hỏi Hoa'],
  'ung-dung-checklist-chuan-bi-cuoi': ['Ứng dụng checklist chuẩn bị cưới', 'Checklist theo giai đoạn, thêm việc riêng, xem lịch âm.', ['5 giai đoạn', 'Việc quan trọng được đánh dấu'], '/prep', 'Mở checklist'],
  'ung-dung-chuan-bi-cuoi': ['Ứng dụng chuẩn bị cưới', 'Mọi công cụ chuẩn bị cưới trong một ứng dụng.', ['Checklist, ngân sách, khách mời', 'Khám phá nhà cung cấp'], '/', 'Bắt đầu'],
  'ung-dung-quan-ly-ngan-sach-cuoi': ['Ứng dụng quản lý ngân sách cưới', 'Chia ngân sách theo hạng mục và theo dõi thực chi.', ['Gợi ý % cho từng hạng mục', 'Báo cáo phân tích'], '/budget', 'Mở ngân sách'],
  'ung-dung-so-sanh-nha-hang-tiec-cuoi': ['So sánh nhà hàng tiệc cưới', 'Đặt cạnh nhau giá, khu vực, đánh giá.', ['Lưu tối đa nhà hàng yêu thích', 'Bảng so sánh'], '/compare', 'So sánh'],
  'ung-dung-chia-se-lich-trinh-cap-doi': ['Chia sẻ lịch trình cặp đôi', 'Cùng quản lý lịch, ngân sách và nhật ký.', ['Nhật ký chung và bình chọn', 'Sao lưu rồi gộp dữ liệu giữa hai máy'], '/couple-diary', 'Mở nhật ký chung'],
  'ung-dung-chuan-bi-chup-anh-vay-trang-diem': ['Chuẩn bị chụp ảnh, váy, trang điểm', 'Lên lịch trình ngày chụp và thử trước bằng AI Studio.', ['Lịch trình ngày chụp', 'Thử váy và trang điểm'], '/ai-studio', 'Mở AI Studio'],
}
export function Landing({ k }) {
  const [t, intro, bullets, to, cta] = LANDINGS[k]
  return (
    <div className="page"><Card>
      <div className="crumb"><Link to="/">Trang chủ</Link> › {t}</div>
      <h1 style={{ margin: '8px 0 12px' }}>{t}</h1><p>{intro}</p>
      <ul style={{ margin: '12px 0 12px 20px' }}>{bullets.map((b) => <li key={b} style={{ margin: '4px 0' }}>{b}</li>)}</ul>
      <Link to={to} className="btn sm">{cta}</Link>
    </Card></div>
  )
}

export function TagSearch() {
  const tag = decodeURIComponent(location.pathname.split('/').pop())
  return <div className="page"><Back title={'#' + tag} /><Empty title={'Chưa có nội dung cho #' + tag} text="Thử tìm trong Khám phá." /></div>
}
