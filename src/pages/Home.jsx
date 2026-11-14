import { Link } from 'react-router-dom'
import { CalendarHeart, ChevronRight, Users, Wallet, Store, ListChecks, Mail, NotebookPen, Vote, FileText, CalendarClock } from 'lucide-react'
import { useStore } from '../store.jsx'
import { STAGES, daysTo, fmt } from '../data.js'
import { tapLight } from '../platform/native.js'
import { currentStage, nextTasks, upcomingExtra } from '../plan.js'

const TOOLS = [
  ['/guests', 'Khách mời', 'Danh sách hai bên và xác nhận tham dự', Users],
  ['/budget', 'Ngân sách', 'Dự kiến và thực chi theo hạng mục', Wallet],
  ['/schedule', 'Lịch trình ngày cưới', 'Mốc giờ trong ngày cưới', CalendarClock],
  ['/thiep-cuoi', 'Thiệp cưới online', 'Tạo thiệp và trang xác nhận', Mail],
  ['/couple-diary', 'Nhật ký chung', 'Ghi lại hành trình của hai người', NotebookPen],
  ['/couple-vote', 'Bình chọn', 'Cùng chọn khi còn phân vân', Vote],
  ['/documents', 'Tài liệu', 'Báo cáo ngân sách, kịch bản, mẫu tin nhắn', FileText],
]

export default function Home() {
  const { s, set } = useStore()
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const total = STAGES.reduce((a, st) => a + st.tasks.length, 0)
  const doneN = STAGES.reduce((a, st) => a + st.tasks.filter((_, i) => s.done[`${st.id}-${i}`]).length, 0)
  const pct = Math.round((doneN / total) * 100)
  const stage = currentStage(days)
  const next = nextTasks(s.done, stage, 3)
  const upcoming = upcomingExtra(s.extraTasks, 3)
  const guests = s.guests || []
  const confirmed = guests.filter((g) => g.ok).length
  const spent = Object.values(s.spent || {}).reduce((a, b) => a + (+b || 0), 0)
  const over = s.budget > 0 && spent > s.budget
  const toggle = (k) => { if (!s.done[k]) tapLight(); set((p) => ({ done: { ...p.done, [k]: !p.done[k] } })) }
  const dateLabel = s.weddingDate ? new Date(s.weddingDate + 'T00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''

  return (
    <div className="page">
      <h1 className="ptitle">{s.name ? `Chào ${s.name}` : 'Kế hoạch cưới của anh chị'}</h1>

      {days === null ? (
        <section className="hero" aria-label="Bắt đầu">
          <small>Bước đầu tiên</small>
          <h2 style={{ fontSize: 22, margin: '6px 0' }}>Đặt ngày cưới để bắt đầu</h2>
          <p>Plan Cưới sẽ đếm ngược, chia việc theo từng giai đoạn và nhắc những việc nên làm trước.</p>
          <Link to="/me#info" className="wbtn"><CalendarHeart size={18} aria-hidden="true" />Nhập thông tin cưới</Link>
        </section>
      ) : (
        <section className="hero" aria-label="Đếm ngược">
          <small>{days > 0 ? 'Còn lại đến ngày cưới' : days === 0 ? 'Hôm nay' : 'Ngày cưới đã qua'}</small>
          <div className="big-num" style={{ margin: '6px 0 4px' }}>{days > 0 ? `${days} ngày` : days === 0 ? 'Ngày cưới' : `${-days} ngày trước`}</div>
          <p style={{ marginBottom: 0, textTransform: 'capitalize' }}>{dateLabel}</p>
          <div className="foot">
            {stage && <span>Giai đoạn {stage.id}: {stage.title}</span>}
            <span style={{ marginLeft: 'auto' }}>{doneN}/{total} việc · {pct}%</span>
          </div>
          <div className="bar" style={{ marginTop: 10 }} role="progressbar" aria-label="Tiến độ chuẩn bị" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: pct + '%' }} /></div>
        </section>
      )}

      <div className="grid2">
        <div>
          <section className="card">
            <h3>Việc nên làm tiếp <Link to="/prep">Xem tất cả</Link></h3>
            {next.length === 0
              ? <p className="muted">{doneN === total ? 'Đã xong toàn bộ danh sách gợi ý. Chúc mừng anh chị!' : 'Giai đoạn này đã xong. Xem các giai đoạn khác ở tab Chuẩn bị.'}</p>
              : next.map(({ key, title }) => (
                <label key={key} className="task" style={{ paddingLeft: 0 }}>
                  <input type="checkbox" checked={!!s.done[key]} onChange={() => toggle(key)} /><span>{title}</span>
                </label>
              ))}
          </section>
          <section className="card">
            <h3>Lịch sắp tới <Link to="/prep">Lịch</Link></h3>
            {upcoming.length === 0
              ? <p className="muted">Chưa có việc nào có ngày. Chọn một ngày trên lịch ở tab Chuẩn bị để thêm.</p>
              : upcoming.map((t) => (
                <div key={t.i} className="row"><span className="grow">{t.title}</span><span className="tag">{t.date.split('-').reverse().slice(0, 2).join('/')}</span></div>
              ))}
          </section>
        </div>
        <div>
          <div className="stat money">
            <Link to="/guests"><b>{confirmed}/{guests.length}</b>Khách đã xác nhận</Link>
            <Link to="/budget" className={over ? 'over' : ''}><b>{s.budget ? fmt(spent) : '—'}</b>{s.budget ? (over ? 'Vượt ngân sách ' + fmt(spent - s.budget) : 'Đã chi / ' + fmt(s.budget)) : 'Chưa đặt ngân sách'}</Link>
            <Link to="/explore?fav=1"><b>{s.favs.length}</b>Nhà cung cấp đã lưu</Link>
            <Link to="/prep"><b>{pct}%</b>Tiến độ chuẩn bị</Link>
          </div>
          <section className="card">
            <h3>Công cụ</h3>
            {TOOLS.map(([to, t, d, Icon]) => (
              <Link key={to} to={to} className="row"><span className="ic"><Icon size={20} aria-hidden="true" /></span><span className="grow"><b style={{ fontWeight: 600 }}>{t}</b><br /><small>{d}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
            ))}
            <Link to="/explore" className="row"><span className="ic"><Store size={20} aria-hidden="true" /></span><span className="grow"><b style={{ fontWeight: 600 }}>Nhà cung cấp</b><br /><small>Nhà hàng, studio, váy cưới…</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
            <Link to="/prep" className="row"><span className="ic"><ListChecks size={20} aria-hidden="true" /></span><span className="grow"><b style={{ fontWeight: 600 }}>Danh sách việc</b><br /><small>Theo 5 giai đoạn chuẩn bị</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
          </section>
        </div>
      </div>
    </div>
  )
}
