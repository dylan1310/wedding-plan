import { PREWEDDING_STUDIOS } from './studios.js'
import { STOCK_PHOTOS } from './vendorPhotos.js'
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
  ['all', 'Tất cả', '❤️'], ['venue', 'Nhà hàng tiệc cưới', '🏛️'], ['studio', 'Studio', '📸'], ['dress', 'Váy cưới', '👗'],
  ['makeup', 'Trang điểm', '💄'], ['aodai', 'Áo dài', '👘'], ['vest', 'Vest cưới', '🤵'], ['jewelry', 'Trang sức', '💍'],
  ['honeymoon', 'Tuần trăng mật', '🏝️'], ['home', 'Đồ gia dụng', '🍚'], ['meet', 'Gặp mặt hai họ', '🍵'],
  ['tray', 'Tráp ăn hỏi & bê tráp', '🎁'], ['lantern', 'Gia tiên & rạp', '🏮'], ['car', 'Xe cưới', '🚗'], ['mc', 'MC & ban nhạc', '🎤'],
]

export const CATEGORIES = [
  ['Nhà hàng tiệc cưới', '🏛️', 'venue'], ['Chụp ảnh, váy, makeup', '📸', 'studio'], ['Vest cưới', '🤵', 'vest'],
  ['Áo dài cưới', '👘', 'aodai'], ['Gặp mặt hai họ', '🍵', 'meet'], ['Đồ gia dụng', '🍚', 'home'],
  ['Nhẫn cưới', '💍', 'jewelry'], ['Tuần trăng mật', '🏝️', 'honeymoon'],
]

// Danh sách tham khảo, KHÔNG phải dữ liệu đã xác minh. Điểm đánh giá, số lượt đánh giá và giá trước đây không có nguồn
// nên đã bị bỏ (2026-11-16); chỉ giữ tên, loại và khu vực ghi lại để người dùng tự tìm hiểu. Giữ nguyên id vì
// yêu thích / so sánh / đã chọn / hỏi giá của người dùng tham chiếu tới id này.
export const VENDOR_NOTE = 'Danh sách tham khảo, chưa được Plan Cưới xác minh. Plan Cưới không liên kết với các đơn vị này và chỉ ghi thông tin tìm được kèm nguồn. Tên, khu vực có thể đã thay đổi; hai bạn tự liên hệ để hỏi giá và xem đánh giá.'

export const VENDORS = [
  { id: 1, type: 'venue', name: 'White Palace Phạm Văn Đồng', area: 'Gò Vấp, TP.HCM', img: 1 },
  { id: 2, type: 'venue', name: 'Riverside Palace', area: 'Quận 4, TP.HCM', img: 2 },
  { id: 3, type: 'venue', name: 'Trống Đồng Palace', area: 'Bình Thạnh, TP.HCM', img: 3 },
  { id: 4, type: 'venue', name: 'Gem Center', area: 'Quận 1, TP.HCM', img: 4 },
  { id: 5, type: 'venue', name: 'Capella Mansion', area: 'Hoàn Kiếm, Hà Nội', img: 5 },
  { id: 6, type: 'venue', name: 'Sheraton Grand', area: 'Tây Hồ, Hà Nội', img: 6 },
  { id: 7, type: 'studio', name: 'Nhẹn Studio - Phim Trường', area: 'Long An, Tây Ninh', img: 7 },
  { id: 8, type: 'studio', name: 'KIM Wedding Studio', area: 'Long Bình, Đồng Nai', img: 8 },
  { id: 9, type: 'studio', name: 'Chụp hình cưới đẹp Gia Lai', area: 'Diên Hồng, Gia Lai', img: 9 },
  { id: 10, type: 'studio', name: 'CaLey Wedding - chụp ảnh cưới', area: 'An Khánh, Hà Nội', img: 10 },
  { id: 11, type: 'studio', name: 'Sago Wedding', area: 'Đức Nhuận, TP.HCM', img: 11 },
  { id: 12, type: 'studio', name: 'Sam Wedding - chụp ảnh cưới', area: 'Đông Hòa, TP.HCM', img: 12 },
  { id: 13, type: 'dress', name: 'Áo Cưới Đẹp Tân Phú', area: 'Tân Phú, TP.HCM', img: 3 },
  { id: 14, type: 'dress', name: 'Lilly Bridal', area: 'Cầu Giấy, Hà Nội', img: 5 },
  { id: 15, type: 'makeup', name: 'Hana Makeup', area: 'Quận 3, TP.HCM', img: 1 },
  { id: 16, type: 'jewelry', name: 'Tiệm Vàng Kim Ngân', area: 'Quận 5, TP.HCM', img: 2 },
  { id: 17, type: 'honeymoon', name: 'Du lịch Phú Quốc 4N3Đ', area: 'Phú Quốc, Kiên Giang', img: 4 },
  { id: 18, type: 'vest', name: 'Vest Men Studio', area: 'Quận 10, TP.HCM', img: 6 },
]

// Studio pre-wedding từ cẩm nang Canva (src/studios.js), id 101+.
for (const v of VENDORS) if (STOCK_PHOTOS[v.id]) v.stock = STOCK_PHOTOS[v.id]
VENDORS.push(...PREWEDDING_STUDIOS)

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
