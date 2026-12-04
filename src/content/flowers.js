// Shop hoa cưới (hoa cầm tay cô dâu, hoa cài áo, hoa xe) ở TP.HCM. Sửa trực tiếp file này.
// Danh sách gốc từ các bài toplist (link trong src); nhiều shop trong bài đã đóng web nên chỉ giữ shop còn hoạt động
// và có đủ ảnh. Ảnh chép từ website chính thức của shop. Đọc ngày 2026-12-04.
const T_HCM = { label: 'Toplist: Dịch vụ làm hoa cưới cô dâu TP.HCM', url: 'https://toplist.vn/top-list/dich-vu-lam-hoa-cuoi-co-dau-dep-nhat-tai-tp-hcm-41512.htm' }
const T_Q1 = { label: 'Toplist: Hoa cưới đẹp Quận 1', url: 'https://toplist.vn/top-list/dia-chi-cung-cap-hoa-cuoi-dep-o-quan-1-tp-ho-chi-minh-24030.htm' }
const T_Q3 = { label: 'Toplist: Hoa cưới đẹp Quận 3', url: 'https://toplist.vn/top-list/dia-chi-cung-cap-hoa-cuoi-dep-o-quan-3-tp-ho-chi-minh-24040.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 301, slug: 'f-flowercorner', n: 8, name: 'Flower Corner', area: 'Quận 10, TP.HCM',
    address: '412 Lê Hồng Phong, Phường 1, Quận 10, TP.HCM (có thêm cửa hàng 225/3 Nguyễn Đình Chiểu, Quận 3)', phone: '1900 633 045',
    website: 'https://flowercorner.vn/hoa-cuoi', fanpage: 'https://www.facebook.com/flowercorner.vn',
    about: 'Shop hoa tươi lớn, đặt online, có mục hoa cưới riêng với nhiều mẫu hoa cầm tay: tulip, cát tường, baby, calla. Hợp khi muốn chọn mẫu có sẵn trên web rồi đặt.',
    facts: ['Thành lập năm 2017', 'Mở cửa 7:00 đến 22:00 (cuối tuần đóng sớm hơn)', 'Có giao hoa tận nơi'],
    src: [site('https://flowercorner.vn/hoa-cuoi'), T_HCM, T_Q3] },
  { id: 302, slug: 'f-lamour', n: 9, name: "L'amour Flower Saigon", area: 'Quận 3, TP.HCM',
    address: '386/77A Lê Văn Sỹ, Phường 14, Quận 3, TP.HCM', phone: '0989 044 131',
    website: 'https://lamour.vn/', fanpage: 'https://www.facebook.com/lamoursaigon',
    about: 'Tiệm hoa theo phong cách tự nhiên, nhiều mẫu hoa cầm tay tông trắng xanh, calla, lan; có làm cả trang trí lễ cưới. Có mở lớp dạy cắm hoa cưới.',
    facts: ['Mở cửa 7:00 đến 20:00', 'Nhận làm cổng hoa, trang trí tiệc'],
    src: [site('https://lamour.vn/'), T_HCM, T_Q3] },
  { id: 303, slug: 'f-hasfarm', n: 9, name: 'Dalat Hasfarm', area: 'Quận 3, TP.HCM (nhiều chi nhánh)',
    address: '266-268 Nguyễn Thiện Thuật, Phường 3, Quận 3, TP.HCM', phone: '1800 1143',
    website: 'https://dalathasfarm.com/c/hoa-cuoi/', fanpage: 'https://www.facebook.com/hoatuoi.dalathasfarm',
    about: 'Thương hiệu hoa trồng ở Đà Lạt, có mục hoa cưới riêng trên web với nhiều mẫu cầm tay: lan hồ điệp, calla, tulip, cẩm tú cầu. Ảnh mẫu chụp nền trắng, có giá niêm yết nên dễ so sánh.',
    price: 'Trang hoa cưới niêm yết từ vài trăm nghìn đến khoảng 3 triệu đồng mỗi mẫu (xem 12/2026).', priceShort: 'Có giá niêm yết trên web',
    facts: ['Mở cửa 7:00 đến 20:00', 'Hotline miễn phí 1800 1143', 'Đặt online, giao tận nơi'],
    src: [site('https://dalathasfarm.com/c/hoa-cuoi/'), T_Q3] },
  { id: 304, slug: 'f-padma', n: 8, name: 'Padma de Fleur', area: 'Quận 1, TP.HCM',
    address: '89/12 Hàm Nghi, Phường Nguyễn Thái Bình, Quận 1, TP.HCM', phone: '0835 131 535',
    website: 'https://padmadefleur.vn/portfolio/category/tiec-cuoi-weddings/', fanpage: 'https://www.facebook.com/padma.de.fleur/',
    about: 'Studio hoa thiên về trang trí: cổng hoa, bàn tiệc, lễ đính hôn, tiệc ngoài trời. Hợp khi muốn một bên lo cả hoa cầm tay lẫn decor lễ, phong cách hoa rừng, nhiệt đới.',
    facts: ['Mở cửa 9:00 đến 18:00', 'Làm trang trí lễ gia tiên, tiệc cưới, đính hôn'],
    src: [site('https://padmadefleur.vn/'), T_Q1] },
].map((v) => ({ ...v, type: 'flower' }))
