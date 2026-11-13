import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { askAI, connected, loadAi, PROVIDERS } from '../ai.js'

const Crumb = ({ title }) => (
  <div className="crumb"><Link to="/">Trang chủ</Link> › {title}</div>
)

const AI_TOOLS = [
  ['dress-tour', 'Thử váy cưới AI', '👗', 'Thử nhiều mẫu váy lên ảnh của bạn.'],
  ['makeup-room', 'Phòng makeup', '💄', 'Xem trước phong cách trang điểm.'],
  ['hair-room', 'Phòng làm tóc', '💇', 'Thử kiểu tóc cô dâu.'],
  ['photo-fix', 'Sửa ảnh', '🖼️', 'Chỉnh ảnh cưới nhanh.'],
  ['consulting', 'Tư vấn phong cách', '✨', 'Gợi ý phong cách hợp với bạn.'],
  ['onestop', 'Ảnh cưới trọn gói', '📸', 'Tạo ảnh cưới theo concept.'],
  ['sdm-preview', 'Xem trước SDM', '🎞️', 'Xem trước gói chụp ảnh.'],
  ['my-results', 'Kết quả của tôi', '🗂️', 'Các ảnh bạn đã tạo.'],
]

export function AiStudio() {
  return (
    <div className="page">
      <h1 style={{ fontSize: 30, marginBottom: 6 }}>AI Studio</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 16 }}>Công cụ AI giúp hình dung ngày cưới trước khi quyết định. Chạy trực tiếp bằng khoá API của bạn (Cài đặt › Kết nối AI), hoặc mở ChatGPT/Gemini.</p>
      <div className="grid2">
        {AI_TOOLS.map(([slug, t, e, d]) => (
          <Link key={slug} to={'/ai-studio/' + slug} className="card" style={{ display: 'block' }}>
            <div style={{ fontSize: 34 }}>{e}</div><h3>{t}</h3><p style={{ color: 'var(--mut)' }}>{d}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

const PROMPTS = {
  'dress-tour': ['Phong cách váy (A-line, đuôi cá, công chúa...)', 'Hãy đóng vai nhà tư vấn váy cưới. Tôi sẽ đính kèm ảnh chân dung toàn thân. Hãy tạo hình ảnh tôi mặc váy cưới phong cách {x}, giữ nguyên gương mặt và dáng người, nền studio sáng. Sau đó gợi ý 3 kiểu váy phù hợp dáng người và lý do.'],
  'makeup-room': ['Phong cách trang điểm (tự nhiên, Hàn Quốc, sang trọng...)', 'Tôi sẽ đính kèm ảnh chính diện. Hãy tạo hình ảnh tôi với lớp trang điểm cô dâu phong cách {x}, giữ nguyên nét mặt. Kèm gợi ý tông son, má hồng, mắt hợp tông da.'],
  'hair-room': ['Kiểu tóc mong muốn (búi cao, xoăn nhẹ, tết...)', 'Tôi sẽ đính kèm ảnh. Hãy tạo hình ảnh tôi với kiểu tóc cô dâu {x}, giữ nguyên gương mặt. Gợi ý phụ kiện tóc (voan, cài hoa, tiara) phù hợp.'],
  'photo-fix': ['Chỉnh sửa cần làm (làm sáng, xoá vật thể, đổi nền...)', 'Tôi sẽ đính kèm một ảnh cưới. Hãy chỉnh sửa: {x}. Giữ tự nhiên, không làm biến dạng gương mặt.'],
  consulting: ['Tông da, dáng người, sở thích', 'Hãy tư vấn cưới cho tôi dựa trên: {x}. Cho bảng màu cá nhân, kiểu tóc, phong cách trang điểm và dáng váy cưới phù hợp, trình bày thành mục rõ ràng.'],
  onestop: ['Concept ảnh cưới (Hàn Quốc, cổ điển, biển, vườn...)', 'Tôi sẽ đính kèm ảnh hai người. Hãy tạo bộ ảnh cưới concept {x}: 4 bố cục khác nhau, giữ nguyên gương mặt, ánh sáng điện ảnh.'],
  'sdm-preview': ['Gói chụp muốn xem trước (số bộ trang phục, địa điểm)', 'Hãy mô phỏng trước gói chụp ảnh cưới gồm: {x}. Mô tả từng bộ ảnh kèm gợi ý góc chụp, màu sắc và tạo hình ảnh minh hoạ.'],
  'my-results': ['', ''],
}
export function AiTool() {
  const { tool } = useParams()
  const t = AI_TOOLS.find((x) => x[0] === tool)
  const [x, setX] = useState('')
  const [copied, setCopied] = useState(false)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(null)
  const [err, setErr] = useState('')
  const pr = PROMPTS[tool]
  if (!t || !pr || tool === 'my-results') {
    return (
      <div className="page"><div className="card">
        <Crumb title={<><Link to="/ai-studio">AI Studio</Link> › {t ? t[1] : 'Công cụ'}</>} />
        <h1 style={{ margin: '8px 0', fontSize: 24 }}>{t ? t[1] : 'Công cụ AI'}</h1>
        <p style={{ color: 'var(--mut)' }}>Kết quả được tạo trong ChatGPT hoặc Gemini, nên lưu ảnh từ đó. Chọn một công cụ ở <Link to="/ai-studio">AI Studio</Link>.</p>
      </div></div>
    )
  }
  const prompt = pr[1].replace('{x}', x || 'tự nhiên, thanh lịch')
  const copy = () => { navigator.clipboard?.writeText(prompt); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const IMG = ['dress-tour', 'makeup-room', 'hair-room', 'photo-fix', 'onestop'].includes(tool)
  const run = async () => {
    setBusy(true); setErr(''); setOut(null)
    try { setOut(await askAI(prompt, { image: file, wantImage: IMG && loadAi().provider === 'gemini' })) } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  const ok = connected()
  return (
    <div className="page"><div className="card">
      <Crumb title={<><Link to="/ai-studio">AI Studio</Link> › {t[1]}</>} />
      <h1 style={{ margin: '8px 0', fontSize: 24 }}>{t[2]} {t[1]}</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 12 }}>Chạy trực tiếp bằng AI anh chị đã kết nối, không giới hạn lượt. Ảnh chỉ gửi tới nhà cung cấp AI, không lưu ở đâu khác.</p>
      <label className="field">{pr[0]}<input value={x} onChange={(e) => setX(e.target.value)} placeholder="Để trống để dùng mặc định" /></label>
      <label className="field">Lời nhắc sẽ gửi<textarea readOnly rows="5" value={prompt} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10 }} /></label>
      <label className="field">Ảnh đính kèm (tuỳ chọn)<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
      <div className="chips" style={{ marginBottom: 12 }}>
        {ok
          ? <button className="btn sm" disabled={busy} onClick={run}>{busy ? 'Đang tạo...' : 'Tạo bằng ' + PROVIDERS[loadAi().provider].name}</button>
          : <Link className="btn sm" to="/settings">Kết nối AI ở Cài đặt</Link>}
      </div>
      {err && <p style={{ color: 'var(--red)' }}>{err}</p>}
      {out && <div className="card" style={{ background: 'var(--bg)' }}>
        {out.image && <img src={out.image} alt="Kết quả" style={{ maxWidth: '100%', borderRadius: 10, marginBottom: 8 }} />}
        {out.text && <p style={{ whiteSpace: 'pre-line' }}>{out.text}</p>}
      </div>}
      <p style={{ color: 'var(--mut)', fontSize: 12 }}>Hoặc mở ứng dụng khác:</p>
      <div className="chips">
        <a className="btn sm" target="_blank" rel="noopener noreferrer" href={'https://chatgpt.com/?q=' + encodeURIComponent(prompt)}>Mở ChatGPT</a>
        <a className="btn sm" target="_blank" rel="noopener noreferrer" href="https://gemini.google.com/app" onClick={copy}>Mở Gemini (tự sao chép lời nhắc)</a>
        <button className="btn sm" style={{ background: '#52525b' }} onClick={copy}>{copied ? 'Đã sao chép' : 'Sao chép lời nhắc'}</button>
      </div>
      <p style={{ color: 'var(--mut)', marginTop: 12, fontSize: 12 }}>Với Gemini, dán lời nhắc (Cmd/Ctrl+V) rồi đính kèm ảnh. </p>
    </div></div>
  )
}

const FAQS = [
  ['Plan Cưới là gì?', 'Ứng dụng giúp các cặp đôi lên kế hoạch cưới: checklist, ngân sách, khách mời, tìm nhà cung cấp.'],
  
  ['Dữ liệu của tôi lưu ở đâu?', 'Bản clone này lưu trong trình duyệt (localStorage), không gửi đi đâu.'],
  ['Làm sao thêm khách mời?', 'Vào Của tôi › Khách mời hoặc /guests.'],
  ['Xem tuổi vợ chồng có chính xác không?', 'Chỉ là quan niệm dân gian để tham khảo.'],
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <div className="page">
      <h1 style={{ fontSize: 30, marginBottom: 16 }}>Câu hỏi thường gặp</h1>
      {FAQS.map(([q, a], i) => (
        <div key={q} className="card" style={{ cursor: 'pointer' }} onClick={() => setOpen(open === i ? -1 : i)}>
          <b>{q}</b>{open === i && <p style={{ marginTop: 8, color: 'var(--mut)' }}>{a}</p>}
        </div>
      ))}
    </div>
  )
}

export function About() {
  return (
    <div className="page"><div className="card">
      <Crumb title="Giới thiệu" />
      <h1 style={{ margin: '8px 0 12px' }}>Giới thiệu Plan Cưới</h1>
      <p>Plan Cưới giúp các cặp đôi Việt chuẩn bị đám cưới có tổ chức: lịch theo ngày âm, checklist theo giai đoạn, ngân sách, khách mời và so sánh nhà cung cấp.</p>
    </div></div>
  )
}

export function Seating() {
  const { s } = useStore()
  const guests = s.guests || []
  const [tables, setTables] = useState(Math.max(1, Math.ceil(guests.length / 10)))
  const per = 10
  return (
    <div className="page">
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>Sơ đồ bàn tiệc</h1>
      <div className="card">
        <label className="field">Số bàn<input type="number" min="1" value={tables} onChange={(e) => setTables(Math.max(1, +e.target.value || 1))} /></label>
        <p style={{ color: 'var(--mut)' }}>{guests.length} khách, {per} người/bàn → cần khoảng {Math.ceil(guests.length / per)} bàn. <Link to="/guests">Quản lý khách mời</Link></p>
      </div>
      <div className="grid2">
        {Array.from({ length: tables }, (_, i) => (
          <div key={i} className="card">
            <h3>Bàn {i + 1}</h3>
            {guests.slice(i * per, (i + 1) * per).map((g, j) => <div key={j} className="row">{typeof g === 'string' ? g : g.name}</div>)}
          </div>
        ))}
      </div>
    </div>
  )
}

const CATS = {
  hanbok: 'Hanbok', suit: 'Vest', jewelry: 'Trang sức', honeymoon: 'Tuần trăng mật', appliances: 'Đồ gia dụng',
  'honeymoon-gifts': 'Quà tuần trăng mật', 'invitation-venues': 'Địa điểm thiệp', influencers: 'Influencer', store: 'Cửa hàng',
}

// Nội dung hướng dẫn chung (không có tên nhà cung cấp, giá hay đánh giá cụ thể). Giá và nhà cung cấp phải do người dùng tự tìm hiểu.
const CAT_INFO = {
  hanbok: { intro: 'Hanbok thường được chọn cho ảnh cưới, lễ gia tiên hoặc tiệc phong cách Hàn. Có thể thuê hoặc may đo.', pick: ['Thuê hay may: thuê tiết kiệm hơn nếu chỉ mặc một lần', 'Thử đồ sớm để kịp chỉnh size', 'Chất liệu và độ dày hợp thời tiết ngày cưới', 'Phụ kiện đi kèm: áo khoác, trâm, giày'], ask: ['Thời hạn thuê và phí trễ hạn', 'Tiền cọc và điều kiện hoàn cọc', 'Chính sách giặt, hư hỏng, chỉnh sửa', 'Có được chụp ảnh ngoài trời không'], link: ['/budget', 'Ghi vào ngân sách'] },
  suit: { intro: 'Vest cưới cho chú rể và phù rể. Cần chốt sớm vì may đo cần nhiều lần thử.', pick: ['May đo hay mua sẵn hay thuê', 'Màu và phom hợp tông tiệc', 'Số lần thử và thời gian hoàn thành', 'Đồng bộ với phù rể và người nhà'], ask: ['Thời gian may và hạn chót', 'Phí chỉnh sửa sát ngày cưới', 'Phụ kiện đi kèm: sơ mi, cà vạt, giày', 'Chính sách đổi trả hoặc hoàn cọc'], link: ['/prep', 'Xếp vào lịch chuẩn bị'] },
  jewelry: { intro: 'Nhẫn cưới và trang sức cưới. Thường mua trước ngày cưới vài tháng để kịp khắc tên, chỉnh size.', pick: ['Ngân sách riêng cho nhẫn và trang sức', 'Vàng, bạc hay kim loại khác', 'Size ngón tay (đo vào buổi chiều)', 'Dịch vụ khắc chữ, thời gian hoàn thành'], ask: ['Hóa đơn và giấy chứng nhận chất liệu', 'Chính sách đổi, bảo hành, làm sạch', 'Phí gia công và khắc', 'Giá thu lại nếu bán lại'], link: ['/budget', 'Ghi vào ngân sách'] },
  honeymoon: { intro: 'Tuần trăng mật nên lên kế hoạch sau khi đã chốt ngày cưới và ngân sách.', pick: ['Thời gian nghỉ thực tế của cả hai', 'Trong nước hay nước ngoài (cần hộ chiếu, visa)', 'Mùa và thời tiết điểm đến', 'Nhịp nghỉ ngơi sau tiệc cưới'], ask: ['Chính sách hủy, đổi lịch của vé và khách sạn', 'Bảo hiểm du lịch', 'Chi phí phát sinh tại điểm đến', 'Thời hạn hiệu lực hộ chiếu'], link: ['/budget', 'Cân đối ngân sách'] },
  appliances: { intro: 'Đồ gia dụng cho tổ ấm mới. Nên lập danh sách cần thiết trước, tránh trùng với quà từ người thân.', pick: ['Danh sách thật sự cần', 'Diện tích và điện áp phù hợp nhà mới', 'Bảo hành và dịch vụ sửa chữa gần nhà', 'Chia sẻ danh sách để tránh nhận quà trùng'], ask: ['Thời hạn bảo hành và nơi bảo hành', 'Chi phí lắp đặt, vận chuyển', 'Chính sách đổi trả', 'Hóa đơn VAT'], link: ['/budget', 'Ghi vào ngân sách'] },
  'honeymoon-gifts': { intro: 'Quà hoặc vật dụng cho chuyến tuần trăng mật. Ưu tiên nhỏ gọn, thiết thực.', pick: ['Danh sách đồ cần mang theo', 'Giới hạn hành lý của hãng bay', 'Quà kỷ niệm có ý nghĩa cho hai người', 'Mua sau khi đã chốt điểm đến'], ask: ['Chính sách đổi trả', 'Thời gian giao hàng', 'Có gói quà hay không'], link: ['/prep', 'Xếp vào lịch chuẩn bị'] },
  'invitation-venues': { intro: 'Địa điểm và cách trình bày trên thiệp mời: tên nhà hàng, địa chỉ, giờ đón khách, bản đồ.', pick: ['Địa chỉ đầy đủ và dễ tìm', 'Giờ đón khách và giờ khai tiệc', 'Chỗ gửi xe và đường đi', 'Thông tin liên hệ người phụ trách'], ask: ['Cách ghi tên sảnh trên thiệp theo nhà hàng', 'Thời gian chốt số lượng khách', 'Quy định mang đồ trang trí riêng'], link: ['/thiep-cuoi', 'Làm thiệp cưới'] },
  influencers: { intro: 'Một số cặp đôi nhờ người có ảnh hưởng chia sẻ cưới. Đây là lựa chọn tùy ý, không bắt buộc.', pick: ['Mục tiêu: chia sẻ kỷ niệm hay quảng bá', 'Hợp đồng nêu rõ phạm vi và quyền sử dụng hình ảnh', 'Quyền riêng tư của khách mời khi quay chụp', 'Ngân sách dành cho hạng mục này'], ask: ['Phạm vi công việc và sản phẩm bàn giao', 'Chi phí trọn gói, phát sinh', 'Quyền sử dụng hình ảnh sau sự kiện'], link: ['/budget', 'Cân đối ngân sách'] },
  store: { intro: 'Mua sắm đồ dùng cho đám cưới: trang trí, quà cảm ơn, phụ kiện. Nên lập danh sách trước khi mua.', pick: ['Danh sách đồ cần theo từng hạng mục', 'Số lượng dự trù theo số khách', 'Thời gian giao hàng so với ngày cưới', 'So sánh ít nhất hai nguồn mua'], ask: ['Chính sách đổi trả', 'Phí vận chuyển', 'Thời gian đặt trước với hàng làm theo yêu cầu'], link: ['/budget', 'Ghi vào ngân sách'] },
}

const List = ({ title, items }) => <div className="card"><h3>{title}</h3>{items.map((t) => <div key={t} className="row"><span>{t}</span></div>)}</div>

export function CatPage({ slug }) {
  const p = useParams()
  const key = slug || p.cat
  const info = CAT_INFO[key]
  return (
    <div className="page">
      <Crumb title={CATS[key] || key} />
      {info ? <>
        <div className="card"><h1 className="ptitle">{CATS[key]}</h1><p>{info.intro}</p>
          <p style={{ color: 'var(--mut)', marginTop: 8 }}>Plan Cưới chưa có danh sách nhà cung cấp cho mục này. Dưới đây là hướng dẫn chung để anh chị tự tìm hiểu và so sánh.</p></div>
        <List title="Cần cân nhắc" items={info.pick} />
        <List title="Nên hỏi nhà cung cấp" items={info.ask} />
        <div className="chips" style={{ margin: '12px 0' }}>
          <Link to={info.link[0]} className="btn sm">{info.link[1]}</Link>
          <Link to="/hoa" className="btn sm" style={{ background: '#52525b' }}>Hỏi Hoa</Link>
          <Link to="/explore" className="btn sm" style={{ background: '#52525b' }}>Khám phá nhà hàng, studio</Link>
        </div>
      </> : <div className="card"><h1 className="ptitle">{CATS[key] || key}</h1><p>Mục này chưa có nội dung. Xem thêm ở <Link to="/explore">Khám phá</Link>.</p></div>}
    </div>
  )
}

export const TITLES = { '/my-deliveries': 'Giao hàng', '/couple-diary/write': 'Viết nhật ký' }
