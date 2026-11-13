import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Heart, Scale, Star, Search, SlidersHorizontal } from 'lucide-react'
import { useStore } from '../store.jsx'
import { VENDORS, EXPLORE_CATS } from '../data.js'

const GRAD = ['#fde2e4,#fad2e1', '#e2ece9,#bee1e6', '#fff1e6,#fde2e4', '#dfe7fd,#cddafd', '#f0efeb,#eddcd2', '#e9d8fd,#fbcfe8']
const ICON = Object.fromEntries(EXPLORE_CATS.map(([k, , e]) => [k, e]))
const LABEL = Object.fromEntries(EXPLORE_CATS.map(([k, l]) => [k, l]))

export default function Explore() {
  const [sp, setSp] = useSearchParams()
  const { s, set } = useStore()
  const [tab, setTab] = useState('vendors')
  const [minRating, setMinRating] = useState(0)
  const [filterOpen, setFilterOpen] = useState(false)
  const type = sp.get('type') || 'all'
  const q = (sp.get('q') || '').toLowerCase()
  const fav = sp.get('fav') === '1'
  const list = VENDORS.filter((v) => (type === 'all' || v.type === type) && v.rating >= minRating &&
    (!q || (v.name + v.area).toLowerCase().includes(q)) && (!fav || s.favs.includes(v.id)))
  const tog = (k, id) => set((p) => ({ [k]: p[k].includes(id) ? p[k].filter((x) => x !== id) : (k === 'compare' ? [...p[k], id].slice(-3) : [...p[k], id]) }))
  const upd = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }

  const Card = (v) => (
    <div className="vcard" key={v.id}>
      <div className="vimg" style={{ background: `linear-gradient(135deg,${GRAD[v.img % GRAD.length]})` }}>{ICON[v.type]}</div>
      <div className="vbody">
        <div className="m">{LABEL[v.type]} · {v.area}</div>
        <div className="t">{v.name}</div>
        <div><Star size={12} fill="#f59e0b" stroke="#f59e0b" /> <b>{v.rating.toFixed(1).replace('.', ',')}</b> <span className="m">({v.reviews} đánh giá)</span></div>
        <div className="m" style={{ marginTop: 2 }}>{v.price || 'Liên hệ để nhận báo giá'}</div>
        <div className="vact">
          <button className={'btn' + (s.compare.includes(v.id) ? ' on' : '')} onClick={() => tog('compare', v.id)}><Scale size={13} style={{ verticalAlign: -2 }} /> So sánh</button>
          <button className="heart" aria-label="Yêu thích" aria-pressed={s.favs.includes(v.id)} onClick={() => tog('favs', v.id)}><Heart size={16} fill={s.favs.includes(v.id) ? '#d6243f' : 'none'} stroke={s.favs.includes(v.id) ? '#d6243f' : 'currentColor'} /></button>
        </div>
        <button className="btn sm" style={{ width: '100%', marginTop: 8, fontSize: 12 }} onClick={() => set((p) => ({ picks: { ...p.picks, [v.type]: v.id } }))}>
          {s.picks[v.type] === v.id ? '✓ Đã chọn' : 'Chọn nhà cung cấp'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="page">
      <h1 style={{ fontSize: 30 }}>Khám phá</h1>
      <p style={{ color: '#52525b', marginBottom: 16 }}>Tìm nhà cung cấp cưới và kinh nghiệm thật</p>
      <div className="utabs">
        <button className={tab === 'vendors' ? 'on' : ''} onClick={() => setTab('vendors')}>Nhà cung cấp</button>
        <button className={tab === 'info' ? 'on' : ''} onClick={() => setTab('info')}>Thông tin · Review</button>
      </div>

      {tab === 'info' ? (
        <div className="card"><h3>Thông tin · Review</h3><p>Chưa có bài review nào. <Link className="link" to="/cam-nang">Xem Cẩm nang cưới</Link></p></div>
      ) : (<>
        <div className="card catrow">
          {EXPLORE_CATS.map(([k, l, e]) => (
            <button key={k} className={type === k ? 'on' : ''} onClick={() => upd('type', k === 'all' ? '' : k)}><span className="ic">{e}</span>{l}</button>
          ))}
        </div>
        <div className="sbar">
          <label className="search" style={{ background: '#fff', border: '1px solid var(--line)' }}>
            <Search size={18} /><input value={sp.get('q') || ''} onChange={(e) => upd('q', e.target.value)} placeholder="Tìm theo tên hoặc khu vực" />
          </label>
          <button className="pill" onClick={() => setFilterOpen(!filterOpen)}><SlidersHorizontal size={16} /> Bộ lọc</button>
        </div>
        {filterOpen && (
          <div className="card" style={{ marginTop: 12 }}>
            <label className="field">Đánh giá tối thiểu
              <select value={minRating} onChange={(e) => setMinRating(+e.target.value)}><option value={0}>Tất cả</option><option value={4.5}>Từ 4,5★</option><option value={4.8}>Từ 4,8★</option><option value={5}>5,0★</option></select>
            </label>
            <label style={{ display: 'flex', gap: 8 }}><input type="checkbox" checked={fav} onChange={(e) => upd('fav', e.target.checked ? '1' : '')} /> Chỉ hiện nhà cung cấp đã lưu</label>
          </div>
        )}
        <div style={{ margin: '16px 0 12px', display: 'flex', alignItems: 'center' }}>
          <b>{list.length.toLocaleString('vi-VN')} nhà cung cấp</b>
          {s.compare.length > 1 && <Link to="/compare" className="btn sm" style={{ marginLeft: 'auto' }}>So sánh {s.compare.length} nhà cung cấp</Link>}
        </div>
        {list.length === 0 && <div className="card">Không có kết quả phù hợp.</div>}
        <div className="vgrid">
          {list.slice(0, 4).map(Card)}
          {list.length > 4 && (
            <div className="banner">
              <span style={{ fontSize: 34 }}>🧧</span>
              <div><b>Nhận báo giá nhiều nơi cùng lúc</b><br /><small>Để lại nhu cầu, các nhà cung cấp phù hợp sẽ gửi báo giá</small></div>
              <button onClick={() => set((p) => ({ points: p.points }))}>Gửi nhu cầu</button>
            </div>
          )}
          {list.slice(4).map(Card)}
        </div>
      </>)}
    </div>
  )
}
