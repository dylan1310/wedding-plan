import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, Link } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Home as HomeI, ClipboardList, Store, User, Heart, Lock, Music as MusicI } from 'lucide-react'
import { useStore } from './store.jsx'
import { ErrorBoundary } from './Recovery.jsx'
import { UiProvider, BackButton } from './ui.jsx'
import { isRootTab, RETIRED_ROUTES, FAKE_ROUTES, REMOVED_ROUTES } from './nav.js'
import Home from './pages/Home.jsx'
import Prep from './pages/Prep.jsx'
import Explore from './pages/Explore.jsx'
import Group from './pages/Group.jsx'
import { GROUPS, GROUP_PATHS } from './groups.js'
import { catIcon } from './icons.js'
import Me from './pages/Me.jsx'
import { Budget, Guests, Compare } from './pages/Tools.jsx'
import { NotFound } from './pages/Misc.jsx'
import { Settings, Quote, Favorites } from './pages/Pages2.jsx'
import { Documents, VendorDetail } from './pages/Docs.jsx'
import { Profile, AccountDeletion, Schedule, Board, Invitations, InvitationEdit, InvitationView, OldInviteLink, Rsvp } from './pages/Pages3.jsx'
import Studios from './pages/Studios.jsx'
import { Seating } from './pages/More.jsx'
import { COUPLE } from './couple.js'
import Music from './pages/Music.jsx'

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
  const [title, setTitle] = useState('')
  const root = isRootTab(loc.pathname)
  useEffect(() => {
    const id = setTimeout(() => {
      const h = document.querySelector('main h1, main h2, main h3')
      const t = h ? h.textContent.trim() : ''
      setTitle(t)
      document.title = (t ? t + ' – ' : '') + 'Plan Cưới'
    }, 50)
    return () => clearTimeout(id)
  }, [loc.pathname])
  return (
    <UiProvider>
    <div className="shell">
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
        <main>
        <ErrorBoundary resetKey={loc.pathname}>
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
        </ErrorBoundary>
        </main>
      </div>
    </div>
    </UiProvider>
  )
}
