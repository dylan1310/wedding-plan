import { useEffect, useRef, useState } from 'react'
import { Send, UserRound, Lightbulb, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { COUPLE } from '../couple.js'
import { askAI, connected } from '../ai.js'
import { STAGES, TIPS, VENDORS, daysTo, fmt } from '../data.js'

// Học theo plancuoi.com: Hoa nhớ ngữ cảnh (ngày cưới, ngân sách, khu vực) và ghi nhớ thông tin từ cuộc trò chuyện.
const stageOf = (s) => {
  const d = s.weddingDate ? daysTo(s.weddingDate) : null
  if (d === null) return null
  return STAGES.find((x) => d <= x.from && d >= x.to) || STAGES[0]
}
const nextTasks = (s, n = 3) => {
  const st = stageOf(s)
  if (!st) return []
  return st.tasks.filter((_, i) => !s.done[`${st.id}-${i}`]).slice(0, n)
}

// Rút thông tin ghi nhớ từ câu người dùng
function extractMemory(text) {
  const t = text.toLowerCase()
  const out = []
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(tỷ|tỉ|triệu|tr)\b/)
  if (m && /(ngân sách|budget|chi|tiền)/.test(t)) {
    const v = parseFloat(m[1].replace(',', '.')) * (m[2].startsWith('t') && m[2] !== 'tr' ? 1e9 : 1e6)
    out.push({ key: 'budget', val: Math.round(v), label: 'Ngân sách ' + fmt(Math.round(v)) })
  }
  const g = t.match(/(\d{2,4})\s*(khách|người)/)
  if (g) out.push({ key: 'guestEst', val: +g[1], label: `Khoảng ${g[1]} khách` })
  for (const r of ['hà nội', 'đà nẵng', 'cần thơ', 'hải phòng', 'hồ chí minh', 'sài gòn']) {
    if (t.includes(r)) out.push({ key: 'region', val: r === 'hồ chí minh' || r === 'sài gòn' ? 'TP.HCM' : r.replace(/(^|\s)\S/g, (c) => c.toUpperCase()), label: 'Khu vực ' + r })
  }
  for (const st of ['hàn quốc', 'cổ điển', 'tối giản', 'truyền thống', 'vintage', 'rustic', 'biển'])
    if (t.includes(st) && /(thích|muốn|phong cách|style)/.test(t)) out.push({ key: 'style', val: st, label: 'Thích phong cách ' + st })
  return out
}

function reply(text, s) {
  const t = text.toLowerCase()
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const st = stageOf(s)
  if (/(còn bao nhiêu ngày|bao nhiêu ngày|mấy ngày)/.test(t))
    return days === null ? 'Hai bạn chưa đặt ngày cưới. Vào "Của tôi" để nhập ngày.' : days >= 0 ? `Còn ${days} ngày đến ngày cưới (${new Date(s.weddingDate).toLocaleDateString('vi-VN')}).` : 'Ngày cưới đã qua, chúc mừng hai bạn!'
  if (/(lịch hôm nay|hôm nay)/.test(t)) {
    const todo = nextTasks(s, 3)
    const ev = (s.schedule || []).filter((e) => e.date === new Date().toISOString().slice(0, 10))
    return 'Hôm nay:\n' + (ev.length ? ev.map((e) => '• ' + (e.title || e.t)).join('\n') + '\n' : '') + (todo.length ? 'Việc nên làm:\n' + todo.map((x) => '• ' + x).join('\n') : 'Chưa có việc nào cần làm gấp.')
  }
  if (/(đã chi|chi bao nhiêu|đã tiêu|còn lại)/.test(t)) {
    const spent = Object.values(s.picks || {}).reduce((a, p) => a + (typeof p === 'object' ? p.price || 0 : 0), 0)
    return s.budget ? `Ngân sách ${fmt(s.budget)}. Đã chọn nhà cung cấp: ${Object.keys(s.picks || {}).length} hạng mục${spent ? `, ước tính ${fmt(spent)}` : ''}. Xem chi tiết ở Ngân sách.` : 'Hai bạn chưa nhập ngân sách. Hoa cần con số này để theo dõi chi tiêu, hai bạn nhắn ví dụ "ngân sách 300 triệu" nhé.'
  }
  if (t.includes('tuần') || /(việc cần làm|checklist)/.test(t)) {
    if (days === null) return 'Hai bạn chưa đặt ngày cưới. Vào mục "Của tôi" để nhập ngày, Hoa sẽ gợi ý việc cần làm theo mốc thời gian.'
    const todo = nextTasks(s, 3)
    return `Còn ${days} ngày đến lễ cưới, đang ở giai đoạn "${st.title}". Việc nên làm:\n` + (todo.length ? todo.map((x) => '• ' + x).join('\n') : 'Hai bạn đã xong hết việc của giai đoạn này!')
  }
  if (t.includes('ngân sách') || t.includes('chi phí'))
    return s.budget ? `Ngân sách của hai bạn là ${fmt(s.budget)}. Gợi ý: nhà hàng khoảng 50%, ảnh cưới 8%, váy vest 8%, nhẫn trang sức 10%. Xem chi tiết ở mục Báo giá.` : 'Hai bạn chưa đặt ngân sách. Nhắn cho Hoa, ví dụ "ngân sách 300 triệu", Hoa sẽ ghi nhớ.'
  if (/(ảnh|váy|makeup|trang điểm|tóc)/.test(t) && /(thử|xem trước|mô phỏng)/.test(t))
    return 'Hai bạn thử trong AI Studio: thử váy, trang điểm, kiểu tóc bằng ChatGPT hoặc Gemini. Mở /ai-studio nhé.'
  if (t.includes('nhà cung cấp') || t.includes('nhà hàng') || t.includes('studio') || t.includes('gợi ý')) {
    const area = s.region
    const pool = VENDORS.filter((v) => !area || v.area?.includes?.(area)).length ? VENDORS.filter((v) => !area || v.area?.includes?.(area)) : VENDORS
    const top = pool.slice(0, 3)
    return (area ? `Theo khu vực ${area}, ` : '') + 'đây là vài tên trong danh sách tham khảo ở mục Khám phá:\n' + top.map((v) => `• ${v.name} (${v.area})`).join('\n') + '\n\nHoa chưa xác minh các nơi này và không có giá hay đánh giá của họ. Hai bạn tự liên hệ hỏi giá, rồi lưu nhà cung cấp của mình ở Bảng nhà cung cấp.'
  }
  const tip = TIPS.find(([n]) => n.toLowerCase().split(' ').some((w) => w.length > 4 && t.includes(w)))
  if (tip) return `Hai bạn có thể đọc bài "${tip[0]}" trong Cẩm nang cưới.`
  return 'Hoa có thể giúp về: lịch hôm nay, việc cần làm, ngân sách, gợi ý nhà cung cấp, thủ tục dạm ngõ, ăn hỏi, đăng ký kết hôn. Hai bạn hỏi cụ thể hơn nhé!'
}

// Lời nhắc giàu ngữ cảnh để hỏi sâu hơn bằng ChatGPT / Gemini
function ctxPrompt(s, q) {
  const d = s.weddingDate ? daysTo(s.weddingDate) : null
  const mem = (s.memory || []).map((m) => m.label).join('; ')
  return `Bạn là Hoa, trợ lý lên kế hoạch cưới tại Việt Nam. Hồ sơ của tôi: ${s.name || 'chưa rõ tên'}; khu vực ${s.region || 'chưa rõ'}; ${d !== null ? `còn ${d} ngày đến lễ cưới` : 'chưa đặt ngày cưới'}; ngân sách ${s.budget ? fmt(s.budget) : 'chưa rõ'}${mem ? '; ghi nhớ: ' + mem : ''}. Hãy trả lời ngắn gọn, thực tế, bằng tiếng Việt.\n\nCâu hỏi: ${q || '(nhập câu hỏi)'}`
}

export default function AskHoa() {
  const { s, set } = useStore()
  const [q, setQ] = useState('')
  const end = useRef()
  const mem = s.memory || []
  const send = async (text) => {
    if (!text.trim()) return
    const found = extractMemory(text)
    set((p) => {
      const patch = { chat: [...p.chat, { r: 'u', t: text }, { r: 'a', t: reply(text, { ...p, ...Object.fromEntries(found.filter((f) => ['budget', 'region'].includes(f.key)).map((f) => [f.key, f.val])) }) + (found.length ? '\n\nHoa đã ghi nhớ: ' + found.map((f) => f.label).join(', ') : '') }], pending: undefined }
      for (const f of found) if (['budget', 'region'].includes(f.key)) patch[f.key] = f.val
      patch.memory = [...(p.memory || []).filter((m) => !found.some((f) => f.key === m.key)), ...found]
      return patch
    })
    setQ('')
    if (connected()) {
      set((p) => ({ chat: [...p.chat, { r: 'a', t: '…' }] }))
      let ans
      try { ans = (await askAI(ctxPrompt({ ...s, memory: [...mem, ...found] }, text))).text } catch (e) { ans = 'Lỗi AI: ' + e.message }
      set((p) => ({ chat: [...p.chat.slice(0, -2), { r: 'a', t: ans }] }))
    }
  }
  useEffect(() => { if (s.pending) send(s.pending) }, []) // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [s.chat.length])
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const next = nextTasks(s, 1)[0]
  return (
    <div className="page">
      <h1 className="ptitle">Hỏi Hoa</h1>
      <div className="card">
        <h3 className="ihead"><UserRound size={18} aria-hidden="true" />Về hai bạn</h3>
        <p style={{ color: 'var(--mut)' }}>
          {s.name || 'Chưa có tên'} · {s.region || 'chưa chọn khu vực'} · {days !== null ? `còn ${days} ngày` : 'chưa đặt ngày cưới'} · {s.budget ? fmt(s.budget) : 'chưa có ngân sách'}
        </p>
        {mem.length > 0 && <div className="chips" style={{ marginTop: 8 }}>{mem.map((m) => <span key={m.key} className="chip2">{m.label}</span>)}</div>}
        {days === null && <p style={{ marginTop: 8 }}><Link to="/me#info" className="textlink">Nhập thông tin cưới</Link> để Hoa gợi ý sát hơn.</p>}
      </div>
      {next && <div className="card"><h3 className="ihead"><Lightbulb size={18} aria-hidden="true" />Gợi ý của Hoa</h3><p>Việc kế tiếp: <b>{next}</b></p></div>}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="ihead" style={{ fontSize: 17 }}><MessageCircle size={18} aria-hidden="true" />Trò chuyện</h2>
          {s.chat.length > 0 && <button className="chip2" onClick={() => set({ chat: [] })}>Trò chuyện mới</button>}
        </div>
        <div className="chat">
          <div className="msg a">Chào {s.name || COUPLE.short}, Hoa là trợ lý AI giúp chuẩn bị đám cưới. Hoa nhớ thông tin hai bạn nhắn (ngân sách, khu vực, số khách). Hai bạn cần Hoa giúp gì?</div>
          {s.chat.map((m, i) => <div key={i} className={'msg ' + m.r} style={{ whiteSpace: 'pre-line' }}>{m.t}</div>)}
          <div ref={end} />
        </div>
        <div className="chips" style={{ marginBottom: 12 }}>
          {['Lịch hôm nay', 'Đã chi bao nhiêu rồi?', 'Còn bao nhiêu ngày?', 'Việc cần làm tuần này', 'Gợi ý nhà cung cấp'].map((t) => <button key={t} className="chip2" onClick={() => send(t)}>{t}</button>)}
        </div>
        <form className="ask" onSubmit={(e) => { e.preventDefault(); send(q) }}>
          <input aria-label="Hỏi Hoa, ví dụ: ngân sách 300 triệu, 150 khách..." value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hỏi Hoa, ví dụ: ngân sách 300 triệu, 150 khách..." />
          <button aria-label="Gửi"><Send size={18} /></button>
        </form>
        <div className="chips" style={{ marginTop: 12 }}>
          <a className="btn sm" target="_blank" rel="noopener noreferrer" href={'https://chatgpt.com/?q=' + encodeURIComponent(ctxPrompt(s, q))}>Hỏi sâu hơn bằng ChatGPT</a>
          <button className="btn sm" style={{ background: 'var(--mut)' }} onClick={() => { navigator.clipboard?.writeText(ctxPrompt(s, q)); window.open('https://gemini.google.com/app', '_blank', 'noopener') }}>Hỏi bằng Gemini (tự sao chép)</button>
        </div>
      </div>
    </div>
  )
}
