// Tráp ăn hỏi trọn gói ở TP.HCM. Sửa trực tiếp file này.
// Danh sách từ bài toplist (link trong src), ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
const T = { label: 'Toplist: Địa chỉ nhận làm tráp cưới đẹp nhất TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-nhan-lam-trap-cuoi-dep-nhat-tp-hcm-43737.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 601, slug: 't-phuthe', n: 9, name: 'Cưới Hỏi Phu Thê', area: 'Quận 3, TP.HCM',
    address: '613 Nguyễn Đình Chiểu, Phường 2, Quận 3, TP.HCM', phone: '0906 646 692',
    website: 'https://cuoihoiphuthe.com/', fanpage: 'https://www.facebook.com/cuoihoiphuthue',
    about: 'Dịch vụ cưới hỏi trọn gói, nhận làm tráp lễ ăn hỏi (5 tráp truyền thống, thêm bớt theo nhu cầu nhà mình). Hợp khi muốn một nơi lo phần lễ vật.',
    facts: ['Tráp lễ ăn hỏi, có thể thêm bớt số tráp'],
    pros: ['Trọn gói gia tiên và mâm quả, trang trí trẻ trung', 'Lắp đặt đúng giờ; giá hợp lý'],
    cons: ['Một số đánh giá thấp không ghi lý do: đọc kỹ hợp đồng', 'Maps ghi 756 Nguyễn Đình Chiểu: gọi xác nhận địa chỉ'],
    src: [site('https://cuoihoiphuthe.com/'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/Trang+Tr%C3%AD+Gia+Ti%C3%AAn,+C%C6%B0%E1%BB%9Bi+H%E1%BB%8Fi,+M%C3%A2m+Qu%E1%BA%A3+C%C6%B0%E1%BB%9Bi+Tr%E1%BB%8Dn+G%C3%B3i+PhutheWedding/@10.7671856,106.6793065,17z' }] },
  { id: 602, slug: 't-longphung', n: 9, name: 'Cưới Hỏi Long Phụng', area: 'Quận 3, TP.HCM',
    address: '585/4 Nguyễn Đình Chiểu, Phường 2, Quận 3, TP.HCM', phone: '0906 602 577',
    website: 'https://cuoihoilongphung.com/', fanpage: 'https://www.facebook.com/DichVuCuoiHoiTronGoiLongPhung',
    about: 'Dịch vụ cưới hỏi trọn gói gần Phu Thê, nhận cả tráp lễ và trang trí tiệc. Hai nơi cùng đường Nguyễn Đình Chiểu, nên ghé cả hai để so gói.',
    facts: ['Tráp lễ và trang trí tiệc trọn gói'],
    pros: ['Trọn gói trang trí, mâm quả, hoa xe, người bưng quả', 'Làm theo ý riêng; đúng giờ; giá hợp lý'],
    cons: ['Có lời kể hoa cũ, trái cây kém: xem mâm thật trước giờ rước', 'Tiệm trong hẻm, khó tìm'],
    src: [site('https://cuoihoilongphung.com/'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/D%E1%BB%8Bch+V%E1%BB%A5+C%C6%B0%E1%BB%9Bi+H%E1%BB%8Fi+Long+Ph%E1%BB%A5ng/@10.767542,106.6798469,17z' }] },
].map((v) => ({ ...v, type: 'tray' }))
