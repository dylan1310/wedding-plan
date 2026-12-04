import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Printer, Copy, BarChart3, Camera, Gem, Users, Flower2, HandCoins, Mic, HeartHandshake, MessageSquareText, Send } from 'lucide-react'
import { useUi } from '../ui.jsx'
import { useStore } from '../store.jsx'
import { BUDGET_ITEMS, VENDORS, VENDOR_NOTE, fmt } from '../data.js'
import { displayName } from '../couple.js'
import { PREWEDDING_GUIDE } from '../studios.js'
import { PackageTable, SourceNote } from './Studios.jsx'

const dateStr = (d) => (d ? new Date(d).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) : '[ngày cưới]')
const who = (s) => displayName(s.name)

const T = (rows) => ({ type: 'timeline', rows })
const L = (items) => ({ type: 'list', items })
const P = (text) => ({ type: 'p', text })

export const DOCS = [
  ['budget', 'Báo cáo phân tích ngân sách', BarChart3, (s) => {
    const spent = Object.values(s.spent).reduce((a, b) => a + (+b || 0), 0)
    const rows = BUDGET_ITEMS.map(([n, pct]) => {
      const plan = (s.budget * pct) / 100, real = +s.spent[n] || 0
      return [n, s.budget ? fmt(plan) : pct + '%', fmt(real), plan ? Math.round((real / plan) * 100) + '%' : '-', plan && real > plan ? 'Vượt' : real ? 'Trong mức' : 'Chưa chi']
    })
    const over = rows.filter((r) => r[4] === 'Vượt').map((r) => r[0])
    return [
      P(`Tổng ngân sách: ${fmt(s.budget)} · Đã chi: ${fmt(spent)} · Còn lại: ${fmt(Math.max(0, s.budget - spent))}`),
      { type: 'table', head: ['Hạng mục', 'Gợi ý', 'Thực chi', '% gợi ý', 'Tình trạng'], rows },
      P(over.length ? `Hạng mục vượt gợi ý: ${over.join(', ')}. Cân nhắc giảm ở hạng mục khác hoặc tăng ngân sách.` : 'Chưa có hạng mục nào vượt mức gợi ý.'),
      P(s.budget ? '' : 'Hai bạn chưa đặt tổng ngân sách. Vào Ngân sách để nhập, báo cáo sẽ tính lại.'),
    ]
  }],
  ['photo-day', 'Lịch trình ngày chụp ảnh', Camera, () => [T([['05:30', 'Thức dậy, ăn nhẹ'], ['06:00', 'Trang điểm, làm tóc'], ['08:00', 'Thay váy thứ nhất, chụp ngoại cảnh buổi sáng'], ['10:30', 'Nghỉ, ăn trưa nhẹ, dặm lại trang điểm'], ['12:00', 'Thay trang phục thứ hai, chụp trong nhà'], ['15:00', 'Chụp cảnh hoàng hôn'], ['17:30', 'Kết thúc, kiểm tra ảnh đã chụp']]), L(['Mang đủ giày, phụ kiện, nước uống', 'Báo studio sớm về concept và danh sách ảnh cần có', 'Dự phòng 30 phút cho thời tiết xấu'])]],
  ['wedding-day', 'Lịch trình ngày cưới', Gem, (s) => [P(`Ngày cưới: ${dateStr(s.weddingDate)}`), T([['05:00', 'Trang điểm, làm tóc'], ['07:00', 'Chuẩn bị mâm quả, kiểm tra lễ vật'], ['08:30', 'Đoàn đón tập trung, xuất phát'], ['09:30', 'Lễ rước'], ['10:30', 'Lễ gia tiên tại nhà gia đình thứ nhất'], ['11:30', 'Lễ gia tiên tại nhà gia đình thứ hai'], ['16:30', 'Đón khách tại nhà hàng, tiệc bắt đầu'], ['18:00', 'Cắt bánh, rót rượu, chào bàn'], ['20:30', 'Tiệc kết thúc, tiễn khách, thanh toán']])]],
  ['guest-schedule', 'Lịch trình cho khách mời', Users, (s) => [P(`Lịch dành cho khách mời của ${who(s)}`), T([['16:30', 'Đón khách, nhận quà mừng, ký sổ lưu bút'], ['17:30', 'Khách vào bàn theo sơ đồ'], ['18:00', 'Nghi thức khai tiệc'], ['18:30', 'Phục vụ món chính'], ['19:30', 'Chương trình văn nghệ, chụp ảnh cùng hai người'], ['20:30', 'Kết thúc, nhận quà cảm ơn']]), P('Địa điểm: [tên nhà hàng, địa chỉ]. Gửi xe: [hướng dẫn]. Liên hệ hỗ trợ: [số điện thoại].')]],
  ['bridesmaid', 'Cẩm nang cho phù dâu, phù rể', Flower2, () => [L(['Đến sớm hơn hai người 1 giờ', 'Giữ hoa cưới, giày, phụ kiện và điện thoại giúp hai người', 'Hỗ trợ chỉnh váy, chỉnh vest khi chụp ảnh', 'Điều phối nhóm bê tráp, xếp hàng đúng thứ tự', 'Mang sẵn khăn giấy, kim chỉ, nước uống', 'Quan sát khách già và trẻ nhỏ, giúp vào đúng bàn', 'Không uống quá nhiều trước nghi lễ'])]],
  ['cash-desk', 'Lưu ý cho bàn nhận tiền mừng', HandCoins, () => [L(['Cử 2 người đáng tin cậy, một người ghi sổ, một người giữ tiền', 'Ghi tên khách, số tiền và khách của gia đình bên nào ngay khi nhận', 'Dùng hộp có khóa, không để hộp rời bàn', 'Cuối tiệc đếm lại cùng 2 người và ký xác nhận', 'Giao tiền cho người được chỉ định, không giữ qua đêm ở nhà hàng', 'Chuẩn bị bút dự phòng và sổ lưu bút'])]],
  ['mc', 'Kịch bản cho MC dẫn tiệc', Mic, (s) => [P(`Hai người: ${who(s)} · ${dateStr(s.weddingDate)}`), T([['Mở đầu', 'Chào quan khách, giới thiệu hai họ'], ['Nghi thức', 'Mời hai người vào, tuyên bố khai tiệc'], ['Phát biểu', 'Đại diện hai gia đình phát biểu'], ['Cắt bánh', 'Cắt bánh, rót champagne, chúc rượu'], ['Chào bàn', 'Hai người đi chào bàn, MC giữ nhịp'], ['Văn nghệ', 'Tiết mục ca nhạc, trò chơi nhẹ'], ['Kết thúc', 'Cảm ơn quan khách, mời chụp ảnh lưu niệm']]), L(['Hỏi trước hai bên cách xưng hô và những điều kiêng kỵ', 'Chuẩn bị sẵn lời giới thiệu ngắn về hai người'])]],
  ['parents', 'Cẩm nang cho bố mẹ hai bên', HeartHandshake, () => [L(['Thống nhất danh sách khách và số bàn từ sớm', 'Chuẩn bị lễ vật theo phong tục từng vùng', 'Cử người thân trong họ đón khách và hướng dẫn gửi xe', 'Trang phục: áo dài hoặc vest, thống nhất màu với hai người', 'Giữ liên lạc với MC và quản lý nhà hàng', 'Lưu ý sức khỏe: nghỉ ngơi đủ trước ngày cưới'])]],
  ['message', 'Tin nhắn hướng dẫn khách mời', MessageSquareText, (s) => [P(`Kính mời anh/chị [tên khách] đến dự lễ cưới của ${who(s)} vào ${dateStr(s.weddingDate)}, tại [tên nhà hàng, địa chỉ]. Tiệc bắt đầu lúc 17:30, đón khách từ 16:30. Xin vui lòng phản hồi trước [ngày] để chúng tôi sắp xếp chỗ ngồi. Sự hiện diện của anh/chị là niềm vui của gia đình chúng tôi. Trân trọng cảm ơn!`)]],
  ['quote', 'Tin nhắn hỏi giá nhà cung cấp', Send, (s) => {
    const g = s.guests.length
    const tables = Math.max(1, Math.ceil((g || 100) / 10))
    return [P(`Kính gửi quý nhà cung cấp, chúng tôi là ${who(s)}, dự kiến tổ chức đám cưới vào ${dateStr(s.weddingDate)}${s.region ? ' tại ' + s.region : ''}.`),
      L([`Nhà hàng: khoảng ${tables} bàn (${g || '~100'} khách), ngân sách ${s.budget ? fmt((s.budget * 0.5) / tables) + '/bàn' : 'cần tư vấn'}`, `Studio ảnh cưới: ngân sách khoảng ${s.budget ? fmt(s.budget * 0.08) : 'cần tư vấn'}`, `Váy cưới, vest: ngân sách khoảng ${s.budget ? fmt(s.budget * 0.08) : 'cần tư vấn'}`, `Trang điểm: ngân sách khoảng ${s.budget ? fmt(s.budget * 0.03) : 'cần tư vấn'}`]),
      P('Xin vui lòng gửi báo giá chi tiết, các gói ưu đãi và lịch trống. Cảm ơn!')]
  }],
]

function Block({ b }) {
  if (b.type === 'p') return b.text ? <p style={{ margin: '8px 0' }}>{b.text}</p> : null
  if (b.type === 'list') return <ul style={{ margin: '8px 0 8px 20px' }}>{b.items.map((i) => <li key={i} style={{ margin: '4px 0' }}>{i}</li>)}</ul>
  if (b.type === 'timeline') return <table className="tbl"><tbody>{b.rows.map(([t, d]) => <tr key={t + d}><td style={{ width: 90 }}><b>{t}</b></td><td>{d}</td></tr>)}</tbody></table>
  return <table className="tbl"><thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{b.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table>
}

export function Documents() {
  const { s } = useStore()
  const { toast } = useUi()
  const [id, setId] = useState('')
  const doc = DOCS.find((d) => d[0] === id)
  const blocks = doc ? doc[3](s) : []
  const copy = () => {
    const txt = blocks.map((b) => (b.type === 'p' ? b.text : b.type === 'list' ? b.items.map((i) => '- ' + i).join('\n') : (b.rows || []).map((r) => r.join(' | ')).join('\n'))).join('\n\n')
    if (!navigator.clipboard) return toast('Máy không cho phép sao chép. Hãy chọn và sao chép thủ công.', { error: true })
    navigator.clipboard.writeText(doc[1] + '\n\n' + txt).then(() => toast('Đã sao chép tài liệu'), () => toast('Chưa sao chép được. Hãy thử lại.', { error: true }))
  }
  return (
    <div className="page">
      <div className="noprint">
        <h1 className="ptitle">Tài liệu chuẩn bị cưới</h1>
        <p className="muted" style={{ marginBottom: 12 }}>Soạn sẵn theo thông tin hai bạn đã nhập. Bấm in để lưu thành PDF.</p>
        <div className="grid2">
          {DOCS.map(([k, t, Icon]) => (
            <button key={k} className={'card doccard' + (id === k ? ' on' : '')} aria-pressed={id === k} onClick={() => setId(k)}>
              <span className="ic"><Icon size={20} aria-hidden="true" /></span><h3>{t}</h3>
            </button>
          ))}
        </div>
      </div>
      {doc && (
        <div className="card docpaper">
          <div className="noprint" style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn sm secondary" onClick={copy}><Copy size={16} aria-hidden="true" /> Sao chép</button>
            <button className="btn sm" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> In / Lưu PDF</button>
          </div>
          <h2>{doc[1]}</h2>
          <p className="muted">{who(s)} · Plan Cưới</p>
          {blocks.map((b, i) => <Block key={i} b={b} />)}
        </div>
      )}
    </div>
  )
}

export function VendorDetail() {
  const { s, set } = useStore()
  const nav = useNavigate()
  const id = +location.pathname.split('/').pop()
  const v = VENDORS.find((x) => x.id === id)
  if (!v) return <div className="page"><div className="card"><h3>Không tìm thấy nhà cung cấp</h3><Link to="/explore" className="btn sm">Về Khám phá</Link></div></div>
  const fav = s.favs.includes(v.id)
  const sent = (s.quotes || []).some((q) => q.id === v.id)
  const toggle = (k) => set({ [k]: s[k].includes(v.id) ? s[k].filter((x) => x !== v.id) : [...s[k], v.id] })
  return (
    <div className="page">
      <div className="card">
        <div className="crumb"><Link to="/">Trang chủ</Link> › <Link to="/explore">Khám phá</Link></div>
        <h1 style={{ margin: '8px 0' }}>{v.name}</h1>
        <p>{v.area}</p>
        {v.stock && <figure style={{ margin: '8px 0' }} data-testid="vendor-stock">
          <img src={v.stock.src} alt="Ảnh minh họa, không phải ảnh của nhà cung cấp" style={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 8, display: 'block' }} />
          <figcaption className="muted" style={{ fontSize: 13, marginTop: 4 }}>Ảnh minh họa, không phải ảnh của {v.name}. Ảnh: <a className="link" href={v.stock.profile + '?utm_source=plan_cuoi&utm_medium=referral'} target="_blank" rel="noopener noreferrer">{v.stock.user}</a> trên <a className="link" href="https://unsplash.com/?utm_source=plan_cuoi&utm_medium=referral" target="_blank" rel="noopener noreferrer">Unsplash</a>.</figcaption>
        </figure>}
        {v.link && <p style={{ margin: '8px 0' }}><a className="link" href={v.link} target="_blank" rel="noopener noreferrer" data-testid="vendor-link">Mở fanpage của {v.name}</a></p>}
        {v.source === 'prewedding' && <section aria-label="Gói chụp" data-testid="vendor-pkgs">
          {v.address && <p style={{ margin: '4px 0' }}>Địa chỉ: {v.address}</p>}
          {v.phone && <p style={{ margin: '4px 0' }}>Điện thoại: {v.phone.split('·').map((n, i) => <span key={n}>{i > 0 && ' · '}<a className="link" href={'tel:' + n.replace(/\D/g, '')}>{n.trim()}</a></span>)}</p>}
          {v.note && <p style={{ margin: '4px 0' }}>{v.note}</p>}
          {v.photos?.length > 0 && <figure style={{ margin: '12px 0' }} data-testid="vendor-photos">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
              {v.photos.map((src, i) => <a key={src} href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt={'Ảnh concept ' + (i + 1) + ' của ' + v.name} loading="lazy" style={{ width: '100%', aspectRatio: v.photos.length === 1 ? 'auto' : '3 / 4', objectFit: 'cover', borderRadius: 8, display: 'block' }} /></a>)}
            </div>
            <figcaption className="muted" style={{ fontSize: 13, marginTop: 4 }}>Ảnh: {v.name} (<a className="link" href={v.link} target="_blank" rel="noopener noreferrer">fanpage</a>), qua cẩm nang của {PREWEDDING_GUIDE.author}.</figcaption>
          </figure>}
          <h2 style={{ fontSize: 18, margin: '12px 0 4px' }}>Gói chụp ({v.pkgs.length})</h2>
          <PackageTable rows={v.pkgs} showStudio={false} />
          <SourceNote />
          <p className="muted" style={{ fontSize: 14 }}>Thêm ảnh và bảng giá gốc: trang {v.page} của <a className="link" href={PREWEDDING_GUIDE.url} target="_blank" rel="noopener noreferrer">cẩm nang</a>. <Link className="link" to="/so-sanh-studio">So sánh với các studio khác</Link></p>
        </section>}
        <p role="note" className="muted" data-testid="vendor-note" style={{ margin: '8px 0', fontSize: 14 }}>{VENDOR_NOTE}</p>
        <div className="chips">
          <button className="btn sm secondary" aria-pressed={fav} onClick={() => toggle('favs')}>{fav ? 'Đã yêu thích' : 'Yêu thích'}</button>
          <button className="btn sm secondary" aria-pressed={s.compare.includes(v.id)} onClick={() => toggle('compare')}>{s.compare.includes(v.id) ? 'Bỏ so sánh' : 'So sánh'}</button>
          <button className="btn sm secondary" aria-pressed={s.picks[v.type] === v.id} onClick={() => set({ picks: { ...s.picks, [v.type]: v.id } })}>{s.picks[v.type] === v.id ? 'Đã chọn' : 'Chọn'}</button>
          <button className="btn sm" disabled={sent} onClick={() => { set((p) => ({ quotes: [...(p.quotes || []), { id: v.id, name: v.name, date: new Date().toLocaleDateString('vi-VN'), status: 'Đang báo giá' }] })); nav('/quote') }}>{sent ? 'Đã có trong danh sách hỏi giá' : 'Thêm vào danh sách hỏi giá'}</button>
        </div>
        <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>Plan Cưới không liên hệ nhà cung cấp thay hai bạn. Danh sách hỏi giá giúp hai bạn tự theo dõi.</p>
      </div>
    </div>
  )
}
