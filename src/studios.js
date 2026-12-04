// Studio chụp ảnh cưới (pre-wedding) ở TP.HCM, lấy từ cẩm nang Canva "Tổng hợp 30+ studio pre-wedding tại SG"
// (tác giả Như Quỳnh), đọc ngày 2026-12-04. Giá và gói chụp chép từ ảnh bảng giá trong cẩm nang (trang ghi ở `page`):
// hai bạn yêu cầu đưa vào để so sánh. Đây là giá studio công bố lúc làm cẩm nang (khoảng tháng 8), chưa được
// Plan Cưới xác minh, có thể đã đổi: luôn hỏi lại studio trước khi chốt.
// Ảnh concept và ảnh bảng giá gốc chép từ cẩm nang (studio đồng ý quảng bá miễn phí), luôn ghi nguồn fanpage.
// id bắt đầu từ 101 để không trùng danh sách tham khảo cũ (1–18). Không đổi id: trạng thái theo dõi lưu theo id.
export const PREWEDDING_GUIDE = {
  title: 'Tổng hợp 30+ studio pre-wedding tại SG',
  author: 'Như Quỳnh',
  url: 'https://www.canva.com/design/DAHSQinzmPM/Fst6S40vtYYJSpZicLvpKA/view',
}

// Loại gói, để lọc bảng so sánh.
export const PKG_KINDS = {
  studio: 'Studio',
  'phim-truong': 'Phim trường',
  'ngoai-canh': 'Ngoại cảnh Sài Gòn',
  'ket-hop': 'Kết hợp',
  khac: 'Khác',
}

const fb = (p) => 'https://www.facebook.com/' + p
const tr = (n) => Math.round(n * 1e6)
// p(loại, tên gói, giá (triệu), gồm gì, giá gốc (triệu) nếu studio ghi giá gạch)
const p = (kind, name, price, incl = '', was) => ({ kind, name, price: tr(price), ...(was ? { was: tr(was) } : {}), incl })

const STD = '2 váy, 2 vest, makeup + tóc'
const LIST = [
  { name: 'Q Wedding Studio', link: fb('QWeddingStudio/'), page: 4, phone: '0936 013 673 · 0705 514 186',
    note: 'Gói rừng đã gồm xe di chuyển; chưa gồm ăn uống ekip; chụp đồ tự do phát sinh 1.000.000đ/bộ.',
    pkgs: [
      p('studio', 'Studio V2 · 3 concept', 7.9, '2 váy basic, 2 vest, makeup + tóc, hoa lụa; album 30×30 20 trang (25 hình), ảnh lớn 60×90, 10 ảnh lụa 13×18, slide, toàn bộ file gốc', 9.9),
      p('studio', 'Studio V3 · 3 concept', 12.9, '1 váy basic + 1 váy luxury, 2 vest, makeup + tóc, concept hoa tươi; sản phẩm như V2', 14.9),
      p('ket-hop', 'Rừng + Studio V1', 16.9, '2 váy basic, 2 vest, makeup + tóc; album 30×30 30 trang (40 hình), ảnh lớn 60×90, 10 ảnh lụa, slide, file gốc; tặng set up hoa tươi'),
      p('ket-hop', 'Rừng + Studio V2', 18.9, '1 váy cao cấp + 1 váy luxury, 2 vest, makeup + tóc; sản phẩm như V1'),
    ] },
  { name: 'Miso Wedding', link: fb('MISOWEDDING'), page: 7,
    pkgs: [
      p('studio', 'Studio Basic', 7.9, '2 váy, 2 vest, makeup, hoa lụa, 2 phông basic; album 20×30, ảnh cổng 60×90, 5 ảnh bàn, 25 file chỉnh, toàn bộ file gốc', 10.9),
      p('studio', 'Studio Luxury', 9.9, '2 váy + 2 vest luxury, 1 đồ tự do, concept có bối cảnh; album 25×35 30 trang, 8 ảnh để bàn, 35 file chỉnh', 12.9),
      p('studio', 'Studio Gold', 12.9, '2 váy + 2 vest gold, 1 đồ tự do, concept bối cảnh hoa tươi; album 25×35, 10 ảnh để bàn, 35 file chỉnh', 15.9),
      p('ket-hop', 'Phim trường + Studio', 13.9, '2 váy cao cấp, 2 vest, 1 đồ tự do, hoa lụa; album 25×35 30 trang, ảnh cổng 60×90, 8 ảnh lụa, 35 file chỉnh; tặng xe di chuyển, phí điểm chụp', 15.9),
      p('ngoai-canh', 'Ngoại cảnh SG Basic', 9.9, '2 váy, 2 vest, 2 điểm Sài Gòn; album 20×30, 5 ảnh bàn, 25 file chỉnh', 11.9),
      p('ngoai-canh', 'Ngoại cảnh SG Luxury', 12.9, '2 váy + 2 vest luxury, 1 đồ tự do, 3 điểm Sài Gòn; album 25×35, 35 file chỉnh; tặng xe, phí điểm chụp', 15.9),
      p('ngoai-canh', 'Ngoại cảnh SG Gold', 16.9, '2 váy + 2 vest gold, 1 đồ tự do, 3–4 điểm Sài Gòn; album 25×35, 10 ảnh để bàn; tặng xe, xe cổ VIP', 19.9),
      p('ket-hop', 'Ngoại cảnh SG + Studio hoặc Phim trường', 14.9, '2 váy cao cấp, 2 vest, 1 đồ tự do; album 25×35 30 trang, ảnh cổng 60×90, 8 ảnh lụa, 35 file chỉnh', 16.9),
    ] },
  { name: 'Le Thanh Phuong Wedding', link: fb('lethanhphuongstudio/'), page: 10,
    note: 'Giá đã gồm VAT. Phim trường: Vũ Garden (khu 1, 2, 3), The Dream Future, Anna Garden.',
    pkgs: [
      p('studio', 'Studio Gold', 10.9, '1 photographer, 1 makeup, 1 stylist'),
      p('studio', 'Studio Diamond', 12.9, '2 concept, có 1 concept set up theo yêu cầu'),
      p('phim-truong', 'Phim trường', 16.9),
      p('phim-truong', 'Phim trường (gói cao)', 19.9),
      p('ket-hop', 'Phim trường & Studio', 22.9, '3 soiree, 3 vest; 35 file chỉnh, album 25×35 15 tờ, ảnh cổng 60×90; tặng 10 ảnh lụa, slide, hoa tươi'),
    ] },
  { name: 'Time’s House', link: fb('profile.php?id=100085708402044'), page: 13,
    note: 'Gói phim trường đã gồm phí vào Vũ Garden khu 1–2; chưa gồm xe cổ, concept hoa, phí điểm chụp. Giá phim trường là giá khi đặt online trong 48 giờ (lúc làm cẩm nang).',
    pkgs: [
      p('phim-truong', 'Phim trường Vũ Garden · 2 concept', 16.9, '2 váy, 2 vest, makeup + tóc, hoa lụa; album 25×35 30 trang (35 hình), ảnh cổng 60×90, 5 ảnh bàn 15×21, slide, toàn bộ file', 19.9),
      p('ngoai-canh', 'Ngoại cảnh Sài Gòn · 2 concept', 15.9),
      p('ket-hop', 'Ngoại cảnh Sài Gòn + Studio', 16.9),
    ] },
  { name: 'Seven Studio', link: fb('Seven.studio.sg/'), page: 16, address: '45/4 Phan Bá Phiến, P. Bảy Hiền, TP.HCM', phone: '093 455 2962 (Zalo)',
    note: 'Chưa gồm xe cho ekip và cô dâu chú rể, phí vào cổng phim trường, hoa cầm tay theo yêu cầu.',
    pkgs: [
      p('phim-truong', 'Gói 1 · Phim trường', 13.5, '2 váy, 2 vest, makeup + tóc, hoa tươi basic; album 25×35 30 trang (35 ảnh), ảnh cổng 60×90, 10 ảnh 13×18, slide'),
      p('ket-hop', 'Gói 2 · Phim trường + 1 điểm SG hoặc studio', 17.5, '2 váy, 2 vest, 1 đồ tự do; album 25×35 40 trang (45 ảnh), 2 ảnh cổng 60×90 kèm khung, 10 ảnh 13×18, slide'),
    ] },
  { name: 'Cupid Studio', link: fb('CUPIDBRIDAL/'), page: 19, address: '672 Lũy Bán Bích, P. Tân Thành, Q. Tân Phú, TP.HCM', phone: '0868 271 779',
    pkgs: [
      p('phim-truong', 'Vũ Garden Standard', 12.9, '2 váy, 2 vest, 2 hoa, makeup + tóc; album 20 trang 25×35 (30 file), ảnh cổng 60×90, 10 ảnh bàn, slide, file photoshop + file gốc'),
      p('phim-truong', 'Vũ Garden Pro', 14.9, '2 váy luxury, 2 vest, 1 đồ tự do; album 30 trang (40 file), 2 ảnh cổng'),
      p('ngoai-canh', 'Sài Gòn Standard', 11.9, 'Như Vũ Garden Standard'),
      p('ngoai-canh', 'Sài Gòn Pro', 13.9, '2 váy, 2 vest, 1 đồ tự do; album 30 trang (40 file), 2 ảnh cổng'),
      p('khac', 'Chụp ngày cưới (1 tiệc)', 10.9, 'Váy đón khách luxury, váy đi bàn, vest, hoa tươi, makeup cô dâu, chụp truyền thống, chỉnh toàn bộ file'),
    ] },
  { name: 'Loyal Studio', link: fb('Loyalwedding/'), page: 22, address: '153 Đào Duy Anh, P.9, Q. Phú Nhuận, TP.HCM', phone: '0967 804 856',
    pkgs: [
      p('studio', 'Studio Gold · 3 background', 11.5, '2 váy gold, 2 vest, 1 đồ tự do, hoa cầm tay, makeup + tóc; album 30×30 12 tờ (25 file), ảnh gỗ 60×90, 5 ảnh lụa, slide, file gốc + retouch'),
      p('studio', 'Studio Luxury · 4 background', 16.5, '2 váy luxury; album 30×30 15 tờ (30 file)'),
      p('phim-truong', 'Phim trường Gold', 16.9, '2 váy gold; album 30×30 15 tờ (40 file)'),
      p('phim-truong', 'Phim trường Luxury', 20.9, '2 váy luxury; album 35×35 15 tờ (40 file), ảnh pha lê 60×90'),
      p('ngoai-canh', 'Sài Gòn Gold', 16.9, '2 váy gold; album 30×30 15 tờ (40 file)'),
      p('ngoai-canh', 'Sài Gòn Luxury', 21.9, '2 váy luxury; album 35×35 15 tờ (40 file), ảnh pha lê 60×90'),
    ] },
  { name: 'Soya Studio', link: fb('SOYAwedding/'), page: 25,
    note: 'Dịch vụ lẻ: thêm studio 2 giờ 3.000.000đ; clip pre-wedding 6.000.000đ; slide 500.000đ; thiết kế ý tưởng 2.000.000đ; set up hoa tươi 3–5 triệu. Gói ngoại cảnh chưa gồm vé cổng, xe, ăn uống.',
    pkgs: [
      p('studio', 'Studio', 10.8, '2 váy basic, 2 suit, veil + phụ kiện, hoa lụa, 2 set bối cảnh, 2 layout makeup; 20 ảnh chỉnh, album 25×35 20 trang, 10 ảnh lụa, ảnh 60×90, file gốc'),
      p('ngoai-canh', 'Ngoại cảnh', 16.8, '1 váy basic + 1 váy premium, 2 suit, 1 đồ tự do, 2 địa điểm; 30 ảnh chỉnh, album 25×35 30 trang'),
    ] },
  { name: 'Richard Present', link: 'https://www.instagram.com/richard.presents/', page: 28,
    note: 'Gói studio chưa gồm set up concept; gói outdoor chưa gồm xe và vé cổng.',
    pkgs: [
      p('studio', 'Album Studio Sài Gòn', 15.9, 'Studio hoặc phim trường theo moodboard; 2 váy & suit, makeup + tóc, hoa tươi; album tạp chí 25×35, ảnh cổng 60×90, 30 ảnh chỉnh, 10 ảnh lụa, slide Full HD'),
      p('ngoai-canh', 'Album Outdoor Sài Gòn', 18.9, 'Phố, bảo tàng, Nhà hát lớn, cầu Ba Son, Vũ Garden; 2 váy & suit, 1 đồ cá nhân; 40 ảnh chỉnh'),
    ] },
  { name: 'Ken Bridal Studio', link: fb('profile.php?id=61569018615493'), page: 31, address: '232 Lê Thúc Hoạch, P. Phú Thọ Hoà, Q. Tân Phú, TP.HCM', phone: '0853 783 464 · 0978 317 687',
    pkgs: [
      p('studio', 'Studio Hàn Quốc Basic', 4.9, '2 váy, 2 vest, hoa lụa + phụ kiện'),
      p('studio', 'Studio Hàn Quốc Luxury', 6.9),
      p('studio', 'Studio Hàn Quốc Gold · hoa tươi', 8.9),
      p('phim-truong', 'Chill Sky Basic', 7.9, '2 váy, 2 vest; album 20×30, 25 ảnh chỉnh; tặng slide, xe'),
      p('phim-truong', 'Chill Sky Luxury', 9.9, '1 đồ tự do; album 25×35, 10 ảnh bàn, 35 ảnh chỉnh'),
      p('phim-truong', 'Vũ Garden Basic', 8.9),
      p('phim-truong', 'Dream Basic', 8.9),
      p('phim-truong', 'Vũ Garden Luxury', 10.9),
      p('ket-hop', 'Dream Luxury · Dream + Studio', 10.9),
      p('ket-hop', 'Vũ Garden Gold · set up hoa tươi + studio', 14.9, 'Tặng vé vào cổng phim trường'),
    ] },
  { name: 'Rin Bridal', link: fb('profile.php?id=61575735015045'), page: 34,
    pkgs: [
      p('studio', 'Studio Silver', 9.5, '2 váy, 2 vest, 2 hoa lụa; album 15 tờ 30 trang, hình lớn ép gỗ, slide'),
      p('studio', 'Studio Golden', 13, '1 váy cao cấp + 1 váy limited, 2 vest, 1 đồ tự do, hoa tươi + 2 hoa lụa; album 20 tờ 40 trang + hộp, hình lớn meca tráng gương, slide'),
      p('phim-truong', 'Phim trường Silver', 14, 'Như Studio Silver'),
      p('phim-truong', 'Phim trường Golden', 19, 'Như Studio Golden, vest premium'),
    ] },
  { name: 'The 1997 Studio', link: fb('the1997studio.saigon'), page: 37,
    note: 'Gói phim trường đã gồm vé vào cổng; chưa gồm ăn uống. File lưu online miễn phí 3 tháng.',
    pkgs: [
      p('phim-truong', 'Dream Garden', 12, '2 váy, 2 vest, makeup, hoa tươi, xe; 40 ảnh chỉnh, photobook 20 trang 25×35, ảnh 60×90, 10 ảnh 13×18, slide'),
      p('ngoai-canh', 'Saigon outdoor', 14, 'Như trên, 50 ảnh chỉnh, photobook 30 trang; chưa gồm vé một số điểm'),
      p('phim-truong', 'Vũ Garden', 15, '50 ảnh chỉnh, photobook 30 trang; đã gồm vé 3 khu'),
      p('phim-truong', 'An Garden', 16, '50 ảnh chỉnh, photobook 30 trang'),
    ] },
  { name: 'HY Wedding', link: fb('hywedding/'), page: 40,
    note: 'Bản in giao sau 30–45 ngày kể từ khi chọn ảnh.',
    pkgs: [
      p('ngoai-canh', 'Nội thành TP.HCM', 20, '2 váy, 1 suit, makeup + 2 kiểu tóc, hoa tươi, xe 2 chiều; 60 ảnh chỉnh + file gốc, photobook 40 trang, ảnh 60×90 khung gỗ, 10 ảnh 13×18'),
      p('phim-truong', 'Jardin De Rom', 23, 'Như gói nội thành; chưa gồm vé vào vườn'),
      p('ngoai-canh', 'Ngoại thành TP.HCM', 27, 'Như gói nội thành; chưa gồm di chuyển, ăn ở của ekip'),
    ] },
  { name: 'Soul Wedding', link: fb('soulweddinghcm/'), page: 43,
    note: 'Đã gồm vé phim trường và xe; chưa gồm ăn uống ekip. Không giới hạn bối cảnh trong phim trường. Nhận ảnh gấp trong 24 giờ: thêm 2.000.000đ.',
    pkgs: [
      p('phim-truong', 'Phim trường PT1', 15.9, '1 photo, 1 makeup, 1 stylist; 2 soiree, 2 vest, phụ kiện, hoa lụa; ảnh cổng 60×90, album 20 trang, 5 ảnh 15×21, slide, 30 file chỉnh, file gốc'),
      p('phim-truong', 'Phim trường PT2', 17.9, '2 soiree, 2 vest, 1 đồ tự do; 2 ảnh cổng pha lê, album 30 trang, 40 file chỉnh; tặng set up bàn tiệc rượu'),
    ] },
  { name: 'September Studio', link: fb('septemberstudios.vn/'), page: 46,
    note: 'Chụp đêm Sài Gòn thêm 2.000.000đ (tặng pháo hoa). Chưa gồm ăn uống. Giảm 50% thuê váy Anna Bridal, vest Mon Amie ngày tiệc.',
    pkgs: [
      p('studio', 'Studio', 8.9, 'Photographer + makeup, 2 soiree, 2 vest, hoa vải; album 24 trang (40 hình), ảnh 60×90, 10 ảnh 13×18, slide, file chỉnh + file gốc'),
      p('phim-truong', 'Phim trường', 10.9, '2 soiree, 2 vest, 1 đồ tự do, xe; album 30 trang (45 hình)'),
      p('ket-hop', 'Gói kết hợp', 11.9, 'Phim trường hoặc Sài Gòn + studio, 1 ngày; 2 soiree, 2 vest, 1 đồ tự do, xe; album 30 trang (45 hình)'),
    ] },
  { name: 'CHUHI Bridal', link: fb('ChuhiBridalVN/'), page: 49,
    note: 'Giá niêm yết Vũ Garden / Long Island: Standard 15.900.000đ, VIP 17.900.000đ, Lux 20.900.000đ. Giá trong bảng là giá studio nhắn báo lúc làm cẩm nang.',
    pkgs: [
      p('studio', 'Trọn gói album studio', 8.9),
      p('ngoai-canh', 'Ngoại cảnh Sài Gòn', 12.9),
      p('phim-truong', 'Phim trường Vũ Garden', 13.9, '2 váy, 2 vest, 1 đồ đôi, makeup + tóc; album 30×30 hoặc 25×35 (30 trang, 35 hình), ảnh lớn 60×90, slide, 6 ảnh gallery', 15.9),
      p('phim-truong', 'Phim trường Long Island', 13.9, '', 15.9),
      p('khac', 'Ngoại cảnh Vũng Tàu', 16.9),
    ] },
  { name: 'Danika Studio', link: fb('Danikastudio.vn'), page: 52, address: '413/16 Lê Văn Sỹ, P.12, Q.3, TP.HCM', phone: '0775 795 879',
    note: 'Chưa gồm ăn uống ekip và phí set up.',
    pkgs: [
      p('studio', 'Studio 2 concept', 9.9, '1 photo + 1 makeup + 1 phụ; 2 váy, 2 vest, hoa lụa; album 25×35 15 trang (30 ảnh), ảnh cổng 60×90, 10 ảnh lụa, slide, file gốc', 10.9),
      p('studio', 'Studio Luxury', 10.9, 'Album 25×35 30 trang (40 ảnh); có xe di chuyển', 12.4),
    ] },
  { name: 'TruongThai Studio', link: fb('truongthai.studio'), page: 55,
    note: 'Chưa gồm phí gửi album, ảnh cổng về tỉnh khác.',
    pkgs: [
      p('studio', 'Studio Standard', 8.5, '2 váy, 2 vest, makeup, stylist, hoa lụa, 2 concept studio; album 25×35 30 trang (30 hình), ảnh cổng 60×90, file gốc + file chỉnh; tặng 5 ảnh bàn, slide'),
      p('studio', 'Studio', 11.8, 'Như Standard, hoa tươi, 1 concept hoa tươi + 1 concept phông trơn'),
    ] },
  { name: 'Desi Wedding Studio', link: fb('desiweddingsaigon'), page: 58, address: '509 Huỳnh Văn Bánh, P. Đức Nhuận, TP.HCM', phone: '0333 933 422',
    note: 'Chụp đêm thêm 2.000.000đ.',
    pkgs: [
      p('studio', 'Studio Basic', 9.9, '2 váy, 2 vest, 2 concept studio, ekip photo-makeup-style, hoa lụa; album 20×30 hoặc 25×25, ảnh cổng 60×90, 35 hình chỉnh, 5 ảnh bàn, file gốc, slide'),
      p('ngoai-canh', 'Sài Gòn siêu tiết kiệm', 13.9, '2 điểm nội thành; 30 hình chỉnh; sản phẩm như Studio Basic'),
    ] },
  { name: 'Seeson Wedding', link: fb('seesonwedding'), page: 61,
    note: 'Giá studio nhắn báo khi chốt trong tháng 8. Chưa gồm di chuyển, ăn uống của ekip, vé điểm chụp; set up hoa tươi 4–10 triệu.',
    pkgs: [
      p('ket-hop', 'Bảo tàng + studio · 2 concept', 9.9, '1 váy, 1 vest, 1 đồ tự do, hoa cầm tay; 1 ảnh cổng, 5 ảnh bàn, album 25 ảnh chỉnh; tặng slide, thêm ảnh cổng, file gốc'),
      p('phim-truong', 'Phim trường · 2 concept', 14.9, '2 váy, 2 vest, hoa cầm tay; sản phẩm như trên'),
    ] },
  { name: 'Bridal Corner', link: fb('BridalCornerpage/'), page: 64,
    note: 'Gói phim trường chưa gồm thuê xe cổ.',
    pkgs: [
      p('studio', 'Premium Studio', 10.9, '2 váy luxury, 2 vest, hoa + phụ kiện, makeup; album 25×35 30 trang, ảnh cổng ép gỗ 60×90, 5 ảnh lụa, toàn bộ file, slide', 13.9),
      p('studio', 'Diamond Studio', 13.9, '1 concept hoa tươi, 1 váy limited + 1 luxury, 1 đồ cá nhân; ảnh cổng tráng gương', 16.9),
      p('phim-truong', 'Premium Phim trường Vũ Garden', 14.9, 'Tặng xe, phí phim trường khu 1–2', 17.9),
      p('phim-truong', 'Diamond Phim trường Vũ Garden', 17.9, '1 váy limited + 1 luxury, 1 đồ tự do; tặng phí 3 khu, xe, túi da đựng album', 20.9),
      p('phim-truong', 'Diamond Phim trường Long Island', 19.9, 'Tặng xe, phí phim trường', 22.9),
    ] },
  { name: 'Helen Wedding', link: fb('helenwedding253/'), page: 67, address: '130 Tân Sơn Nhì, Q. Tân Phú, TP.HCM',
    pkgs: [
      p('studio', 'Studio', 11.99, '2 váy, 2 vest, 1 makeup + 1 photographer, hoa lụa; album 30×30 20 trang, ảnh cổng 60×90, 10 ảnh lụa 13×18, slide Full HD, file gốc + file chỉnh', 15.99),
      p('phim-truong', 'Phim trường', 14.99, 'Album 30×30 30 trang; studio ghi là gói bán chạy', 17.99),
      p('ngoai-canh', 'Sài Gòn xe cổ · 2 điểm', 17.99, '1 đồ tự do; album 30×30 30 trang', 20.99),
    ] },
  { name: 'SEOA Bridal', link: fb('Seoabridal.vn/'), page: 70,
    pkgs: [p('ket-hop', 'Phim trường kết hợp studio', 12.9, '2 váy, 1 đồ tự do')] },
  { name: 'The Dearest Studio', link: fb('thedearest.studio'), page: 72,
    pkgs: [
      p('ket-hop', 'Set design + Sài Gòn ngoại cảnh', 21.99, '1 photographer + trợ lý, makeup + tóc, hoa cầm tay, 1 váy + 1 suit, set design có sẵn + phí studio; toàn bộ file gốc, 40 ảnh chỉnh, ảnh 60×90; chưa gồm vé điểm 2, xe'),
      p('phim-truong', 'Jardin de Rom', 28, '1 art director + photographer + trợ lý, makeup + tóc, hoa, 1 váy + 1 suit, xe, vé phim trường; toàn bộ file gốc, 60 ảnh chỉnh, ảnh 60×90, 5 ảnh 15×21'),
    ] },
  { name: 'SOO Wedding House', link: fb('soowedding/'), page: 75,
    note: 'Chưa gồm phí thuê studio, phim trường, xe và chỗ ở nếu có. Thêm photographer 6.000.000đ, cameraman 6.000.000đ.',
    pkgs: [
      p('studio', 'Studio 01 · 1 concept', 6, '1 váy + 1 vest LUU Bridal, photographer, makeup, trợ lý ánh sáng, hoa lụa; 1 ảnh ép gỗ 60×90'),
      p('studio', 'Studio 02 · 2 concept', 15, '2 váy + 2 vest, 1 đồ tự do, hoa tươi; photobook 20×30 24 trang, ảnh 60×90, 5 ảnh 15×21, slide'),
      p('ket-hop', 'Outdoor + Studio SOO 01 · nửa ngày', 20, '3 concept, 1–2 địa điểm; 30 file retouch, photobook 20×30 24 trang, ảnh 60×90, 5 ảnh 15×21'),
      p('ket-hop', 'Outdoor + Studio SOO 02 · 1 ngày', 25, '3 concept, 2–3 địa điểm; 50 file retouch, photobook 25×35 30 trang, 2 ảnh 60×90'),
      p('khac', 'Wedding video Film 01 · nửa ngày', 26, 'Photographer + cameraman, 3 concept'),
      p('khac', 'Wedding video Film 02 · 1 ngày', 35, 'Photographer + cameraman, 3 concept, 2–3 địa điểm'),
      p('khac', 'Elopement wedding · 1 ngày', 40, '2 photographer + 2 cameraman; 50 file retouch, clip 3–5 phút, photobook 25×35 30 trang'),
    ] },
]

// Ảnh concept của từng studio, chép từ cẩm nang (studio đồng ý cho dùng, ghi nguồn fanpage) vào public/studios/<id>-<n>.jpg.
// Time's House không có ảnh concept trong cẩm nang: dùng ảnh bìa fanpage. The Dearest: cắt từ bảng giá.
const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/'
const PHOTO_COUNT = { 101: 4, 102: 4, 103: 4, 104: 1, 105: 4, 106: 4, 107: 4, 108: 4, 109: 4, 110: 4, 111: 4, 112: 4, 113: 4, 114: 4, 115: 4, 116: 4, 117: 4, 118: 4, 119: 4, 120: 4, 121: 4, 122: 4, 123: 4, 124: 3, 125: 4 }

// Số ảnh bảng giá gốc (public/studios/<id>-bg-<n>.jpg). SEOA không có bảng giá trong cẩm nang.
const SHEET_COUNT = { 101: 3, 102: 4, 103: 5, 104: 3, 105: 1, 106: 2, 107: 3, 108: 2, 109: 2, 110: 4, 111: 2, 112: 4, 113: 2, 114: 2, 115: 3, 116: 2, 117: 2, 118: 2, 119: 2, 120: 2, 121: 3, 122: 1, 123: 0, 124: 4, 125: 4 }

export const PREWEDDING_STUDIOS = LIST.map(({ name, link, ...rest }, i) => ({
  id: 101 + i, type: 'studio', name, area: 'TP.HCM', img: (i % 12) + 1, link, source: 'prewedding',
  ...rest,
  priceFrom: Math.min(...rest.pkgs.map((x) => x.price)),
  photos: Array.from({ length: PHOTO_COUNT[101 + i] }, (_, n) => BASE + 'studios/' + (101 + i) + '-' + (n + 1) + '.jpg'),
  sheets: Array.from({ length: SHEET_COUNT[101 + i] }, (_, n) => BASE + 'studios/' + (101 + i) + '-bg-' + (n + 1) + '.jpg'),
}))

// Câu hỏi nên hỏi trước khi chốt studio (tóm tắt từ trang cuối cẩm nang).
export const STUDIO_QUESTIONS = [
  ['Mỗi concept được chỉnh màu riêng hay chung một tông?', 'Chụp 3 concept mà chỉnh một tông thì ảnh dễ giống nhau.'],
  ['Chụp ngoại cảnh gặp mưa thì sao? Hợp đồng có ghi không?', 'Tránh mất tiền khi không chụp được.'],
  ['Gói đã gồm phí vào cổng các điểm chụp chưa?', 'Nếu chưa, đây là khoản tốn thêm.'],
  ['Mỗi bộ váy có đổi kiểu tóc và layout makeup không?', 'Để mỗi concept có nét riêng.'],
  ['Ai chụp, ai makeup cho mình? Có được chọn không?', 'Rất quan trọng.'],
  ['Váy mình thích có trong gói hay phải lên gói?', 'Nhiều cặp tốn thêm vì váy thích phải trả thêm.'],
  ['Chụp bao lâu, ekip mấy người?', 'Để canh giờ, phí cổng; có người hỗ trợ thì tiện quay hậu trường.'],
  ['Bao lâu nhận ảnh và album?', 'Cần biết nếu cưới gấp.'],
  ['Được chỉnh sửa mấy lần?', 'Ít ai ưng ngay lần sửa đầu.'],
]

// Mọi gói của mọi studio, phẳng, cho trang so sánh.
export const ALL_PACKAGES = PREWEDDING_STUDIOS.flatMap((v) => v.pkgs.map((k, i) => ({ ...k, key: v.id + '-' + i, studio: v })))
