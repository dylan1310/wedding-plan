// Xuất tệp qua Share sheet trên iOS (Capacitor). Web không dùng đường này.
export const isNative = () => !!(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.())

const loadDeps = async () => {
  const [fs, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  return { Filesystem: fs.Filesystem, Directory: fs.Directory, Encoding: fs.Encoding, Share }
}

// Ghi tệp tạm vào thư mục cache, đọc lại để chắc nội dung đúng, mở Share sheet (Lưu vào Tệp, AirDrop...),
// rồi luôn xoá tệp tạm (tệp chứa dữ liệu cá nhân).
// Trả về { ok: true } chỉ khi Share sheet báo hoàn tất; { ok: false, canceled: true } khi người dùng huỷ;
// { ok: false, error } khi ghi tệp / đọc lại / chia sẻ lỗi. Không bao giờ ném lỗi. `deps` chỉ dùng cho kiểm thử.
export async function shareTextFile(filename, text, deps) {
  let d, written = false
  try {
    d = deps || (await loadDeps())
    const { Filesystem, Directory, Encoding, Share } = d
    const { uri } = await Filesystem.writeFile({ path: filename, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
    written = true
    const back = await Filesystem.readFile({ path: filename, directory: Directory.Cache, encoding: Encoding.UTF8 })
    if (back.data !== text) return { ok: false, error: 'Tệp sao lưu ghi ra không khớp nội dung.' }
    await Share.share({ title: filename, files: [uri], dialogTitle: 'Lưu bản sao lưu' })
    return { ok: true }
  } catch (e) {
    const m = String(e?.message || e || '')
    if (/cancel/i.test(m)) return { ok: false, canceled: true }
    return { ok: false, error: m || 'Lỗi không xác định' }
  } finally {
    if (written) { try { await d.Filesystem.deleteFile({ path: filename, directory: d.Directory.Cache }) } catch { /* ignore */ } }
  }
}
