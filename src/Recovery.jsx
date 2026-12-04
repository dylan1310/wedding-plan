import { Component } from 'react'

// Bắt lỗi khi hiển thị một trang (vd. dữ liệu lạ) để không bao giờ ra màn hình trắng.
// Không đụng tới dữ liệu đã lưu. `resetKey` (đường dẫn hiện tại) đổi thì thử hiển thị lại.
export class ErrorBoundary extends Component {
  state = { error: null, key: this.props.resetKey }
  static getDerivedStateFromError(error) { return { error } }
  static getDerivedStateFromProps(p, s) { return p.resetKey !== s.key ? { error: null, key: p.resetKey } : null }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="page"><div className="card" role="alert" data-testid="page-error">
        <h3>Trang này gặp lỗi khi hiển thị</h3>
        <p style={{ margin: '8px 0' }}>Dữ liệu đã lưu của hai bạn không bị thay đổi. Có thể quay về trang chủ hoặc tải lại ứng dụng.</p>
        <div className="chips">
          <a className="btn sm" href={import.meta.env.BASE_URL}>Về trang chủ</a>
          <button className="btn sm" style={{ background: 'var(--mut)' }} onClick={() => location.reload()}>Tải lại</button>
        </div>
      </div></div>
    )
  }
}

// Hiển thị khi không mở được bộ nhớ native (iOS). Ứng dụng KHÔNG chạy tiếp để tránh ghi vào kho tạm.
export function StorageUnavailable() {
  return (
    <main className="page" style={{ maxWidth: 520, margin: '15vh auto', padding: 16 }}>
      <div className="card" role="alert" data-testid="storage-unavailable">
        <h1 className="ptitle">Không mở được bộ nhớ trên thiết bị</h1>
        <p style={{ margin: '8px 0' }}>Plan Cưới chưa đọc được dữ liệu đã lưu. Dữ liệu của hai bạn không bị thay đổi hay xoá. Ứng dụng tạm dừng để không ghi đè dữ liệu.</p>
        <p style={{ margin: '8px 0', color: 'var(--mut)' }}>Hãy thử lại. Nếu vẫn lỗi, mở khoá máy, đóng hẳn ứng dụng rồi mở lại, hoặc khởi động lại iPhone.</p>
        <button className="btn" onClick={() => location.reload()}>Thử lại</button>
      </div>
    </main>
  )
}
