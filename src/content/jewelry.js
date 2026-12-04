// Trang sức cưới (bộ dây chuyền, bông tai, lắc, kiềng cho cô dâu) ở TP.HCM. Sửa trực tiếp file này.
// Ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
const T = { label: 'Toplist: Địa chỉ mua nhẫn cầu hôn đẹp, uy tín TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-mua-nhan-cau-hon-dep-uy-tin-nhat-tp-hcm-54392.htm' }
const TR = { label: 'Toplist: Địa chỉ mua nhẫn cưới đẹp và uy tín TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-mua-nhan-cuoi-dep-va-uy-tin-nhat-tp-hcm-13633.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 801, slug: 'j-pnj', n: 9, name: 'PNJ', area: 'Nhiều cửa hàng khắp TP.HCM',
    address: '52A-52B Nguyễn Văn Trỗi, Phú Nhuận, TP.HCM (xem thêm hệ thống cửa hàng trên web)', phone: '1800 545 457',
    website: 'https://www.pnj.com.vn/trang-suc-cuoi/', fanpage: 'https://www.facebook.com/PNJ.COM.VN',
    about: 'Chuỗi trang sức lớn, mục trang sức cưới đủ món: nhẫn cưới, nhẫn cầu hôn, kiềng, dây cổ, bông tai, bộ trầu cau. Tiện vì cửa hàng nhiều, đổi size dễ.',
    facts: ['Có kiềng cưới và bộ trầu cau cho lễ gia tiên', 'Nhiều cửa hàng, có giá niêm yết trên web'],
    pros: ['Cửa hàng 52A-52B Nguyễn Văn Trỗi rộng, nhiều tầng, nhiều mẫu', 'Nhân viên tư vấn được khen; nhiều cửa hàng, dễ tìm'],
    cons: ['Có lời kể chờ khoảng 30 phút lúc lấy nhẫn cưới dù đã hẹn', 'Đặt online và chăm sóc sau bán có lúc chậm', 'Vài phàn nàn thái độ đổi khác sau khi mua hoặc lúc bán lại'],
    src: [site('https://www.pnj.com.vn/trang-suc-cuoi/'), T, TR, { label: 'Google Maps: nhận xét của khách (PNJ 52A-52B Nguyễn Văn Trỗi)', url: 'https://www.google.com/maps/place/PNJ+52A-52B+Nguy%E1%BB%85n+V%C4%83n+Tr%E1%BB%97i/@10.7940862,106.6784038,17z' }] },
  { id: 802, slug: 'j-locphuc', n: 9, name: 'Lộc Phúc Fine Jewelry', area: 'Tân Bình, TP.HCM',
    address: '532-534 Cộng Hòa, Phường 13, Tân Bình, TP.HCM', phone: '028 6281 8818',
    website: 'https://locphuc.com.vn/trang-suc-cuoi?page=1', fanpage: 'https://www.facebook.com/LocPhucFineJewelryOfficial/',
    about: 'Nổi bật với các bộ sưu tập trang sức cưới, dạ hội đính kim cương và đá màu (dây chuyền bản lớn, bông tai đồng bộ). Hợp cô dâu muốn bộ trang sức nổi cho tiệc tối.',
    facts: ['Bộ trang sức cưới đính kim cương, đá màu', 'Có cả trang sức CZ giá mềm hơn'],
    pros: ['Thiết kế nhẫn cưới tinh tế, ít đụng hàng', 'Nhiều mức giá; đặt size riêng được', 'Vệ sinh trang sức miễn phí; cửa hàng sang'],
    cons: ['Đa số nhận xét đã cũ', 'Có phàn nàn khó thu đổi lại: giữ giấy tờ, hỏi chính sách thu đổi'],
    src: [site('https://locphuc.com.vn/trang-suc-cuoi?page=1'), T, { label: 'Google Maps: nhận xét của khách', url: 'https://www.google.com/maps/place/C%C3%B4ng+Ty+C%E1%BB%95+Ph%E1%BA%A7n+V%C3%A0ng+B%E1%BA%A1c+%C4%90%C3%A1+Qu%C3%BD+L%E1%BB%99c+Ph%C3%BAc/@10.8026657,106.6305241,16z' }] },
  { id: 804, slug: 'j-kimngocthuy', n: 6, name: 'Kim Ngọc Thủy (vàng cưới)', area: 'Quận 5, TP.HCM',
    address: '182 Cao Đạt, Phường 1, Quận 5, TP.HCM', phone: '028 6676 9769',
    website: 'https://kimngocthuy.com/trang-suc-cuoi/', fanpage: '',
    about: 'Showroom vàng cưới của Kim Ngọc Thủy. Bộ trang sức cưới gồm nhẫn, bông tai, kiềng, lắc, dây chuyền; có bộ vàng 24K cho lễ gia tiên.',
    facts: ['Mua lẻ từng món được', 'Có bộ trang sức vàng 24K'],
    pros: ['Cửa hàng sạch, sáng; hoạt động lâu năm', 'Nhiều mẫu, báo giá từng món rõ', 'Chỉnh mẫu theo ý được'],
    cons: ['Có phàn nàn nhân viên kém nhiệt tình với khách mua vàng 24K', 'Có lời kể cũ tư vấn sai size, đổi lại tốn thêm tiền: đo size kỹ'],
    src: [site('https://kimngocthuy.com/trang-suc-cuoi/'), TR, { label: 'Google Maps: nhận xét của khách (cửa hàng 184 Cao Đạt kế bên)', url: 'https://www.google.com/maps/place/Kim+Ng%E1%BB%8Dc+Th%E1%BB%A7y/@10.7544008,106.6829695,17z' }] },
].map((v) => ({ ...v, type: 'jewelry' }))
