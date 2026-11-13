import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ChevronRight, Wand2, CalendarCheck, Flame, Clock, BookOpen } from 'lucide-react'
import { useStore } from '../store.jsx'
import { CRITICAL, CATEGORIES, DEALS, daysTo, VENDORS } from '../data.js'

const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export default function Home() {
  const { s, set } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [deal, setDeal] = useState(0)
  const today = new Date()
  const mon = new Date(today); mon.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const week = [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d })
  const days = s.weddingDate ? daysTo(s.weddingDate) : null
  const todayStr = today.toDateString()
  const checked = s.lastCheckin === todayStr
  const checkin = () => {
    if (checked) return
    set((p) => ({ lastCheckin: todayStr, points: p.points + 50, streak: p.streak + 1 }))
  }
  const picked = Object.keys(s.picks).length
  const ask = (text) => { set({ pending: text }); nav('/hoa') }

  return (
    <div className="page">
      <div className="grid2">
        <div>
          <div className="hero">
            <small>Plan Cưới hôm nay · {DOW[today.getDay()]}, {today.toLocaleDateString('vi-VN')}</small>
            {days === null ? (<>
              <h1>Chưa định ngày cưới</h1>
              <p>Cho Hoa biết ngày cưới và khu vực, Hoa sẽ gợi ý đúng việc cần làm</p>
              <Link to="/me"><button className="wbtn">Nhập ngay ›</button></Link>
            </>) : (<>
              <h1>{days >= 0 ? `Còn ${days} ngày đến ngày cưới` : 'Chúc mừng hai bạn!'}</h1>
              <p>Ngày cưới: {new Date(s.weddingDate).toLocaleDateString('vi-VN')} · Khu vực {s.region}</p>
              <Link to="/prep"><button className="wbtn">Xem việc cần làm ›</button></Link>
            </>)}
            <span className="flower">🌸</span>
            <div className="foot">
              <span><Flame size={13} /> Chuỗi {s.streak} ngày</span>
              <span><Clock size={13} /> Hôm nay 3 phút</span>
              <button className={'chip' + (checked ? ' on' : '')} onClick={checkin}>
                <CalendarCheck size={13} style={{ verticalAlign: -2 }} /> {checked ? `Đã điểm danh · ${s.points} điểm` : 'Điểm danh nhận 50 điểm'}
              </button>
              <Link to="/hoa" style={{ marginLeft: 'auto' }}><BookOpen size={13} style={{ verticalAlign: -2 }} /> Hướng dẫn 0/9 ›</Link>
            </div>
          </div>

          <div className="card">
            <h3>🌸 Hỏi AI Planner</h3>
            <form className="ask" onSubmit={(e) => { e.preventDefault(); q && ask(q) }}>
              <input aria-label="Ví dụ: việc cần làm tuần này" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: việc cần làm tuần này" />
              <button aria-label="Tìm"><Search size={18} /></button>
            </form>
            <div className="chips">
              {['Việc cần làm tuần này', 'Kiểm tra ngân sách', 'Gợi ý nhà cung cấp'].map((t) => <button key={t} className="chip2" onClick={() => ask(t)}>{t}</button>)}
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Tuần này: lịch &amp; tiền <Link to="/prep">Xem lịch</Link></h3>
            <div className="week">
              {week.map((d) => <div key={d.getTime()} className={d.toDateString() === todayStr ? 'today' : ''}><span>{DOW[d.getDay()]}</span><b>{d.getDate()}</b></div>)}
            </div>
            <p style={{ fontWeight: 600, marginBottom: 10 }}>Tuần này chưa có lịch</p>
            <Link to="/budget" className="note"><span style={{ fontSize: 30 }}>🪙</span><span style={{ flex: 1 }}>Tuần này chưa cần trả khoản nào</span><ChevronRight size={16} /></Link>
          </div>

          <div className="card">
            <h3>Cần chốt bây giờ <Link to="/explore">Xem bảng</Link></h3>
            <span className="tag red">Đã đặt {picked}/10</span>
            {CRITICAL.map((c) => (
              <Link key={c.key} to={`/explore?type=${c.key === 'venue' ? 'venue' : 'studio'}`} className="row">
                <span className="ic">{c.icon}</span><span className="grow">{c.label}</span>
                <span className="tag">{s.picks[c.key] ? VENDORS.find((v) => v.id === s.picks[c.key])?.name : 'Chưa chọn'}</span><ChevronRight size={16} />
              </Link>
            ))}
            <button className="soft" onClick={() => ask('Khó quyết định, gợi ý nhà cung cấp giúp mình')}><Wand2 size={14} style={{ verticalAlign: -2 }} /> Khó quyết định? Để Hoa gợi ý</button>
          </div>

          <div className="card">
            <h3>Công cụ</h3>
            {[['Bảng nhà cung cấp', '/explore?fav=1', '🗓️'], ['Báo giá', '/budget', '📋'], ['So sánh nhà cung cấp', '/compare', '🍉'], ['Danh sách khách', '/guests', '🎂']].map(([t, to, ic]) => (
              <Link key={t} to={to} className="row"><span className="ic">{ic}</span><span className="grow">{t}</span><ChevronRight size={16} /></Link>
            ))}
          </div>
        </div>
      </div>

      <div className="deal" onClick={() => setDeal((deal + 1) % DEALS.length)} style={{ cursor: 'pointer' }}>
        <span style={{ fontSize: 36 }}>🧧</span>
        <div style={{ flex: 1 }}><b>{DEALS[deal].t}</b> <span style={{ color: '#52525b', marginLeft: 8 }}>{DEALS[deal].d}</span></div>
        <ChevronRight size={18} />
      </div>

      <div className="card cats">
        {CATEGORIES.map(([l, ic, t]) => (
          <button key={l} onClick={() => nav('/explore?type=' + t)}><span className="ic">{ic}</span>{l}</button>
        ))}
      </div>
    </div>
  )
}
