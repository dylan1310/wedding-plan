// Wedding planner (lên kế hoạch, điều phối ngày cưới, trang trí) ở TP.HCM. Sửa trực tiếp file này.
// wedding.inthyeyes: tài khoản Instagram bạn gửi. Zoé và K.I.S.S: từ bài toplist bên dưới, ảnh chép từ website chính thức.
// Đọc ngày 2026-12-04. Planner thường báo giá theo từng đám cưới (quy mô khách, địa điểm, mức trang trí).
const T = { label: 'Toplist: Dịch vụ Wedding Planner tốt nhất TP.HCM', url: 'https://toplist.vn/top-list/dich-vu-wedding-planner-tot-nhat-ho-chi-minh-11655.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 851, slug: 'w-inthyeyes', n: 8, name: 'Wedding in Thy Eyes', area: 'TP.HCM',
    fanpage: 'https://www.instagram.com/wedding.inthyeyes/',
    about: 'Event và wedding planner trẻ, ảnh dự án có lễ vu quy, lễ nhà thờ, tiệc trong vườn và tiệc tối nhiều hoa. Trang chưa ghi địa chỉ hay số điện thoại: nhắn tin Instagram để hỏi gói và báo giá.',
    facts: ['Tài khoản bạn gửi', 'Làm cả lễ gia tiên và tiệc cưới', 'Liên hệ qua Instagram'],
    src: [{ label: 'Instagram', url: 'https://www.instagram.com/wedding.inthyeyes/' }] },
  { id: 852, slug: 'w-zoe', n: 9, name: 'Zoé Wedding & Event', area: 'Phú Nhuận, TP.HCM',
    address: '515/15 Nguyễn Kiệm, Phường Đức Nhuận, TP.HCM', phone: '090 245 52 90',
    website: 'https://weddingplannerbyzoe.vn/', fanpage: 'https://www.facebook.com/zoeweddingandevent',
    about: 'Planner kiêm trang trí, làm cả cưới ở khách sạn Sài Gòn (Reverie, JW Marriott, Lotte) lẫn cưới biển (Hồ Tràm, Cam Ranh). Có gói lên kế hoạch, chọn nhà cung cấp, điều phối ngày cưới và gói chỉ trang trí.',
    facts: ['Gói planner và gói chỉ trang trí', 'Nhận cưới xa (destination wedding)', 'Liên hệ qua Zalo, WhatsApp, email'],
    src: [site('https://weddingplannerbyzoe.vn/'), T] },
  { id: 853, slug: 'w-kiss', n: 8, name: 'K.I.S.S Wedding Planner', area: 'Quận 7, TP.HCM',
    address: '1441 Nguyễn Văn Linh, Quận 7, TP.HCM', phone: '0898 317 980',
    website: 'https://kisswe.com/', fanpage: 'https://www.facebook.com/kisswe.vn',
    about: 'Công ty cưới hỏi hoạt động từ 2011, theo hướng kể chuyện tình yêu qua concept trang trí và kịch bản tiệc. Có gói planner trọn gói, chỉ trang trí, trợ lý cưới ngày cưới, trang trí lễ gia tiên và chụp quay phóng sự.',
    facts: ['Hoạt động từ 2011 (web ghi)', 'Có gói trợ lý cưới riêng cho ngày cưới', 'Có trang trí lễ gia tiên'],
    src: [site('https://kisswe.com/'), T] },
].map((v) => ({ ...v, type: 'planner' }))
