// Áo dài cưới (may hoặc thuê) ở TP.HCM. Sửa trực tiếp file này.
// Danh sách từ bài toplist (link trong src), ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
const T = { label: 'Toplist: Cửa hàng may đo áo dài cưới đẹp nhất TP.HCM', url: 'https://toplist.vn/top-list/cua-hang-may-do-ao-dai-cuoi-dep-nhat-o-tphcm-14110.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 451, slug: 'a-hanh', n: 8, name: 'Áo dài Hạnh', area: 'Quận 1, TP.HCM',
    address: '6/3 Cách Mạng Tháng 8, Phường Bến Thành, Quận 1, TP.HCM', phone: '0909 601 527 · 098 293 6339',
    website: 'https://aodaihanh.com/', fanpage: 'https://www.facebook.com/aodaibungqua.com.vn',
    about: 'Tiệm may áo dài lâu năm ở trung tâm, có áo dài cưới đỏ và trắng cho cô dâu, kèm áo dài cho chú rể. Hợp khi muốn may đồng bộ cho hai người.',
    facts: ['May áo dài cưới cô dâu và chú rể', 'Có mẫu đỏ và trắng'],
    src: [site('https://aodaihanh.com/'), T] },
  { id: 452, slug: 'a-lahava', n: 8, name: 'Lahava', area: 'Phú Nhuận, TP.HCM',
    address: '84 Nguyễn Văn Trỗi, Phường 8, Phú Nhuận, TP.HCM', phone: '0975 993 678',
    website: 'https://lahava.vn/', fanpage: 'https://www.facebook.com/Lahava.vn',
    about: 'Thương hiệu áo dài thiết kế, nổi bật với áo dài cưới ren trắng, kiểu hiện đại nhẹ nhàng. Hợp cô dâu thích tông trắng, tối giản.',
    facts: ['Áo dài cưới ren, tông trắng'],
    src: [site('https://lahava.vn/'), T] },
  { id: 453, slug: 'a-hanah', n: 7, name: 'Hanah Bridal', area: 'Phú Nhuận, TP.HCM',
    address: '140 Trần Huy Liệu, Phường Cầu Kiệu (Phú Nhuận cũ), TP.HCM', phone: '0932 611 369',
    website: 'https://hanahbridal.com/', fanpage: 'https://www.facebook.com/HanahBridal2015',
    about: 'Chuyên áo dài cưới cho lễ gia tiên, xem ảnh mẫu để chọn màu và kiểu.',
    facts: ['Mở cửa 10:00 đến 21:00'],
    src: [site('https://hanahbridal.com/'), T] },
  { id: 454, slug: 'a-camtu', n: 5, name: 'Áo dài Cẩm Tú', area: 'Quận 10, TP.HCM',
    address: '382/16 Điện Biên Phủ, Phường 11, Quận 10, TP.HCM', phone: '0906 392 868',
    website: 'https://aodaicamtu.com/', fanpage: 'https://www.facebook.com/aodai.camtu',
    about: 'Tiệm áo dài gia đình hoạt động từ những năm 1990, may đo theo số đo, có áo dài cưới truyền thống. Hợp khi cần may kỹ, đi thử nhiều lần.',
    facts: ['Hoạt động từ thập niên 1990', 'May đo theo số đo'],
    src: [site('https://aodaicamtu.com/'), T] },
].map((v) => ({ ...v, type: 'aodai' }))
