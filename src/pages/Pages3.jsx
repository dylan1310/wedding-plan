import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { readJSONAs, readRaw, writeRaw, flushStorage } from '../storage.js'
import { wipeAllData } from '../backup.js'
import { clearAi } from '../ai.js'
import { VENDORS, TIPS, DEALS, daysTo } from '../data.js'

const Back = ({ title }) => {
  const nav = useNavigate()
  return <div className="crumb"><a href="#" onClick={(e) => { e.preventDefault(); nav(-1) }}>‹ Quay lại</a> · <h1 className="crumb-h1">{title}</h1></div>
}
const Card = ({ title, h1, children }) => <div className="card">{title && (h1 ? <h1 className="ptitle">{title}</h1> : <h3>{title}</h3>)}{children}</div>
const Empty = ({ title, text, h1 }) => <div className="card" style={{ textAlign: 'center', padding: 32 }}>{h1 ? <h1 className="ptitle">{title}</h1> : <h3>{title}</h3>}<p style={{ color: 'var(--mut)' }}>{text}</p></div>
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
        <Link to="/account-deletion" style={{ color: 'var(--red)' }}>Xoá tài khoản</Link>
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
      <Empty title="Chưa có thư" text="Thư trao đổi với nhà cung cấp sẽ hiển thị ở đây khi kết nối Gmail." />
    </div>
  )
}

export function Business() {
  const [sent, setSent] = useState(false)
  return (
    <div className="page"><Back title="Tài khoản doanh nghiệp" />
      <Card title="Đăng ký làm nhà cung cấp cưới">
        {sent ? <p>Đã ghi nhận đăng ký. Chúng tôi sẽ liên hệ qua email.</p> : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
            <label className="field">Tên doanh nghiệp<input required /></label>
            <label className="field">Loại dịch vụ<select>{['Nhà hàng tiệc cưới', 'Studio ảnh cưới', 'Váy cưới', 'Trang điểm', 'Trang sức', 'Khác'].map((x) => <option key={x}>{x}</option>)}</select></label>
            <label className="field">Email liên hệ<input type="email" required /></label>
            <button className="btn sm">Gửi đăng ký</button>
          </form>)}
      </Card>
    </div>
  )
}

export function Notifications() {
  const [on, setOn] = useState(() => readJSONAs('pc-notif', 'object', { event: true, deal: true, remind: true, comm: false }))
  const L = { event: 'Sự kiện và điểm thưởng', deal: 'Ưu đãi từ nhà cung cấp', remind: 'Nhắc việc cần làm', comm: 'Bình luận trong cộng đồng' }
  const tog = (k) => { const n = { ...on, [k]: !on[k] }; setOn(n); lset('pc-notif', JSON.stringify(n)) }
  return (
    <div className="page"><Back title="Cài đặt thông báo" />
      <Card>{Object.entries(L).map(([k, t]) => <label key={k} className="row"><span>{t}</span><input type="checkbox" checked={!!on[k]} onChange={() => tog(k)} /></label>)}</Card>
      <Link to="/notifications/inbox" className="btn sm">Hộp thông báo</Link>
    </div>
  )
}
export const Inbox = () => <div className="page"><Back title="Thông báo" /><Empty title="Chưa có thông báo" text="Thông báo mới sẽ hiện ở đây." /></div>

export function Blocked() {
  const [b, setB] = useState(() => readJSONAs('pc-blocked', 'array', []).filter((x) => typeof x === 'string'))
  return (
    <div className="page"><Back title="Danh sách chặn" />
      {b.length === 0 ? <Empty title="Chưa chặn ai" text="Người dùng bị chặn sẽ hiện ở đây." /> :
        <Card>{b.map((x) => <div className="row" key={x}>{x}<button className="btn sm" onClick={() => { const n = b.filter((y) => y !== x); setB(n); lset('pc-blocked', JSON.stringify(n)) }}>Bỏ chặn</button></div>)}</Card>}
    </div>
  )
}

const GUIDES = [
  ['kham-pha', 'Khám phá nhà cung cấp', 'Vào Khám phá, chọn danh mục, lọc theo khu vực và giá. Bấm tim để lưu, bấm So sánh để đặt cạnh nhau.'],
  ['chuan-bi', 'Dùng danh sách việc cần làm', 'Tab Chuẩn bị chia việc theo 5 giai đoạn. Tick khi xong, thêm việc riêng, xem lịch âm trên lịch tháng.'],
  ['ngan-sach', 'Quản lý ngân sách', 'Đặt tổng ngân sách, nhập thực chi từng hạng mục, xem báo cáo phân tích ở mục Tài liệu.'],
  ['hoi-hoa', 'Hỏi Hoa', 'Hỏi nhanh về chi phí, thứ tự lễ, thủ tục. Hoa trả lời theo thông tin anh chị đã nhập.'],
  ['uu-dai', 'Ưu đãi và điểm', 'Điểm danh mỗi ngày, mời bạn bè, chơi game ghép hoa để tích điểm.'],
  ['thiep', 'Thiệp cưới online', 'Chọn mẫu, nhập thông tin, lưu và chia sẻ link thiệp cho khách.'],
]
export function Help() {
  return (
    <div className="page"><h1 style={{ fontSize: 28, marginBottom: 12 }}>Hướng dẫn sử dụng</h1>
      <Card>{GUIDES.map(([id, t]) => <Link key={id} to={'/help/' + id} className="row"><b>{t}</b><span>›</span></Link>)}</Card>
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

export function Contact() {
  const [sent, setSent] = useState(false); const [m, setM] = useState({ name: '', email: '', msg: '' })
  return (
    <div className="page"><Back title="Liên hệ hỗ trợ" />
      <Card title="Gửi câu hỏi cho bộ phận hỗ trợ">
        {sent ? <p>Đã ghi nhận. Chúng tôi sẽ phản hồi qua email.</p> : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
            {[['name', 'Tên'], ['email', 'Email']].map(([k, l]) => <label key={k} className="field">{l}<input required value={m[k]} onChange={(e) => setM({ ...m, [k]: e.target.value })} /></label>)}
            <label className="field">Nội dung<textarea required rows="5" value={m.msg} onChange={(e) => setM({ ...m, msg: e.target.value })} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
            <button className="btn sm">Gửi</button>
          </form>)}
      </Card>
    </div>
  )
}
export const Support = Contact

const LEGAL = {
  terms: ['Điều khoản sử dụng', ['Plan Cưới là ứng dụng hỗ trợ lên kế hoạch cưới.', 'Plan Cưới là đơn vị trung gian, không phải bên bán. Trách nhiệm về thông tin sản phẩm, dịch vụ và giao dịch thuộc nhà cung cấp.', 'Người dùng chịu trách nhiệm về thông tin mình nhập.', 'Các công cụ xem ngày, tuổi chỉ để tham khảo.']],
  privacy: ['Chính sách bảo mật', ['Bản này lưu dữ liệu trong trình duyệt của bạn (localStorage), không gửi về máy chủ.', 'Bạn có thể xoá toàn bộ dữ liệu ở trang Của tôi.', 'Không chia sẻ thông tin cho bên thứ ba.']],
  'location-terms': ['Điều khoản dịch vụ dựa trên vị trí', ['Vị trí chỉ dùng để gợi ý nhà cung cấp gần bạn.', 'Bạn có thể từ chối quyền vị trí mà vẫn dùng bình thường.']],
  'chinh-sach-bien-tap': ['Chính sách biên tập', ['Bài viết được biên soạn từ nguồn công khai và kinh nghiệm thực tế.', 'Nội dung được rà soát và cập nhật định kỳ.', 'Nội dung quảng cáo được ghi chú rõ.']],
}
export function Legal({ k }) {
  const [t, items] = LEGAL[k]
  return <div className="page"><Back title={t} /><Card title={t}><ul style={{ marginLeft: 20 }}>{items.map((i) => <li key={i} style={{ margin: '6px 0' }}>{i}</li>)}</ul></Card></div>
}

export function AccountDeletion() {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const del = async () => {
    if (!window.confirm('Xoá vĩnh viễn toàn bộ dữ liệu và khoá AI trên thiết bị này? Không thể hoàn tác.')) return
    setBusy(true); setErr('')
    const r = await wipeAllData(); clearAi()
    const keysOk = await flushStorage()
    if (!r.ok || !keysOk) { setBusy(false); return setErr('Chưa xoá được hết dữ liệu (bộ nhớ thiết bị báo lỗi). Hãy thử lại.') }
    location.href = '/'
  }
  return (
    <div className="page"><Back title="Xoá tài khoản" />
      <Card title="Xoá tài khoản và dữ liệu"><p style={{ marginBottom: 12 }}>Toàn bộ dữ liệu trên thiết bị này, kể cả khoá AI đã lưu và bản chụp để hoàn tác, sẽ bị xoá và không thể khôi phục.</p>
        <button className="btn sm" style={{ background: '#b91c1c' }} disabled={busy} onClick={del}>Xoá vĩnh viễn</button>
        {err && <p role="alert" data-testid="delete-error" style={{ marginTop: 8, color: '#b91c1c' }}>{err}</p>}</Card>
    </div>
  )
}

export function Referral() {
  const [code] = useState(() => { let c = ls('pc-ref'); if (!c) { c = 'PC' + Math.random().toString(36).slice(2, 8).toUpperCase(); lset('pc-ref', c) } return c })
  const link = location.origin + '/join?ref=' + code
  return (
    <div className="page"><Back title="Mời bạn bè" />
      <Card title="Mời bạn bè - mỗi người được 1.000 điểm"><p>Bạn được mời cũng nhận 500 điểm. Tích lũy không giới hạn.</p>
        <p style={{ margin: '12px 0' }}>Mã của bạn: <b>{code}</b></p>
        <button className="btn sm" onClick={() => navigator.clipboard?.writeText(link)}>Sao chép link mời</button></Card>
    </div>
  )
}

export function Auth() {
  const { set } = useStore(); const nav = useNavigate(); const q = new URLSearchParams(useLocation().search)
  const [signup, setSignup] = useState(q.get('mode') === 'signup')
  const [name, setName] = useState(''); const [email, setEmail] = useState('')
  return (
    <div className="page" style={{ maxWidth: 420, margin: '0 auto' }}>
      <Card h1 title={signup ? 'Tạo tài khoản' : 'Đăng nhập'}>
        <form onSubmit={(e) => { e.preventDefault(); if (name) set({ name }); lset('pc-email', email); nav('/') }}>
          {signup && <label className="field">Tên<input value={name} onChange={(e) => setName(e.target.value)} required /></label>}
          <label className="field">Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button className="btn" style={{ width: '100%' }}>{signup ? 'Đăng ký' : 'Đăng nhập'}</button>
        </form>
        <p style={{ marginTop: 12 }}><a href="#" onClick={(e) => { e.preventDefault(); setSignup(!signup) }}>{signup ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}</a></p>
      </Card>
    </div>
  )
}

/* 2048-style flower merge */
const EMO = ['', '🌱', '🌼', '🌷', '🌹', '🌺', '🌻', '💐', '🌸', '🏵️', '💮', '👑']
function slide(row) {
  const a = row.filter(Boolean); let gain = 0
  for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i]++; gain += 2 ** a[i]; a.splice(i + 1, 1) }
  while (a.length < 4) a.push(0)
  return [a, gain]
}
const rot = (g) => g[0].map((_, i) => g.map((r) => r[i]).reverse())
const addTile = (g) => { const e = []; g.forEach((r, i) => r.forEach((v, j) => !v && e.push([i, j]))); if (!e.length) return g; const [i, j] = e[Math.floor(Math.random() * e.length)]; const n = g.map((r) => [...r]); n[i][j] = Math.random() < 0.9 ? 1 : 2; return n }
const fresh = () => addTile(addTile(Array.from({ length: 4 }, () => Array(4).fill(0))))
const move = (g, dir) => { let x = g; for (let i = 0; i < dir; i++) x = rot(x); let gain = 0; x = x.map((r) => { const [n, gn] = slide(r); gain += gn; return n }); for (let i = 0; i < (4 - dir) % 4; i++) x = rot(x); return [x, gain] }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export function MergeGame() {
  const { s, set } = useStore()
  const [g, setG] = useState(fresh); const [score, setScore] = useState(0); const [paid, setPaid] = useState(false)
  const dead = [0, 1, 2, 3].every((d) => same(move(g, d)[0], g))
  const go = useCallback((d) => { setG((cur) => { const [n, gain] = move(cur, d); if (same(n, cur)) return cur; setScore((x) => x + gain); return addTile(n) }) }, [])
  useEffect(() => {
    const h = (e) => { const m = { ArrowLeft: 0, ArrowUp: 3, ArrowRight: 2, ArrowDown: 1 }[e.key]; if (m !== undefined) { e.preventDefault(); go(m) } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [go])
  const claim = () => { set({ points: s.points + Math.floor(score / 10) }); setPaid(true) }
  return (
    <div className="page"><Back title="Game ghép hoa" />
      <Card><p>Dùng phím mũi tên hoặc nút bên dưới. Hai hoa giống nhau ghép thành hoa mới. Điểm: <b>{score}</b></p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 64px)', gap: 8, margin: '14px 0' }}>
          {g.flat().map((v, i) => <div key={i} style={{ height: 64, background: v ? '#fde7ea' : 'var(--bg)', borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 32 }}>{EMO[Math.min(v, EMO.length - 1)]}</div>)}
        </div>
        <div className="chips">{[['⬅️', 0], ['⬆️', 3], ['⬇️', 1], ['➡️', 2]].map(([l, d]) => <button key={d} className="chip2" onClick={() => go(d)}>{l}</button>)}</div>
        {(dead || score > 0) && <p style={{ marginTop: 12 }}>
          <button className="btn sm" disabled={paid || score < 10} onClick={claim}>{paid ? 'Đã nhận' : `Nhận ${Math.floor(score / 10)} điểm`}</button>{' '}
          <button className="btn sm" onClick={() => { setG(fresh()); setScore(0); setPaid(false) }}>Chơi lại</button>{dead && ' Hết nước đi!'}</p>}
      </Card>
    </div>
  )
}

export function CommunityWrite() {
  const { s, set } = useStore(); const nav = useNavigate()
  const [t, setT] = useState(''), [b, setB] = useState(''), [c, setC] = useState('Tâm sự')
  const submit = (e) => {
    e.preventDefault()
    const first = !(s.posts || []).length
    set({ posts: [{ id: Date.now(), t, b, c, d: new Date().toLocaleDateString('vi-VN') }, ...(s.posts || [])], points: s.points + (first ? 500 : 0) })
    nav('/community')
  }
  return (
    <div className="page"><Back title="Viết bài" />
      <Card><form onSubmit={submit}>
        <label className="field">Chuyên mục<select value={c} onChange={(e) => setC(e.target.value)}>{['Tâm sự', 'Nhà hàng tiệc cưới', 'Chụp ảnh, váy, trang điểm', 'Trăng mật', 'Sắm đồ cưới', 'Góc chú rể', 'Ảnh kỷ niệm'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">Tiêu đề<input required value={t} onChange={(e) => setT(e.target.value)} /></label>
        <label className="field">Nội dung<textarea required rows="6" value={b} onChange={(e) => setB(e.target.value)} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
        <button className="btn sm">Đăng bài</button>
        {!(s.posts || []).length && <p style={{ color: 'var(--mut)', marginTop: 8 }}>Bài đầu tiên nhận 500 điểm.</p>}
      </form></Card>
    </div>
  )
}
export function PostDetail() {
  const { s, set } = useStore(); const { id } = useParams(); const p = (s.posts || []).find((x) => String(x.id) === id)
  const [cm, setCm] = useState('')
  if (!p) return <div className="page"><Back title="Bài viết" /><Empty title="Không tìm thấy bài viết" text="Bài viết có thể đã bị xoá." /></div>
  const bm = (s.bookmarks || []).includes(p.id)
  return (
    <div className="page"><Back title={p.c} />
      <Card title={p.t}><small>{p.d}</small><p style={{ whiteSpace: 'pre-wrap', margin: '10px 0' }}>{p.b}</p>
        <button className="btn sm" onClick={() => set({ bookmarks: bm ? s.bookmarks.filter((x) => x !== p.id) : [...(s.bookmarks || []), p.id] })}>{bm ? 'Bỏ lưu' : 'Lưu bài'}</button>
        <button className="btn sm" style={{ marginLeft: 8, background: '#52525b' }} onClick={() => set({ posts: s.posts.filter((x) => x.id !== p.id) })}>Xoá</button></Card>
      <Card title={`Bình luận (${(p.cm || []).length})`}>
        {(p.cm || []).map((x, i) => <div key={i} className="row">{x}</div>)}
        <input className="field" value={cm} onChange={(e) => setCm(e.target.value)} placeholder="Viết bình luận" />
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
  const list = [...(s.schedule || [])].sort((a, b) => a.d.localeCompare(b.d))
  return (
    <div className="page"><Back title="Lịch trình" />
      <Card title="Thêm lịch hẹn (xem váy, thử món, chụp ảnh...)">
        <label className="field">Nội dung<input value={t} onChange={(e) => setT(e.target.value)} /></label>
        <label className="field">Ngày<input type="date" value={d} onChange={(e) => setD(e.target.value)} /></label>
        <button className="btn sm" onClick={() => { if (t && d) { set({ schedule: [...(s.schedule || []), { id: Date.now(), t, d }] }); setT(''); setD('') } }}>Thêm</button>
      </Card>
      {list.length === 0 ? <Empty title="Chưa có lịch hẹn" text="Thêm lịch để không bỏ lỡ việc quan trọng." /> :
        <Card>{list.map((e) => <div key={e.id} className="row"><span><b>{new Date(e.d).toLocaleDateString('vi-VN')}</b> · {e.t} <small>({daysTo(e.d) >= 0 ? 'còn ' + daysTo(e.d) + ' ngày' : 'đã qua'})</small></span><button onClick={() => set({ schedule: s.schedule.filter((x) => x.id !== e.id) })}>✕</button></div>)}</Card>}
    </div>
  )
}

export function Board() {
  const { s, set } = useStore()
  const COLS = ['Chưa chọn', 'Đang báo giá', 'Đã đặt lịch']
  const st = s.vstatus || {}
  const items = VENDORS.filter((v) => s.favs.includes(v.id) || (s.quotes || []).some((q) => q.id === v.id))
  return (
    <div className="page"><Back title="Bảng nhà cung cấp" />
      {items.length === 0 ? <Empty title="Chưa có nhà cung cấp" text="Yêu thích hoặc gửi báo giá để thêm vào bảng." /> :
        <div className="grid2" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          {COLS.map((c) => <Card key={c} title={c}>{items.filter((v) => (st[v.id] || ((s.quotes || []).some((q) => q.id === v.id) ? 'Đang báo giá' : 'Chưa chọn')) === c).map((v) =>
            <div key={v.id} className="row"><Link to={'/vendor/' + v.id}>{v.name}</Link>
              <select value={c} onChange={(e) => set({ vstatus: { ...st, [v.id]: e.target.value } })}>{COLS.map((x) => <option key={x}>{x}</option>)}</select></div>)}</Card>)}
        </div>}
    </div>
  )
}

export function Gallery() {
  const imgs = ['🌸', '💍', '👗', '🤵', '💐', '🎂', '📸', '🥂', '🏰', '🌅', '🎀', '🕊️']
  return <div className="page"><h1 style={{ fontSize: 28, marginBottom: 12 }}>Thư viện ý tưởng</h1><div className="grid2" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>{imgs.map((e, i) => <div key={i} className="card" style={{ fontSize: 56, textAlign: 'center', background: ['#fde7ea', '#fef3c7', '#e0f2fe', '#ede9fe'][i % 4] }}>{e}</div>)}</div></div>
}

export function Magazine() {
  return <div className="page"><h1 style={{ fontSize: 28, marginBottom: 12 }}>Tạp chí cưới</h1>{TIPS.map(([t, slug]) => <Link key={slug} to={'/blog/' + slug} className="card" style={{ display: 'block' }}><b>{t}</b></Link>)}</div>
}

const QUIZ = [['Phong cách tiệc?', ['Sang trọng', 'Ấm cúng', 'Hiện đại', 'Truyền thống']], ['Màu chủ đạo?', ['Hồng pastel', 'Trắng kem', 'Đỏ đô', 'Xanh sage']], ['Số khách?', ['Dưới 50', '50–150', '150–300', 'Trên 300']]]
export function Taste() {
  const { s, set } = useStore(); const [a, setA] = useState(s.taste || {})
  const pick = (q, v) => { const n = { ...a, [q]: v }; setA(n); set({ taste: n }) }
  return (
    <div className="page"><Back title="Gu thẩm mỹ" />
      {QUIZ.map(([q, opts]) => <Card key={q} title={q}><div className="chips">{opts.map((o) => <button key={o} className={'chip2' + (a[q] === o ? ' on' : '')} onClick={() => pick(q, o)}>{o}</button>)}</div></Card>)}
      {Object.keys(a).length === QUIZ.length && <Card title="Gu của anh chị"><p>{Object.values(a).join(' · ')}</p><Link to="/explore" className="btn sm">Xem gợi ý phù hợp</Link></Card>}
    </div>
  )
}

export function Wrapped() {
  const { s } = useStore()
  const done = Object.values(s.done).filter(Boolean).length
  const stats = [['Việc đã xong', done], ['Nhà cung cấp yêu thích', s.favs.length], ['Khách mời', s.guests.length], ['Điểm', s.points], ['Bài viết', (s.posts || []).length], ['Chuỗi điểm danh', s.streak]]
  return <div className="page"><Back title="Tổng kết hành trình" /><div className="stat" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>{stats.map(([l, v]) => <div key={l}><b>{v}</b>{l}</div>)}</div></div>
}

/* Wedding invitations */
const THEMES = [['Hồng pastel', '#fde7ea', '#d6243f'], ['Xanh sage', '#e4efe4', '#3f6b4a'], ['Vàng kem', '#fdf3dc', '#a16207'], ['Xanh navy', '#e0e7f5', '#1e3a8a']]
export function Invitations() {
  const { s, set } = useStore(); const nav = useNavigate()
  const list = s.invites || []
  const create = (i) => { const id = Date.now(); set({ invites: [...list, { id, theme: i, groom: '', bride: '', date: s.weddingDate, place: '', msg: 'Trân trọng kính mời bạn đến dự lễ cưới của chúng tôi.' }] }); nav('/invitation/' + id + '/edit') }
  return (
    <div className="page"><h1 style={{ fontSize: 28, marginBottom: 6 }}>Thiệp cưới online</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 12 }}>Chọn mẫu để bắt đầu.</p>
      <div className="grid2" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>{THEMES.map(([n, bg, fg], i) => <button key={n} className="card" style={{ background: bg, color: fg, cursor: 'pointer', textAlign: 'center' }} onClick={() => create(i)}><div style={{ fontSize: 40 }}>💌</div><b>{n}</b></button>)}</div>
      <h3 style={{ margin: '16px 0 8px' }}>Thiệp của tôi</h3>
      {list.length === 0 ? <Empty title="Chưa có thiệp" text="Chọn một mẫu ở trên." /> : list.map((x) => <div key={x.id} className="deal"><b style={{ flex: 1 }}>{x.groom || '...'} & {x.bride || '...'}</b><Link to={'/invitation/' + x.id + '/edit'} className="btn sm">Sửa</Link> <Link to={'/invitation/' + x.id + '/mobile'} className="btn sm">Xem</Link></div>)}
    </div>
  )
}
function InvCard({ x }) {
  const [, bg, fg] = THEMES[x.theme] || THEMES[0]
  return (
    <div style={{ background: bg, color: fg, borderRadius: 18, padding: 32, textAlign: 'center', maxWidth: 380, margin: '0 auto' }}>
      <div style={{ fontSize: 44 }}>💌</div><p>Thiệp cưới</p>
      <h1 style={{ margin: '8px 0' }}>{x.groom || 'Chú rể'} & {x.bride || 'Cô dâu'}</h1>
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
        {[['groom', 'Tên chú rể'], ['bride', 'Tên cô dâu'], ['place', 'Địa điểm']].map(([k, l]) => <label key={k} className="field">{l}<input value={x[k]} onChange={(e) => up({ [k]: e.target.value })} /></label>)}
        <label className="field">Ngày cưới<input type="date" value={x.date} onChange={(e) => up({ date: e.target.value })} /></label>
        <label className="field">Lời mời<textarea rows="3" value={x.msg} onChange={(e) => up({ msg: e.target.value })} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
        <label className="field">Mẫu<select value={x.theme} onChange={(e) => up({ theme: +e.target.value })}>{THEMES.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <Link to={'/invitation/' + x.id + '/rsvp'} className="btn sm">Phản hồi của khách</Link>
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
    <div className="page"><Back title="Phản hồi của khách" />
      <Card><div style={{ display: 'flex', gap: 8 }}><input className="field" style={{ margin: 0 }} aria-label="Tên khách xác nhận tham dự" placeholder="Tên khách xác nhận tham dự" value={n} onChange={(e) => setN(e.target.value)} />
        <button className="btn sm" onClick={() => { if (n) { set((p) => ({ guests: [...p.guests, { n, side: 'Chung', ok: true }] })); setN('') } }}>Thêm</button></div>
        <p style={{ color: 'var(--mut)', marginTop: 8 }}>{s.guests.filter((g) => g.ok).length} khách đã xác nhận · <Link to="/guests">Danh sách khách mời</Link></p></Card>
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
  'ung-dung-ai-len-ke-hoach-cuoi': ['Ứng dụng AI lên kế hoạch cưới', 'Hỏi Hoa trả lời nhanh về chi phí, thứ tự và thủ tục.', ['Trả lời theo thông tin bạn nhập', 'Không giới hạn số lần hỏi'], '/hoa', 'Hỏi Hoa'],
  'ung-dung-checklist-chuan-bi-cuoi': ['Ứng dụng checklist chuẩn bị cưới', 'Checklist theo giai đoạn, thêm việc riêng, xem lịch âm.', ['5 giai đoạn', 'Việc quan trọng được đánh dấu'], '/prep', 'Mở checklist'],
  'ung-dung-chuan-bi-cuoi': ['Ứng dụng chuẩn bị cưới', 'Mọi công cụ chuẩn bị cưới trong một ứng dụng.', ['Checklist, ngân sách, khách mời', 'Khám phá nhà cung cấp'], '/', 'Bắt đầu'],
  'ung-dung-quan-ly-ngan-sach-cuoi': ['Ứng dụng quản lý ngân sách cưới', 'Chia ngân sách theo hạng mục và theo dõi thực chi.', ['Gợi ý % cho từng hạng mục', 'Báo cáo phân tích'], '/budget', 'Mở ngân sách'],
  'ung-dung-so-sanh-nha-hang-tiec-cuoi': ['So sánh nhà hàng tiệc cưới', 'Đặt cạnh nhau giá, khu vực, đánh giá.', ['Lưu tối đa nhà hàng yêu thích', 'Bảng so sánh'], '/compare', 'So sánh'],
  'ung-dung-chia-se-lich-trinh-cap-doi': ['Chia sẻ lịch trình cặp đôi', 'Cùng quản lý lịch, ngân sách và nhật ký.', ['Mã mời bạn đời', 'Nhật ký chung'], '/me', 'Kết nối bạn đời'],
  'ung-dung-chuan-bi-chup-anh-vay-trang-diem': ['Chuẩn bị chụp ảnh, váy, trang điểm', 'Lên lịch trình ngày chụp và thử trước bằng AI Studio.', ['Lịch trình ngày chụp', 'Thử váy và trang điểm'], '/ai-studio', 'Mở AI Studio'],
  beta: ['Bản thử nghiệm', 'Các tính năng mới đang thử nghiệm.', ['Game ghép hoa', 'Thiệp cưới online'], '/merge-game', 'Chơi thử'],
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

export function DealDetail() {
  const i = +location.pathname.split('/').pop(); const d = DEALS[i] || DEALS[0]
  return <div className="page"><Back title="Ưu đãi" /><Card title={d.t}><p>{d.d}</p></Card></div>
}
export function TagSearch() {
  const tag = decodeURIComponent(location.pathname.split('/').pop())
  return <div className="page"><Back title={'#' + tag} /><Empty title={'Chưa có nội dung cho #' + tag} text="Thử tìm trong Khám phá." /></div>
}
