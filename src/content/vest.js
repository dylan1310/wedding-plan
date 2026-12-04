// Vest chú rể (may hoặc thuê) ở TP.HCM. Sửa trực tiếp file này.
// Danh sách từ các bài toplist (link trong src), ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
const T1 = { label: 'Toplist: Địa chỉ mua vest cưới đẹp, uy tín tại Sài Gòn', url: 'https://toplist.vn/top-list/dia-chi-mua-vest-cuoi-dep-uy-tin-tai-sai-gon-26592.htm' }
const T2 = { label: 'Toplist: Cửa hàng may vest cưới đẹp và uy tín TP.HCM', url: 'https://toplist.vn/top-list/cua-hang-may-vest-cuoi-dep-va-uy-tin-nhat-o-thanh-pho-ho-chi-minh-36181.htm' }
const T3 = { label: 'Toplist: Cho thuê vest cưới TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-cho-thue-vest-cuoi-tai-tphcm-dep-nhat-64194.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 501, slug: 's-hienvy', n: 6, name: 'Hiên Vy', area: 'Quận 3, TP.HCM',
    address: '1AB Cao Thắng, Quận 3, TP.HCM',
    website: 'https://aovestnam.vn/', fanpage: 'https://www.facebook.com/aocuoihienvy',
    about: 'Cửa hàng vest nam hơn 10 năm, có cả vest cưới may sẵn nhiều cỡ và may đo theo số đo. Tiện khi muốn thử mặc ngay tại tiệm.',
    facts: ['Mở cửa 9:00 đến 18:00', 'Có vest may sẵn và may đo'],
    src: [site('https://aovestnam.vn/'), T1] },
  { id: 502, slug: 's-markus', n: 7, name: 'Markus & Co', area: 'Quận 4, TP.HCM',
    address: '285 Hoàng Diệu, Phường 6, Quận 4, TP.HCM', phone: '0931 503 903',
    website: 'https://markusandco.com/', fanpage: 'https://www.facebook.com/markusandco.vn',
    about: 'Tiệm may vest theo số đo, phong cách hiện đại, chọn vải và kiểu ve áo theo ý. Hợp chú rể muốn vest may riêng mặc được lâu sau cưới.',
    facts: ['Mở cửa 9:00 đến 20:30', 'May đo theo số đo'],
    src: [site('https://markusandco.com/'), T2] },
  { id: 503, slug: 's-nek', n: 6, name: 'NEK Suits', area: 'Phú Nhuận, TP.HCM',
    address: '529 Nguyễn Kiệm, Phú Nhuận, TP.HCM', phone: '0902 803 990',
    website: 'https://nek.vn/', fanpage: 'https://www.facebook.com/suitsandvestNEK',
    about: 'Chuyên cho thuê vest, hơn 100 mẫu cho cưới, chụp ảnh, cả vest ông sui. Hợp khi chỉ cần mặc vài ngày, tiết kiệm hơn mua mới.',
    facts: ['Cho thuê hơn 100 mẫu vest', 'Có vest ông sui cho bố hai bên'],
    src: [site('https://nek.vn/'), T3] },
  { id: 504, slug: 's-umvest', n: 7, name: 'Umvest', area: 'Tân Bình, TP.HCM',
    address: '996 Cách Mạng Tháng 8, Tân Bình, TP.HCM', phone: '0901 900 000',
    website: 'https://vestnamtphcm.vn/', fanpage: 'https://www.facebook.com/Umvest.vn',
    about: 'Tiệm vest cưới may đo theo số đo riêng, kiểu từ cổ điển đến hiện đại, kiểu châu Âu.',
    facts: ['May đo theo số đo'],
    src: [site('https://vestnamtphcm.vn/'), T1] },
].map((v) => ({ ...v, type: 'vest' }))
