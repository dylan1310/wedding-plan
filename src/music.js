// Nhạc cưới: các mục trong chương trình tiệc và bài hát lấy từ thư mục Google Drive "Nhạc chuẩn bị cưới".
// Plain JS (không React) để unit test import được.
//
// Dữ liệu người dùng (trong state kế hoạch, có trong bản sao lưu):
// - musicPicks: { [slotId]: [songId, ...] }  bài đã chốt cho từng mục, theo thứ tự phát.
// - musicSongs: [{ id: 'ms-...', slot, title, url }]  bài hai bạn tự thêm (link Drive / YouTube / link khác).
// id bài trong catalog = id file Google Drive, nên không được đổi khi sửa tên hiển thị.

export const DRIVE_FOLDER = 'https://drive.google.com/drive/folders/1XTtqODxRN7rqeTQDzHRzQT4SOdCB9crw'

// Thứ tự = thứ tự trong chương trình tiệc.
export const SLOTS = [
  { id: 'don-khach', title: 'Nhạc đón khách', hint: 'Phát nền khi khách đến, nhẹ nhàng; cần nhiều bài (30–60 phút).' },
  { id: 'mc', title: 'Nhạc cho MC bắt đầu', hint: 'Đoạn nhạc hiệu ngắn để MC lên mở màn.' },
  { id: 'chu-re', title: 'Nhạc chú rể bước lên sân khấu', hint: 'Tươi, tự tin; chỉ cần 1 đoạn 1–2 phút.' },
  { id: 'co-dau', title: 'Nhạc cô dâu bước vào lễ đường', hint: 'Khoảnh khắc chính: ba dắt tay cô dâu.' },
  { id: 'len-san-khau', title: 'Nhạc cô dâu và chú rể đi lên sân khấu', hint: 'Sau khi ba trao tay, hai bạn cùng bước lên.' },
  { id: 'ba-me-cd', title: 'Nhạc đón ba mẹ cô dâu', hint: 'Trang trọng, ấm áp.' },
  { id: 'ba-me-cr', title: 'Nhạc đón ba mẹ chú rể', hint: 'Có thể dùng chung bài với ba mẹ cô dâu.' },
  { id: 'banh-kem', title: 'Nhạc cắt bánh kem', hint: 'Vui, nhịp vừa; 1–2 phút.' },
  { id: 'rot-ruou', title: 'Nhạc rót rượu / rót cát', hint: 'Lãng mạn, có cao trào để nâng ly.' },
  // Mục Plan Cưới gợi ý thêm (extra): không tính vào tiến độ, chỉ vào playlist khi đã chọn bài.
  { id: 'nang-ly', extra: true, title: 'Nhạc nâng ly / khai tiệc', hint: 'Ngay sau rót rượu: cả hội trường nâng ly, MC mời khai tiệc. Sôi động, 1–2 phút.' },
  { id: 'an-tiec', extra: true, title: 'Nhạc nền trong bữa tiệc', hint: 'Phát nhỏ khi khách dùng bữa và đi chào bàn; cần nhiều bài (45–60 phút), có thể dùng lại nhạc đón khách.' },
  { id: 'khieu-vu', extra: true, title: 'Nhạc khiêu vũ / bài tặng nhau', hint: 'Điệu nhảy đầu tiên hoặc bài hát hai bạn tặng nhau, nếu chương trình có.' },
  { id: 'tien-khach', extra: true, title: 'Nhạc tiễn khách & chụp ảnh', hint: 'Cuối tiệc khi khách lên chụp ảnh và ra về. Vui, ấm áp.' },
]
export const CORE_SLOTS = SLOTS.filter((x) => !x.extra)

// Bài trong Drive. folder: 'goc' (thư mục chính), 'don-khach' (thư mục con nhạc đón khách), 'backup'.
// Tên file trùng / bản sao (Copy of, (1), bản lyric thứ hai) đã bỏ, chỉ giữ một bản.
const S = (id, title, folder, slot, note) => ({ id, title, folder, slot, ...(note ? { note } : {}) })
export const SONGS = [
  // Thư mục chính: đã đặt tên theo mục
  S('1z1Tlvz4f11dseiQOaRziC9QMF5sDhpXK', 'MC dẫn chương trình', 'goc', 'mc'),
  S('1YEpWHfCZpMszvwGjA7QUpsf2NXsem-Dq', 'Nhạc cô dâu vào lễ đường', 'goc', 'co-dau'),
  S('11A4mpci_j4T75ei8LGZbgPBxXKJsQeZZ', 'Ba dẫn tay cô dâu', 'goc', 'co-dau'),
  S('1kCcOR7qQz64rexPti91xmX0Ec6Y73bST', 'Ba dắt tay cô dâu (bản 2)', 'goc', 'co-dau'),
  S('1rABboWGzRNGjtJuZU5SUhAmd0h2taJqe', 'Đi lễ đường – Like My Father (bản cắt)', 'goc', 'co-dau'),
  S('1JaSDVHeYYCCMyCYbLqpol9RuuoRrVbGy', 'Jax – Like My Father (bản đầy đủ)', 'goc', 'co-dau'),
  S('1rMy-BkP04JrDc9GeZ00_g_rx-dlS5jXM', 'Cô dâu chú rể lên sân khấu', 'goc', 'len-san-khau'),
  S('18ZklBcqwF9bLYtU3Ps4oew_huEPLQxo1', 'Cô dâu chú rể lên sân khấu 2', 'goc', 'len-san-khau', 'Cùng dung lượng với “Nhạc rót cát”, có thể là cùng một bài. Nghe lại để chắc.'),
  S('1fX9tYS5fQxIsVgfveP_L7Q76UXaKAg4l', 'Giới thiệu bố mẹ hai bên', 'goc', 'ba-me-cd', 'Dùng được cho cả ba mẹ hai bên.'),
  S('13-jVl_OSIZmSigguwWLD75y3sD01Nm0I', 'Nhạc cắt bánh kem', 'goc', 'banh-kem'),
  S('1JBd4WpYmMNvQ2QBOtHdjSQcQ7x_-DZZI', 'Rót rượu', 'goc', 'rot-ruou'),
  S('1-794tFDX1gjX2hu5DjFQVH2pFSHPcK6v', 'Nhạc rót cát', 'goc', 'rot-ruou'),
  S('1ORuW8Xkd3sQ2yRghWT9JMjdemNPxKA8b', 'Nhạc dạo ổn định chỗ ngồi', 'goc', 'don-khach', 'Phát cuối giờ đón khách, trước khi MC mở màn.'),
  // Thư mục con "nhạc đón khách"
  S('1upGPRz4-5HBioLNasfonu_puNv9AFbBC', 'Beautiful In White – Shane Filan', 'don-khach', 'don-khach'),
  S('12sbw-JUeFQ5a2bXAllBL_qWMDsufi9nl', 'Một Ngày Hay Trăm Năm (100 Ngày Bên Em OST)', 'don-khach', 'don-khach'),
  S('1Ugozb5TRU5G3WJlJjG9l5DZME2DMsNRE', 'Vạn Vật Như Muốn Ta Bên Nhau – RIO', 'don-khach', 'don-khach'),
  S('1wNANz5JVNNV6nE9zBmkRoHatnbiEu5z4', 'Mãi Mãi Bên Nhau', 'don-khach', 'don-khach'),
  S('1bnN6kjX3OwwQyTvxxPuJ6oxMD4BHR-wX', 'Marry You – Bruno Mars (violin cover)', 'don-khach', 'don-khach'),
  S('1dNx15BawXj22Qd6Arcvj5n4XOML7THjF', 'Đừng Làm Trái Tim Anh Đau', 'don-khach', 'don-khach'),
  S('1DE84-Bgnf5Am4JxqzZMKMjbdM-50LTZu', 'Sugar – Maroon 5', 'don-khach', 'don-khach'),
  S('1k0nCxbCvbqI4s4jJwWRGA-XrJMs3H2ba', 'Đoạn Kết (Happy Ending)', 'don-khach', 'don-khach'),
  S('1LVgKnJUYpmhv_QApE7YdmmRurlKEt1Y_', 'Sao Hạng A – HIEUTHUHAI', 'don-khach', 'don-khach'),
  S('1xEjtbaMmmwEjwsSGUFrf0FtHyxds_QXH', "Can't Help Falling In Love", 'don-khach', 'don-khach'),
  S('1-HVK8W-d58ypT3bwdOPriiFooEUHym-b', 'Lễ Đường', 'don-khach', 'don-khach'),
  S('1SVG4zC8jMELc9fIDJdoSrpZzBH8URaTr', 'Váy Cưới', 'don-khach', 'don-khach'),
  S('1rUFxCau90pEP2JBfs8Xiz7n6w0naNU5S', 'Bang Bang Bang', 'don-khach', 'don-khach'),
  S('1jYnkNQbIwoWdgaAsb5CJgLMej951px2X', 'LAVIEM – Quang Hùng MasterD', 'don-khach', 'don-khach'),
  S('18KGxJtllY7CgSMe7YY2El9-sTAuPCl6x', 'Secret – Anh Trai Say Hi', 'don-khach', 'don-khach'),
  S('1LaoR7P6oQD1zcEBfH9DoPo2Kc2BunHbE', 'DJ Kim Chol – Rico Latino (Nhạc Việt mix 2026)', 'don-khach', 'don-khach', 'Bản mix dài (~52 MB), hợp cho phần tiệc/after party hơn là đón khách.'),
  S('1XPbMZU5oEfqJvI0q6f4-BX-lwdBCP8bq', 'Em Ơi Sau Này – Trịd Minh', 'don-khach', 'don-khach'),
  S('1AbVLgTaKlLvV6ee3eKBVh7I0CAQkXCPY', 'Ngày Đầu Tiên – Đức Phúc', 'don-khach', 'don-khach'),
  S('1x4IBFkMd1DJgOGiYI_S1cOYbrtbLleUh', 'Ta Là Của Nhau – Đông Nhi ft Ông Cao Thắng', 'don-khach', 'don-khach'),
  S('1kDP04Pk_vB_-08oVY2OZRwqm_cQKgyjh', 'Phép Màu (Đàn Cá Gỗ OST) – MAYDAYs', 'don-khach', 'don-khach'),
  S('11WoslK9YUbcAJq-0xZDoxYcHckBTrVvC', 'Ngày Mình Chung Đôi – Hùng Min', 'don-khach', 'don-khach'),
  S('1ZV-8XUG6mwsJjpFQ9cefIqUkOd43m8FI', 'I Belong To You – Jacob Lee', 'don-khach', 'don-khach'),
  S('1BJNw4-HlYShhjcwdhakx8CrjFflx2eeR', 'Em Đồng Ý (I Do) – Đức Phúc x 911', 'don-khach', 'don-khach'),
  S('13Jk5kFyjFDLMVHhMA-_PaOgWxhIBRIB7', 'Một Nhà – Da LAB', 'don-khach', 'don-khach'),
  S('1JTj5Occl4LTi4Gt0SiTw5srMmrSUq8P9', 'Cưới Thôi – Masew x B Ray', 'don-khach', 'don-khach'),
  S('1YoOxlk9xJzM0wKe-jghXRGtYR6v9N71_', 'Cưới Nhau Đi (Yes I Do) – Bùi Anh Tuấn, Hiền Hồ', 'don-khach', 'don-khach'),
  S('1hXFDbGo2MlCsXlQq764xsC8gY_VHMsvi', 'Until You – Shayne Ward', 'don-khach', 'don-khach'),
  // Thư mục "backup": kho dự phòng, chưa xếp vào mục nào (slot = null). Bài đã có ở trên thì không lặp lại.
  S('1l516l8LqmRiUTbPXIZXwNxwzb1UIIaCG', 'Perfect – Ed Sheeran', 'backup', null),
  S('1V06g8tnN_G1si-jI4G_l00Q6mILZ4lkF', 'golden hour – JVKE', 'backup', null),
  S('1VrgqrelsC9rdA-aFBIFEBfOVVIKIqQmq', 'Love Story – Taylor Swift', 'backup', null),
  S('1bugeXUbZMnUxdrtpkOIbJGJjVmszj_ds', 'Love Me Like You Do – Ellie Goulding', 'backup', null),
  S('1dc4AB_7O8I2uqa0v2Uu23CohAl-5s7W4', 'Young and Beautiful (orchestral) – Lana Del Rey', 'backup', null),
  S('1Nh7pThzDGB_dniIN0L0xfh2lo915Q7mc', 'Ordinary (wedding version) – Alex Warren', 'backup', null),
  S('1orgwU1adBp-UuKYRAxnQFNah4qtLbdeo', 'Die With A Smile (piano cover)', 'backup', null),
  S('1KjHhSYwyNeh_BfZ-A2U7qERUGqM0PA4Q', 'My Love – Westlife (piano cover)', 'backup', null),
  S('1kD-eUs3uwDv7GLcwCKXRSTTxinISYh0V', 'Like My Father (piano cover)', 'backup', null),
  S('1GOQn_XN1Fft0WMZFKgFicGiG6xuLkeQJ', 'Ngày Tuyệt Vời Nhất', 'backup', null),
  S('1h9oQiFqvrgLrjvpjdtmEQN0rGmPDCA_E', 'Xứng Đôi Cưới Thôi – Lê Thiện Hiếu', 'backup', null),
  S('1U_4mJWV7DBvhLWKvzfvW11F9HZR35koc', 'Bài Này Không Để Đi Diễn – Anh Tú Atus', 'backup', null),
  S('1GZFymx_hDulEuiY4CcKmQQRmCta_kneU', 'Đúng Người Đúng Thời Điểm – Thanh Hưng', 'backup', null),
  S('1Xni8VwNq40M-MRXGoAuZ4eRP79yWQ0O5', '50 Năm Về Sau', 'backup', null),
  S('1bbcHOcB-nmu9rloLzxCSyFAo_sKGynIM', 'Chỉ Cần Có Nhau – Vũ Cát Tường', 'backup', null),
  S('1OL9GRrKYr3KVV5vGqZ2dK_NaZO3O2x4X', 'Ngày Này, Người Con Gái Này – Vũ Cát Tường', 'backup', null),
  S('1i0jz7R9ym0rW5GZ91feyQiy8BrpXceRX', 'Lễ Đường – Kai Đinh (bản MV)', 'backup', null),
  S('1Zn4wdzrmoKOtg08P9zVsqV-3tWWi1RME', 'Một Đời – 14 Casper & Bon Nghiêm', 'backup', null),
  S('1EsgxOhn9WXrWoa7OoGLSCX-JOU7AV5TV', 'Hơn Cả Yêu – Đức Phúc', 'backup', null),
]

export const FOLDER_LABEL = { goc: 'Thư mục chính', 'don-khach': 'Nhạc đón khách', backup: 'Backup' }

// Gợi ý của Plan Cưới cho mục còn thiếu / ít lựa chọn: bài đã có trong Drive (theo id) và bài chưa có file (nghe trên YouTube).
export const SUGGEST = {
  'chu-re': { drive: ['1V06g8tnN_G1si-jI4G_l00Q6mILZ4lkF', '1l516l8LqmRiUTbPXIZXwNxwzb1UIIaCG', '1GZFymx_hDulEuiY4CcKmQQRmCta_kneU'], web: ['Can\'t Stop the Feeling – Justin Timberlake', 'Anh Sẽ Đón Em – Nguyên, Trang'] },
  'co-dau': { drive: ['1kD-eUs3uwDv7GLcwCKXRSTTxinISYh0V', '1i0jz7R9ym0rW5GZ91feyQiy8BrpXceRX'], web: ['A Thousand Years – Christina Perri (piano)', 'Canon in D – Pachelbel'] },
  'len-san-khau': { drive: ['1Nh7pThzDGB_dniIN0L0xfh2lo915Q7mc', '1VrgqrelsC9rdA-aFBIFEBfOVVIKIqQmq'], web: ['Thinking Out Loud – Ed Sheeran'] },
  'ba-me-cd': { drive: ['1Xni8VwNq40M-MRXGoAuZ4eRP79yWQ0O5'], web: ['Nhật Ký Của Mẹ – Hiền Thục', 'Bông Hồng Cài Áo – Phạm Thế Mỹ'] },
  'ba-me-cr': { drive: ['1fX9tYS5fQxIsVgfveP_L7Q76UXaKAg4l', '1Xni8VwNq40M-MRXGoAuZ4eRP79yWQ0O5'], web: ['Mẹ Yêu Con – Nguyễn Văn Tý', 'Lòng Mẹ – Y Vân'] },
  'banh-kem': { drive: ['1DE84-Bgnf5Am4JxqzZMKMjbdM-50LTZu', '1bnN6kjX3OwwQyTvxxPuJ6oxMD4BHR-wX', '1h9oQiFqvrgLrjvpjdtmEQN0rGmPDCA_E'], web: ['Sugar, Sugar – The Archies', 'Happy – Pharrell Williams'] },
  'rot-ruou': { drive: ['1bugeXUbZMnUxdrtpkOIbJGJjVmszj_ds', '1dc4AB_7O8I2uqa0v2Uu23CohAl-5s7W4', '1orgwU1adBp-UuKYRAxnQFNah4qtLbdeo'], web: ['All of Me – John Legend'] },
  'nang-ly': { drive: ['1GOQn_XN1Fft0WMZFKgFicGiG6xuLkeQJ', '1h9oQiFqvrgLrjvpjdtmEQN0rGmPDCA_E'], web: ['Marry You – Bruno Mars'] },
  'an-tiec': { drive: ['1bbcHOcB-nmu9rloLzxCSyFAo_sKGynIM', '1OL9GRrKYr3KVV5vGqZ2dK_NaZO3O2x4X', '1Zn4wdzrmoKOtg08P9zVsqV-3tWWi1RME', '1EsgxOhn9WXrWoa7OoGLSCX-JOU7AV5TV'], web: ['Ngày Đầu Tiên – Đức Phúc'] },
  'khieu-vu': { drive: ['1l516l8LqmRiUTbPXIZXwNxwzb1UIIaCG', '1orgwU1adBp-UuKYRAxnQFNah4qtLbdeo', '1KjHhSYwyNeh_BfZ-A2U7qERUGqM0PA4Q'], web: ['Until I Found You – Stephen Sanchez'] },
  'tien-khach': { drive: ['1U_4mJWV7DBvhLWKvzfvW11F9HZR35koc', '1GZFymx_hDulEuiY4CcKmQQRmCta_kneU'], web: ['Một Nhà – Da LAB'] },
}

// --- helper thuần ---
const byId = new Map(SONGS.map((x) => [x.id, x]))
export const songById = (id, extra = []) => byId.get(id) || extra.find((x) => x && x.id === id) || null

const DRIVE_RE = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{20,})/
const YT_RE = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/

// Link do người dùng dán: { kind: 'drive'|'youtube'|'link', id?, url } hoặc null nếu không phải http(s).
export function parseSongUrl(url) {
  const u = typeof url === 'string' ? url.trim() : ''
  if (!/^https?:\/\//i.test(u)) return null
  let m = u.match(DRIVE_RE)
  if (m) return { kind: 'drive', id: m[1], url: u }
  m = u.match(YT_RE)
  if (m) return { kind: 'youtube', id: m[1], url: u }
  return { kind: 'link', url: u }
}

// API key Google Drive (chỉ đọc file công khai, giới hạn theo domain trong Google Cloud) để phát thẳng bằng <audio>:
// tải nhanh, tua được, phát liên tục cả playlist. Drive chặn trang khác phát file của nó bằng link tải (lỗi ORB / 403),
// nên không có key thì phải dùng bản xem trước của Drive trong iframe (chậm hơn). Đặt bằng biến môi trường VITE_DRIVE_KEY lúc build.
export const DRIVE_KEY = (import.meta.env && import.meta.env.VITE_DRIVE_KEY) || ''
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)(?:[?#]|$)/i

// Id file Drive của một bài (bài trong catalog, hoặc bài tự thêm bằng link Drive); null nếu không phải Drive.
export function driveId(song) {
  if (!song) return null
  if (song.folder) return song.id
  const p = parseSongUrl(song.url)
  return p && p.kind === 'drive' ? p.id : null
}

// URL phát trực tiếp bằng <audio>; null nếu bài chỉ nghe được qua iframe (YouTube, Drive khi chưa có key) hoặc mở link.
export function audioUrl(song, key = DRIVE_KEY) {
  const id = driveId(song)
  if (id) return key ? `https://www.googleapis.com/drive/v3/files/${id}?alt=media&key=${encodeURIComponent(key)}` : null
  const p = parseSongUrl(song?.url)
  return p && p.kind === 'link' && AUDIO_EXT.test(p.url) ? p.url : null
}

// Hàng đợi phát cả playlist: bài đã chọn theo thứ tự chương trình, mỗi phần tử { slot, song }.
export function playlistQueue(picks = {}, mine = []) {
  const out = []
  for (const sl of SLOTS) for (const id of Array.isArray(picks?.[sl.id]) ? picks[sl.id] : []) {
    const song = songById(id, mine)
    if (song) out.push({ slot: sl.id, song })
  }
  return out
}

export const fmtTime = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60); const x = Math.floor(sec % 60)
  return m + ':' + String(x).padStart(2, '0')
}

// URL để nhúng trình phát trong trang; null nếu không nhúng được (chỉ mở link).
export function embedUrl(song) {
  if (!song) return null
  if (song.folder) return `https://drive.google.com/file/d/${song.id}/preview`
  const p = parseSongUrl(song.url)
  if (!p) return null
  if (p.kind === 'drive') return `https://drive.google.com/file/d/${p.id}/preview`
  if (p.kind === 'youtube') return `https://www.youtube-nocookie.com/embed/${p.id}`
  return null
}
// Chỉ trả link http(s): bài tự thêm có thể đến từ tệp sao lưu nhập vào, không tin url trong đó.
export const openUrl = (song) => (song?.folder ? `https://drive.google.com/file/d/${song.id}/view` : parseSongUrl(song?.url)?.url || '')
export const ytSearch = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q)

// Bài hiển thị trong một mục: bài Drive của mục + bài tự thêm của mục + bài đã chọn từ nơi khác (backup/gợi ý).
export function slotSongs(slotId, picks = {}, mine = []) {
  const own = SONGS.filter((x) => x.slot === slotId)
  const added = (Array.isArray(mine) ? mine : []).filter((x) => x && x.slot === slotId)
  const ids = new Set([...own, ...added].map((x) => x.id))
  const extra = (Array.isArray(picks[slotId]) ? picks[slotId] : []).filter((id) => !ids.has(id)).map((id) => songById(id, mine)).filter(Boolean)
  return [...own, ...added, ...extra]
}

export const togglePick = (picks, slotId, songId) => {
  const cur = Array.isArray(picks?.[slotId]) ? picks[slotId] : []
  return { ...(picks || {}), [slotId]: cur.includes(songId) ? cur.filter((x) => x !== songId) : [...cur, songId] }
}
export const movePick = (picks, slotId, songId, dir) => {
  const cur = Array.isArray(picks?.[slotId]) ? [...picks[slotId]] : []
  const i = cur.indexOf(songId); const j = i + dir
  if (i < 0 || j < 0 || j >= cur.length) return picks
  ;[cur[i], cur[j]] = [cur[j], cur[i]]
  return { ...picks, [slotId]: cur }
}

// Văn bản playlist để gửi MC / DJ.
export function playlistText(picks = {}, mine = []) {
  const lines = ['PLAYLIST NHẠC CƯỚI', '']
  SLOTS.forEach((sl, i) => {
    const ids = Array.isArray(picks[sl.id]) ? picks[sl.id] : []
    const songs = ids.map((id) => songById(id, mine)).filter(Boolean)
    if (sl.extra && !songs.length) return
    lines.push(`${i + 1}. ${sl.title}`)
    if (!songs.length) lines.push('   (chưa chọn)')
    songs.forEach((x, k) => lines.push(`   ${k + 1}) ${x.title} — ${openUrl(x)}`))
  })
  lines.push('', 'Thư mục nhạc: ' + DRIVE_FOLDER)
  return lines.join('\n')
}
