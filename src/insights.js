// Thông tin giúp quyết định khi xem chi tiết hoặc so sánh nhà cung cấp: điểm mạnh, cần hỏi kỹ, giá tham khảo, concept.
// Quy tắc (giữ đúng tinh thần tests/integrity.spec.js): không bịa giá, điểm hay đánh giá.
// - 25 studio pre-wedding: điểm mạnh / cần hỏi kỹ TÍNH từ bảng giá trong cẩm nang (src/studios.js); concept là
//   Plan Cưới mô tả lại từ ảnh concept, ghi rõ như vậy.
// - 18 nhà cung cấp tham khảo cũ: chỉ ghi điều tìm được nguồn công khai (link kèm theo), tìm ngày 2026-12-04.
//   Không tìm được thì nói thẳng là chưa có nguồn. Không chép điểm số của các trang review.
// - Mặt bằng giá theo loại: số liệu từ bài viết công khai, có link, ghi rõ có thể đã cũ.
import { fmt } from './data.js'
import { PKG_KINDS, PREWEDDING_STUDIOS, PREWEDDING_GUIDE } from './studios.js'

// Concept của từng studio, Plan Cưới mô tả từ 4 ảnh concept trong cẩm nang.
export const STUDIO_CONCEPT = {
  101: [['Biệt thự cổ', 'Hoa nghệ thuật', 'Tông sáng'], 'Hành lang biệt thự cổ sàn caro, phông trắng sắp đặt hoa cỏ, rèm voan treo giữa vườn.'],
  102: [['Phông trơn + hoa', 'Cầu thang cổ điển', 'Vườn'], 'Phông xám trơn với cụm hoa đỏ, cầu thang gỗ tông tối, vườn lối gạch.'],
  103: [['Cổ điển sang trọng', 'Phông trơn', 'Vườn'], 'Cửa gỗ và đèn chùm kiểu cung điện, phông xám tối giản, bãi cỏ và hàng rào xanh ngoài trời.'],
  104: [[], 'Cẩm nang chỉ có ảnh bìa fanpage (đen trắng, ngoại cảnh), chưa đủ để mô tả concept: xem thêm trên fanpage.'],
  105: [['Sang trọng', 'Biển', 'Kiến trúc cổ'], 'Cầu thang xoắn đèn chùm, biển lúc hoàng hôn, cửa và tường hoa văn kiến trúc cổ.'],
  106: [['Vườn hoa trắng', 'Phông trơn', 'Ban công cổ điển'], 'Bàn tiệc hoa trắng giữa vườn, phim trường có tháp nhọn, phông trắng cận cảnh, ban công cột trắng.'],
  107: [['Cổ điển', 'Vườn', 'Phông trơn + hoa'], 'Cầu thang gỗ với voan dài, vườn cây rậm, phông trắng và phông gỗ ấm có cụm hoa cỏ.'],
  108: [['Tông sáng nhẹ', 'Đồi cỏ', 'Cầu thang cổ điển'], 'Phông rèm trắng ánh sáng mềm, đồi cỏ tự nhiên, cầu thang kép ngược sáng.'],
  109: [['Nghệ thuật', 'Hồ nước', 'Sảnh cổ điển'], 'Voan bay bên hồ, sảnh cửa kính cổ điển, góc tối nhiều đổ bóng, khung trắng giữa cây nhiệt đới.'],
  110: [['Rừng', 'Phông trơn + hoa', 'Nhà gỗ'], 'Cổng hoa giữa rừng, phông trắng có hoa, bậc đá trong vườn, nhà gỗ kiểu châu Âu.'],
  111: [['Tinh nghịch', 'Vườn hoa', 'Phông trơn'], 'Cửa vòm tối, phông trắng tạo dáng vui, vườn với khung trong suốt và cẩm tú cầu.'],
  112: [['Tối giản', 'Tông xám lạnh', 'Cổ điển ấm'], 'Cầu thang tông vàng ấm, phông xám tối giản, cận cảnh voan, ảnh gần như đơn sắc.'],
  113: [['Biệt thự châu Âu', 'Xe cổ', 'Vườn'], 'Vườn có cột kiểu La Mã, biệt thự trắng, dù ren, xe cổ mui trần.'],
  114: [['Retro', 'Phố cổ', 'Tạp chí'], 'Phông trắng kiểu bìa tạp chí, phố cũ với xe cổ, tòa nhà hàng cột, tường gỗ đỏ.'],
  115: [['Đời thường', 'Điện ảnh', 'Rừng thông'], 'Đồ thường trên phố hiện đại, cận cảnh tông tối kiểu phim, vườn nắng, rừng thông đồi cỏ.'],
  116: [['Biển', 'Điện ảnh', 'Vườn'], 'Vườn xanh, voan dưới đèn chùm tông tối, ghềnh đá lúc hoàng hôn, hải đăng bên biển.'],
  117: [['Phông trơn + hoa', 'Tông màu đậm', 'Cổ điển'], 'Phông trắng hoa nghệ thuật, lối cây tối, phòng trưng bày tông vàng, rèm đỏ rượu.'],
  118: [['Rèm trắng + hoa khô', 'Retro đỏ', 'Cá tính'], 'Rèm trắng với hoa khô, sân khấu rèm đỏ kiểu retro, đồ đen cá tính.'],
  119: [['Vườn', 'Phông trơn + hoa', 'Voan'], 'Vườn cây lá, phông trắng với hoa sắp đặt dưới chân, voan trùm cả hai người trên bãi cỏ.'],
  120: [['Tươi tắn', 'Hoa màu', 'Cầu thang cổ điển'], 'Cận cảnh cười tươi với hoa nhiều màu, phông trắng, cầu thang kép đen trắng, cụm hoa đỏ đậm.'],
  121: [['Lãng mạn', 'Bàn tiệc nến', 'Vườn'], 'Voan cận cảnh với hoa, bàn tiệc nến và rèm, phòng gỗ có đàn piano, lối vườn.'],
  122: [['Phông trơn', 'Phố biệt thự', 'Tông rêu'], 'Phông trơn với hoa, phố có cổng biệt thự, phông xám bê tông, phông xanh rêu.'],
  123: [['Tối giản', 'Hoa màu', 'Vườn tối'], 'Vườn tông tối với hoa vàng, phông trắng tối giản và voan, ngoài trời với hoa nhiều màu.'],
  124: [['Vườn', 'Phố', 'Nhà kính'], 'Ảnh cắt từ bảng giá: vườn, góc phố, đồi cỏ, nhà kính. Xem thêm trên fanpage.'],
  125: [['Vườn nắng', 'Phòng trắng', 'Á Đông (rèm đỏ, chữ Hỷ)'], 'Bãi cỏ nắng, phòng trắng cửa sổ lớn, voan trong vườn, rèm đỏ với chữ Hỷ.'],
}

const RX_EXTRA = /chưa gồm|không gồm|phát sinh|phụ thu/i
const sentences = (s = '') => s.split(/(?<=[.;])\s+/).map((x) => x.trim().replace(/[.;]$/, '')).filter(Boolean)
const has = (v, rx) => v.pkgs.some((k) => rx.test(k.incl || '')) || rx.test(v.note || '')

// Điểm mạnh / cần hỏi kỹ của một studio, tính từ bảng giá. So với 25 studio trong cẩm nang.
export function studioInsight(v) {
  const order = [...PREWEDDING_STUDIOS].sort((a, b) => a.priceFrom - b.priceFrom).map((x) => x.id)
  const rank = order.indexOf(v.id), n = order.length, third = Math.round(n / 3)
  const kinds = [...new Set(v.pkgs.map((k) => k.kind))]
  const off = Math.max(0, ...v.pkgs.map((k) => (k.was ? k.was - k.price : 0)))
  const bare = v.pkgs.filter((k) => !k.incl).length
  const pros = [], cons = []
  if (rank < third) pros.push(`Giá vào cửa thấp: gói rẻ nhất ${fmt(v.priceFrom)}, trong nhóm 1/3 rẻ nhất của ${n} studio`)
  if (rank >= n - third) cons.push(`Giá vào cửa cao: gói rẻ nhất ${fmt(v.priceFrom)}, trong nhóm 1/3 đắt nhất của ${n} studio`)
  if (kinds.length >= 3) pros.push(`Nhiều lựa chọn: ${v.pkgs.length} gói, có ${kinds.map((k) => PKG_KINDS[k]).join(', ')}`)
  if (v.pkgs.length <= 2) cons.push(`Ít lựa chọn: chỉ ${v.pkgs.length} gói`)
  if (kinds.every((k) => k === 'studio')) cons.push('Chỉ có gói chụp trong studio, không có ngoại cảnh hay phim trường')
  if (off) pros.push(`Có giá ưu đãi, giảm tới ${fmt(off)} so với giá gốc studio ghi (lúc làm cẩm nang)`)
  if (has(v, /file gốc|toàn bộ file/i)) pros.push('Có gói trả toàn bộ file gốc')
  if (has(v, /tặng xe|xe di chuyển|gồm xe/i)) pros.push('Có gói gồm hoặc tặng xe di chuyển')
  if (has(v, /hoa tươi/i)) pros.push('Có gói dùng hoa tươi')
  if (bare) cons.push(`${bare}/${v.pkgs.length} gói chưa ghi rõ gồm gì: xem bảng giá gốc hoặc hỏi studio`)
  for (const s of sentences(v.note)) if (RX_EXTRA.test(s)) cons.push(s)
  if (!cons.length) cons.push('Bảng giá không ghi phụ phí: hỏi phí điểm chụp, ăn uống ekip, đồ tự do trước khi chốt')
  return { pros: pros.slice(0, 4), cons: cons.slice(0, 4) }
}

const toplist = (slug, label) => ({ label: 'Toplist: ' + label, url: 'https://toplist.vn/top-list/' + slug + '.htm' })

// Mặt bằng giá và tiêu chí theo loại nhà cung cấp.
const studioMax = Math.max(...PREWEDDING_STUDIOS.flatMap((v) => v.pkgs.map((k) => k.price)))
const studioMin = Math.min(...PREWEDDING_STUDIOS.map((v) => v.priceFrom))
export const CATEGORY_GUIDE = {
  venue: {
    look: ['Sức chứa sảnh so với số khách', 'Bãi giữ xe, đường vào', 'Thử món trước khi ký', 'Âm thanh, ánh sáng, sân khấu'],
    ask: ['Giá mỗi bàn đã gồm VAT, phí phục vụ chưa?', 'Số bàn tối thiểu và số bàn dự phòng được giữ?', 'Đồ uống tính riêng hay trọn gói?', 'Phí đổi ngày, đặt cọc và hoàn cọc?'],
  },
  studio: {
    range: `${fmt(studioMin)} đến ${fmt(studioMax)} cho một gói pre-wedding, theo bảng giá ${PREWEDDING_STUDIOS.length} studio ở TP.HCM trong cẩm nang (giá lúc làm cẩm nang).`,
    src: [{ label: 'Cẩm nang ' + PREWEDDING_GUIDE.title, url: PREWEDDING_GUIDE.url }],
    look: ['Concept có hợp gu hai bạn không', 'Số file chỉnh, album, ảnh lớn', 'Số váy, vest và đồ tự do', 'Gói đã gồm xe, phí điểm chụp chưa'],
    ask: ['Mỗi concept có chỉnh màu riêng?', 'Gặp mưa khi chụp ngoại cảnh thì sao?', 'Bao lâu nhận ảnh và album?', 'Được chỉnh sửa mấy lần?'],
  },
  dress: {
    range: 'Váy cưới cho thuê phổ biến 900.000đ đến 5.000.000đ mỗi bộ một lần thuê, kể cả trang điểm (VnExpress, bài cũ, giá đã có thể tăng).',
    src: [{ label: 'VnExpress: Sôi động thị trường áo cưới', url: 'https://vnexpress.net/soi-dong-thi-truong-ao-cuoi-2677010.html' }],
    look: ['Váy có vừa dáng, có chỉnh size không', 'Váy mới hay đã cho thuê nhiều lần'],
    ask: ['Giữ váy được mấy ngày?', 'Phí giặt, phí làm hư hỏng?', 'Có thử váy nhiều lần không mất phí?'],
  },
  makeup: {
    range: 'Ở Hà Nội khoảng 1.500.000đ đến 2.000.000đ khi chỉ trang điểm, khoảng 4.000.000đ khi kèm làm tóc (trang tổng hợp, chưa rõ năm).',
    src: [toplist('tiem-trang-diem-co-dau-dep-nhat-tai-ha-noi-17988', 'Tiệm trang điểm cô dâu Hà Nội'), toplist('tiem-trang-diem-co-dau-dep-nhat-tai-tp-ho-chi-minh-10366', 'Tiệm trang điểm cô dâu TP.HCM (thêm nhiều thợ có fanpage)'), toplist('tho-trang-diem-co-dau-dep-nhat-tphcm-64913', 'Thợ trang điểm cô dâu TP.HCM')],
    look: ['Ảnh cô dâu thật, không chỉnh nhiều', 'Lớp nền có hợp da, giữ lâu không'],
    ask: ['Có trang điểm thử trước không?', 'Có đi theo dặm lại trong ngày?', 'Phí di chuyển và phí làm sớm buổi sáng?'],
  },
  vest: {
    range: 'Thuê khoảng 200.000đ đến 700.000đ một bộ; may khoảng 1.500.000đ đến 2.500.000đ một bộ (quảng cáo của cửa hàng qua trang tổng hợp).',
    src: [toplist('dia-chi-cho-thue-vest-cuoi-tai-ha-noi-dep-nhat-64191', 'Cho thuê vest cưới Hà Nội'), { label: 'Toplist: Mua vest cưới TP.HCM', url: 'https://www.toplist.vn/top-list/dia-chi-mua-vest-cuoi-dep-uy-tin-tai-sai-gon-26592.htm' }],
    look: ['Vai và tay áo vừa người', 'Chất vải không nhăn, không bóng'],
    ask: ['May mất bao lâu, thử mấy lần?', 'Đã gồm sơ mi, cà vạt chưa?'],
  },
  jewelry: {
    look: ['Tuổi vàng ghi trên hóa đơn', 'Chính sách thu đổi, làm mới'],
    ask: ['Giá vàng tính theo ngày nào?', 'Tiền công bao nhiêu?', 'Có khắc tên miễn phí không?'],
  },
  flower: {
    look: ['Ảnh hoa thật shop đã làm, không phải ảnh mạng', 'Hoa theo mùa: tulip, mẫu đơn nhập giá cao và dễ hết', 'Màu hoa hợp váy và concept tiệc'],
    ask: ['Có làm hoa cài áo chú rể, hoa tay phù dâu đi kèm?', 'Giao hoa lúc mấy giờ, ở đâu, có phí ship sớm?', 'Đặt trước bao lâu, cọc bao nhiêu?', 'Hoa cầm tay có giữ được cả ngày không?'],
  },
  aodai: {
    look: ['Áo may đo hay thuê sẵn', 'Màu và họa tiết hợp lễ gia tiên', 'Có áo dài đôi cho chú rể không'],
    ask: ['May mất bao lâu, thử mấy lần?', 'Đã gồm khăn đóng/mấn chưa?', 'Thuê thì giữ áo mấy ngày, phí giặt?'],
  },
  tray: {
    look: ['Số tráp (5, 7, 9, 11) theo phong tục hai họ', 'Bánh, trái cây tươi, gói đẹp', 'Có kèm đội bê tráp, trang phục không'],
    ask: ['Giá đã gồm đội bê tráp và xe chưa?', 'Giao lúc mấy giờ, có người sắp lễ?', 'Đổi món trong tráp được không?'],
  },
  propose: {
    range: 'Nhẫn kim cương nhân tạo (lab-grown) rẻ hơn nhiều so với kim cương tự nhiên cùng kích thước; một số tiệm công bố mẫu từ khoảng 3.800.000đ đến vài chục triệu đồng.',
    src: [{ label: 'GIX Jewel: giá kim cương nhân tạo', url: 'https://gixjewel.com/blogs/tin-tuc-va-su-kien/gia-kim-cuong-nhan-tao-lab-grown-diamond' }],
    look: ['Giấy kiểm định IGI hoặc GIA, tra số trên web phòng kiểm định', 'Lab-grown là kim cương thật (cùng cấu tạo); moissanite là đá khác', 'Giác cắt, độ trong, màu (4C)', 'Ổ nhẫn đã gồm hay tính riêng viên chủ'],
    ask: ['Viên chủ bao nhiêu ly, kiểm định gì?', 'Chính sách thu đổi, nâng cấp viên?', 'Bảo hành làm sạch, siết ổ?', 'Đo size, sửa size miễn phí không?'],
  },
  ring: {
    look: ['Tuổi vàng (10K, 14K, 18K) ghi trên hóa đơn', 'Mẫu đeo hàng ngày không vướng', 'Đôi nhẫn cùng bộ hay tách riêng'],
    ask: ['Giá vàng tính theo ngày nào, tiền công?', 'Khắc tên miễn phí không?', 'Thu đổi, làm mới, sửa size?'],
  },
  planner: {
    range: 'Bài tổng hợp còn liệt kê thêm nhiều đơn vị wedding planner ở TP.HCM chưa có ảnh trong app (xem link nguồn). Giá thường báo theo gói và quy mô tiệc, cần hỏi trực tiếp.',
    src: [toplist('dich-vu-wedding-planner-tot-nhat-ho-chi-minh-11655', 'Dịch vụ Wedding Planner tốt nhất TP.HCM')],
    look: ['Ảnh tiệc thật đã làm, cùng quy mô với tiệc của hai bạn', 'Planner lo trọn (lên kế hoạch, trang trí, điều phối) hay chỉ điều phối ngày cưới', 'Có làm việc được với nhà hàng hai bạn đã chọn không'],
    ask: ['Gói đã gồm trang trí, MC, âm thanh ánh sáng chưa?', 'Bao nhiêu người điều phối trong ngày cưới?', 'Phí phát sinh khi đổi concept hoặc thêm khách?', 'Đặt cọc, hoàn cọc và lịch thanh toán?'],
  },
  honeymoon: {
    look: ['Lịch trình có thời gian nghỉ riêng', 'Khách sạn, phòng cụ thể'],
    ask: ['Giá đã gồm vé máy bay, ăn uống chưa?', 'Phí hủy, đổi ngày?', 'Có quà cho cặp mới cưới không?'],
  },
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1)

// Tổng hợp cho trang chi tiết và trang so sánh.
export function insightFor(v) {
  const g = CATEGORY_GUIDE[v.type] || {}
  if (v.source === 'prewedding') {
    const [tags, text] = STUDIO_CONCEPT[v.id] || [[], '']
    const prices = v.pkgs.map((k) => k.price)
    const { pros, cons } = studioInsight(v)
    return { kind: 'studio', pros: pros.map(cap), cons: cons.map(cap), price: (Math.min(...prices) === Math.max(...prices) ? fmt(prices[0]) : `${fmt(Math.min(...prices))} đến ${fmt(Math.max(...prices))}`) + ` (${v.pkgs.length} gói)`, tags, concept: text,
      src: [{ label: 'Cẩm nang ' + PREWEDDING_GUIDE.title + ', trang ' + v.page, url: PREWEDDING_GUIDE.url }], guide: g }
  }
  const r = v.source === 'content' ? v : { found: false }
  return { kind: 'ref', found: !!r.found, about: r.about, price: r.price, pros: r.pros || [], cons: r.cons || [], tags: [], src: r.src || [], guide: g }
}
