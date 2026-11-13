import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useStore } from '../store.jsx'
import { readRaw, writeRaw } from '../storage.js'
import { daysTo } from '../data.js'
import BackupCard from './Backup.jsx'

const SECTIONS = [
  ['Chuẩn bị cưới', [
    ['Sửa thông tin cưới', 'Đổi ngày dự kiến, khu vực, giai đoạn chuẩn bị', '#info'],
    ['Lịch cưới', 'Đặt ngày cưới và quản lý lịch', '/prep'],
    ['Tài liệu chuẩn bị cưới', 'Báo cáo ngân sách, lịch trình, kịch bản MC, mẫu tin nhắn', '/documents'],
    ['Câu hỏi đã gửi', 'Xem câu hỏi và yêu cầu đặt chỗ đã gửi', '/quote'],
  ]],
  ['Tài khoản', [
    ['Thông tin cá nhân', 'Quản lý hồ sơ và tài khoản', '/profile'],
    ['Hộp thư', 'Trao đổi email với nhà cung cấp qua Gmail', '/mail'],
    ['Chuyển sang tài khoản doanh nghiệp', 'Đăng ký làm nhà cung cấp cưới', '/business'],
    ['Cài đặt thông báo', 'Quản lý thông báo đẩy', '/notifications'],
    ['Danh sách chặn', 'Quản lý người dùng đã chặn', '/settings/blocked'],
    ['Cài đặt', 'Giao diện sáng tối, ngôn ngữ', '/settings'],
    ['Cách Plan Cưới dùng dữ liệu', 'Dữ liệu thu thập, mục đích sử dụng, thời gian lưu', '/privacy'],
  ]],
  ['Nội dung đã tạo', [
    ['Thiệp cưới online', 'Chọn mẫu thiệp cưới cùng ZenLove', '/thiep-cuoi'],
    ['Mô phỏng váy cưới', 'Kết quả thử váy cưới tại nhà', '/ai-studio/dress-tour'],
    ['Mô phỏng trang điểm', 'Kết quả thử trang điểm hợp gương mặt', '/ai-studio/makeup-room'],
    ['Tư vấn cưới', 'Bảng màu cá nhân, tóc, trang điểm, váy cưới', '/ai-studio/consulting'],
    ['Xem trước kiểu tóc mới', 'Kết quả thử kiểu tóc và màu tóc', '/ai-studio/hair-room'],
  ]],
  ['Hỗ trợ khách hàng', [
    ['Hướng dẫn sử dụng', 'Khám phá, hỏi đáp, ưu đãi, AI, thiệp cưới', '/help'],
    ['Chatbot hỗ trợ', 'Giải đáp ngay, cần thì nối nhân viên', '/hoa'],
    ['Liên hệ hỗ trợ', 'Gửi câu hỏi cho bộ phận hỗ trợ', '/contact'],
    ['Câu hỏi thường gặp', 'Các thắc mắc phổ biến', '/faq'],
  ]],
]

export default function Me() {
  const { s, set } = useStore()
  const [edit, setEdit] = useState(false)
  const [code, setCode] = useState('')
  const [linked, setLinked] = useState(() => readRaw('pc-partner') || '')
  const link = () => { if (code.trim()) { writeRaw('pc-partner', code.trim()); setLinked(code.trim()); setCode('') } }
  const stats = [
    ['Yêu thích', s.favs.length, '/favorites'], ['Điểm', s.points.toLocaleString('vi-VN'), '/points'], ['Mã giảm giá', 0, '/coupons'],
    ['Báo giá', 0, '/quote'], ['Bảng nhà cung cấp', Object.keys(s.picks).length, '/quote'], ['Thành phẩm', 0, '/ai-studio/my-results'], ['Hộp thư', '-', '/mail'],
  ]
  const left = s.weddingDate ? daysTo(s.weddingDate) : null
  return (
    <div className="page">
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>Của tôi</h1>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div className="circ" style={{ width: 54, height: 54, fontSize: 22 }}>{(s.name || 'K')[0].toUpperCase()}</div>
        <div style={{ flex: 1 }}><b style={{ fontSize: 18 }}>{s.name || 'Khách'}</b><p style={{ color: 'var(--mut)' }}>Dữ liệu lưu trên thiết bị này</p></div>
        <button className="btn sm" onClick={() => setEdit(true)}>Nhập thông tin cưới</button>
      </div>

      <div className="stat" style={{ gridTemplateColumns: 'repeat(4, 1fr)', margin: '12px 0' }}>
        {stats.map(([l, v, to]) => <Link key={l} to={to}><b>{v}</b>{l}</Link>)}
      </div>

      <div className="card">
        {left !== null && left >= 0
          ? <><h3>Còn {left} ngày đến ngày cưới</h3><p style={{ color: 'var(--mut)' }}>{new Date(s.weddingDate).toLocaleDateString('vi-VN')}</p></>
          : <><h3>Đặt ngày cưới</h3><p style={{ color: 'var(--mut)' }}>Hoa sẽ đếm ngược và chuẩn bị lịch riêng cho anh chị</p></>}
        <button className="btn sm" style={{ marginTop: 8 }} onClick={() => setEdit(true)}>Thiết lập</button>
      </div>

      <div className="card">
        <h3>Cùng bạn đời chuẩn bị</h3>
        <p style={{ color: 'var(--mut)' }}>Cùng quản lý lịch, ngân sách, nhật ký</p>
        <Link to="/prep" className="row">Chia sẻ lịch <ChevronRight size={16} /></Link>
        <Link to="/budget" className="row">Quản lý chia sẻ chi phí <ChevronRight size={16} /></Link>
        <Link to="/couple-diary" className="row">Nhật ký chung <ChevronRight size={16} /></Link>
        {linked
          ? <p style={{ marginTop: 8 }}>Đã nhập mã mời: <b>{linked}</b></p>
          : <>
              <button className="btn sm" style={{ margin: '8px 8px 8px 0' }} onClick={() => setLinked('M' + Math.random().toString(36).slice(2, 8).toUpperCase())}>Tạo mã mời và chia sẻ</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="field" style={{ margin: 0 }} aria-label="Bạn đời đã gửi mã? Nhập mã" placeholder="Bạn đời đã gửi mã? Nhập mã" value={code} onChange={(e) => setCode(e.target.value)} />
                <button className="btn sm" onClick={link}>Nhập</button>
              </div>
            </>}
      </div>


      <div className="card">
        <h3>Thông tin thêm</h3>
        <p style={{ color: 'var(--mut)', marginBottom: 8 }}>Mang thai, tái hôn, tự tổ chức… Chọn mục phù hợp để nhận hướng dẫn sát hơn</p>
        <div className="chips">
          {['Mang thai', 'Tái hôn', 'Tự tổ chức', 'Cưới ở quê', 'Cưới ở nước ngoài'].map((c) => {
            const on = (s.tags || []).includes(c)
            return <button key={c} className={'chip2' + (on ? ' on' : '')} onClick={() => set({ tags: on ? s.tags.filter((x) => x !== c) : [...(s.tags || []), c] })}>{c}</button>
          })}
        </div>
      </div>

      {edit && (
        <div className="card" id="info">
          <h3>Sửa thông tin cưới</h3>
          <label className="field">Tên<input value={s.name} onChange={(e) => set({ name: e.target.value })} placeholder="Tên của anh chị" /></label>
          <label className="field">Ngày cưới dự kiến<input type="date" value={s.weddingDate} onChange={(e) => set({ weddingDate: e.target.value })} /></label>
          <label className="field">Khu vực
            <select value={s.region} onChange={(e) => set({ region: e.target.value })}>
              {['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'Tỉnh khác'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="field">Ngân sách dự kiến (đồng)<input type="number" min="0" value={s.budget || ''} onChange={(e) => set({ budget: +e.target.value })} /></label>
          <button className="btn sm" onClick={() => setEdit(false)}>Xong</button>
        </div>
      )}

      {SECTIONS.map(([title, items]) => (
        <div key={title} className="card">
          <h3>{title}</h3>
          {items.map(([t, d, to]) => to === '#info'
            ? <a key={t} href="#info" className="row" onClick={(e) => { e.preventDefault(); setEdit(true) }}><span><b>{t}</b><br /><small>{d}</small></span><ChevronRight size={16} /></a>
            : <Link key={t} to={to} className="row"><span><b>{t}</b><br /><small>{d}</small></span><ChevronRight size={16} /></Link>)}
        </div>
      ))}

      <BackupCard />
      <p style={{ color: 'var(--mut)', textAlign: 'center' }}>Phiên bản 2.2.0 · © 2026 Plan Cưới</p>
    </div>
  )
}
