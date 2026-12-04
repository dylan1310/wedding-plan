// Studio chụp ảnh cưới (pre-wedding) ở TP.HCM, lấy từ cẩm nang Canva "Tổng hợp 30+ studio pre-wedding tại SG"
// (tác giả Như Quỳnh), đọc ngày 2026-12-04. Chỉ ghi tên và trang fanpage mà cẩm nang dẫn tới. Giá, gói chụp và
// ảnh concept nằm trong ảnh của cẩm nang, chưa được Plan Cưới xác minh nên không chép vào app (quy tắc D-2).
// id bắt đầu từ 101 để không trùng danh sách tham khảo cũ (1–18). Không đổi id: trạng thái theo dõi lưu theo id.
export const PREWEDDING_GUIDE = {
  title: 'Tổng hợp 30+ studio pre-wedding tại SG',
  author: 'Như Quỳnh',
  url: 'https://www.canva.com/design/DAHSQinzmPM/Fst6S40vtYYJSpZicLvpKA/view',
}

const fb = (p) => 'https://www.facebook.com/' + p

const LIST = [
  ['Q Wedding Studio', fb('QWeddingStudio/')],
  ['Miso Wedding', fb('MISOWEDDING')],
  ['Le Thanh Phuong Wedding', fb('lethanhphuongstudio/')],
  ['Time’s House', fb('profile.php?id=100085708402044')],
  ['Seven Studio', fb('Seven.studio.sg/')],
  ['Cupid Studio', fb('CUPIDBRIDAL/')],
  ['Loyal Studio', fb('Loyalwedding/')],
  ['Soya Studio', fb('SOYAwedding/')],
  ['Richard Present', 'https://www.instagram.com/richard.presents/'],
  ['Ken Bridal Studio', fb('profile.php?id=61569018615493')],
  ['Rin Bridal', fb('profile.php?id=61575735015045')],
  ['The 1997 Studio', fb('the1997studio.saigon')],
  ['HY Wedding', fb('hywedding/')],
  ['Soul Wedding', fb('soulweddinghcm/')],
  ['September Studio', fb('septemberstudios.vn/')],
  ['CHUHI Bridal', fb('ChuhiBridalVN/')],
  ['Danika Studio', fb('Danikastudio.vn')],
  ['TruongThai Studio', fb('truongthai.studio')],
  ['Desi Wedding Studio', fb('desiweddingsaigon')],
  ['Seeson Wedding', fb('seesonwedding')],
  ['Bridal Corner', fb('BridalCornerpage/')],
  ['Helen Wedding', fb('helenwedding253/')],
  ['SEOA Bridal', fb('Seoabridal.vn/')],
  ['The Dearest Studio', fb('thedearest.studio')],
  ['SOO Wedding House', fb('soowedding/')],
]

export const PREWEDDING_STUDIOS = LIST.map(([name, link], i) => ({
  id: 101 + i, type: 'studio', name, area: 'TP.HCM', img: (i % 12) + 1, link, source: 'prewedding',
}))
