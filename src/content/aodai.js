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
    pros: ['Rất nhiều mẫu, có áo mẹ, áo bưng quả', 'Vừa may vừa cho thuê; ủi trước khi giao'],
    cons: ['Áo dài nam ít mẫu', 'Phàn nàn cũ về thái độ; có lời kể may sai mặt vải'],
    src: [site('https://aodaihanh.com/'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/%C3%81o+d%C3%A0i+H%E1%BA%A1nh/@10.7719899,106.6932077,17z' }] },
  { id: 452, slug: 'a-lahava', n: 8, name: 'Lahava', area: 'Phú Nhuận, TP.HCM',
    address: '84 Nguyễn Văn Trỗi, Phường 8, Phú Nhuận, TP.HCM', phone: '0975 993 678',
    website: 'https://lahava.vn/', fanpage: 'https://www.facebook.com/Lahava.vn',
    about: 'Thương hiệu áo dài thiết kế, nổi bật với áo dài cưới ren trắng, kiểu hiện đại nhẹ nhàng. Hợp cô dâu thích tông trắng, tối giản.',
    facts: ['Áo dài cưới ren, tông trắng'],
    pros: ['May đo tôn dáng, có chỉnh sửa sau may', 'Nhận đơn gấp; hỗ trợ khách ở xa'],
    cons: ['Không thử áo giữa chừng dễ lệch số đo', 'Có lời kể giao trễ; không cho thử áo có sẵn'],
    src: [site('https://lahava.vn/'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/LAHAVA+-+%C3%81o+d%C3%A0i+c%C6%B0%E1%BB%9Bi,+%C4%90%E1%BA%A7m+d%E1%BA%A1+h%E1%BB%99i,+%C3%81o+d%C3%A0i+trung+ni%C3%AAn+cao+c%E1%BA%A5p/@10.796459,106.674397,17z' }] },
  { id: 453, slug: 'a-hanah', n: 7, name: 'Hanah Bridal', area: 'Phú Nhuận, TP.HCM',
    address: '140 Trần Huy Liệu, Phường Cầu Kiệu (Phú Nhuận cũ), TP.HCM', phone: '0932 611 369',
    website: 'https://hanahbridal.com/', fanpage: 'https://www.facebook.com/HanahBridal2015',
    about: 'Chuyên áo dài cưới cho lễ gia tiên, xem ảnh mẫu để chọn màu và kiểu.',
    facts: ['Mở cửa 10:00 đến 21:00'],
    pros: ['Nhiều mẫu áo dài và váy, combo vừa túi tiền', 'Chăm sóc khách nhiệt tình'],
    cons: ['Vài phàn nàn thái độ, cách trừ cọc và tính ngày thuê', 'Mẫu thật có khi cũ hơn ảnh; nên đặt lịch thử'],
    src: [site('https://hanahbridal.com/'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/Hanah+Bridal+-+Chuy%C3%AAn+may+v%C3%A0+cho+thu%C3%AA+%C3%A1o+c%C6%B0%E1%BB%9Bi,+%C3%A1o+d%C3%A0i+c%C6%B0%E1%BB%9Bi/@10.79779,106.6777799,17z' }] },
  { id: 454, slug: 'a-camtu', n: 5, name: 'Áo dài Cẩm Tú', area: 'Quận 10, TP.HCM',
    address: '382/16 Điện Biên Phủ, Phường 11, Quận 10, TP.HCM', phone: '0906 392 868',
    website: 'https://aodaicamtu.com/', fanpage: 'https://www.facebook.com/aodai.camtu',
    about: 'Tiệm áo dài gia đình hoạt động từ những năm 1990, may đo theo số đo, có áo dài cưới truyền thống. Hợp khi cần may kỹ, đi thử nhiều lần.',
    facts: ['Hoạt động từ thập niên 1990', 'May đo theo số đo'],
    pros: ['Tiệm lâu năm, đường may sắc, đo kỹ', 'Nhiều vải lạ; hợp áo dài mẹ, áo sui'],
    cons: ['Nhận xét tốt dồn vào cùng một giai đoạn', 'Có lời chê chất lượng đi xuống, công may cao'],
    src: [site('https://aodaicamtu.com/'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/%C3%81O+D%C3%80I+C%E1%BA%A8M+T%C3%9A/@10.7738549,106.679923,17z' }] },
].map((v) => ({ ...v, type: 'aodai' }))
