import { Link } from 'react-router-dom'
import { TIPS } from '../data.js'

export function NotFound() {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 40 }}>
      <div style={{ fontSize: 90 }}>🌸</div>
      <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1 }}>4<span style={{ color: 'var(--red)' }}>0</span>4</div>
      <h2 style={{ margin: '14px 0 6px' }}>Rất tiếc, không tìm thấy trang này</h2>
      <p style={{ color: 'var(--mut)', marginBottom: 20 }}>Đường dẫn có thể đã thay đổi hoặc trang đã bị xoá.</p>
      <Link to="/" className="btn sm">Về trang chủ</Link>
      <p style={{ margin: '28px 0 12px', fontWeight: 600 }}>Có thể anh chị đang tìm</p>
      <div className="chips" style={{ justifyContent: 'center' }}>
        {[['Khám phá', '/explore'], ['Chuẩn bị', '/prep'], ['Hỏi Hoa', '/hoa'], ['Cẩm nang cưới', '/cam-nang']].map(([l, to]) => <Link key={to} to={to} className="chip2">{l}</Link>)}
      </div>
    </div>
  )
}

export function CamNang() {
  return (
    <div className="page">
      <h1 style={{ fontSize: 30, marginBottom: 16 }}>Cẩm nang cưới</h1>
      <div className="card">
        <h3>Công cụ xem ngày, tuổi</h3>
        <Link to="/kim-lau" className="row">Tính tuổi Kim Lâu khi cưới hỏi</Link>
        <Link to="/xem-tuoi-vo-chong" className="row">Xem tuổi vợ chồng có hợp nhau không</Link>
      </div>
      <div className="card">
        <h3>Bài viết</h3>
        {TIPS.map(([t, slug]) => <Link key={slug} to={'/blog/' + slug} className="row" style={{ fontWeight: 500 }}>{t}</Link>)}
      </div>
    </div>
  )
}

export function Article() {
  const slug = location.pathname.split('/').pop()
  const t = TIPS.find(([, s]) => s === slug)
  return (
    <div className="page">
      <div className="card">
        <div className="crumb"><Link to="/">Trang chủ</Link> › <Link to="/cam-nang">Cẩm nang cưới</Link></div>
        <h1 style={{ margin: '8px 0 12px' }}>{t ? t[0] : 'Bài viết'}</h1>
        <p style={{ color: 'var(--mut)' }}>Nội dung bài viết sẽ được bổ sung.</p>
      </div>
    </div>
  )
}

export const Stub = ({ title, text }) => (
  <div className="page"><div className="card"><h3>{title}</h3><p>{text || 'Tính năng này đang được phát triển.'}</p></div></div>
)
