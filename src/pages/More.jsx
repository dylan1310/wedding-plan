import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { guestName } from '../plan.js'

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
        <p style={{ color: 'var(--mut)' }}>{guests.length} khách, {per} người/bàn → cần khoảng {Math.ceil(guests.length / per)} bàn. <Link to="/guests" className="link">Quản lý khách mời</Link></p>
        <p className="muted" style={{ fontSize: 14 }}>Chia theo thứ tự danh sách khách, chỉ để xem nhanh, chưa được lưu.</p>
      </div>
      <div className="grid2">
        {Array.from({ length: tables }, (_, i) => (
          <div key={i} className="card">
            <h3>Bàn {i + 1}</h3>
            {guests.slice(i * per, (i + 1) * per).map((g, j) => <div key={j} className="row">{guestName(g)}</div>)}
          </div>
        ))}
      </div>
    </div>
  )
}

