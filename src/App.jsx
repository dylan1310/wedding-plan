import { lazy, Suspense, useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, Link } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Home as HomeI, ClipboardList, Store, User, Heart, Lock, Music as MusicI } from 'lucide-react'
import { useStore } from './store.jsx'
import { ErrorBoundary } from './Recovery.jsx'
import { UiProvider, BackButton } from './ui.jsx'
import { isRootTab, RETIRED_ROUTES, FAKE_ROUTES, REMOVED_ROUTES } from './nav.js'
import Home from './pages/Home.jsx'
import Prep from './pages/Prep.jsx'
import { GROUPS, GROUP_PATHS } from './groups.js'
import { catIcon } from './icons.js'
import { COUPLE } from './couple.js'

// Route-level code splitting: Home and Prep stay in the main bundle (first paint),
// the rest load on demand. After a deploy an old tab may ask for a chunk that no
// longer exists: reload once to pick up the new build instead of showing an error.
const RELOAD_KEY = 'pc-chunk-reload'
function load(importer, name = 'default') {
  return lazy(() => importer().then((m) => { sessionStorage.removeItem(RELOAD_KEY); return { default: m[name] } }, (err) => {
    if (!sessionStorage.getItem(RELOAD_KEY)) { sessionStorage.setItem(RELOAD_KEY, '1'); location.reload(); return new Promise(() => {}) }
    throw err
  }))
}
const Explore = load(() => import('./pages/Explore.jsx'))
const Group = load(() => import('./pages/Group.jsx'))
const Me = load(() => import('./pages/Me.jsx'))
const tools = () => import('./pages/Tools.jsx')
const Budget = load(tools, 'Budget'), Guests = load(tools, 'Guests'), Compare = load(tools, 'Compare')
const NotFound = load(() => import('./pages/Misc.jsx'), 'NotFound')
const p2 = () => import('./pages/Pages2.jsx')
const Settings = load(p2, 'Settings'), Quote = load(p2, 'Quote'), Favorites = load(p2, 'Favorites')
const docs = () => import('./pages/Docs.jsx')
const Documents = load(docs, 'Documents'), VendorDetail = load(docs, 'VendorDetail')
const p3 = () => import('./pages/Pages3.jsx')
const Profile = load(p3, 'Profile'), AccountDeletion = load(p3, 'AccountDeletion'), Schedule = load(p3, 'Schedule'), Board = load(p3, 'Board')
const Invitations = load(p3, 'Invitations'), InvitationEdit = load(p3, 'InvitationEdit'), InvitationView = load(p3, 'InvitationView')
const OldInviteLink = load(p3, 'OldInviteLink'), Rsvp = load(p3, 'Rsvp')
const Studios = load(() => import('./pages/Studios.jsx'))
const Seating = load(() => import('./pages/More.jsx'), 'Seating')
const music = () => import('./pages/Music.jsx')
const Music = load(music)

// Warm the chunks behind the main nav once the first page is idle, so switching tabs
// does not wait on the network. Failures are ignored: the route loads normally later.
const PREFETCH = [music, tools, () => import('./pages/Explore.jsx'), () => import('./pages/Group.jsx'), () => import('./pages/Me.jsx'), p3]
function usePrefetchRoutes() {
  useEffect(() => {
    const save = navigator.connection?.saveData
    if (save) return
    const run = () => PREFETCH.forEach((f) => f().catch(() => {}))
    const ric = window.requestIdleCallback
    const id = ric ? ric(run, { timeout: 4000 }) : setTimeout(run, 2000)
    return () => (ric ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [])
}

// Placeholder while a route chunk loads. Hidden for the first 200ms (CSS) so fast loads do not flash.
const PageSkeleton = () => (
  <div className="page page-loading" role="status" aria-live="polite" data-testid="page-loading">
    <span className="sr-only">Đang tải…</span>
    <div className="sk sk-title" aria-hidden="true" />
    <div className="sk sk-card" aria-hidden="true" />
    <div className="sk sk-card sk-short" aria-hidden="true" />
  </div>
)

// Couple wordmark: short names with a serif italic ampersand. Names come from couple.js only.
const Wordmark = () => <span className="wordmark">{COUPLE.shortA}<i>&amp;</i>{COUPLE.shortB}</span>

// Desktop: Trang chủ, Chuẩn bị, Nhạc cưới, nhóm "Nhà cung cấp" (6 mục con), Của tôi.
// Mobile: 5 nút; "Nhà cung cấp" mở trang tổng (/explore) dẫn tới 6 nhóm.
const NAV_TOP = [['/', 'Trang chủ', HomeI], ['/prep', 'Chuẩn bị', ClipboardList], ['/nhac-cuoi', 'Nhạc cưới', MusicI]]
const NAV_END = [['/me', 'Của tôi', User]]
const inVendors = (p) => p === '/explore' || GROUP_PATHS.includes(p) || /^\/(vendor|venue|studio|product|vendors|compare|favorites|so-sanh-studio)(\/|$)/.test(p)

function DataNotice() {
  const { saveFailed, notice, dismissNotice } = useStore()
  if (!saveFailed && !notice) return null
  const msg = saveFailed
    ? 'Không lưu được dữ liệu trên thiết bị này (bộ nhớ đầy hoặc bị chặn). Thay đổi gần đây có thể chưa được lưu. Hãy xuất bản sao lưu ở trang Của tôi để không mất dữ liệu.'
    : notice.note
  return (
    <div className="card" role={saveFailed ? 'alert' : 'status'} data-testid="data-notice" style={{ margin: '8px 16px', borderColor: 'var(--line-strong)' }}>
      <p>{msg}</p>
      {saveFailed ? <Link to="/me#backup" className="btn sm">Mở sao lưu</Link> : <button className="btn sm" onClick={dismissNotice}>Đã hiểu</button>}
    </div>
  )
}

export default function App() {
  const loc = useLocation()
  usePrefetchRoutes()
  const [title, setTitle] = useState('')
  const root = isRootTab(loc.pathname)
  useEffect(() => {
    // Lazy pages may not have rendered their heading yet: retry briefly.
    let id, tries = 0
    const read = () => {
      const h = document.querySelector('main h1, main h2, main h3')
      if (!h && tries++ < 20) { id = setTimeout(read, 50); return }
      const t = h ? h.textContent.trim() : ''
      setTitle(t)
      document.title = (t ? t + ' – ' : '') + 'Plan Cưới'
    }
    id = setTimeout(read, 50)
    return () => clearTimeout(id)
  }, [loc.pathname])
  return (
    <UiProvider>
    <div className="shell">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView() }}>Bỏ qua tới nội dung</a>
      <aside className="side" aria-label="Điều hướng chính" data-testid="app-tab-bar">
        <div className="logo"><Wordmark /><small>Plan Cưới</small></div>
        {NAV_TOP.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'nav' + (isActive ? ' on' : '')}><Icon size={22} aria-hidden="true" />{label}</NavLink>
        ))}
        <NavLink to="/explore" className={'nav hub' + (inVendors(loc.pathname) ? ' on' : '')}><Store size={22} aria-hidden="true" />Nhà cung cấp</NavLink>
        <NavLink to="/explore" end className="grp-h">Nhà cung cấp</NavLink>
        {GROUPS.map((g) => { const Icon = catIcon(g.types[0]); return (
          <NavLink key={g.path} to={g.path} className={({ isActive }) => 'nav sub' + (isActive ? ' on' : '')}><Icon size={18} aria-hidden="true" />{g.label}</NavLink>
        ) })}
        {NAV_END.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => 'nav' + (isActive ? ' on' : '')}><Icon size={22} aria-hidden="true" />{label}</NavLink>
        ))}
        <p className="note-local"><Lock size={14} aria-hidden="true" style={{ flex: 'none', marginTop: 2 }} />Dữ liệu chỉ lưu trên thiết bị này</p>
      </aside>
      <div className="main">
        <div className={'top' + (root ? ' root' : '')} role="banner" aria-label="Thanh trên cùng" data-testid="app-sticky-header">
          {root ? <span className="brandmark"><Wordmark /><small>Plan Cưới</small></span> : <BackButton />}
          <span className="bar-title" aria-hidden="true">{root ? '' : title}</span>
          {root && <span style={{ flex: 1 }} />}
          <Link to="/favorites" className="iconbtn" aria-label="Yêu thích"><Heart size={20} aria-hidden="true" /></Link>
        </div>
        <DataNotice />
        <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={loc.pathname}>
        <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prep" element={<Prep />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/tiec-cuoi" element={<Group />} />
          <Route path="/chup-anh" element={<Group />} />
          <Route path="/trang-phuc" element={<Group />} />
          <Route path="/nhan-trang-suc" element={<Group />} />
          <Route path="/hoa" element={<Group />} />
          <Route path="/wedding-planner" element={<Group />} />
          <Route path="/me" element={<Me />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/guests" element={<Guests />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/venues" element={<Explore />} />
          <Route path="/studios" element={<Explore />} />
          <Route path="/guests/seating/*" element={<Seating />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/thiep-cuoi" element={<Invitations />} />
          <Route path="/invitation/market" element={<Invitations />} />
          <Route path="/invitation/my" element={<Invitations />} />
          <Route path="/invitation/new" element={<Invitations />} />
          <Route path="/invitation/:id/edit" element={<InvitationEdit />} />
          <Route path="/invitation/:id/mobile" element={<InvitationView />} />
          <Route path="/invitation/:id/photos" element={<InvitationView />} />
          <Route path="/invitation/:id/rsvp" element={<Rsvp />} />
          <Route path="/i/:slug" element={<OldInviteLink />} />
          <Route path="/i2/:slug" element={<OldInviteLink />} />
          <Route path="/vendor/:id" element={<VendorDetail />} />
          <Route path="/venue/:id" element={<VendorDetail />} />
          <Route path="/studio/:id" element={<VendorDetail />} />
          <Route path="/product/:id" element={<VendorDetail />} />
          <Route path="/vendors/:category" element={<Explore />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/mypage" element={<Me />} />
          <Route path="/account-deletion" element={<AccountDeletion />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/nhac-cuoi" element={<Music />} />
          <Route path="/my-schedule" element={<Schedule />} />
          <Route path="/board" element={<Board />} />
          <Route path="/so-sanh-studio" element={<Studios />} />
          <Route path="/my-inquiries" element={<Navigate to="/quote" replace />} />
          <Route path="/quote/new" element={<Navigate to="/quote" replace />} />
          <Route path="/quote/:id" element={<Navigate to="/quote" replace />} />
          <Route path="/quote/:requestId/thread/:placeId" element={<Navigate to="/quote" replace />} />
          <Route path="/budget/*" element={<Budget />} />
          {[...RETIRED_ROUTES, ...FAKE_ROUTES, ...REMOVED_ROUTES].map((p) => <Route key={p} path={p} element={<Navigate to="/" replace />} />)}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        </ErrorBoundary>
        </main>
      </div>
    </div>
    </UiProvider>
  )
}
