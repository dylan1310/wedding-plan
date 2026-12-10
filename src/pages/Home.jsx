import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarHeart, ChevronRight, Users, Wallet, Mail, FileText, CalendarClock, Music } from 'lucide-react'
import { useStore } from '../store.jsx'
import { STAGES, daysTo, fmt } from '../data.js'
import { tapLight } from '../platform/native.js'
import { currentStage, nextTasks, upcomingAgenda } from '../plan.js'
import { COUPLE } from '../couple.js'

// Quick actions only: the full list of tools lives in Của tôi › Kế hoạch. Nhà cung cấp đã có ở thanh tab nên không lặp lại.
// Khách mời và Ngân sách hiện số liệu thật thay cho mô tả (gộp khối Tổng quan cũ vào đây).
const ACTIONS = [
  ['/guests', 'Khách mời', 'Danh sách và ghi nhận ai sẽ đến', Users],
  ['/budget', 'Ngân sách', 'Dự kiến và thực chi theo hạng mục', Wallet],
  ['/schedule', 'Lịch hẹn', 'Xem váy, thử món, chụp ảnh…', CalendarClock],
  ['/nhac-cuoi', 'Nhạc cưới', 'Nghe thử và chốt playlist theo chương trình', Music],
  ['/thiep-cuoi', 'Thiệp cưới', 'Làm thiệp và ghi lại khách trả lời', Mail],
  ['/documents', 'Tài liệu', 'Báo cáo ngân sách, kịch bản, mẫu tin nhắn', FileText],
]

// Vừa xoá dữ liệu ở /account-deletion (trang tải lại): báo một lần để không tưởng app bị lỗi.
let wipedOnLoad = (() => { try { const w = sessionStorage.getItem('pc-wiped'); sessionStorage.removeItem('pc-wiped'); return !!w } catch { return false } })()

const dm = (iso) => iso.split('-').reverse().slice(0, 2).join('/')

export default function Home() {
  const { s, set } = useStore()
  const [wiped, setWiped] = useState(wipedOnLoad)
  useEffect(() => { wipedOnLoad = false }, [])
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const total = STAGES.reduce((a, st) => a + st.tasks.length, 0)
  const doneN = STAGES.reduce((a, st) => a + st.tasks.filter((_, i) => s.done[`${st.id}-${i}`]).length, 0)
  const pct = Math.round((doneN / total) * 100)
  const stage = currentStage(days)
  const next = nextTasks(s.done, stage, 3)
  const agenda = upcomingAgenda(s.extraTasks, s.schedule, s.done, 5)
  const guests = s.guests || []
  const confirmed = guests.filter((g) => g && g.ok).length
  const spent = Object.values(s.spent || {}).reduce((a, b) => a + (+b || 0), 0)
  const over = s.budget > 0 && spent > s.budget
  const toggle = (k) => { if (!s.done[k]) tapLight(); set((p) => ({ done: { ...p.done, [k]: !p.done[k] } })) }
  const stats = {
    '/guests': guests.length ? <><b>{confirmed}/{guests.length}</b> khách đã xác nhận</> : 'Chưa có danh sách khách',
    '/budget': s.budget ? (over ? <><b>{fmt(spent)}</b> · vượt ngân sách {fmt(spent - s.budget)}</> : <><b>{fmt(spent)}</b> Đã chi / {fmt(s.budget)}</>) : 'Chưa đặt ngân sách',
  }
  const dateLabel = s.weddingDate ? new Date(s.weddingDate + 'T00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''

  return (
    <div className="page">
      <h1 className="ptitle">{s.name ? `Chào ${s.name}` : COUPLE.full}</h1>
      {wiped && <div role="status" className="notice ok" data-testid="wiped-notice" style={{ marginBottom: 12 }}><span className="grow">Đã xoá toàn bộ dữ liệu trên thiết bị. Có tệp sao lưu thì nhập lại ở <Link to="/me#backup" className="textlink">Của tôi › Sao lưu</Link>.</span><button className="linkbtn" onClick={() => setWiped(false)}>Đóng</button></div>}

      {days === null ? (
        <section className="hero" aria-label="Bắt đầu">
          <h2 style={{ fontSize: 22, margin: '6px 0' }}>Chưa chọn ngày cưới</h2>
          <p>Chọn ngày để đếm ngược và xếp việc theo từng giai đoạn.</p>
          <Link to="/me#info" className="wbtn"><CalendarHeart size={18} aria-hidden="true" />Nhập thông tin cưới</Link>
        </section>
      ) : (
        <section className="hero" aria-label="Đếm ngược">
          <small>{days > 0 ? 'Đến ngày cưới' : days === 0 ? 'Hôm nay' : 'Ngày cưới đã qua'}</small>
          <div className="big-num" style={{ margin: '6px 0 4px' }}>{days > 0 ? `${days} ngày` : days === 0 ? 'Ngày cưới' : `${-days} ngày trước`}</div>
          <p style={{ marginBottom: 0, textTransform: 'capitalize' }}>{dateLabel}</p>
          <div className="foot">
            {stage && <span>Giai đoạn {stage.id}: {stage.title}</span>}
            <span style={{ marginLeft: 'auto' }}>{doneN}/{total} việc gợi ý đã xong</span>
          </div>
          <div className="bar" style={{ marginTop: 10 }} role="progressbar" aria-label="Tiến độ chuẩn bị" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${doneN} trên ${total} việc gợi ý đã xong`}><i style={{ width: pct + '%' }} /></div>
        </section>
      )}

      <div className="grid2">
        <div>
          <section className="card">
            <h3>Việc tiếp theo <Link to="/prep">Tất cả việc</Link></h3>
            <p className="muted" data-testid="next-reason" style={{ fontSize: 14, marginBottom: 4 }}>{stage ? 'Gợi ý theo giai đoạn hiện tại' : 'Gợi ý chung, chưa có ngày cưới'}</p>
            {next.length === 0
              ? <p className="muted">{doneN === total ? 'Hai bạn đã xong toàn bộ danh sách gợi ý.' : 'Giai đoạn này đã xong. Xem các giai đoạn khác ở tab Chuẩn bị.'}</p>
              : next.map(({ key, title }) => (
                <label key={key} className="task" style={{ paddingLeft: 0 }}>
                  <input type="checkbox" checked={!!s.done[key]} onChange={() => toggle(key)} /><span>{title}</span>
                </label>
              ))}
          </section>
          <section className="card" aria-label="Lịch sắp tới" data-testid="home-agenda">
            <h3>Lịch sắp tới <Link to="/schedule">Lịch hẹn</Link></h3>
            {agenda.length === 0
              ? <p className="muted">Chưa có lịch hẹn hay việc nào có ngày. Thêm ở <Link to="/schedule" className="textlink">Lịch hẹn</Link> hoặc chọn một ngày trên lịch ở tab Chuẩn bị.</p>
              : agenda.map((x) => (
                <div key={x.key} className="row" data-kind={x.kind}>
                  <span className="grow">{x.title}<br /><small>{x.kind === 'appt' ? 'Lịch hẹn' : 'Việc riêng'}</small></span>
                  <span className={'tag' + (x.overdue ? ' warn' : '')}>{x.overdue ? 'Quá hạn · ' : ''}{dm(x.date)}</span>
                </div>
              ))}
          </section>
        </div>
        <div>
          <section className="card homesum" aria-label="Làm nhanh">
            <h3>Làm nhanh</h3>
            {ACTIONS.map(([to, t, d, Icon]) => (
              <Link key={to} to={to} className={'row' + (to === '/budget' && over ? ' over' : '')}><span className="ic"><Icon size={20} aria-hidden="true" /></span><span className="grow"><b style={{ fontWeight: 600 }}>{t}</b><br /><small>{stats[to] || d}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}
