import { PREWEDDING_STUDIOS } from './studios.js'
import { CONTENT_VENDORS } from './content/index.js'
export const STAGES = [
  { id: 1, title: 'Bắt đầu chuẩn bị đám cưới', from: 365, to: 183, tasks: [
    'Thống nhất ngân sách và quy mô tiệc', 'Chọn ngày cưới (xem ngày tốt, tuổi)', 'Hai bên gia đình gặp mặt, bàn kế hoạch',
    'Lập danh sách khách mời sơ bộ', 'Chuẩn bị lễ dạm ngõ' ] },
  { id: 2, title: 'Ký hợp đồng nhà hàng và chụp ảnh, váy cưới, trang điểm', from: 183, to: 120, tasks: [
    'Tham quan và so sánh nhà hàng tiệc cưới', 'Đặt cọc nhà hàng, ký hợp đồng', 'Chọn studio chụp ảnh cưới',
    'Chọn váy cưới, vest, áo dài', 'Chọn nhà trang điểm' ] },
  { id: 3, title: 'Chuẩn bị đồ cưới và trang sức', from: 120, to: 58, tasks: [
    'Mua nhẫn cưới', 'Chuẩn bị lễ ăn hỏi (tráp, trầu cau)', 'Chụp ảnh cưới', 'Đặt thiệp cưới', 'Chọn MC, ban nhạc' ] },
  { id: 4, title: 'Tuần trăng mật và thiệp cưới', from: 58, to: 29, tasks: [
    'Đặt tour tuần trăng mật', 'Chốt danh sách khách', 'In và gửi thiệp mời', 'Đăng ký kết hôn', 'Chốt thực đơn với nhà hàng' ] },
  { id: 5, title: 'Kiểm tra cuối cùng', from: 29, to: 0, tasks: [
    'Xác nhận lại khách mời', 'Sắp xếp sơ đồ bàn tiệc', 'Chuẩn bị phong bì, quà cảm ơn', 'Tổng duyệt chương trình', 'Nghỉ ngơi trước ngày cưới' ] },
]

export const CRITICAL = [
  { key: 'venue', label: 'Địa điểm (nhà hàng tiệc cưới)', icon: '🏛️' },
  { key: 'studio', label: 'Chụp ảnh cưới (studio)', icon: '📸' },
  { key: 'dress', label: 'Váy cưới', icon: '👗' },
]

export const EXPLORE_CATS = [
  ['all', 'Tất cả', '❤️'], ['venue', 'Nhà hàng tiệc cưới', '🏛️'], ['studio', 'Studio pre-wedding', '📸'], ['flower', 'Hoa cưới', '💐'],
  ['dress', 'Váy cưới', '👗'], ['aodai', 'Áo dài cưới', '👘'], ['vest', 'Vest cưới', '🤵'], ['makeup', 'Trang điểm', '💄'],
  ['propose', 'Nhẫn cầu hôn', '💎'], ['ring', 'Nhẫn cưới', '💍'], ['jewelry', 'Trang sức cưới', '📿'], ['tray', 'Tráp ăn hỏi', '🎁'], ['planner', 'Wedding planner', '📋'],
]

// Ghi chú chung cho danh sách nhà cung cấp. Mọi thông tin có link nguồn ở trang chi tiết.
export const VENDOR_NOTE = 'Thông tin gom từ website, fanpage chính thức, bài tổng hợp và bình luận công khai (link nguồn ở từng nhà cung cấp). Giá và khuyến mãi đổi theo thời điểm: hai bạn hỏi lại trước khi chốt.'

export const VENDORS = [...CONTENT_VENDORS, ...PREWEDDING_STUDIOS]

export const TIPS = [
  ['Lễ dạm ngõ cần chuẩn bị gì', 'le-dam-ngo-can-chuan-bi-gi'],
  ['Đăng ký kết hôn cần giấy tờ gì', 'dang-ky-ket-hon-can-giay-to-gi'],
  ['Lời chúc đám cưới hay, ngắn gọn, ý nghĩa', 'loi-chuc-dam-cuoi'],
  ['Cách tạo thiệp cưới online miễn phí', 'cach-tao-thiep-cuoi-online-mien-phi'],
  ['Thứ tự chuẩn bị đám cưới: bắt đầu từ đâu', 'thu-tu-chuan-bi-dam-cuoi'],
  ['Chi phí chuẩn bị cưới: hạng mục và cách ước tính', 'chi-phi-chuan-bi-cuoi'],
  ['Lưu ý khi ký hợp đồng nhà hàng tiệc cưới', 'luu-y-hop-dong-nha-hang-tiec-cuoi'],
]

export const BUDGET_ITEMS = [
  ['Nhà hàng tiệc cưới', 50], ['Chụp ảnh cưới', 8], ['Váy cưới, vest, áo dài', 8], ['Trang điểm', 3], ['Nhẫn cưới, trang sức', 10],
  ['Thiệp cưới', 2], ['Lễ dạm ngõ, ăn hỏi', 10], ['Hoa, trang trí', 5], ['MC, nhạc', 2], ['Khác', 2],
]

export const fmt = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(n)) + 'đ'
export const daysTo = (d) => Math.ceil((new Date(d) - new Date(new Date().toDateString())) / 864e5)

// Âm lịch qua Intl (Chrome/Node có ICU)
const lunarFmt = new Intl.DateTimeFormat('en-u-ca-chinese', { day: 'numeric', month: 'numeric', year: 'numeric' })
export const lunar = (d) => {
  const p = Object.fromEntries(lunarFmt.formatToParts(d).map((x) => [x.type, x.value]))
  return { day: +p.day, month: parseInt(p.month, 10), leap: /bis/i.test(p.month) }
}
