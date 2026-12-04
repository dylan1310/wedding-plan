// Nhóm nhà cung cấp: mỗi nhóm là một mục menu riêng (thay cho một trang Khám phá chứa 13 loại).
// Plain JS để nav.js và unit test import được.
export const GROUPS = [
  { path: '/tiec-cuoi', label: 'Tiệc cưới', types: ['venue'], intro: 'Nhà hàng, trung tâm tiệc cưới đã research: sảnh, ảnh thật, giá mỗi bàn có nguồn.' },
  { path: '/chup-anh', label: 'Chụp ảnh', types: ['studio'], intro: 'Studio pre-wedding ở TP.HCM theo cẩm nang: concept, gói và giá.' },
  { path: '/trang-phuc', label: 'Trang phục & làm đẹp', types: ['dress', 'aodai', 'vest', 'makeup'], intro: 'Váy cưới, áo dài, vest chú rể và trang điểm cô dâu.' },
  { path: '/nhan-trang-suc', label: 'Nhẫn & trang sức', types: ['propose', 'ring', 'jewelry'], intro: 'Nhẫn cầu hôn (ưu tiên kim cương nhân tạo), nhẫn cưới và trang sức cưới.' },
  { path: '/hoa', label: 'Hoa & tráp', types: ['flower', 'tray'], intro: 'Hoa cưới (cầm tay, cài áo, hoa xe) và tráp ăn hỏi.' },
  { path: '/wedding-planner', label: 'Wedding planner', types: ['planner'], intro: 'Đơn vị lên kế hoạch, trang trí và điều phối ngày cưới.' },
]

export const groupOf = (type) => GROUPS.find((g) => g.types.includes(type))
export const GROUP_PATHS = GROUPS.map((g) => g.path)
