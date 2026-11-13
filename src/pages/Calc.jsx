import { useState } from 'react'
import { Link } from 'react-router-dom'

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý']
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']
const HANH = ['', 'Kim', 'Thủy', 'Hỏa', 'Thổ', 'Mộc']
const SINH = { Kim: 'Thủy', Thủy: 'Mộc', Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim' }
const KHAC = { Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' }
const CUNG = { 1: 'Khảm', 2: 'Khôn', 3: 'Chấn', 4: 'Tốn', 6: 'Càn', 7: 'Đoài', 8: 'Cấn', 9: 'Ly' }
const DONG = ['Khảm', 'Ly', 'Chấn', 'Tốn']

const canOf = (y) => (y + 6) % 10
const chiOf = (y) => (y + 8) % 12
const canChi = (y) => `${CAN[canOf(y)]} ${CHI[chiOf(y)]}`
const napAm = (y) => {
  const c = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5][canOf(y)]
  const z = [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2][chiOf(y)]
  let v = c + z; if (v > 5) v -= 5
  return HANH[v]
}
const cungPhi = (y, male) => {
  let r = String(y).split('').reduce((a, b) => a + +b, 0)
  while (r > 9) r = String(r).split('').reduce((a, b) => a + +b, 0)
  let v = y < 2000 ? (male ? 11 - r : 4 + r) : (male ? 9 - r : 6 + r)
  while (v > 9) v -= 9
  while (v <= 0) v += 9
  if (v === 5) v = male ? 2 : 8
  return CUNG[v]
}

const CAN_HOP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]]
const CAN_XUNG = [[0, 6], [1, 7], [2, 8], [3, 9]]
const LUC_HOP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]
const LUC_XUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]]
const TAM_HOP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]
const has = (list, a, b) => list.some((p) => p.includes(a) && p.includes(b) && a !== b)

function score(y1, y2) {
  const [a, b] = [canOf(y1), canOf(y2)]
  const [c, d] = [chiOf(y1), chiOf(y2)]
  const can = has(CAN_HOP, a, b) ? 2.5 : has(CAN_XUNG, a, b) ? 0 : 1.25
  const chi = has(LUC_HOP, c, d) || TAM_HOP.some((g) => g.includes(c) && g.includes(d) && c !== d) ? 2.5 : has(LUC_XUNG, c, d) ? 0 : 1.25
  const h1 = napAm(y1), h2 = napAm(y2)
  const hanh = SINH[h1] === h2 || SINH[h2] === h1 ? 2.5 : KHAC[h1] === h2 || KHAC[h2] === h1 ? 0 : 1.25
  const c1 = cungPhi(y1, true), c2 = cungPhi(y2, false)
  const cung = DONG.includes(c1) === DONG.includes(c2) ? 2.5 : 0
  return { can, chi, hanh, cung, total: can + chi + hanh + cung, c1, c2, h1, h2 }
}

const Years = ({ value, onChange, label }) => (
  <label className="field">{label}
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Năm sinh (âm lịch)</option>
      {Array.from({ length: 60 }, (_, i) => 2010 - i).map((y) => <option key={y} value={y}>{y} · {canChi(y)}</option>)}
    </select>
  </label>
)

const Hero = ({ title, desc }) => (
  <div className="calc-hero">
    <div className="crumb"><Link to="/">Trang chủ</Link> › <Link to="/cam-nang">Cẩm nang cưới</Link> › {title}</div>
    <h1>{title}</h1>
    <p>{desc}</p>
    <small>Đây là cách xem theo quan niệm dân gian, để tham khảo và giữ nét văn hóa, không phải lời tiên đoán. Pháp luật chỉ quy định tuổi kết hôn: nữ từ đủ 18 tuổi, nam từ đủ 20 tuổi.</small>
  </div>
)

export function TuoiVoChong() {
  const [h, setH] = useState('')
  const [w, setW] = useState('')
  const r = h && w ? score(+h, +w) : null
  const verdict = !r ? '' : r.total >= 7.5 ? 'Rất hợp' : r.total >= 5 ? 'Khá hợp' : r.total >= 2.5 ? 'Tạm ổn, cần cân nhắc' : 'Ít hợp'
  return (
    <div className="page">
      <Hero title="Xem tuổi vợ chồng có hợp nhau không" desc="Nhập năm sinh âm lịch của hai người. Công cụ so sánh bốn tiêu chí dân gian thường dùng: ngũ hành nạp âm, thiên can, địa chi và cung phi bát trạch, mỗi tiêu chí 2,5 điểm." />
      <div className="grid2">
        <div className="card">
          <h3>Chồng / Vợ</h3>
          <Years label="Chồng" value={h} onChange={setH} />
          <Years label="Vợ" value={w} onChange={setW} />
        </div>
        {r && (
          <div className="card">
            <h3>Kết quả: {r.total.toFixed(1).replace('.', ',')}/10 · {verdict}</h3>
            <table className="tbl"><thead><tr><th>Tiêu chí</th><th>Chồng</th><th>Vợ</th><th>Điểm</th></tr></thead><tbody>
              <tr><td>Ngũ hành nạp âm</td><td>{r.h1}</td><td>{r.h2}</td><td>{r.hanh}</td></tr>
              <tr><td>Thiên can</td><td>{CAN[canOf(+h)]}</td><td>{CAN[canOf(+w)]}</td><td>{r.can}</td></tr>
              <tr><td>Địa chi</td><td>{CHI[chiOf(+h)]}</td><td>{CHI[chiOf(+w)]}</td><td>{r.chi}</td></tr>
              <tr><td>Cung phi bát trạch</td><td>{r.c1}</td><td>{r.c2}</td><td>{r.cung}</td></tr>
            </tbody></table>
            <p style={{ color: 'var(--mut)', marginTop: 10, fontSize: 12 }}>Thang điểm: hợp 2,5 · bình thường 1,25 · khắc/xung 0.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function KimLau() {
  const [by, setBy] = useState('')
  const [wy, setWy] = useState(new Date().getFullYear() + 1)
  const age = by ? wy - +by + 1 : null
  const m = age ? age % 9 : null
  const bad = m !== null && [1, 3, 6, 8].includes(m)
  const next = age ? [...Array(12)].map((_, i) => wy + i).find((y) => ![1, 3, 6, 8].includes((y - +by + 1) % 9)) : null
  return (
    <div className="page">
      <Hero title="Kim Lâu là gì? Tính tuổi Kim Lâu khi cưới hỏi" desc="Kim Lâu là một tục kiêng khi cưới: theo dân gian, cô dâu không nên cưới vào năm tuổi mụ chia 9 dư 1, 3, 6 hoặc 8." />
      <div className="grid2">
        <div className="card">
          <h3>Cô dâu</h3>
          <Years label="Năm sinh âm lịch" value={by} onChange={setBy} />
          <label className="field">Năm dự định cưới (âm lịch)<input type="number" value={wy} onChange={(e) => setWy(+e.target.value)} /></label>
        </div>
        {age && (
          <div className="card">
            <h3>{bad ? 'Phạm Kim Lâu' : 'Không phạm Kim Lâu'}</h3>
            <p>Tuổi mụ năm {wy}: <b>{age}</b> (chia 9 dư {m}).</p>
            <p style={{ marginTop: 8 }}>{bad ? <>Năm này phạm Kim Lâu. Năm gần nhất không phạm: <b>{next}</b>.</> : 'Năm này không phạm Kim Lâu.'}</p>
            <p style={{ color: 'var(--mut)', marginTop: 10, fontSize: 12 }}>Chưa tính Hoang Ốc và Tam Tai. Mốc chuyển năm theo âm lịch (sau Tết).</p>
          </div>
        )}
      </div>
    </div>
  )
}
