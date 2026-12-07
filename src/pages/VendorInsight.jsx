// Khối "Để dễ quyết định": điểm mạnh, cần hỏi kỹ, giá tham khảo, concept, mặt bằng giá theo loại.
// Chỉ hiện thông tin có nguồn (kèm link) hoặc tính từ bảng giá thật; không có nguồn thì nói rõ.
import { insightFor } from '../insights.js'

const Src = ({ list }) => list.map((x, i) => <span key={x.url}>{i > 0 && ' · '}<a className="link" href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a></span>)

function List({ title, items, testid }) {
  if (!items.length) return null
  return <div data-testid={testid} style={{ background: 'var(--soft, #f3efe7)', borderRadius: 10, padding: '8px 12px' }}>
    <b style={{ fontSize: 14 }}>{title}</b>
    <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14 }}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
  </div>
}

export default function VendorInsight({ v }) {
  const n = insightFor(v)
  const g = n.guide || {}
  const h2 = { fontSize: 18, margin: '20px 0 6px' }
  const studio = n.kind === 'studio'
  return (
    <section aria-label="Thông tin để dễ quyết định" data-testid="vendor-insight">
      <h2 style={h2}>Để dễ quyết định</h2>
      {!studio && !n.found && <p data-testid="insight-missing" style={{ margin: '4px 0' }}>Chưa tìm được nguồn đáng tin về {v.name}. Hai bạn tự hỏi giá, xem đánh giá và ghé tận nơi trước khi chốt.</p>}
      {n.about && <p style={{ margin: '4px 0' }}>{n.about}</p>}
      {n.price && !studio && <p style={{ margin: '4px 0' }}><b>Giá tham khảo:</b> {n.price}</p>}
      {(n.pros.length > 0 || n.cons.length > 0) && <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8, margin: '8px 0 4px' }}>
          <List title="Điểm mạnh" items={n.pros} testid="insight-pros" />
          <List title="Cần hỏi kỹ" items={n.cons} testid="insight-cons" />
        </div>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>{studio
          ? 'Plan Cưới tự rút ra từ bảng giá trong cẩm nang, so với 25 studio khác. Không phải đánh giá chất lượng ảnh.'
          : 'Tóm tắt từ nhận xét công khai ở nguồn bên dưới, chưa được Plan Cưới kiểm chứng.'}</p>
      </>}
      {(n.concept || n.tags.length > 0) && <div data-testid="insight-concept" style={{ marginTop: 8 }}>
        <b style={{ fontSize: 14 }}>Concept tham khảo: </b>
        {n.tags.map((t) => <span key={t} className="tag" style={{ marginRight: 4 }}>{t}</span>)}
        {n.concept && <p style={{ margin: '4px 0 0', fontSize: 14 }}>{n.concept} <span className="muted">(Plan Cưới mô tả theo ảnh trong cẩm nang.)</span></p>}
      </div>}
      {n.src.length > 0 && <p className="muted" style={{ fontSize: 13, margin: '6px 0 0' }}>Nguồn: <Src list={n.src} /></p>}
      {(g.range || g.look) && <details data-testid="insight-guide" className="tipbox">
        <summary>Mẹo chung khi chọn loại này{g.range ? ': mặt bằng giá, nên xem, nên hỏi' : ': nên xem, nên hỏi'}</summary>
        {g.range && <p style={{ margin: '4px 0', fontSize: 14 }}><b>Mặt bằng giá chung:</b> {g.range} {g.src && <span className="muted">Nguồn: <Src list={g.src} /></span>}</p>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
          <List title="Nên xem kỹ" items={g.look || []} testid="insight-look" />
          {!studio && <List title="Nên hỏi" items={g.ask || []} testid="insight-ask" />}
        </div>
      </details>}
    </section>
  )
}
