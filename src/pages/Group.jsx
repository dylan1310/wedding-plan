// Trang một nhóm nhà cung cấp (Tiệc cưới, Chụp ảnh, Trang phục & làm đẹp, Nhẫn & trang sức, Hoa & tráp, Wedding planner).
// Nhóm khai báo ở src/groups.js. Mỗi nhà cung cấp một thẻ với dải 5 ảnh; bấm vào để xem chi tiết ở /vendor/:id.
import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Heart, Scale, Check, Star } from 'lucide-react'
import { useStore } from '../store.jsx'
import { VENDORS, EXPLORE_CATS, fmt } from '../data.js'
import { CATEGORY_GUIDE } from '../insights.js'
import { GROUPS } from '../groups.js'
import { catIcon } from '../icons.js'

const LABEL = Object.fromEntries(EXPLORE_CATS.map(([k, l]) => [k, l]))

export function FavBadge({ v }) {
  if (!v.fav) return null
  return <span data-testid="fav-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: 'var(--brand-soft)', color: 'var(--brand-strong)' }}>
    <Star size={12} aria-hidden="true" fill="currentColor" /> Gợi ý
  </span>
}

function Guide({ type }) {
  const g = CATEGORY_GUIDE[type]
  if (!g || !(g.look || g.ask)) return null
  return (
    <div className="card" style={{ marginTop: 12 }} data-testid="group-guide">
      <h3>Khi chọn {LABEL[type].toLowerCase()}</h3>
      {g.range && <p style={{ fontSize: 14 }}>{g.range}</p>}
      {g.look && <><b style={{ fontSize: 14 }}>Nên xem kỹ</b><ul style={{ margin: '4px 0 8px', paddingLeft: 18, fontSize: 14 }}>{g.look.map((t) => <li key={t}>{t}</li>)}</ul></>}
      {g.ask && <><b style={{ fontSize: 14 }}>Nên hỏi</b><ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14 }}>{g.ask.map((t) => <li key={t}>{t}</li>)}</ul></>}
      {g.src?.length > 0 && <p className="muted" style={{ fontSize: 13, margin: '8px 0 0' }}>Nguồn: {g.src.map((x, i) => <span key={x.url}>{i > 0 && ' · '}<a className="link" href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a></span>)}</p>}
    </div>
  )
}

export default function Group() {
  const { pathname } = useLocation()
  const grp = GROUPS.find((g) => g.path === pathname.replace(/\/+$/, '')) || GROUPS[0]
  const [sp, setSp] = useSearchParams()
  const { s, set } = useStore()
  const want = sp.get('type')
  const type = grp.types.includes(want) ? want : grp.types.length === 1 ? grp.types[0] : ''
  const all = VENDORS.filter((v) => grp.types.includes(v.type))
  // Yêu thích của hai bạn lên đầu, còn lại giữ thứ tự đã research.
  const inType = all.filter((v) => !type || v.type === type)
  // Tìm, lọc đã lưu và sắp xếp: chỉ hiện khi danh sách đủ dài để cần (trên 6 mục).
  const [q, setQ] = useState('')
  const [saved, setSaved] = useState(false)
  const [sort, setSort] = useState('')
  const norm = (x) => (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
  const priced = inType.some((v) => v.priceFrom)
  const list = inType
    .filter((v) => !q.trim() || norm(v.name + ' ' + v.area).includes(norm(q.trim())))
    .filter((v) => !saved || s.favs.includes(v.id))
    .sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name, 'vi')
      : sort === 'price' ? (a, b) => (a.priceFrom ?? Infinity) - (b.priceFrom ?? Infinity)
      : (a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0))
  const savedN = inType.filter((v) => s.favs.includes(v.id)).length
  const tog = (k, id) => set((p) => ({ [k]: p[k].includes(id) ? p[k].filter((x) => x !== id) : (k === 'compare' ? [...p[k], id].slice(-3) : [...p[k], id]) }))
  const pick = (v) => set((p) => ({ picks: { ...p.picks, [v.type]: v.id } }))
  const choose = (k) => { const n = new URLSearchParams(sp); if (k) n.set('type', k); else n.delete('type'); setSp(n, { replace: true }) }

  return (
    <div className="page" data-testid="group-page">
      <h1 style={{ fontSize: 30 }}>{grp.label}</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 12 }}>{grp.intro} {all.length} nhà cung cấp. Bấm vào tên để xem đủ ảnh, liên hệ và nguồn.</p>

      {grp.types.length > 1 && <div className="chips" role="group" aria-label="Loại" style={{ marginBottom: 12 }} data-testid="group-chips">
        <button className={'pill' + (!type ? ' on' : '')} aria-pressed={!type} onClick={() => choose('')}>Tất cả ({all.length})</button>
        {grp.types.map((k) => { const I = catIcon(k); const n = all.filter((v) => v.type === k).length; return (
          <button key={k} className={'pill' + (type === k ? ' on' : '')} aria-pressed={type === k} onClick={() => choose(k)}><I size={15} aria-hidden="true" style={{ verticalAlign: -2 }} /> {LABEL[k]} ({n})</button>
        ) })}
      </div>}

      {s.compare.length > 1 && <Link to="/compare" className="btn sm" style={{ marginBottom: 12 }}>So sánh {s.compare.length} nhà cung cấp</Link>}
      {grp.types.includes('studio') && <p style={{ margin: '0 0 12px' }}><Link className="link" to="/so-sanh-studio">So sánh tất cả gói của các studio</Link></p>}

      {inType.length > 6 && <div className="group-tools" data-testid="group-tools">
        <label className="field"><span className="sr-only">Tìm theo tên hoặc khu vực</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc khu vực" /></label>
        <button className={'pill' + (saved ? ' on' : '')} aria-pressed={saved} onClick={() => setSaved(!saved)}><Heart size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Đã lưu ({savedN})</button>
        <label className="sr-only" htmlFor="group-sort">Sắp xếp</label>
        <select id="group-sort" aria-label="Sắp xếp" className="sel" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Gợi ý trước</option><option value="name">Tên A–Z</option>{priced && <option value="price">Giá thấp trước</option>}
        </select>
      </div>}
      <p className="muted group-hint">Tim: lưu lại để xem sau. <b>Chọn</b>: đánh dấu nhà cung cấp hai bạn đã chốt, mỗi loại một (đếm ở mục Đã chốt trong Của tôi).</p>
      {list.length === 0 && <div className="card" data-testid="group-none"><p style={{ margin: 0 }}>{saved && savedN === 0 ? 'Chưa lưu nhà cung cấp nào ở mục này. Nhấn nút tim trên từng thẻ để lưu lại xem sau.' : 'Không có nhà cung cấp khớp.'}</p><button className="btn sm secondary" style={{ marginTop: 8 }} onClick={() => { setQ(''); setSaved(false) }}>{saved && savedN === 0 ? 'Xem tất cả' : 'Xoá bộ lọc'}</button></div>}
      <div data-testid="group-list" style={{ display: 'grid', gap: 12 }}>
        {list.map((v) => {
          const on = s.favs.includes(v.id)
          return (
            <div key={v.id} className="card" data-testid="group-item">
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <Link to={'/vendor/' + v.id} className="gi-name">{v.name}</Link>
                <FavBadge v={v} />
                <span className="muted" style={{ fontSize: 14 }}>{grp.types.length > 1 ? LABEL[v.type] + ' · ' : ''}{v.area}</span>
                <button className="heart gi-heart" aria-label={'Lưu ' + v.name} aria-pressed={on} onClick={() => tog('favs', v.id)}>
                  <Heart size={16} fill={on ? 'var(--danger)' : 'none'} stroke={on ? 'var(--danger)' : 'currentColor'} />
                </button>
              </div>
              {v.photos?.length > 0 && <Link to={'/vendor/' + v.id} aria-label={'Xem ' + v.photos.length + ' ảnh của ' + v.name} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, margin: '8px 0' }}>
                {v.photos.slice(0, 5).map((p) => <img key={p} src={p} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 8, display: 'block' }} />)}
              </Link>}
              {v.about && <p style={{ margin: 0, fontSize: 14 }}>{v.about}</p>}
              {v.priceText && <p style={{ margin: '4px 0 0', fontSize: 14 }}><b>Giá:</b> {v.priceText}</p>}
              {v.priceFrom && <p style={{ margin: '4px 0 0', fontSize: 14 }}><b>Giá:</b> từ {fmt(v.priceFrom)} · {v.pkgs.length} gói</p>}
              <div className="chips" style={{ marginTop: 8 }}>
                <button className={'btn sm secondary' + (s.compare.includes(v.id) ? ' on' : '')} aria-pressed={s.compare.includes(v.id)} onClick={() => tog('compare', v.id)}><Scale size={13} aria-hidden="true" style={{ verticalAlign: -2 }} /> So sánh</button>
                <button className="btn sm secondary" aria-pressed={s.picks[v.type] === v.id} onClick={() => pick(v)}>
                  {s.picks[v.type] === v.id ? <><Check size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Đã chọn</> : 'Chọn'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
      {(type ? [type] : grp.types).map((k) => <Guide key={k} type={k} />)}
    </div>
  )
}
