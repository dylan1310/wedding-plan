// Xuất tệp qua Share sheet trên iOS (Capacitor). Web không dùng đường này.
export const isNative = () => !!(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.())

// Ghi tệp vào thư mục cache rồi mở Share sheet (Lưu vào Tệp, AirDrop...). Trả về true nếu mở được.
export async function shareTextFile(filename, text) {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const { uri } = await Filesystem.writeFile({ path: filename, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
  await Share.share({ title: filename, files: [uri], dialogTitle: 'Lưu bản sao lưu' })
  return true
}
