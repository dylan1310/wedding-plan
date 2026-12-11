// Phần chi tiết một studio pre-wedding: concept tham khảo, gói và giá, bảng giá gốc, câu hỏi nên hỏi.
// Dữ liệu: src/studios.js. Dùng trong VendorDetail (src/pages/Docs.jsx).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { fmt, VENDORS } from '../data.js'
import { PKG_KINDS, PREWEDDING_GUIDE, STUDIO_QUESTIONS } from '../studios.js'
import { Price, SourceNote } from './Studios.jsx'
import { useFocusTrap } from '../ui.jsx'

// Xem ảnh lớn: phím mũi tên để chuyển ảnh, Esc để đóng.
function Lightbox({ list, at, setAt, label }) {
  const n = list.length
  const ref = useRef(null)
  useFocusTrap(ref)
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') setAt(null)
      else if (e.key === 'ArrowRight') setAt((i) => (i + 1) % n)
      else if (e.key === 'ArrowLeft') setAt((i) => (i - 1 + n) % n)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [n, setAt])
  const btn = { background: 'rgba(255,255,255,.15)', color: '#fff', border: 0, borderRadius: 999, width: 44, height: 44, display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none' }
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={label} data-testid="lightbox" onClick={() => setAt(null)}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12 }}>
      {n > 1 && <button style={btn} aria-label="Ảnh trước" onClick={(e) => { e.stopPropagation(); setAt((at - 1 + n) % n) }}><ChevronLeft /></button>}
      <figure style={{ margin: 0, maxWidth: 'min(1000px, 100%)', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
        <img src={list[at]} alt={label + ' ' + (at + 1)} style={{ maxWidth: '100%', maxHeight: '84vh', objectFit: 'contain', borderRadius: 8, display: 'block', margin: '0 auto' }} />
        <figcaption style={{ color: '#ddd', fontSize: 14, marginTop: 6 }}>{at + 1} / {n}</figcaption>
      </figure>
      {n > 1 && <button style={btn} aria-label="Ảnh sau" onClick={(e) => { e.stopPropagation(); setAt((at + 1) % n) }}><ChevronRight /></button>}
      <button style={{ ...btn, position: 'absolute', top: 12, right: 12 }} aria-label="Đóng" data-autofocus onClick={() => setAt(null)}><X /></button>
    </div>
  )
}

export function Gallery({ list, label, testid, ratio, fit = 'cover' }) {
  const [at, setAt] = useState(null)
  return <>
    <div data-testid={testid} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
      {list.map((src, i) => <button key={src} onClick={() => setAt(i)} aria-label={'Xem lớn ' + label.toLowerCase() + ' ' + (i + 1)}
        style={{ padding: 0, border: 0, background: 'var(--soft, #f3efe7)', borderRadius: 8, overflow: 'hidden', cursor: 'zoom-in' }}>
        <img src={src} alt={label + ' ' + (i + 1)} loading="lazy" style={{ width: '100%', aspectRatio: ratio, objectFit: fit, display: 'block' }} />
      </button>)}
    </div>
    {at !== null && <Lightbox list={list} at={at} setAt={setAt} label={label} />}
  </>
}

// "a; b, c" -> ["a", "b", "c"]
const items = (s) => s.split(/[;,]\s*/).map((x) => x.trim()).filter(Boolean)

function PackageCards({ pkgs }) {
  const kinds = Object.keys(PKG_KINDS).filter((k) => pkgs.some((x) => x.kind === k))
  return kinds.map((k) => (
    <div key={k} style={{ marginTop: 10 }}>
      <h3 style={{ fontSize: 15, margin: '0 0 6px' }}>{PKG_KINDS[k]}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
        {pkgs.filter((x) => x.kind === k).sort((a, b) => a.price - b.price).map((x) => (
          <div key={x.name} data-testid="pkg-row" style={{ border: '1px solid var(--line, #e5e0d6)', borderRadius: 10, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
              <b style={{ fontSize: 15 }}>{x.name}</b><Price k={x} />
            </div>
            {x.was && <div style={{ fontSize: 12, color: 'var(--accent, #2f4a3a)', marginTop: 2 }}>Giảm {fmt(x.was - x.price)}</div>}
            {x.incl ? <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 14 }}>{items(x.incl).map((t) => <li key={t}>{t}</li>)}</ul>
              : <p className="muted" style={{ fontSize: 14, margin: '8px 0 0' }}>Chi tiết gói: xem bảng giá gốc bên dưới hoặc hỏi studio.</p>}
          </div>))}
      </div>
    </div>))
}

// Giá từ / đến / số gói: hiện một lần, ngay dưới tên studio (khối "Để dễ quyết định" không lặp lại giá).
export function StudioFacts({ v }) {
  const prices = v.pkgs.map((x) => x.price)
  return (
    <div data-testid="studio-facts" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, margin: '8px 0' }}>
        {[['Giá từ', fmt(Math.min(...prices))], ['Đến', fmt(Math.max(...prices))], ['Số gói', v.pkgs.length], ['Loại gói', [...new Set(v.pkgs.map((x) => PKG_KINDS[x.kind]))].join(', ')]].map(([k, val]) => (
          <div key={k} style={{ background: 'var(--soft, #f3efe7)', borderRadius: 10, padding: '8px 12px' }}><div className="muted" style={{ fontSize: 12 }}>{k}</div><b>{val}</b></div>))}
      </div>
  )
}

export default function StudioDetail({ v }) {
  const near = VENDORS.filter((x) => x.source === 'prewedding' && x.id !== v.id)
    .sort((a, b) => Math.abs(a.priceFrom - v.priceFrom) - Math.abs(b.priceFrom - v.priceFrom)).slice(0, 4)
  const h2 = { fontSize: 18, margin: '20px 0 6px' }
  return (
    <section aria-label="Chi tiết studio" data-testid="vendor-pkgs">
      {v.address && <p style={{ margin: '4px 0' }}>Địa chỉ: {v.address}</p>}
      {v.phone && <p style={{ margin: '4px 0' }}>Điện thoại: {v.phone.split('·').map((n, i) => <span key={n}>{i > 0 && ' · '}<a className="link" href={'tel:' + n.replace(/\D/g, '')}>{n.trim()}</a></span>)}</p>}
      {v.note && <p style={{ margin: '4px 0' }}>{v.note}</p>}

      {v.photos?.length > 0 && <>
        <h2 style={h2}>Concept tham khảo ({v.photos.length})</h2>
        <figure style={{ margin: 0 }} data-testid="vendor-photos">
          <Gallery list={v.photos} label={'Ảnh concept của ' + v.name} testid="concept-grid" ratio={v.photos.length === 1 ? 'auto' : '3 / 4'} />
          <figcaption className="muted" style={{ fontSize: 13, marginTop: 4 }}>Ảnh: {v.name} (<a className="link" href={v.link} target="_blank" rel="noopener noreferrer">fanpage</a>), qua cẩm nang của {PREWEDDING_GUIDE.author}. Bấm ảnh để xem lớn.</figcaption>
        </figure>
      </>}

      <h2 style={h2}>Gói chụp và giá ({v.pkgs.length})</h2>
      <PackageCards pkgs={v.pkgs} />
      <SourceNote />

      {v.sheets?.length > 0 && <>
        <h2 style={h2}>Bảng giá gốc ({v.sheets.length})</h2>
        <p className="muted" style={{ fontSize: 14, margin: '0 0 6px' }}>Ảnh bảng giá studio đăng, đủ chi tiết từng gói. Bấm để xem lớn.</p>
        <Gallery list={v.sheets} label={'Bảng giá của ' + v.name} testid="vendor-sheets" ratio="3 / 4" fit="contain" />
      </>}

      <h2 style={h2}>Nên hỏi studio trước khi chốt</h2>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>{STUDIO_QUESTIONS.map(([q]) => <li key={q}>{q}</li>)}</ul>

      <h2 style={h2}>Studio cùng tầm giá</h2>
      <div data-testid="similar-studios" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
        {near.map((x) => <Link key={x.id} to={'/vendor/' + x.id} style={{ textDecoration: 'none', color: 'inherit' }}>
          {x.photos?.[0] && <img src={x.photos[0]} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', objectPosition: '50% 38%', borderRadius: 8, display: 'block' }} />}
          <b style={{ fontSize: 14 }}>{x.name}</b><br /><span className="muted" style={{ fontSize: 13 }}>từ {fmt(x.priceFrom)}</span>
        </Link>)}
      </div>
      <p className="muted" style={{ fontSize: 14 }}>Nguồn: trang {v.page} của <a className="link" href={PREWEDDING_GUIDE.url} target="_blank" rel="noopener noreferrer">cẩm nang</a>. <Link className="link" to="/so-sanh-studio">So sánh tất cả gói của các studio</Link></p>
    </section>
  )
}
