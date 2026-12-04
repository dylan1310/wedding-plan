import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useStore } from '../store.jsx'
import { VENDORS, EXPLORE_CATS } from '../data.js'
import { useUi } from '../ui.jsx'

// Page title. Back lives in the top bar (one Back for the whole app).
const Back = ({ title }) => <h1 className="ptitle">{title}</h1>
const Empty = ({ title, text, to, cta }) => (
  <div className="card" style={{ textAlign: 'center', padding: 32 }}>
    <h3>{title}</h3><p style={{ color: 'var(--mut)', margin: '6px 0 14px' }}>{text}</p>
    {to && <Link to={to} className="btn sm">{cta}</Link>}
  </div>
)

export function Settings() {
  return (
    <div className="page">
      <Back title="Cài đặt" />
      <div className="card">
        <h3>Dữ liệu của hai bạn</h3>
        <p className="muted" style={{ marginBottom: 8 }}>Plan Cưới không có tài khoản hay máy chủ. Kế hoạch chỉ lưu trên thiết bị này; hãy xuất bản sao lưu định kỳ.</p>
        <Link to="/me#backup" className="row">Sao lưu và khôi phục</Link>
        <Link to="/account-deletion" className="row" style={{ color: 'var(--danger)' }}>Xoá toàn bộ dữ liệu</Link>
      </div>
      <p className="muted" style={{ textAlign: 'center', fontSize: 14 }}>Phiên bản 2.2.0</p>
    </div>
  )
}

export function Quote() {
  const { s } = useStore()
  const qs = s.quotes || []
  return (
    <div className="page">
      <Back title="Danh sách hỏi giá" />
      <p className="muted" style={{ marginBottom: 12 }}>Những nhà cung cấp hai bạn định hỏi giá. Plan Cưới không gửi yêu cầu đi — hai bạn tự liên hệ, có thể soạn tin nhắn ở mục Tài liệu.</p>
      {qs.length === 0
        ? <Empty title="Chưa có nhà cung cấp nào" text="Mở một nhà cung cấp và bấm Thêm vào danh sách hỏi giá." to="/explore" cta="Xem nhà cung cấp" />
        : <div className="card">{qs.map((q) => <Link key={q.id} to={'/vendor/' + q.id} className="row"><span><b>{q.name}</b><br /><small>{q.date}</small></span></Link>)}<Link to="/documents" className="btn sm secondary" style={{ marginTop: 10 }}>Soạn tin nhắn hỏi giá</Link></div>}
      <Link to="/board" className="btn sm secondary" style={{ marginTop: 10 }}>Bảng theo dõi nhà cung cấp</Link>
    </div>
  )
}
const CAT_LABEL = Object.fromEntries(EXPLORE_CATS.map(([k, l]) => [k, l]))
export function Favorites() {
  const { s, set } = useStore()
  const { toast } = useUi()
  const favs = VENDORS.filter((v) => s.favs.includes(v.id))
  const remove = (v) => {
    const i = s.favs.indexOf(v.id)
    set((p) => ({ favs: p.favs.filter((x) => x !== v.id) }))
    toast('Đã bỏ ' + v.name + ' khỏi yêu thích', { action: { label: 'Hoàn tác', run: () => set((p) => (p.favs.includes(v.id) ? {} : { favs: [...p.favs.slice(0, i), v.id, ...p.favs.slice(i)] })) } })
  }
  return (
    <div className="page">
      <Back title="Danh sách yêu thích" />
      {favs.length > 0
        ? favs.map((v) => (
          <div key={v.id} className="deal">
            <Link to={'/vendor/' + v.id} style={{ flex: 1, minWidth: 0 }}><b>{v.name}</b><br /><small className="muted">{CAT_LABEL[v.type]} · {v.area}</small></Link>
            <button className="iconbtn" aria-label={'Bỏ yêu thích ' + v.name} onClick={() => remove(v)}><Heart size={18} fill="var(--brand)" stroke="var(--brand)" /></button>
          </div>))
        : <Empty title="Chưa có mục yêu thích" text="Nhấn nút tim ở trang Khám phá để lưu nhà cung cấp hai bạn thích." to="/explore" cta="Khám phá nhà cung cấp" />}
    </div>
  )
}

