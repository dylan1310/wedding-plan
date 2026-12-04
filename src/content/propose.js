// Nhẫn cầu hôn, ưu tiên kim cương nhân tạo (lab-grown, nuôi cấy). Sửa trực tiếp file này.
// Ảnh chép từ website chính thức của tiệm. Giá là giá niêm yết đã thấy trên web tiệm ngày 2026-12-04, đổi theo thời điểm.
// Mẹo: kim cương nhân tạo nên có giấy kiểm định (thường là IGI) ghi mã khắc trên viên; hỏi giá đã gồm viên chủ chưa.
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 701, slug: 'p-thaolinh', n: 7, name: 'Thảo Linh Jewelry', area: 'Quận 8, TP.HCM',
    address: '120 Phạm Thị Tánh, Phường Chánh Hưng, TP.HCM', phone: '0945 006 001',
    website: 'https://thaolinhjewelry.vn/trang-suc-cuoi/nhan-cau-hon', fanpage: 'https://www.facebook.com/ThaoLinhJewelry',
    about: 'Tiệm chuyên trang sức kim cương nuôi cấy, có mục nhẫn cầu hôn riêng, chọn viên theo dáng (tròn, oval, princess, radiant). Giá niêm yết rõ trên web nên dễ tính ngân sách.',
    price: 'Ví dụ trên web: nhẫn lab-grown viên 3ly6 vàng trắng 14K 7.000.000đ; viên CVD 4ly vàng trắng 14K 9.700.000đ.', priceShort: 'Từ khoảng 7 triệu (viên 3ly6)',
    facts: ['Kim cương nuôi cấy có kiểm định IGI (tiệm ghi)', 'Bảo hành 12 tháng, vệ sinh trọn đời (tiệm ghi)', 'Mở cửa 9:00 đến 19:00, thứ Hai đến thứ Bảy'],
    src: [site('https://thaolinhjewelry.vn/kim-cuong-lab-grown')] },
  { id: 702, slug: 'p-labdiamond', n: 7, name: 'Lab Grown Diamond (labdiamond.vn)', area: 'Thủ Đức, TP.HCM (gốc ở Hà Nội)',
    address: 'Tầng 2 Thiso Mall Sala, 8-10 Mai Chí Thọ, An Khánh, TP.HCM', phone: '0869 678 336',
    website: 'https://labdiamond.vn/product-category/trang-suc-cuoi/nhan-cau-hon/', fanpage: 'https://www.facebook.com/kimcuonglabdiamondvn',
    about: 'Thương hiệu chỉ bán kim cương nuôi cấy, có showroom ở Hà Nội và TP.HCM (Thiso Mall Sala). Mục nhẫn cầu hôn nhiều kiểu ổ, chọn viên chủ riêng.',
    price: 'Vỏ nhẫn khoảng 15 đến 30 triệu đồng tùy mẫu, chưa gồm viên chủ (theo web tiệm).', priceShort: 'Vỏ 15 đến 30 triệu, chưa gồm viên',
    facts: ['Chỉ bán kim cương nuôi cấy', 'Web có công cụ tra mã GIA, IGI'],
    src: [site('https://labdiamond.vn/')] },
  { id: 703, slug: 'p-ngj', n: 9, name: 'NewGate Jewelry', area: 'Hải Phòng (mua online)',
    address: '107 Cầu Đất, Phường Gia Viên, Hải Phòng', phone: '0366 866 188',
    website: 'https://ngj.vn/nhan-cau-hon-kim-cuong-nhan-tao/', fanpage: 'https://www.facebook.com/newgatejewelry',
    about: 'Tiệm kim cương nhân tạo ở Hải Phòng, có mục nhẫn cầu hôn và bảng giá viên trên web. Không có cửa hàng ở TP.HCM: chỉ nên tham khảo mẫu hoặc hỏi kỹ giao hàng, bảo hành từ xa.',
    facts: ['Viên có giấy IGI (tiệm ghi)', 'Showroom ở Hải Phòng'],
    src: [site('https://ngj.vn/kim-cuong-nhan-tao-lab-grown/')] },
].map((v) => ({ ...v, type: 'propose' }))
