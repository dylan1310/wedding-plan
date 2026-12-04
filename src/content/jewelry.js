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
    src: [site('https://www.pnj.com.vn/trang-suc-cuoi/'), T, TR] },
  { id: 802, slug: 'j-locphuc', n: 9, name: 'Lộc Phúc Fine Jewelry', area: 'Tân Bình, TP.HCM',
    address: '532-534 Cộng Hòa, Phường 13, Tân Bình, TP.HCM', phone: '028 6281 8818',
    website: 'https://locphuc.com.vn/trang-suc-cuoi?page=1', fanpage: 'https://www.facebook.com/LocPhucFineJewelryOfficial/',
    about: 'Nổi bật với các bộ sưu tập trang sức cưới, dạ hội đính kim cương và đá màu (dây chuyền bản lớn, bông tai đồng bộ). Hợp cô dâu muốn bộ trang sức nổi cho tiệc tối.',
    facts: ['Bộ trang sức cưới đính kim cương, đá màu', 'Có cả trang sức CZ giá mềm hơn'],
    src: [site('https://locphuc.com.vn/trang-suc-cuoi?page=1'), T] },
  { id: 803, slug: 'j-ngoctham', n: 6, name: 'Ngọc Thẩm Jewelry', area: 'Quận 3, TP.HCM',
    address: '309 Nguyễn Đình Chiểu, Phường 5, Quận 3, TP.HCM', phone: '1800 599 973',
    website: 'https://ngoctham.com/', fanpage: 'https://www.facebook.com/NgocThamJewelry',
    about: 'Ngoài nhẫn cưới còn có dây chuyền, bông tai, lắc tay vàng và vàng trắng; tiện mua trọn bộ cùng lúc với nhẫn.',
    facts: ['Dây chuyền, bông tai, lắc, vòng'],
    src: [site('https://ngoctham.com/'), TR] },
].map((v) => ({ ...v, type: 'jewelry' }))
