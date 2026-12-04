import { useRef, useState } from 'react'
import { applyBackup, wipeAllData, downloadBackup, hasPrevious, importInterrupted, lastExport, describeConflicts, parseBackup, summarize, undoImport } from '../backup.js'
import { useStore } from '../store.jsx'
import { flushStorage } from '../storage.js'
import { isNative } from '../platform/share.js'

export default function BackupCard() {
  const { s } = useStore()
  const fileRef = useRef()
  const [parsed, setParsed] = useState(null)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const last = lastExport()
  const hasData = s.guests.length + Object.keys(s.done).length + s.favs.length > 0 || !!s.weddingDate || !!s.budget
  const stale = hasData && (!last || Date.now() - Date.parse(last) > 14 * 864e5)
  const ok = (t) => setMsg({ ok: true, t })
  const bad = (t) => setMsg({ ok: false, t })

  const onFile = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    setParsed(null); setMsg(null)
    if (!f) return
    if (f.size > 5 * 1024 * 1024) return bad('Tệp quá lớn (tối đa 5 MB).')
    const r = parseBackup(await f.text(), f.size)
    if (r.error) return bad(r.error)
    setParsed(r)
  }
  const apply = async (mode) => {
    if (mode === 'replace' && hasData && !window.confirm('Thay thế toàn bộ dữ liệu hiện tại bằng bản sao lưu? Có thể hoàn tác bằng nút "Hoàn tác lần nhập gần nhất".')) return
    const r = applyBackup(parsed, mode)
    if (!r.ok) return bad(r.error)
    if (!(await flushStorage())) return bad('Bộ nhớ thiết bị báo lỗi khi ghi dữ liệu nhập. Bấm "Hoàn tác lần nhập gần nhất" rồi thử lại.')
    // Gộp có mục trùng: báo rõ đã giữ gì trước khi tải lại (không âm thầm bỏ dữ liệu). Hoàn tác vẫn dùng được.
    if (r.conflicts?.length) window.alert('Đã gộp dữ liệu. ' + describeConflicts(r.conflicts) + ' Có thể hoàn tác bằng nút "Hoàn tác lần nhập gần nhất".')
    ok('Đã nhập dữ liệu. Đang tải lại…'); setTimeout(() => location.reload(), 600)
  }
  const undo = async () => {
    if (!window.confirm('Hoàn tác lần nhập gần nhất?')) return
    const r = await undoImport(); if (!r.ok) return bad(r.error)
    ok('Đã hoàn tác. Đang tải lại…'); setTimeout(() => location.reload(), 600)
  }
  const wipe = async () => {
    if (!window.confirm('Xóa vĩnh viễn toàn bộ dữ liệu kế hoạch cưới trên thiết bị này? Không thể hoàn tác (bản chụp hoàn tác cũng bị xoá). Khóa AI được giữ lại. Nên xuất bản sao lưu trước.')) return
    setBusy(true)
    const r = await wipeAllData()
    if (!r.ok) { setBusy(false); return bad('Chưa xoá được hết dữ liệu (bộ nhớ thiết bị báo lỗi). Hãy thử lại.') }
    location.href = import.meta.env.BASE_URL
  }
  const exportNow = async () => {
    setBusy(true); setMsg({ ok: true, t: 'Đang tạo tệp sao lưu…' })
    const r = await downloadBackup()
    setBusy(false)
    if (r.ok) return ok(r.web ? 'Đã tạo tệp sao lưu, trình duyệt đang tải xuống.' : 'Đã lưu hoặc gửi tệp sao lưu.')
    if (r.canceled) return bad('Đã huỷ. Chưa có bản sao lưu nào được lưu.')
    bad('Không xuất được tệp sao lưu: ' + r.error)
  }
  return (
    <div className="card" id="backup">
      <h3>Sao lưu dữ liệu</h3>
      <p className="muted" style={{ marginBottom: 8 }}>{isNative()
        ? 'Dữ liệu chỉ nằm trên iPhone này, không đồng bộ lên mạng. Gỡ ứng dụng là mất dữ liệu. Tệp sao lưu được lưu qua bảng Chia sẻ (ví dụ vào Tệp). Khóa AI không nằm trong bản sao lưu.'
        : 'Dữ liệu chỉ nằm trong trình duyệt này, không đồng bộ lên mạng. Xóa dữ liệu trình duyệt là mất. Tệp sao lưu được tải về thư mục Tải xuống. Khóa AI không nằm trong bản sao lưu.'}</p>
      <p data-testid="last-export" style={{ marginBottom: 8 }}>Lần xuất gần nhất: <b>{last ? new Date(last).toLocaleString('vi-VN') : 'chưa từng'}</b></p>
      {stale && <p role="status" className="notice warn" style={{ marginBottom: 8 }}>Hai bạn chưa sao lưu trong 14 ngày qua. Nên xuất bản sao lưu.</p>}
      <div className="chips">
        <button className="btn sm" disabled={busy} onClick={exportNow}>Xuất dữ liệu (JSON)</button>
        <button className="btn sm secondary" onClick={() => fileRef.current.click()}>Nhập từ tệp…</button>
        {importInterrupted() && <p role="alert" style={{ flexBasis: '100%', color: 'var(--danger)' }}>Lần nhập gần nhất bị gián đoạn, dữ liệu có thể chưa đầy đủ. Bấm "Hoàn tác lần nhập gần nhất" để quay lại dữ liệu trước đó.</p>}
        {hasPrevious() && <button className="btn sm secondary" onClick={undo}>Hoàn tác lần nhập gần nhất</button>}
        <button className="btn sm danger-ghost" disabled={busy} onClick={wipe}>Xóa dữ liệu</button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Chọn tệp sao lưu" data-testid="import-file" onChange={onFile} style={{ display: 'none' }} />
      {msg && <p role={msg.ok ? 'status' : 'alert'} data-testid="backup-msg" style={{ marginTop: 8, color: msg.ok ? 'inherit' : 'var(--danger)' }}>{msg.t}</p>}
      {parsed && (
        <div data-testid="import-preview" style={{ marginTop: 12 }}>
          <h4>Xem trước bản sao lưu ({new Date(parsed.backup.exportedAt).toLocaleString('vi-VN')})</h4>
          <table className="tbl"><tbody>{parsed.summary.map(([k, v]) => <tr key={k}><td>{k}</td><td><b>{v}</b></td></tr>)}</tbody></table>
          {hasData && <>
            <h4 style={{ marginTop: 8 }}>Hiện tại trên thiết bị</h4>
            <table className="tbl"><tbody>{summarize(s).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
            <p className="muted" style={{ margin: '8px 0' }}>Gộp: giữ dữ liệu hiện có, thêm phần mới (khách, việc, lịch hẹn, thiệp, nhà cung cấp, yêu thích…); mục trùng mã nhưng khác nội dung được giữ cả hai bản. Thay thế: ghi đè toàn bộ.</p>
          </>}
          <div className="chips">
            {hasData && <button className="btn sm" onClick={() => apply('merge')}>Gộp vào dữ liệu hiện tại</button>}
            <button className="btn sm" onClick={() => apply('replace')}>{hasData ? 'Thay thế dữ liệu hiện tại' : 'Nhập dữ liệu'}</button>
            <button className="btn sm secondary" onClick={() => setParsed(null)}>Hủy</button>
          </div>
        </div>
      )}
    </div>
  )
}
