// Váy cưới (thuê hoặc may) ở TP.HCM. Sửa trực tiếp file này.
// Danh sách từ bài toplist (link trong src), ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
// Mức giá chung theo bài toplist: phổ thông khoảng 2 đến 5 triệu, trung cấp 5 đến 10 triệu, cao cấp từ 10 triệu; nên đặt trước 2 đến 4 tháng.
const T = { label: 'Toplist: Cửa hàng cho thuê váy cưới đẹp và uy tín TP.HCM', url: 'https://toplist.vn/top-list/cua-hang-cho-thue-vay-cuoi-dep-va-uy-tin-nhat-tai-tp-hcm-17248.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 551, slug: 'd-jolipoli', n: 9, name: 'Joli Poli', area: 'Quận 1, TP.HCM',
    address: '18 Võ Văn Kiệt, Quận 1, TP.HCM', phone: '0867 999 968',
    website: 'https://jolipoli.com.vn/', fanpage: 'https://www.facebook.com/JoliPoli.HauteCouture',
    about: 'Nhà mốt váy cưới cao cấp, thiết kế riêng, đuôi dài và đính kết nhiều. Hợp khi muốn váy nổi bật cho tiệc lớn.',
    price: 'Thuê khoảng 15 đến 90 triệu đồng tùy mẫu (theo bài toplist).', priceShort: 'Thuê khoảng 15 đến 90 triệu',
    facts: ['Váy thiết kế cao cấp', 'Nhà sáng lập: Phạm Đăng Anh Thư'],
    src: [site('https://jolipoli.com.vn/'), T] },
  { id: 552, slug: 'd-linhnga', n: 7, name: 'Linh Nga Couture', area: 'Quận 3, TP.HCM',
    address: '284A Nam Kỳ Khởi Nghĩa, Quận 3, TP.HCM', phone: '028 6683 5933',
    website: 'https://linhnga.vn/', fanpage: 'https://www.facebook.com/LinhNgaCouture',
    about: 'Thương hiệu váy cưới và áo dài cưới thiết kế, phong cách thanh lịch, nhiều ren. Có cả váy và áo dài nên tiện mặc đồng bộ cho lễ và tiệc.',
    facts: ['Hoạt động từ năm 2014', 'Có váy cưới và áo dài cưới'],
    src: [site('https://linhnga.vn/'), T] },
  { id: 553, slug: 'd-marie', n: 9, name: 'Marie Bridal', area: 'Quận 7, TP.HCM',
    address: '82 Tân Mỹ, Phường Tân Phú, Quận 7, TP.HCM', phone: '0974 732 175',
    website: 'https://mariebridal.vn/', fanpage: 'https://www.facebook.com/mariebridalhcm',
    about: 'Tiệm váy cưới phía Nam thành phố, xem ảnh mẫu để chọn kiểu. Hợp nếu ở gần Quận 7.',
    facts: ['Mức thuê chung ở TP.HCM: phổ thông 2 đến 5 triệu, cao cấp từ 10 triệu (toplist)'],
    src: [site('https://mariebridal.vn/'), T] },
  { id: 554, slug: 'd-bella', n: 7, name: 'Bella Bridal', area: 'Phú Nhuận, TP.HCM',
    address: '147-149 Hồ Văn Huê, Phú Nhuận, TP.HCM',
    website: 'https://tuart.net/', fanpage: 'https://www.facebook.com/tuartwedding',
    about: 'Thương hiệu váy cưới thuộc Tuart Wedding, ra bộ sưu tập đầu tiên khoảng năm 2015. Có thể đi chung với gói chụp ảnh cưới của Tuart.',
    facts: ['Thuộc hệ thống Tuart Wedding'],
    src: [site('https://tuart.net/'), T] },
  { id: 555, slug: 'd-ren', n: 7, name: 'REN Bridal', area: 'Quận 3, TP.HCM',
    address: '212 Võ Thị Sáu, Quận 3, TP.HCM', phone: '0946 322 222 · 0901 454 554',
    website: 'https://renbridal.vn/', fanpage: 'https://www.facebook.com/renbridalvn',
    about: 'Tiệm váy cưới ở Quận 3, thiên về ren và đính kết; xem ảnh mẫu để chọn kiểu.',
    facts: ['Nên đặt váy trước 2 đến 4 tháng (toplist)'],
    src: [site('https://renbridal.vn/'), T] },
].map((v) => ({ ...v, type: 'dress' }))
