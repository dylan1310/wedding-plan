// Nhẫn cưới ở TP.HCM. Sửa trực tiếp file này.
// Danh sách từ bài toplist (link trong src), ảnh chép từ website chính thức. Đọc ngày 2026-12-04.
const T = { label: 'Toplist: Địa chỉ mua nhẫn cưới đẹp và uy tín TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-mua-nhan-cuoi-dep-va-uy-tin-nhat-tp-hcm-13633.htm' }
const TP = { label: 'Toplist: Địa chỉ mua nhẫn cầu hôn đẹp, uy tín TP.HCM', url: 'https://toplist.vn/top-list/dia-chi-mua-nhan-cau-hon-dep-uy-tin-nhat-tp-hcm-54392.htm' }
const site = (url) => ({ label: 'Website chính thức', url })

export default [
  { id: 751, slug: 'r-huythanh', n: 8, name: 'Huy Thanh Jewelry', area: 'Bình Thạnh, TP.HCM (nhiều cửa hàng)',
    address: '137 Bạch Đằng, Phường 15, Bình Thạnh, TP.HCM', phone: '1900 633 428',
    website: 'https://huythanhjewelry.vn/collections/nhan-cuoi', fanpage: 'https://www.facebook.com/huythanhjewelry/',
    about: 'Thương hiệu hơn 30 năm, nhẫn cưới là một trong ba dòng chính, có xưởng chế tác riêng. Web chia nhẫn cưới theo tầm giá nên dễ lọc theo ngân sách.',
    priceShort: 'Web chia nhóm: dưới 15 triệu, 15 đến 25, 25 đến 40, trên 40 triệu',
    facts: ['Mở cửa 8:30 đến 21:00', 'Có nhóm nhẫn cưới bạc giá mềm'],
    src: [site('https://huythanhjewelry.vn/collections/nhan-cuoi'), T, TP] },
  { id: 752, slug: 'r-ngoctham', n: 8, name: 'Ngọc Thẩm Jewelry', area: 'Quận 3, TP.HCM',
    address: '309 Nguyễn Đình Chiểu, Phường 5, Quận 3, TP.HCM', phone: '1800 599 973',
    website: 'https://ngoctham.com/nhan-cuoi/', fanpage: 'https://www.facebook.com/NgocThamJewelry',
    about: 'Tiệm vàng có showroom lớn ở Nguyễn Đình Chiểu, có nhẫn cưới vàng vàng và vàng trắng, kiểu trơn đến đính đá. Có thể mua luôn trang sức cưới ở đây.',
    facts: ['Có cả nhẫn cưới và trang sức cưới'],
    src: [site('https://ngoctham.com/nhan-cuoi/'), T] },
  { id: 753, slug: 'r-locphuc', n: 8, name: 'Lộc Phúc Fine Jewelry', area: 'Tân Bình, TP.HCM',
    address: '532-534 Cộng Hòa, Phường 13, Tân Bình, TP.HCM', phone: '028 6281 8818',
    website: 'https://locphuc.com.vn/trang-suc-cuoi/nhan-cuoi?page=1', fanpage: 'https://www.facebook.com/LocPhucFineJewelryOfficial/',
    about: 'Thương hiệu trang sức có mục nhẫn cưới riêng, chia theo nhẫn trơn, đính CZ và đính kim cương. Ảnh mẫu chụp nền trắng rõ chi tiết.',
    facts: ['Nhẫn cưới trơn, đính CZ hoặc đính kim cương'],
    src: [site('https://locphuc.com.vn/trang-suc-cuoi/nhan-cuoi?page=1'), TP] },
  { id: 754, slug: 'r-skymond', n: 9, name: 'Skymond Luxury', area: 'Quận 10, TP.HCM',
    address: '196 Đường 3/2, Phường 12, Quận 10, TP.HCM', phone: '1900 068 696',
    website: 'https://skymond.vn/nhan-cuoi', fanpage: 'https://www.facebook.com/skymondluxury.vn/',
    about: 'Tiệm chuyên nhẫn cưới thiết kế, chia theo chất liệu: platin, vàng trắng, vàng hồng, vàng vàng, vàng ghép màu. Có bộ sưu tập theo mùa cưới.',
    facts: ['Có nhẫn cưới platin', 'Nhẫn vàng ghép hai màu'],
    src: [site('https://skymond.vn/nhan-cuoi'), TP] },
  { id: 755, slug: 'r-gix', n: 9, name: 'GIX Jewel', area: 'Phú Nhuận, TP.HCM',
    address: '48/14 Hồ Biểu Chánh, Phường 11, Phú Nhuận, TP.HCM', phone: '0975 05 24 24',
    website: 'https://gixjewel.com/', fanpage: 'https://www.facebook.com/trangsucgixjewelry',
    about: 'Thương hiệu trang sức trẻ, có nhẫn cưới và nhẫn đính kim cương nhân tạo. Web có bài bảng giá kim cương nhân tạo để tham khảo trước khi đi xem.',
    price: 'Bài tham khảo trên web GIX: kim cương nhân tạo từ khoảng 3.800.000đ đến 38.100.000đ tùy kích thước viên.', priceShort: 'Kim cương nhân tạo từ khoảng 3,8 triệu',
    facts: ['Hotline 9:00 đến 18:00, thứ Hai đến thứ Bảy', 'Có kim cương nhân tạo'],
    src: [site('https://gixjewel.com/'), { label: 'GIX: giá kim cương nhân tạo', url: 'https://gixjewel.com/blogs/tin-tuc-va-su-kien/gia-kim-cuong-nhan-tao-lab-grown-diamond' }] },
].map((v) => ({ ...v, type: 'ring' }))
