// Trang sức cưới (bộ dây chuyền, bông tai, lắc, kiềng cho cô dâu) ở TP.HCM. Sửa trực tiếp file này.
// Ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
const T = { label: 'Toplist: Địa chỉ mua nhẫn cầu hôn đẹp, uy tín TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-mua-nhan-cau-hon-dep-uy-tin-nhat-tp-hcm-54392.htm' }
const TR = { label: 'Toplist: Địa chỉ mua nhẫn cưới đẹp và uy tín TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-mua-nhan-cuoi-dep-va-uy-tin-nhat-tp-hcm-13633.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 801, slug: 'j-pnj', n: 9, name: 'PNJ', area: 'Nhiều cửa hàng khắp TP.HCM',
    address: '338 Phan Đình Phùng, Phường 1, Phú Nhuận, TP.HCM (xem thêm hệ thống cửa hàng trên web)', phone: '1800 545 457',
    website: 'https://www.pnj.com.vn/trang-suc-cuoi/', fanpage: 'https://www.facebook.com/PNJ.COM.VN',
    about: 'Chuỗi trang sức lớn, mục trang sức cưới đủ món: nhẫn cưới, nhẫn cầu hôn, kiềng, dây cổ, bông tai, bộ trầu cau. Tiện vì cửa hàng nhiều, đổi size dễ.',
    facts: ['Có kiềng cưới và bộ trầu cau cho lễ gia tiên', 'Nhiều cửa hàng, có giá niêm yết trên web'],
    pros: ['Mẫu đa dạng; tư vấn nhiệt tình', 'Nhiều cửa hàng, dễ tìm'],
    cons: ['Cửa hàng 338 Phan Đình Phùng là PNJSilver (bạc): nhẫn cưới nên ghé cửa hàng vàng lớn', 'Có lời kể khắc tên cẩu thả, đánh bóng tính phí'],
    src: [site('https://www.pnj.com.vn/trang-suc-cuoi/'), T, TR, { label: 'Google Maps: nhận xét của khách (PNJSilver 338 Phan Đình Phùng)', url: 'https://www.google.com/maps/place/PNJSilver+338+Phan+%C4%90%C3%ACnh+Ph%C3%B9ng,+Ph%C6%B0%E1%BB%9Dng+1,+Qu%E1%BA%ADn+Ph%C3%BA+Nhu%E1%BA%ADn/@10.79871,106.680676,17z' }] },
  { id: 802, slug: 'j-locphuc', n: 9, name: 'Lộc Phúc Fine Jewelry', area: 'Tân Bình, TP.HCM',
    address: '532-534 Cộng Hòa, Phường 13, Tân Bình, TP.HCM', phone: '028 6281 8818',
    website: 'https://locphuc.com.vn/trang-suc-cuoi?page=1', fanpage: 'https://www.facebook.com/LocPhucFineJewelryOfficial/',
    about: 'Nổi bật với các bộ sưu tập trang sức cưới, dạ hội đính kim cương và đá màu (dây chuyền bản lớn, bông tai đồng bộ). Hợp cô dâu muốn bộ trang sức nổi cho tiệc tối.',
    facts: ['Bộ trang sức cưới đính kim cương, đá màu', 'Có cả trang sức CZ giá mềm hơn'],
    pros: ['Thiết kế nhẫn cưới tinh tế, ít đụng hàng', 'Nhiều mức giá; đặt size riêng được', 'Vệ sinh trang sức miễn phí; cửa hàng sang'],
    cons: ['Đa số nhận xét đã cũ', 'Có phàn nàn khó thu đổi lại: giữ giấy tờ, hỏi chính sách thu đổi'],
    src: [site('https://locphuc.com.vn/trang-suc-cuoi?page=1'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/C%C3%B4ng+Ty+C%E1%BB%95+Ph%E1%BA%A7n+V%C3%A0ng+B%E1%BA%A1c+%C4%90%C3%A1+Qu%C3%BD+L%E1%BB%99c+Ph%C3%BAc/@10.8026657,106.6305241,16z' }] },
  { id: 803, slug: 'j-ngoctham', n: 6, name: 'Ngọc Thẩm Jewelry', area: 'Quận 3, TP.HCM',
    address: '309 Nguyễn Đình Chiểu, Phường 5, Quận 3, TP.HCM', phone: '1800 599 973',
    website: 'https://ngoctham.com/', fanpage: 'https://www.facebook.com/NgocThamJewelry',
    about: 'Ngoài nhẫn cưới còn có dây chuyền, bông tai, lắc tay vàng và vàng trắng; tiện mua trọn bộ cùng lúc với nhẫn.',
    facts: ['Dây chuyền, bông tai, lắc, vòng'],
    cons: ['Chưa xác nhận được showroom ở TP.HCM: hãng đặt trụ sở ở Mỹ Tho; tiệm vàng ở 309 Nguyễn Đình Chiểu trên Maps tên gần giống nhưng là tiệm khác', 'Gọi hotline của hãng hỏi địa chỉ trước khi đi'],
    src: [site('https://ngoctham.com/'), TR, { label: 'Báo Pháp luật: Ngọc Thẩm Jewelry (trụ sở Mỹ Tho)', url: 'https://doanhnhan.baophapluat.vn/vang-bac-ngoc-tham-jewelry-thua-ke-di-san--viet-nen-tuong-lai-46146.html' }] },
].map((v) => ({ ...v, type: 'jewelry' }))
