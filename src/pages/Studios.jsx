// So sánh giá và gói chụp pre-wedding của các studio trong cẩm nang Canva (dữ liệu: src/studios.js).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { fmt } from '../data.js'
import { ALL_PACKAGES, PREWEDDING_GUIDE, PKG_KINDS, STUDIO_QUESTIONS } from '../studios.js'

const BUDGETS = [['', 'Mọi mức giá'], [10e6, 'Đến 10 triệu'], [15e6, 'Đến 15 triệu'], [20e6, 'Đến 20 triệu']]
const SORTS = [['asc', 'Giá thấp đến cao'], ['desc', 'Giá cao đến thấp'], ['studio', 'Theo studio']]

export function Price({ k }) {
  return <span style={{ whiteSpace: 'nowrap' }}><b>{fmt(k.price)}</b>{k.was && <><br /><s className="muted" style={{ fontSize: 13 }} aria-label={'Giá gốc ' + fmt(k.was)}>{fmt(k.was)}</s></>}</span>
}

export function PackageTable({ rows, showStudio = true, testid = 'pkg-row' }) {
  const th = { textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line, #e5e5e5)', fontSize: 13 }
  const td = { padding: '8px', borderBottom: '1px solid var(--line, #eee)', verticalAlign: 'top', fontSize: 14 }
  return (
    <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: showStudio ? 560 : 420 }}>
        <thead><tr>{showStudio && <th style={th}>Studio</th>}<th style={th}>Gói</th><th style={th}>Giá</th><th style={th}>Gồm</th></tr></thead>
        <tbody>{rows.map((k) => (
          <tr key={k.key || k.name} data-testid={testid}>
            {showStudio && <td style={td}><Link to={'/vendor/' + k.studio.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{k.studio.photos?.[0] && <img src={k.studio.photos[0]} alt="" loading="lazy" width="44" height="44" style={{ objectFit: 'cover', borderRadius: 6, flex: 'none' }} />}<span>{k.studio.name}</span></Link></td>}
            <td style={td}>{k.name}<br /><span className="muted" style={{ fontSize: 12 }}>{PKG_KINDS[k.kind]}</span></td>
            <td style={td}><Price k={k} /></td>
            <td style={{ ...td, minWidth: 180 }}>{k.incl || <span className="muted">Hỏi studio</span>}</td>
          </tr>))}</tbody>
      </table>
    </div>
  )
}

export function SourceNote() {
  return <p className="muted" data-testid="studio-price-note" style={{ fontSize: 14, margin: '8px 0' }}>Giá chép từ bảng giá các studio trong cẩm nang <a className="link" href={PREWEDDING_GUIDE.url} target="_blank" rel="noopener noreferrer">{PREWEDDING_GUIDE.title}</a> của {PREWEDDING_GUIDE.author}, lúc làm cẩm nang. Plan Cưới chưa xác minh, giá có thể đã đổi: hỏi lại studio trước khi chốt.</p>
}

export default function Studios() {
  const { s } = useStore()
  const st = s.vstatus || {}
  const [kind, setKind] = useState('')
  const [max, setMax] = useState('')
  const [sort, setSort] = useState('asc')
  const [hideNo, setHideNo] = useState(false)
  const [all, setAll] = useState(false) // 25 studio, hơn 70 gói: mặc định hiện 15 gói đầu để trang không dài 11.000px
  const LIMIT = 15
  let rows = ALL_PACKAGES.filter((k) => (!kind || k.kind === kind) && (!max || k.price <= +max) && !(hideNo && st[k.studio.id] === 'Không chọn'))
  rows = [...rows].sort((a, b) => sort === 'studio' ? a.studio.id - b.studio.id || a.price - b.price : sort === 'desc' ? b.price - a.price : a.price - b.price)
  const count = (c) => ALL_PACKAGES.filter((k) => k.kind === c).length
  return (
    <div className="page">
      <h1 className="ptitle">So sánh giá studio pre-wedding</h1>
      <SourceNote />
      <div className="chips" style={{ marginBottom: 8 }} role="group" aria-label="Loại gói">
        <button className={'chip2' + (!kind ? ' on' : '')} aria-pressed={!kind} onClick={() => setKind('')}>Tất cả ({ALL_PACKAGES.length})</button>
        {Object.entries(PKG_KINDS).map(([c, n]) => <button key={c} className={'chip2' + (kind === c ? ' on' : '')} aria-pressed={kind === c} onClick={() => setKind(c)}>{n} ({count(c)})</button>)}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
        <select className="sel" aria-label="Mức giá" value={max} onChange={(e) => setMax(e.target.value)}>{BUDGETS.map(([v, n]) => <option key={n} value={v}>{n}</option>)}</select>
        <select className="sel" aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
        <label className="checkline"><input type="checkbox" checked={hideNo} onChange={(e) => setHideNo(e.target.checked)} /> Ẩn studio đã đánh dấu Không chọn</label>
      </div>
      <p className="muted" data-testid="pkg-count" style={{ fontSize: 14 }}>{rows.length} gói</p>
      {rows.length === 0 ? <div className="card"><b>Không có gói nào khớp</b><p className="muted">Nới mức giá hoặc chọn Tất cả.</p></div> :
        <div className="card"><PackageTable rows={all ? rows : rows.slice(0, LIMIT)} />
          {!all && rows.length > LIMIT && <button className="btn sm secondary" style={{ marginTop: 10 }} onClick={() => setAll(true)}>Hiện tất cả {rows.length} gói</button>}</div>}
      <section className="card" aria-label="Câu hỏi trước khi chốt studio" style={{ marginTop: 12 }}>
        <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>Hỏi gì trước khi chốt studio</h2>
        <ol style={{ paddingLeft: 20, margin: 0 }}>{STUDIO_QUESTIONS.map(([q, why]) => <li key={q} style={{ marginBottom: 6 }}><b>{q}</b><br /><span className="muted" style={{ fontSize: 14 }}>{why}</span></li>)}</ol>
      </section>
      <p style={{ marginTop: 12 }}><Link to="/board" className="link">Theo dõi trạng thái từng studio ở Bảng nhà cung cấp</Link></p>
    </div>
  )
}
