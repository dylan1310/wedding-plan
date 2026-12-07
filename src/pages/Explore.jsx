import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Heart, Scale, Search, SlidersHorizontal, Check } from 'lucide-react'
import { catIcon } from '../icons.js'
import { useStore } from '../store.jsx'
import { VENDORS, VENDOR_NOTE, EXPLORE_CATS, fmt } from '../data.js'
import { GROUPS } from '../groups.js'
import { FavBadge } from './Group.jsx'

const LABEL = Object.fromEntries(EXPLORE_CATS.map(([k, l]) => [k, l]))

export default function Explore() {
  const [sp, setSp] = useSearchParams()
  const { s, set } = useStore()
  const [filterOpen, setFilterOpen] = useState(false)
  const type = sp.get('type') || 'all'
  const q = (sp.get('q') || '').toLowerCase()
  const fav = sp.get('fav') === '1'
  const list = VENDORS.filter((v) => (type === 'all' || v.type === type) &&
    (!q || (v.name + v.area).toLowerCase().includes(q)) && (!fav || s.favs.includes(v.id)))
  const tog = (k, id) => set((p) => ({ [k]: p[k].includes(id) ? p[k].filter((x) => x !== id) : (k === 'compare' ? [...p[k], id].slice(-3) : [...p[k], id]) }))
  const upd = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }

  const Card = (v) => (
    <div className="vcard" key={v.id}>
      <Link to={'/vendor/' + v.id} tabIndex={-1} aria-hidden="true" title={'Xem chi tiết ' + v.name} style={{ display: 'block', color: 'inherit' }}>
        {v.photos?.length ? <div className="vimg" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}><img src={v.photos[0]} alt={'Ảnh ' + v.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 38%' }} /><span style={{ position: 'absolute', right: 6, bottom: 6, fontSize: 11, padding: '1px 6px', borderRadius: 6, background: 'rgba(0,0,0,.55)', color: '#fff' }}>{v.photos.length} ảnh</span></div> :
          <div className="vimg" aria-hidden="true">{(() => { const I = catIcon(v.type); return <I size={36} strokeWidth={1.5} /> })()}</div>}
      </Link>
      <div className="vbody">
        <div className="m">{LABEL[v.type]} · {v.area}</div>
        <FavBadge v={v} />
        <Link className="t" to={'/vendor/' + v.id} title={'Xem chi tiết ' + v.name} style={{ color: 'inherit', textDecoration: 'none' }}>{v.name}</Link>
        {v.priceFrom && <div className="m" style={{ marginTop: 2 }}>Từ {fmt(v.priceFrom)} · {v.pkgs.length} gói</div>}
        {v.priceText && <div className="m" style={{ marginTop: 2 }}>{v.priceText}</div>}
        <div className="vact">
          <button className={'btn' + (s.compare.includes(v.id) ? ' on' : '')} onClick={() => tog('compare', v.id)}><Scale size={13} style={{ verticalAlign: -2 }} /> So sánh</button>
          <button className="heart" aria-label="Yêu thích" aria-pressed={s.favs.includes(v.id)} onClick={() => tog('favs', v.id)}><Heart size={16} fill={s.favs.includes(v.id) ? 'var(--danger)' : 'none'} stroke={s.favs.includes(v.id) ? 'var(--danger)' : 'currentColor'} /></button>
        </div>
        <button className="btn sm" style={{ width: '100%', marginTop: 8, fontSize: 12 }} onClick={() => set((p) => ({ picks: { ...p.picks, [v.type]: v.id } }))}>
          {s.picks[v.type] === v.id ? <><Check size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Đã chọn</> : 'Chọn nhà cung cấp'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="page">
      <h1 style={{ fontSize: 30 }}>Nhà cung cấp</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 16 }}>{VENDORS.length} nhà cung cấp đã research cho hai bạn, chia theo 6 nhóm. Chọn nhóm hoặc tìm theo tên.</p>
        <div className="sbar" style={{ marginBottom: 16 }}>
          <label className="search" style={{ background: 'var(--surface)', border: '1px solid var(--line-ui)' }}>
            <Search size={18} aria-hidden="true" /><input value={sp.get('q') || ''} onChange={(e) => upd('q', e.target.value)} placeholder="Tìm tên hoặc khu vực" aria-label="Tìm kiếm" />
          </label>
          <button className={'pill' + (filterOpen || fav ? ' on' : '')} aria-expanded={filterOpen} onClick={() => setFilterOpen(!filterOpen)}><SlidersHorizontal size={16} aria-hidden="true" /> Bộ lọc</button>
        </div>
        {filterOpen && (
          <div className="card" style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', gap: 8 }}><input type="checkbox" checked={fav} onChange={(e) => upd('fav', e.target.checked ? '1' : '')} /> Chỉ hiện nhà cung cấp đã lưu</label>
          </div>
        )}
        <nav className="ghub" aria-label="Nhóm nhà cung cấp" data-testid="group-hub" style={{ padding: 0, overflowX: 'visible' }}>
          {GROUPS.map((g) => { const I = catIcon(g.types[0]); const n = VENDORS.filter((v) => g.types.includes(v.type)).length; return (
            <Link key={g.path} to={g.path} className="gtile"><span className="ic" aria-hidden="true"><I size={24} /></span><span className="gt-txt"><b>{g.label}</b><small>{g.types.map((k) => LABEL[k]).join(', ')}</small></span><span className="gt-n" aria-label={n + ' nhà cung cấp'}>{n}</span></Link>
          ) })}
        </nav>
        {(q || fav || type !== 'all') ? <>
        <div style={{ margin: '16px 0 12px', display: 'flex', alignItems: 'center' }}>
          <b>{list.length.toLocaleString('vi-VN')} nhà cung cấp</b>
          {s.compare.length > 1 && <Link to="/compare" className="btn sm" style={{ marginLeft: 'auto' }}>So sánh {s.compare.length} nhà cung cấp</Link>}
        </div>
        {list.length === 0 && <div className="card">{fav && s.favs.length === 0 ? 'Chưa lưu nhà cung cấp nào. Nhấn nút tim trên thẻ nhà cung cấp để lưu.' : 'Không có nhà cung cấp nào khớp bộ lọc.'}</div>}
        <div className="vgrid">
          {list.slice(0, 4).map(Card)}
          {list.slice(4).map(Card)}
        </div>
        </> : <div className="card" role="note" data-testid="vendor-note" style={{ marginTop: 16 }}>
          <p>{VENDOR_NOTE}</p>
          <Link to="/board" className="btn sm secondary" style={{ marginTop: 8 }}>Thêm nhà cung cấp của hai bạn</Link>
        </div>}
    </div>
  )
}
