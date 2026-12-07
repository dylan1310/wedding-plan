// Chi tiết một nhà cung cấp đã research (src/content/*.js): bộ ảnh, liên hệ, con số chính, nhà cung cấp cùng loại.
// Dùng trong VendorDetail (src/pages/Docs.jsx). Điểm mạnh, giá, nguồn nằm ở VendorInsight.
import { Link } from 'react-router-dom'
import { MapPin, Phone, Globe, MessageCircle } from 'lucide-react'
import { VENDORS } from '../data.js'
import { Gallery } from './StudioDetail.jsx'

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
const mapUrl = (v) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.name + ', ' + (v.address || v.area))

export default function ContentDetail({ v }) {
  const same = VENDORS.filter((x) => x.type === v.type && x.id !== v.id && x.photos?.length).slice(0, 6)
  const h2 = { fontSize: 18, margin: '20px 0 6px' }
  const row = { display: 'flex', gap: 8, alignItems: 'flex-start', margin: '4px 0' }
  return (
    <section aria-label="Ảnh và liên hệ" data-testid="content-detail">
      <figure style={{ margin: '8px 0 0' }} data-testid="vendor-photos">
        <Gallery list={v.photos} label={'Ảnh ' + v.name} testid="content-gallery" ratio="4 / 3" />
        <figcaption className="muted" style={{ fontSize: 13, marginTop: 4 }}>
          {v.photos.length} ảnh, chép từ <a className="link" href={v.website || v.fanpage} target="_blank" rel="noopener noreferrer">{host(v.website || v.fanpage)}</a> (nguồn chính thức của {v.name}). Bấm ảnh để xem lớn.
        </figcaption>
      </figure>

      <h2 style={h2}>Liên hệ</h2>
      <div data-testid="vendor-contact" className="vcontact" style={{ fontSize: 15 }}>
        {v.address && <p style={row}><MapPin size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} /><span>{v.address} · <a className="link" href={mapUrl(v)} target="_blank" rel="noopener noreferrer">Xem bản đồ</a></span></p>}
        {v.phone && <p style={row}><Phone size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} /><span>{v.phone.split('·').map((n, i) => <span key={n}>{i > 0 && ' · '}<a className="link" href={'tel:' + n.replace(/\D/g, '')}>{n.trim()}</a></span>)}</span></p>}
        {v.website && <p style={row}><Globe size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} /><a className="link" href={v.website} target="_blank" rel="noopener noreferrer">{host(v.website)}</a></p>}
        {v.fanpage && <p style={row}><MessageCircle size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} /><a className="link" href={v.fanpage} target="_blank" rel="noopener noreferrer" data-testid="vendor-link">Fanpage</a></p>}
      </div>

      {v.facts?.length > 0 && <>
        <h2 style={h2}>Thông tin chính</h2>
        <div data-testid="vendor-facts" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
          {v.facts.map((f) => <div key={f} style={{ background: 'var(--soft, #f3efe7)', borderRadius: 10, padding: '8px 12px', fontSize: 14 }}>{f}</div>)}
        </div>
      </>}

      {same.length > 0 && <>
        <h2 style={h2}>Cùng loại</h2>
        <div data-testid="similar-vendors" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
          {same.map((x) => <Link key={x.id} to={'/vendor/' + x.id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <img src={x.photos[0]} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 8, display: 'block' }} />
            <b style={{ fontSize: 14 }}>{x.name}</b><br /><span className="muted" style={{ fontSize: 13 }}>{x.area}</span>
          </Link>)}
        </div>
      </>}
    </section>
  )
}
