import { Link } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'

export function NotFound() {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 40 }}>
      <span className="nf-ic" aria-hidden="true"><MapPinOff size={28} /></span>
      <p className="muted" style={{ margin: '12px 0 0', fontSize: 14 }}>Lỗi 404</p>
      <h2 style={{ margin: '4px 0 6px' }}>Không có trang này</h2>
      <p style={{ color: 'var(--mut)', marginBottom: 20 }}>Đường dẫn có thể đã thay đổi hoặc trang đã bị xoá.</p>
      <Link to="/" className="btn sm">Về trang chủ</Link>
      <p style={{ margin: '28px 0 12px', fontWeight: 600 }}>Có thể hai bạn đang tìm</p>
      <div className="chips" style={{ justifyContent: 'center' }}>
        {[['Tiệc cưới', '/tiec-cuoi'], ['Ngân sách', '/budget'], ['Khách mời', '/guests'], ['Chuẩn bị', '/prep']].map(([l, to]) => <Link key={to} to={to} className="chip2">{l}</Link>)}
      </div>
    </div>
  )
}

