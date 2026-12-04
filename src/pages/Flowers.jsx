// Menu "Hoa cưới": các shop hoa cưới đã research, mỗi shop một dải ảnh mẫu, kèm điều nên hỏi.
// Dữ liệu: src/content/flowers.js. Chi tiết từng shop ở /vendor/:id.
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useStore } from '../store.jsx'
import { VENDORS } from '../data.js'
import { CATEGORY_GUIDE } from '../insights.js'

export default function Flowers() {
  const { s, set } = useStore()
  const list = VENDORS.filter((v) => v.type === 'flower')
  const g = CATEGORY_GUIDE.flower || {}
  const fav = (id) => set((p) => ({ favs: p.favs.includes(id) ? p.favs.filter((x) => x !== id) : [...p.favs, id] }))
  return (
    <div className="page">
      <h1 style={{ fontSize: 30 }}>Hoa cưới</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 16 }}>{list.length} shop hoa cưới ở TP.HCM đã research: hoa cầm tay cô dâu, hoa cài áo chú rể, hoa xe. Bấm vào shop để xem đủ ảnh, liên hệ và nguồn.</p>
      <div data-testid="flower-list" style={{ display: 'grid', gap: 12 }}>
        {list.map((v) => (
          <div key={v.id} className="card" data-testid="flower-shop">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <Link to={'/vendor/' + v.id} className="t" style={{ fontSize: 18, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}>{v.name}</Link>
              <span className="muted" style={{ fontSize: 14 }}>{v.area}</span>
              <button className="heart" style={{ marginLeft: 'auto' }} aria-label={'Yêu thích ' + v.name} aria-pressed={s.favs.includes(v.id)} onClick={() => fav(v.id)}>
                <Heart size={16} fill={s.favs.includes(v.id) ? 'var(--danger)' : 'none'} stroke={s.favs.includes(v.id) ? 'var(--danger)' : 'currentColor'} />
              </button>
            </div>
            <Link to={'/vendor/' + v.id} aria-label={'Xem ' + v.photos.length + ' ảnh của ' + v.name} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, margin: '8px 0' }}>
              {v.photos.slice(0, 5).map((p) => <img key={p} src={p} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 8, display: 'block' }} />)}
            </Link>
            <p style={{ margin: 0, fontSize: 14 }}>{v.about}</p>
            {v.priceText && <p style={{ margin: '4px 0 0', fontSize: 14 }}><b>Giá:</b> {v.priceText}</p>}
          </div>
        ))}
      </div>
      {(g.look || g.ask) && <div className="card" style={{ marginTop: 12 }} data-testid="flower-guide">
        <h3>Khi đặt hoa cưới</h3>
        {g.range && <p style={{ fontSize: 14 }}>{g.range}</p>}
        <b style={{ fontSize: 14 }}>Nên xem kỹ</b>
        <ul style={{ margin: '4px 0 8px', paddingLeft: 18, fontSize: 14 }}>{(g.look || []).map((t) => <li key={t}>{t}</li>)}</ul>
        <b style={{ fontSize: 14 }}>Nên hỏi</b>
        <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14 }}>{(g.ask || []).map((t) => <li key={t}>{t}</li>)}</ul>
      </div>}
    </div>
  )
}
