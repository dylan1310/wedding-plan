// Gom toàn bộ nhà cung cấp đã research (mỗi loại một file trong thư mục này) cho Khám phá, chi tiết, so sánh.
// Thêm nhà cung cấp: thêm một mục vào file loại tương ứng và chép ảnh vào public/v/<slug>/1.jpg, 2.jpg, ...
// id theo khoảng: sảnh 201+, hoa 301+, trang điểm 401+, áo dài 451+, vest 501+, váy 551+, tráp 601+,
// nhẫn cầu hôn 701+, nhẫn cưới 751+, trang sức 801+, wedding planner 851+. Không đổi id đã có: danh sách yêu thích lưu theo id.
import venues from './venues.js'
import flowers from './flowers.js'
import makeup from './makeup.js'
import aodai from './aodai.js'
import vest from './vest.js'
import dress from './dress.js'
import tray from './tray.js'
import propose from './propose.js'
import ring from './ring.js'
import jewelry from './jewelry.js'
import planner from './planner.js'

const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/'
export const photosOf = (slug, n) => Array.from({ length: n }, (_, i) => BASE + 'v/' + slug + '/' + (i + 1) + '.jpg')

export const CONTENT_VENDORS = [...venues, ...flowers, ...makeup, ...aodai, ...vest, ...dress, ...tray, ...propose, ...ring, ...jewelry, ...planner]
  .map((v) => ({ ...v, source: 'content', found: true, photos: photosOf(v.slug, v.n), link: v.fanpage || v.website, priceText: v.priceShort }))
