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
    src: [site('https://cuoihoiphuthe.com/'), T] },
  { id: 602, slug: 't-longphung', n: 9, name: 'Cưới Hỏi Long Phụng', area: 'Quận 3, TP.HCM',
    address: '585/4 Nguyễn Đình Chiểu, Phường 2, Quận 3, TP.HCM', phone: '0906 602 577',
    website: 'https://cuoihoilongphung.com/', fanpage: 'https://www.facebook.com/DichVuCuoiHoiTronGoiLongPhung',
    about: 'Dịch vụ cưới hỏi trọn gói gần Phu Thê, nhận cả tráp lễ và trang trí tiệc. Hai nơi cùng đường Nguyễn Đình Chiểu, nên ghé cả hai để so gói.',
    facts: ['Tráp lễ và trang trí tiệc trọn gói'],
    src: [site('https://cuoihoilongphung.com/'), T] },
].map((v) => ({ ...v, type: 'tray' }))
