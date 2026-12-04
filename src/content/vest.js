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
    pros: ['Vest may sẵn form đẹp, vải mát', 'Giá hợp lý; có vest cho bố'],
    cons: ['Nhận xét tốt dồn gần đây', 'Phàn nàn cũ về thái độ, hàng giao còn nhăn, đường may'],
    src: [site('https://aovestnam.vn/'), T1, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/HI%C3%8AN+VY+VEST+%C4%90%E1%BA%B8P/@10.768328,106.6838662,17z' }] },
  { id: 502, slug: 's-markus', n: 7, name: 'Markus & Co', area: 'Quận 4, TP.HCM',
    address: '285 Hoàng Diệu, Phường 6, Quận 4, TP.HCM', phone: '0931 503 903',
    website: 'https://markusandco.com/', fanpage: 'https://www.facebook.com/markusandco.vn',
    about: 'Tiệm may vest theo số đo, phong cách hiện đại, chọn vải và kiểu ve áo theo ý. Hợp chú rể muốn vest may riêng mặc được lâu sau cưới.',
    facts: ['Mở cửa 9:00 đến 20:30', 'May đo theo số đo'],
    pros: ['May đo bespoke, tư vấn chuyên nghiệp', 'Hợp người dáng khó; có khách quay lại'],
    cons: ['Giá cao; vài phàn nàn giá so chất vải, giao trễ hẹn', 'Maps ghi 258A Điện Biên Phủ: gọi xác nhận địa chỉ trước khi đến'],
    src: [site('https://markusandco.com/'), T2, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/Nh%C3%A0+may+%C4%91o+%C3%82u+ph%E1%BB%A5c+Markus%26Co+TPHCM+-+Sartorial+Suit%2FVeston+Tailor+in+Saigon/@10.7797454,106.686317,17z' }] },
  { id: 503, slug: 's-nek', n: 6, name: 'NEK Suits', area: 'Phú Nhuận, TP.HCM',
    address: '529 Nguyễn Kiệm, Phú Nhuận, TP.HCM', phone: '0902 803 990',
    website: 'https://nek.vn/', fanpage: 'https://www.facebook.com/suitsandvestNEK',
    about: 'Chuyên cho thuê vest, hơn 100 mẫu cho cưới, chụp ảnh, cả vest ông sui. Hợp khi chỉ cần mặc vài ngày, tiết kiệm hơn mua mới.',
    facts: ['Cho thuê hơn 100 mẫu vest', 'Có vest ông sui cho bố hai bên'],
    pros: ['Nhiều mẫu may sẵn, giá dễ chịu', 'Mua gấp được'],
    cons: ['Vài phàn nàn hàng khác ảnh, chất vải so giá', 'May đo giữa các chi nhánh không đều'],
    src: [site('https://nek.vn/'), T3, { label: 'Google Maps: nhận xét của khách (chi nhánh Thủ Đức)', url: 'https://www.google.com/maps/place/Vest+nam+NEK/@10.8105278,106.7064982,13z' }] },
  { id: 504, slug: 's-umvest', n: 7, name: 'Umvest', area: 'Tân Bình, TP.HCM',
    address: '996 Cách Mạng Tháng 8, Tân Bình, TP.HCM', phone: '0901 900 000',
    website: 'https://vestnamtphcm.vn/', fanpage: 'https://www.facebook.com/Umvest.vn',
    about: 'Tiệm vest cưới may đo theo số đo riêng, kiểu từ cổ điển đến hiện đại, kiểu châu Âu.',
    facts: ['May đo theo số đo'],
    pros: ['Nhiều mẫu, đủ phân khúc; có cho thuê đồ mới', 'Sửa miễn phí nếu chưa vừa; đổi size nhiệt tình'],
    cons: ['Vài phàn nàn thái độ gần đây', 'Có lời kể vải phai, sờn sau lần giặt đầu: hỏi chất vải'],
    src: [site('https://vestnamtphcm.vn/'), T1, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/UMVEST+-+Shop+Vest+Nam+TPHCM+-+Vest+Ch%C3%BA+R%E1%BB%83/@10.7902545,106.6585804,17z' }] },
].map((v) => ({ ...v, type: 'vest' }))
