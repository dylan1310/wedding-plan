import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { readRaw, writeRaw } from '../storage.js'
import { VENDORS } from '../data.js'
import { PROVIDERS, loadAi, saveAi, testConnection } from '../ai.js'

const Back = ({ title }) => {
  const nav = useNavigate()
  return <div className="crumb"><a href="#" onClick={(e) => { e.preventDefault(); nav(-1) }}>‹ Quay lại</a> · <h1 className="crumb-h1">{title}</h1></div>
}
const Empty = ({ title, text, to, cta }) => (
  <div className="card" style={{ textAlign: 'center', padding: 32 }}>
    <h3>{title}</h3><p style={{ color: 'var(--mut)', margin: '6px 0 14px' }}>{text}</p>
    {to && <Link to={to} className="btn sm">{cta}</Link>}
  </div>
)
const Chips = ({ items, on, set }) => (
  <div className="chips" style={{ margin: '10px 0' }}>
    {items.map((c) => <button key={c} className={'chip2' + (on === c ? ' on' : '')} onClick={() => set(c)}>{c}</button>)}
  </div>
)

export function Events() {
  const E = [
    ['Mời bạn bè - mỗi người được 1.000 điểm', 'Bạn được mời cũng nhận 500 điểm · Tích lũy không giới hạn', 'Mời bạn', '/referral'],
    ['Thử thách điểm danh 7 ngày', 'Điểm danh mỗi ngày nhận 50 điểm, đủ 7 ngày liên tiếp thưởng thêm 200 điểm', 'Xem nhiệm vụ', '/points'],
    ['Tích điểm với minigame ghép hoa', 'Chơi game nhận điểm · Xem quảng cáo được gấp đôi', 'Chơi game', '/merge-game'],
    ['Viết bài đầu tiên trong cộng đồng', 'Nhận ngay 500 điểm cho bài viết đầu tiên', 'Viết bài', '/community/write'],
    ['Cùng chuẩn bị với người ấy', 'Cùng quản lý lịch trình · ngân sách · nhật ký', 'Liên kết bạn đời', '/me'],
  ]
  return (
    <div className="page">
      <h1 style={{ fontSize: 28 }}>Sự kiện</h1>
      <p style={{ color: 'var(--mut)', marginBottom: 12 }}>6 sự kiện đang diễn ra</p>
      <div className="card"><h3>Sự kiện Plan Cưới</h3><p>Thưởng khi đăng ký, chia sẻ, làm nhiệm vụ.</p></div>
      <div className="card"><h3>Tài liệu chuẩn bị cưới</h3><p>Báo cáo ngân sách, lịch trình ngày cưới, kịch bản MC và mẫu tin nhắn.</p><Link to="/documents" className="btn sm" style={{ marginTop: 8 }}>Xem tài liệu</Link></div>
      <h3 style={{ margin: '16px 0 8px' }}>Sự kiện đang diễn ra</h3>
      {E.map(([t, d, c, to]) => (
        <div key={t} className="deal"><span style={{ fontSize: 34 }}>🎁</span><div style={{ flex: 1 }}><b>{t}</b><p>{d}</p></div><Link to={to} className="btn sm">{c}</Link></div>
      ))}
    </div>
  )
}

export function Points() {
  const { s, set } = useStore()
  const today = new Date().toISOString().slice(0, 10)
  const done = s.lastCheckin === today
  const steps = [
    ['Đặt ngân sách', 'Đặt tổng ngân sách cưới', s.budget > 0],
    ['Chọn nhà hàng tiệc cưới', 'Lưu nhà hàng tiệc cưới đã chọn', !!s.picks.venue],
    ['Gửi yêu cầu báo giá đầu tiên', 'Nhận báo giá từ nhà cung cấp', false],
    ['Hoàn thành 5 việc cần làm', 'Đánh dấu các việc cần chuẩn bị', Object.values(s.done).filter(Boolean).length >= 5],
  ]
  const n = steps.filter((x) => x[2]).length
  return (
    <div className="page">
      <Back title="Điểm" />
      <div className="card">
        <p style={{ color: 'var(--mut)' }}>Điểm đang có</p>
        <p className="big">{s.points.toLocaleString('vi-VN')} điểm</p>
      </div>
      <div className="card">
        <h3>Điểm danh nhận 50 điểm</h3><p>Vào mỗi ngày để nhận điểm. Chuỗi hiện tại: {s.streak} ngày</p>
        <button className="btn sm" disabled={done} onClick={() => set({ points: s.points + 50, streak: s.streak + 1, lastCheckin: today })}>{done ? 'Đã điểm danh' : 'Điểm danh'}</button>
      </div>
      <div className="card">
        <h3>Chuẩn bị cưới · {n}/4</h3><p style={{ color: 'var(--mut)' }}>Xong mỗi bước được cộng ngay 30 điểm</p>
        {steps.map(([t, d, ok]) => <div key={t} className="row"><span>{ok ? '✅' : '⬜'} <b>{t}</b><br /><small>{d}</small></span><span>+30</span></div>)}
      </div>
      <div className="card">
        <Link to="/merge-game" className="row">Game ghép hoa · chơi game nhận điểm</Link>
        <Link to="/community/write" className="row">Viết bài cộng đồng</Link>
        <Link to="/referral" className="row">Mời bạn bè · nhận 1.000 điểm</Link>
      </div>
    </div>
  )
}

function AiConnect() {
  const [c, setC] = useState(loadAi)
  const upd = (patch) => { const n = { ...c, ...patch }; setC(n); saveAi(n) }
  const pv = PROVIDERS[c.provider]
  const [test, setTest] = useState(null)
  const run = async () => { setTest({ loading: true }); setTest(await testConnection()) }
  return (
    <div className="card">
      <h3>Kết nối AI</h3>
      <p style={{ color: 'var(--mut)', marginBottom: 8 }}>Đăng nhập bằng khoá API của chính anh chị. Khoá chỉ lưu trên thiết bị này và gửi thẳng tới nhà cung cấp, không qua máy chủ nào khác. Đăng nhập bằng tài khoản ChatGPT/Gemini/Claude thông thường không thể dùng cho web ngoài, nên cần khoá API.</p>
      <Chips items={Object.keys(PROVIDERS).map((k) => PROVIDERS[k].name)} on={pv.name} set={(n) => upd({ provider: Object.keys(PROVIDERS).find((k) => PROVIDERS[k].name === n) })} />
      <label className="field">Khoá API {pv.name}<input type="password" autoComplete="off" value={c.keys[c.provider] || ''} onChange={(e) => upd({ keys: { ...c.keys, [c.provider]: e.target.value.trim() } })} placeholder="Dán khoá API" /></label>
      <label className="field">Mô hình<input value={c.models[c.provider] || ''} onChange={(e) => upd({ models: { ...c.models, [c.provider]: e.target.value.trim() } })} placeholder={pv.model} /></label>
      <p style={{ fontSize: 12, color: 'var(--mut)' }}>{c.keys[c.provider] ? '✅ Đã kết nối' : 'Chưa kết nối'} · <a href={pv.link} target="_blank" rel="noopener noreferrer">Lấy khoá API</a>{c.provider === 'gemini' ? ' · Tạo ảnh dùng mô hình ' + PROVIDERS.gemini.imageModel : ''}</p>
      <div className="chips" style={{ marginTop: 8 }}>
        <button className="btn sm" onClick={run} disabled={test?.loading}>{test?.loading ? 'Đang kiểm tra…' : 'Kiểm tra kết nối'}</button>
        {c.keys[c.provider] && <button className="btn sm" style={{ background: '#52525b' }} onClick={() => { upd({ keys: { ...c.keys, [c.provider]: '' } }); setTest(null) }}>Ngắt kết nối</button>}
      </div>
      {test && !test.loading && (
        <div data-testid="ai-test-result" role={test.ok ? 'status' : 'alert'} style={{ marginTop: 8, fontSize: 13, color: test.ok ? 'inherit' : 'var(--red)' }}>
          <b>{test.ok ? '✅ Kết nối thành công' : '❌ Kết nối thất bại'}</b>
          <div>{test.provider} · mô hình {test.model}{test.key ? ` · khoá ${test.key}` : ''}{test.ms ? ` · ${test.ms} ms` : ''}</div>
          {test.ok ? <div>Phản hồi: {test.reply || '(trống)'}</div> : <div>{test.error}</div>}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const [theme, setTheme] = useState(() => readRaw('pc-theme') || 'Sáng')
  const [consent, setConsent] = useState(false)
  const pick = (t) => { setTheme(t); writeRaw('pc-theme', t) }
  return (
    <div className="page">
      <Back title="Cài đặt" />
      <div className="card"><h3>Giao diện</h3><Chips items={['Sáng', 'Tối', 'Theo hệ thống']} on={theme} set={pick} /></div>
      <AiConnect />
      <div className="card"><h3>Ngôn ngữ</h3><p>Tiếng Việt</p></div>
      <div className="card"><h3>Liên kết lịch</h3><p>Lịch Google · Đồng bộ hai chiều với lịch cưới</p><button className="btn sm" onClick={() => window.alert('Chưa hỗ trợ trong bản clone.')}>Liên kết</button></div>
      <div className="card">
        <label style={{ display: 'flex', gap: 10 }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span><b>Đồng ý sử dụng thông tin</b> (tuỳ chọn)<br /><small>Cho phép dùng thông tin để gửi tin sự kiện, ưu đãi và cải thiện gợi ý. Nếu không đồng ý, anh chị vẫn dùng bình thường.</small></span></label>
      </div>
      <div className="card"><Link to="/terms" className="row">Điều khoản sử dụng</Link><Link to="/privacy" className="row">Chính sách bảo mật</Link></div>
      <p style={{ color: 'var(--mut)', textAlign: 'center' }}>Phiên bản ứng dụng 2.2.0 · © 2026 Plan Cưới</p>
    </div>
  )
}

const FAQ_CATS = {
  'Bắt đầu và tính năng': [['Plan Cưới là ứng dụng gì?', 'Trợ lý cưới dùng AI: việc cần làm, đếm ngược, ngân sách, chia chi phí hai gia đình, gợi ý nhà hàng, studio, váy cưới, trang điểm.'], ['Chuẩn bị cưới nên bắt đầu từ đâu?', 'Đặt ngày cưới và ngân sách, rồi làm theo checklist từng giai đoạn ở tab Chuẩn bị.'], ['Dùng danh sách việc cần làm như thế nào?', 'Tick từng việc, thêm việc riêng, lọc theo giai đoạn.'], ['Hai người có dùng chung được không?', 'Có, qua mã mời ở tab Của tôi.'], ['iPhone có dùng được không?', 'Có, dùng trên trình duyệt hoặc thêm vào màn hình chính.']],
  'AI và mô phỏng': [['Trợ lý cưới AI tư vấn được những gì?', 'Ngân sách, thứ tự việc, gợi ý nhà cung cấp.'], ['Thử váy cưới, trang điểm bằng AI như thế nào?', 'Tải ảnh lên AI Studio, chọn mẫu và chờ kết quả.'], ['Ảnh đã tải lên được xử lý như thế nào?', 'Chỉ dùng để tạo kết quả cho bạn.']],
  'Chi phí': [['Plan Cưới có miễn phí không?', 'Có, toàn bộ tính năng đều dùng được miễn phí.']],
  'Tài khoản và dữ liệu': [['Đăng ký tài khoản như thế nào?', 'Đăng nhập bằng Google hoặc email.'], ['Xoá tài khoản thì dữ liệu sẽ ra sao?', 'Dữ liệu được xoá theo chính sách bảo mật.'], ['Thông tin đám cưới đã nhập có an toàn không?', 'Được bảo vệ theo chính sách bảo mật.']],
}
export function FaqPage() {
  const cats = ['Tất cả', ...Object.keys(FAQ_CATS)]
  const [c, setC] = useState('Tất cả')
  const [open, setOpen] = useState('')
  const list = (c === 'Tất cả' ? Object.values(FAQ_CATS).flat() : FAQ_CATS[c])
  return (
    <div className="page">
      <h1 style={{ fontSize: 28 }}>Câu hỏi thường gặp</h1>
      <Chips items={cats.map((x) => x)} on={c} set={setC} />
      {list.map(([q, a]) => (
        <div key={q} className="card" style={{ cursor: 'pointer' }} onClick={() => setOpen(open === q ? '' : q)}>
          <b>{q}</b>{open === q && <p style={{ marginTop: 8, color: 'var(--mut)' }}>{a}</p>}
        </div>
      ))}
      <Empty title="Không tìm thấy câu trả lời?" text="Hỏi chatbot hoặc gửi câu hỏi cho bộ phận hỗ trợ." to="/contact" cta="Liên hệ hỗ trợ" />
    </div>
  )
}

export function Quote() {
  const { s } = useStore()
  const qs = s.quotes || []
  return (
    <div className="page">
      <Back title="Yêu cầu báo giá đã gửi" />
      <div className="card"><h3>Bảng nhà cung cấp</h3><p>Theo dõi nhà cung cấp theo trạng thái: chưa chọn, đang báo giá, đã đặt lịch</p></div>
      {qs.length === 0
        ? <Empty title="Chưa gửi yêu cầu báo giá nào" text="Để lại nhu cầu để nhận báo giá từ nhiều nhà cung cấp." to="/explore" cta="Yêu cầu báo giá" />
        : <div className="card">{qs.map((q) => <Link key={q.id} to={'/vendor/' + q.id} className="row"><span><b>{q.name}</b><br /><small>{q.date}</small></span><span className="tag">{q.status}</span></Link>)}<Link to="/documents" className="btn sm" style={{ marginTop: 10 }}>Soạn yêu cầu báo giá bằng AI</Link></div>}
      <Link to="/board" className="btn sm" style={{ marginTop: 10 }}>Bảng nhà cung cấp</Link>
    </div>
  )
}
export const Coupons = () => (
  <div className="page"><Back title="Mã giảm giá" />
    <Empty title="Chưa có mã giảm giá nào" text="Anh chị có thể nhận mã giảm giá ở trang chi tiết nhà cung cấp." to="/deals" cta="Xem ưu đãi" /></div>
)

export function Favorites() {
  const { s } = useStore()
  const [tab, setTab] = useState('Nhà cung cấp')
  const favs = VENDORS.filter((v) => s.favs.includes(v.id))
  return (
    <div className="page">
      <Back title="Danh sách yêu thích" />
      <Chips items={['Nhà cung cấp', 'Ưu đãi', 'Mua sắm', 'Mẹo hay']} on={tab} set={setTab} />
      {tab === 'Nhà cung cấp' && favs.length > 0
        ? favs.map((v) => <div key={v.id} className="deal"><b>{v.name}</b></div>)
        : <Empty title="Chưa có mục yêu thích" text="Nhấn nút tim để lưu nơi anh chị thích" to="/explore" cta="Xem nhà hàng tiệc cưới" />}
    </div>
  )
}

const POST_CATS = ['Tất cả', 'Nhà hàng tiệc cưới', 'Chụp ảnh, váy, trang điểm', 'Trăng mật', 'Sắm đồ cưới', 'Góc chú rể', 'Tái hôn và con cái', 'Cưới khi có em bé', 'Cưới quốc tế, ở nước ngoài', 'Cưới ở quê', 'Không tiệc, tự tổ chức', 'Ảnh kỷ niệm', 'Tâm sự']
export function Community() {
  const { s } = useStore()
  const [c, setC] = useState('Tất cả'); const [q, setQ] = useState('')
  const posts = (s.posts || []).filter((p) => (c === 'Tất cả' || p.c === c) && (p.t + p.b).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="page">
      <h1 style={{ fontSize: 28 }}>Cộng đồng</h1>
      <div className="chips" style={{ margin: '8px 0' }}>
        <Link className="chip2" to="/tips">Video mẹo hay</Link><Link className="chip2" to="/blog">Blog</Link><span className="chip2 on">Cộng đồng</span>
      </div>
      <Chips items={POST_CATS} on={c} set={setC} />
      <input className="field" style={{ width: '100%', marginBottom: 10 }} aria-label="Tìm tiêu đề, nội dung bài viết" placeholder="Tìm tiêu đề, nội dung bài viết" value={q} onChange={(e) => setQ(e.target.value)} />
      {posts.length === 0
        ? <Empty title="Chưa có bài viết nào" text="Anh chị hãy viết bài đầu tiên để trò chuyện cùng các cặp đôi khác." to="/community/write" cta="Viết bài" />
        : <>{posts.map((p) => <Link key={p.id} to={'/community/' + p.id} className="card" style={{ display: 'block' }}><span className="tag">{p.c}</span><h3>{p.t}</h3><p style={{ color: 'var(--mut)' }}>{p.b.slice(0, 120)}</p></Link>)}<Link to="/community/write" className="btn sm">Viết bài</Link></>}
    </div>
  )
}

const SHOP = ['Tất cả', 'Đạo cụ chụp ảnh', 'Hoa cầm tay & hoa cài áo', 'Váy cưới tự chụp', 'Váy phần 2', 'Giày cưới', 'Phụ kiện', 'Khung ảnh', 'Album & photobook', 'Thiệp giấy', 'Quà cảm ơn khách']
export function Store() {
  const [c, setC] = useState('Tất cả')
  return (
    <div className="page"><h1 style={{ fontSize: 28 }}>Cửa hàng</h1><Chips items={SHOP} on={c} set={setC} />
      <Empty title="Cửa hàng chưa có sản phẩm" text="Plan Cưới đang bổ sung sản phẩm. Anh chị quay lại sau nhé." /></div>
  )
}

const TIP_CATS = ['Tất cả', 'Chung', 'Gặp mặt hai họ', 'Nhà hàng tiệc cưới', 'Chụp ảnh', 'Váy cưới', 'Trang điểm', 'Áo dài cưới', 'Vest chú rể', 'Lễ vật, trang sức', 'Tổ ấm mới', 'Đồ gia dụng', 'Thiệp cưới', 'Chăm sóc cô dâu', 'Nghi lễ cưới', 'Đăng ký kết hôn', 'Trăng mật']
export function TipsPage() {
  const [c, setC] = useState('Tất cả'); const [f, setF] = useState('Gợi ý')
  return (
    <div className="page">
      <h1 style={{ fontSize: 28 }}>Mẹo và hướng dẫn chuẩn bị cưới</h1>
      <div className="chips" style={{ margin: '8px 0' }}><span className="chip2 on">Video mẹo hay</span><Link className="chip2" to="/blog">Blog</Link><Link className="chip2" to="/community">Cộng đồng</Link></div>
      <Chips items={TIP_CATS} on={c} set={setC} />
      <div className="card"><h3>Cẩm nang cưới</h3><p>13 bài hướng dẫn chuẩn bị đám cưới: chi phí, thứ tự các lễ, hợp đồng nhà hàng, ảnh cưới, thiệp</p><Link to="/cam-nang" className="btn sm">Tất cả mẹo hay</Link></div>
      <Chips items={['Tất cả', 'Video dài', 'Video ngắn']} on={f === 'Gợi ý' ? 'Tất cả' : f} set={setF} />
      <Empty title="Chưa có video nào." text="Đang gom video nổi bật." />
    </div>
  )
}

export function CoupleVote() {
  const { s, set } = useStore()
  const [t, setT] = useState(''), [a, setA] = useState(''), [b, setB] = useState('')
  const votes = s.votes || []
  const add = () => { if (t && a && b) { set({ votes: [...votes, { id: Date.now(), t, a, b, va: 0, vb: 0 }] }); setT(''); setA(''); setB('') } }
  const cast = (id, k) => set({ votes: votes.map((v) => (v.id === id ? { ...v, [k]: v[k] + 1 } : v)) })
  return (
    <div className="page">
      <Back title="Bình chọn chung" />
      <div className="card">
        <h3>Tạo chủ đề mới</h3>
        <input className="field" aria-label="Chủ đề còn phân vân" placeholder="Chủ đề còn phân vân" value={t} onChange={(e) => setT(e.target.value)} />
        <input className="field" aria-label="Lựa chọn A" placeholder="Lựa chọn A" value={a} onChange={(e) => setA(e.target.value)} />
        <input className="field" aria-label="Lựa chọn B" placeholder="Lựa chọn B" value={b} onChange={(e) => setB(e.target.value)} />
        <button className="btn sm" onClick={add}>Tạo</button>
      </div>
      {votes.length === 0 && <Empty title="Chưa có chủ đề nào" text="Anh chị đang phân vân điều gì? Tạo chủ đề để cùng bình chọn." />}
      {votes.map((v) => (
        <div key={v.id} className="card"><h3>{v.t}</h3>
          <div className="row"><button className="btn sm" onClick={() => cast(v.id, 'va')}>{v.a}</button><b>{v.va}</b></div>
          <div className="row"><button className="btn sm" onClick={() => cast(v.id, 'vb')}>{v.b}</button><b>{v.vb}</b></div></div>
      ))}
    </div>
  )
}

export function CoupleDiary() {
  const { s, set } = useStore()
  const [txt, setTxt] = useState('')
  const diary = s.diary || []
  const add = () => { if (txt.trim()) { set({ diary: [{ id: Date.now(), d: new Date().toLocaleDateString('vi-VN'), txt }, ...diary] }); setTxt('') } }
  return (
    <div className="page">
      <Back title="Nhật ký chung" />
      <div className="card">
        <textarea className="field" rows="3" style={{ width: '100%' }} aria-label="Hôm nay hai anh chị đã chuẩn bị gì?" placeholder="Hôm nay hai anh chị đã chuẩn bị gì?" value={txt} onChange={(e) => setTxt(e.target.value)} />
        <button className="btn sm" onClick={add}>Lưu nhật ký</button>
      </div>
      {diary.length === 0 && <Empty title="Chưa có nhật ký" text="Ghi lại hành trình chuẩn bị cưới của hai người." />}
      {diary.map((e) => <div key={e.id} className="card"><small>{e.d}</small><p>{e.txt}</p></div>)}
    </div>
  )
}
