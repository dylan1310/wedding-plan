import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, Heart, CircleCheck, CircleX } from 'lucide-react'
import { useStore } from '../store.jsx'
import { VENDORS, EXPLORE_CATS } from '../data.js'
import { PROVIDERS, loadAi, saveAi, testConnection } from '../ai.js'
import { useUi } from '../ui.jsx'
import { removeAt, insertAt } from '../plan.js'

// Page title. Back lives in the top bar (one Back for the whole app).
const Back = ({ title }) => <h1 className="ptitle">{title}</h1>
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

function AiConnect() {
  const [c, setC] = useState(loadAi)
  const upd = (patch) => { const n = { ...c, ...patch }; setC(n); saveAi(n) }
  const pv = PROVIDERS[c.provider]
  const [test, setTest] = useState(null)
  const run = async () => { setTest({ loading: true }); setTest(await testConnection()) }
  return (
    <div className="card">
      <h3>Kết nối AI</h3>
      <p style={{ color: 'var(--mut)', marginBottom: 8 }}>Đăng nhập bằng khoá API của chính hai bạn. Khoá chỉ lưu trên thiết bị này và gửi thẳng tới nhà cung cấp, không qua máy chủ nào khác. Đăng nhập bằng tài khoản ChatGPT/Gemini/Claude thông thường không thể dùng cho web ngoài, nên cần khoá API.</p>
      <Chips items={Object.keys(PROVIDERS).map((k) => PROVIDERS[k].name)} on={pv.name} set={(n) => upd({ provider: Object.keys(PROVIDERS).find((k) => PROVIDERS[k].name === n) })} />
      <label className="field">Khoá API {pv.name}<input type="password" autoComplete="off" value={c.keys[c.provider] || ''} onChange={(e) => upd({ keys: { ...c.keys, [c.provider]: e.target.value.trim() } })} placeholder="Dán khoá API" /></label>
      <label className="field">Mô hình<input value={c.models[c.provider] || ''} onChange={(e) => upd({ models: { ...c.models, [c.provider]: e.target.value.trim() } })} placeholder={pv.model} /></label>
      <p style={{ fontSize: 12, color: 'var(--mut)' }}>{c.keys[c.provider] ? <><CircleCheck size={14} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--brand)' }} /> Đã kết nối</> : 'Chưa kết nối'} · <a href={pv.link} className="textlink" target="_blank" rel="noopener noreferrer">Lấy khoá API</a>{c.provider === 'gemini' ? ' · Tạo ảnh dùng mô hình ' + PROVIDERS.gemini.imageModel : ''}</p>
      <div className="chips" style={{ marginTop: 8 }}>
        <button className="btn sm" onClick={run} disabled={test?.loading}>{test?.loading ? 'Đang kiểm tra…' : 'Kiểm tra kết nối'}</button>
        {c.keys[c.provider] && <button className="btn sm secondary" onClick={() => { upd({ keys: { ...c.keys, [c.provider]: '' } }); setTest(null) }}>Ngắt kết nối</button>}
      </div>
      {test && !test.loading && (
        <div data-testid="ai-test-result" role={test.ok ? 'status' : 'alert'} style={{ marginTop: 8, fontSize: 13, color: test.ok ? 'inherit' : 'var(--danger)' }}>
          <b className="ihead">{test.ok ? <><CircleCheck size={16} aria-hidden="true" />Kết nối thành công</> : <><CircleX size={16} aria-hidden="true" />Kết nối thất bại</>}</b>
          <div>{test.provider} · mô hình {test.model}{test.key ? ` · khoá ${test.key}` : ''}{test.ms ? ` · ${test.ms} ms` : ''}</div>
          {test.ok ? <div>Phản hồi: {test.reply || '(trống)'}</div> : <div>{test.error}</div>}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  return (
    <div className="page">
      <Back title="Cài đặt" />
      <AiConnect />
      <div className="card">
        <h3>Dữ liệu của hai bạn</h3>
        <p className="muted" style={{ marginBottom: 8 }}>Plan Cưới không có tài khoản hay máy chủ. Kế hoạch chỉ lưu trên thiết bị này; hãy xuất bản sao lưu định kỳ.</p>
        <Link to="/me#backup" className="row">Sao lưu và khôi phục</Link>
        <Link to="/account-deletion" className="row" style={{ color: 'var(--danger)' }}>Xoá toàn bộ dữ liệu</Link>
      </div>
      <div className="card"><Link to="/terms" className="row">Điều khoản sử dụng</Link><Link to="/privacy" className="row">Chính sách bảo mật</Link></div>
      <p className="muted" style={{ textAlign: 'center', fontSize: 14 }}>Phiên bản 2.2.0</p>
    </div>
  )
}

const FAQ_CATS = {
  'Bắt đầu và tính năng': [['Plan Cưới là ứng dụng gì?', 'Sổ tay chuẩn bị cưới riêng tư: việc cần làm, đếm ngược, khách mời, ngân sách, nhà cung cấp, thiệp và nhật ký. Trợ lý AI là tuỳ chọn, dùng khoá API của hai bạn.'], ['Chuẩn bị cưới nên bắt đầu từ đâu?', 'Đặt ngày cưới và ngân sách, rồi làm theo checklist từng giai đoạn ở tab Chuẩn bị.'], ['Dùng danh sách việc cần làm như thế nào?', 'Đánh dấu từng việc theo giai đoạn ở tab Chuẩn bị, hoặc chọn một ngày trên lịch để thêm việc riêng.'], ['Hai người có dùng chung được không?', 'Plan Cưới chưa đồng bộ giữa hai thiết bị. Có thể xuất bản sao lưu rồi nhập vào thiết bị kia bằng chế độ Gộp.'], ['iPhone có dùng được không?', 'Có. Dữ liệu trên mỗi thiết bị là riêng; dùng sao lưu để chuyển sang thiết bị khác.']],
  'AI và mô phỏng': [['Trợ lý cưới AI tư vấn được những gì?', 'Ngân sách, thứ tự việc, gợi ý nhà cung cấp.'], ['Thử váy cưới, trang điểm bằng AI như thế nào?', 'Vào AI Studio, chọn công cụ và nhập yêu cầu. Công cụ chạy bằng khoá API của hai bạn, hoặc mở ChatGPT/Gemini với lời nhắc đã soạn sẵn.'], ['Ảnh đã tải lên được xử lý như thế nào?', 'Plan Cưới không lưu ảnh lên máy chủ nào. Ảnh chỉ được gửi tới nhà cung cấp AI hai bạn chọn để tạo kết quả, theo chính sách của nhà cung cấp đó.']],
  'Tài khoản và dữ liệu': [['Có cần đăng ký tài khoản không?', 'Không. Plan Cưới không có tài khoản hay máy chủ; mọi dữ liệu nằm trên thiết bị hai bạn đang dùng.'], ['Xoá dữ liệu thì sao?', 'Vào Cài đặt › Xoá toàn bộ dữ liệu. Dữ liệu bị xoá khỏi thiết bị và không khôi phục được, trừ khi hai bạn đã xuất bản sao lưu.'], ['Làm sao để không mất dữ liệu?', 'Vào Của tôi › Sao lưu dữ liệu và xuất tệp JSON định kỳ. Khoá AI không nằm trong bản sao lưu.']],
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
        <div key={q} className="card" style={{ padding: 0 }}>
          <button type="button" aria-expanded={open === q} onClick={() => setOpen(open === q ? '' : q)} style={{ width: '100%', textAlign: 'left', padding: 16, fontWeight: 600, minHeight: 44 }}>{q}</button>
          {open === q && <p style={{ padding: '0 16px 16px', color: 'var(--ink-2)' }}>{a}</p>}
        </div>
      ))}
      <Empty title="Không tìm thấy câu trả lời?" text="Hỏi trợ lý Hoa (cần kết nối khoá AI của hai bạn trong Cài đặt)." to="/hoa" cta="Hỏi Hoa" />
    </div>
  )
}

export function Quote() {
  const { s } = useStore()
  const qs = s.quotes || []
  return (
    <div className="page">
      <Back title="Danh sách hỏi giá" />
      <p className="muted" style={{ marginBottom: 12 }}>Những nhà cung cấp hai bạn định hỏi giá. Plan Cưới không gửi yêu cầu đi — hai bạn tự liên hệ, có thể soạn tin nhắn ở mục Tài liệu.</p>
      {qs.length === 0
        ? <Empty title="Chưa có nhà cung cấp nào" text="Mở một nhà cung cấp và bấm Thêm vào danh sách hỏi giá." to="/explore" cta="Xem nhà cung cấp" />
        : <div className="card">{qs.map((q) => <Link key={q.id} to={'/vendor/' + q.id} className="row"><span><b>{q.name}</b><br /><small>{q.date}</small></span></Link>)}<Link to="/documents" className="btn sm secondary" style={{ marginTop: 10 }}>Soạn tin nhắn hỏi giá</Link></div>}
      <Link to="/board" className="btn sm secondary" style={{ marginTop: 10 }}>Bảng theo dõi nhà cung cấp</Link>
    </div>
  )
}
const CAT_LABEL = Object.fromEntries(EXPLORE_CATS.map(([k, l]) => [k, l]))
export function Favorites() {
  const { s, set } = useStore()
  const { toast } = useUi()
  const favs = VENDORS.filter((v) => s.favs.includes(v.id))
  const remove = (v) => {
    const i = s.favs.indexOf(v.id)
    set((p) => ({ favs: p.favs.filter((x) => x !== v.id) }))
    toast('Đã bỏ ' + v.name + ' khỏi yêu thích', { action: { label: 'Hoàn tác', run: () => set((p) => (p.favs.includes(v.id) ? {} : { favs: [...p.favs.slice(0, i), v.id, ...p.favs.slice(i)] })) } })
  }
  return (
    <div className="page">
      <Back title="Danh sách yêu thích" />
      {favs.length > 0
        ? favs.map((v) => (
          <div key={v.id} className="deal">
            <Link to={'/vendor/' + v.id} style={{ flex: 1, minWidth: 0 }}><b>{v.name}</b><br /><small className="muted">{CAT_LABEL[v.type]} · {v.area}</small></Link>
            <button className="iconbtn" aria-label={'Bỏ yêu thích ' + v.name} onClick={() => remove(v)}><Heart size={18} fill="var(--brand)" stroke="var(--brand)" /></button>
          </div>))
        : <Empty title="Chưa có mục yêu thích" text="Nhấn nút tim ở trang Khám phá để lưu nhà cung cấp hai bạn thích." to="/explore" cta="Khám phá nhà cung cấp" />}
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
        <Link className="chip2" to="/blog">Blog</Link><span className="chip2 on">Cộng đồng</span>
      </div>
      <Chips items={POST_CATS} on={c} set={setC} />
      <input className="field" style={{ width: '100%', marginBottom: 10 }} aria-label="Tìm tiêu đề, nội dung bài viết" placeholder="Tìm tiêu đề, nội dung bài viết" value={q} onChange={(e) => setQ(e.target.value)} />
      {posts.length === 0
        ? <Empty title="Chưa có bài viết nào" text="Bài viết chỉ lưu trên thiết bị này, không đăng lên mạng và không ai khác đọc được." to="/community/write" cta="Viết bài" />
        : <>{posts.map((p) => <Link key={p.id} to={'/community/' + p.id} className="card" style={{ display: 'block' }}><span className="tag">{p.c}</span><h3>{p.t}</h3><p style={{ color: 'var(--mut)' }}>{p.b.slice(0, 120)}</p></Link>)}<Link to="/community/write" className="btn sm">Viết bài</Link></>}
    </div>
  )
}

export function CoupleVote() {
  const { s, set } = useStore()
  const { confirm, toast } = useUi()
  const [t, setT] = useState(''), [a, setA] = useState(''), [b, setB] = useState('')
  const [editing, setEditing] = useState(null)
  const votes = s.votes || []
  const add = (e) => { e.preventDefault(); if (t.trim() && a.trim() && b.trim()) { set((p) => ({ votes: [...(p.votes || []), { id: Date.now(), t: t.trim(), a: a.trim(), b: b.trim(), va: 0, vb: 0 }] })); setT(''); setA(''); setB('') } }
  const cast = (id, k) => set((p) => ({ votes: (p.votes || []).map((v) => (v.id === id ? { ...v, [k]: (v[k] || 0) + 1 } : v)) }))
  const save = (e) => { e.preventDefault(); const { id, t: nt, a: na, b: nb } = editing; if (!nt.trim() || !na.trim() || !nb.trim()) return; set((p) => ({ votes: (p.votes || []).map((v) => (v.id === id ? { ...v, t: nt.trim(), a: na.trim(), b: nb.trim() } : v)) })); setEditing(null) }
  const del = async (v) => {
    if (!(await confirm({ title: 'Xoá chủ đề này?', body: '“' + v.t + '” và số phiếu sẽ bị xoá.', confirmLabel: 'Xoá', danger: true }))) return
    set((p) => ({ votes: (p.votes || []).filter((x) => x.id !== v.id) }))
    toast('Đã xoá chủ đề')
  }
  return (
    <div className="page">
      <Back title="Bình chọn chung" />
      <form className="card" onSubmit={add}>
        <h3>Tạo chủ đề mới</h3>
        <input className="field" aria-label="Chủ đề còn phân vân" placeholder="Chủ đề còn phân vân" value={t} onChange={(e) => setT(e.target.value)} />
        <input className="field" aria-label="Lựa chọn A" placeholder="Lựa chọn A" value={a} onChange={(e) => setA(e.target.value)} />
        <input className="field" aria-label="Lựa chọn B" placeholder="Lựa chọn B" value={b} onChange={(e) => setB(e.target.value)} />
        <button className="btn sm" disabled={!t.trim() || !a.trim() || !b.trim()}>Tạo</button>
      </form>
      {votes.length === 0 && <Empty title="Chưa có chủ đề nào" text="Hai bạn đang phân vân điều gì? Tạo chủ đề để cùng bình chọn." />}
      {votes.map((v) => editing && editing.id === v.id ? (
        <form key={v.id} className="card" onSubmit={save}>
          <input className="field" aria-label="Sửa chủ đề" value={editing.t} onChange={(e) => setEditing({ ...editing, t: e.target.value })} />
          <input className="field" aria-label="Sửa lựa chọn A" value={editing.a} onChange={(e) => setEditing({ ...editing, a: e.target.value })} />
          <input className="field" aria-label="Sửa lựa chọn B" value={editing.b} onChange={(e) => setEditing({ ...editing, b: e.target.value })} />
          <div className="chips"><button className="btn sm">Lưu</button><button type="button" className="btn sm secondary" onClick={() => setEditing(null)}>Huỷ</button></div>
        </form>
      ) : (
        <div key={v.id} className="card">
          <h3><span>{v.t}</span><span style={{ display: 'flex' }}>
            <button className="iconbtn" aria-label={'Sửa chủ đề ' + v.t} onClick={() => setEditing({ id: v.id, t: v.t, a: v.a, b: v.b })}><Pencil size={18} /></button>
            <button className="iconbtn danger" aria-label={'Xoá chủ đề ' + v.t} onClick={() => del(v)}><Trash2 size={18} /></button>
          </span></h3>
          <div className="row"><button className="btn sm secondary" onClick={() => cast(v.id, 'va')}>{v.a}</button><b>{v.va}</b></div>
          <div className="row"><button className="btn sm secondary" onClick={() => cast(v.id, 'vb')}>{v.b}</button><b>{v.vb}</b></div>
        </div>
      ))}
    </div>
  )
}

export function CoupleDiary() {
  const { s, set, commit } = useStore()
  const { toast } = useUi()
  const [txt, setTxt] = useState('')
  const [editing, setEditing] = useState(null)
  const diary = s.diary || []
  const add = (e) => { e.preventDefault(); if (txt.trim()) { set((p) => ({ diary: [{ id: Date.now(), d: new Date().toLocaleDateString('vi-VN'), txt: txt.trim() }, ...(p.diary || [])] })); setTxt('') } }
  const save = (e) => { e.preventDefault(); if (!editing.txt.trim()) return; set((p) => ({ diary: (p.diary || []).map((x) => (x.id === editing.id ? { ...x, txt: editing.txt.trim() } : x)) })); setEditing(null) }
  // Xoá có Hoàn tác (cùng kiểu với Lịch hẹn, Khách mời). Chỉ báo "Đã xoá" khi bộ nhớ đã ghi xong;
  // Hoàn tác đưa trang về đúng vị trí cũ. Hết thời gian Hoàn tác thì trang bị xoá hẳn.
  const FAIL = 'Chưa lưu được thay đổi: bộ nhớ thiết bị báo lỗi. Hãy thử lại.'
  const del = async (x) => {
    let i = -1
    const ok = await commit((p) => { const list = p.diary || []; i = list.findIndex((y) => y.id === x.id); return i < 0 ? {} : { diary: removeAt(list, i)[0] } })
    if (!ok) { toast(FAIL, { error: true }); return }
    if (i < 0) return
    if (editing && editing.id === x.id) setEditing(null)
    toast('Đã xoá trang nhật ký ngày ' + x.d, { action: { label: 'Hoàn tác', run: async () => {
      const back = await commit((p) => ((p.diary || []).some((y) => y.id === x.id) ? {} : { diary: insertAt(p.diary || [], i, x) }))
      if (!back) toast(FAIL, { error: true })
    } } })
  }
  return (
    <div className="page">
      <Back title="Nhật ký chung" />
      <form className="card" onSubmit={add}>
        <textarea className="field" rows="3" aria-label="Hôm nay hai bạn muốn ghi nhớ điều gì?" placeholder="Hôm nay hai bạn muốn ghi nhớ điều gì?" value={txt} onChange={(e) => setTxt(e.target.value)} />
        <button className="btn sm" disabled={!txt.trim()}>Lưu nhật ký</button>
      </form>
      {diary.length === 0 && <Empty title="Chưa có nhật ký" text="Ghi lại điều hai bạn muốn nhớ trong lúc chuẩn bị cưới." />}
      {diary.map((x) => editing && editing.id === x.id ? (
        <form key={x.id} className="card" onSubmit={save}>
          <small className="muted">{x.d}</small>
          <textarea className="field" rows="3" aria-label="Sửa nhật ký" value={editing.txt} onChange={(e) => setEditing({ ...editing, txt: e.target.value })} />
          <div className="chips"><button className="btn sm">Lưu</button><button type="button" className="btn sm secondary" onClick={() => setEditing(null)}>Huỷ</button></div>
        </form>
      ) : (
        <div key={x.id} className="card">
          <div style={{ display: 'flex', alignItems: 'center' }}><small className="muted" style={{ flex: 1 }}>{x.d}</small>
            <button className="iconbtn" aria-label={'Sửa nhật ký ngày ' + x.d} onClick={() => setEditing({ id: x.id, txt: x.txt })}><Pencil size={18} /></button>
            <button className="iconbtn danger" aria-label={'Xoá nhật ký ngày ' + x.d} onClick={() => del(x)}><Trash2 size={18} /></button>
          </div>
          <p style={{ whiteSpace: 'pre-wrap' }}>{x.txt}</p>
        </div>
      ))}
    </div>
  )
}
