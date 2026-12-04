// Navigation helpers shared by the shell and the Back button (plain JS so unit tests can import it).

import { GROUP_PATHS } from './groups.js'

// Trang gốc (các nút trên thanh menu): không có nút quay lại. Gồm 6 trang nhóm nhà cung cấp (mục menu riêng trên desktop).
export const ROOT_TABS = ['/', '/prep', '/nhac-cuoi', '/explore', ...GROUP_PATHS, '/me']

export const isRootTab = (path) => ROOT_TABS.includes(path.replace(/\/+$/, '') || '/')

const PARENT = [
  [/^\/(guests\/seating)/, '/guests'],
  [/^\/so-sanh-studio(\/|$)/, '/board'],
  [/^\/(budget|guests|schedule|my-schedule|couple-vote|couple-diary|vote|diary|documents|board|kim-lau|xem-tuoi-vo-chong)(\/|$)/, '/prep'],
  [/^\/(thiep-cuoi|invitation)(\/|$)/, '/prep'],
  [/^\/(vendor|venue|studio|product|vendors|compare|favorites|search|cam-nang|blog|magazine|taste)(\/|$)/, '/explore'],
  [/^\/(settings|profile|privacy|terms|location-terms|chinh-sach-bien-tap|account-deletion|help|faq|tutorial|quote|my-inquiries|gioi-thieu)(\/|$)/, '/me'],
]

export function backFallback(path) {
  for (const [re, to] of PARENT) if (re.test(path)) return to
  return '/'
}

// Legacy gamification / promotion routes: kept only as redirects so old links and bookmarks do not 404.
export const RETIRED_ROUTES = ['/deals', '/deals/:id', '/events', '/event/:id', '/shop', '/store', '/points', '/points/*', '/coupons', '/referral', '/merge-game', '/wrapped', '/beta']

// Screens that pretended to be online services (sign-in, vendor sign-up, push notifications, blocking users,
// support form without an address, placeholder gallery/video/delivery pages). Redirected home; any data they
// stored (pc-notif, pc-blocked, pc-email) stays on the device and in backups.
export const FAKE_ROUTES = ['/auth', '/join', '/business/*', '/notifications', '/notifications/inbox', '/community/notifications', '/settings/blocked', '/contact', '/support', '/gallery', '/tips', '/my-deliveries/*']

// Phần không còn dùng từ khi web chỉ dành cho hai bạn (2026-12): cộng đồng, cẩm nang/blog, AI, xem tuổi, FAQ,
// trang pháp lý, hướng dẫn, tạp chí, landing. Chuyển về trang chủ để link cũ không lỗi.
export const REMOVED_ROUTES = ['/community', '/community/*', '/couple-vote', '/couple-diary', '/couple-diary/*', '/vote', '/diary',
  '/kim-lau', '/xem-tuoi-vo-chong', '/cam-nang', '/blog', '/blog/*', '/ai-studio', '/ai-studio/*', '/ai-planner', '/ai', '/faq',
  '/gioi-thieu', '/search/*', '/mail', '/help', '/help/*', '/tutorial', '/terms', '/privacy', '/location-terms', '/chinh-sach-bien-tap',
  '/magazine', '/taste', '/hanbok', '/suit', '/jewelry', '/honeymoon', '/appliances', '/honeymoon-gifts', '/invitation-venues', '/influencers']
