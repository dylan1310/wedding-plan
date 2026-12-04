// Trang điểm cô dâu ở TP.HCM. Sửa trực tiếp file này.
// Bài toplist có nhiều thợ nhưng đa số chỉ có fanpage (không chép được đủ ảnh), nên tạm giữ nơi có website và đủ ảnh.
// Danh sách thợ khác để tự xem fanpage: link toplist ở mục Trang điểm (src/insights.js). Đọc ngày 2026-12-04.
const T1 = { label: 'Toplist: Tiệm trang điểm cô dâu đẹp nhất TP.HCM', url: 'https://toplist.vn/top-list/tiem-trang-diem-co-dau-dep-nhat-tai-tp-ho-chi-minh-10366.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 401, slug: 'm-vanmiu', n: 5, name: 'Vanmiu Beauty', area: 'Quận 10, TP.HCM',
    address: '506/19/9 Đường 3/2, Phường 14, Quận 10, TP.HCM', phone: '0911 768 365',
    website: 'https://vanmiubeauty.com/trang-diem-va-lam-toc-co-dau/', fanpage: 'https://www.facebook.com/vanmiubeauty',
    about: 'Tiệm trang điểm kiêm học viện dạy makeup, có gói trang điểm và làm tóc cô dâu (lễ gia tiên, tiệc). Bảng giá đăng dạng ảnh trên web, nên hỏi gói đi theo cả ngày.',
    facts: ['Có gói trang điểm và làm tóc cô dâu', 'Có lớp dạy makeup cô dâu'],
    pros: ['Chủ tiệm là beauty blogger lâu năm', 'Có nhận trang điểm gấp cho người nhà'],
    cons: ['Phần lớn nhận xét nói về kênh dạy trang điểm: xin xem ảnh cô dâu thật'],
    src: [site('https://vanmiubeauty.com/trang-diem-va-lam-toc-co-dau/'), T1, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/Vanmiu+Beauty/@10.7674822,106.6644728,17z' }] },
  { id: 402, slug: 'm-larosa', n: 9, name: 'La Rosa Makeup (Hồng Thắm)', area: 'TP.HCM', fav: true,
    phone: '0792 555 655',
    fanpage: 'https://www.facebook.com/hongthamlarosa/',
    about: 'Chuyên viên trang điểm Lê Thị Hồng Thắm, sáng lập La Rosa Makeup từ tháng 10/2019. Trang điểm cô dâu cho cả váy cưới và áo dài, có mở lớp dạy makeup. Bạn đánh dấu yêu thích.',
    facts: ['Yêu thích', 'Sáng lập La Rosa Makeup từ 10/2019', 'Có lớp dạy makeup'],
    cons: ['Không tìm thấy trang Google Maps riêng: xem ảnh cô dâu thật trên fanpage, hỏi lịch thử trang điểm'],
    src: [{ label: 'Fanpage', url: 'https://www.facebook.com/hongthamlarosa/' }] },
].map((v) => ({ ...v, type: 'makeup' }))
