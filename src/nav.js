// Navigation helpers shared by the shell and the Back button (plain JS so unit tests can import it).

export const ROOT_TABS = ['/', '/prep', '/explore', '/hoa', '/me']

export const isRootTab = (path) => ROOT_TABS.includes(path.replace(/\/+$/, '') || '/')

const PARENT = [
  [/^\/(guests\/seating)/, '/guests'],
  [/^\/so-sanh-studio(\/|$)/, '/board'],
  [/^\/(budget|guests|schedule|my-schedule|couple-vote|couple-diary|vote|diary|documents|board|kim-lau|xem-tuoi-vo-chong)(\/|$)/, '/prep'],
  [/^\/(thiep-cuoi|invitation)(\/|$)/, '/prep'],
  [/^\/(vendor|venue|studio|product|vendors|compare|favorites|search|cam-nang|blog|magazine|taste)(\/|$)/, '/explore'],
  [/^\/(ai-studio|ai-planner|ai)(\/|$)/, '/hoa'],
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
