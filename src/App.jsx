import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, Link } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Home as HomeI, ClipboardList, Compass, Sparkles, User, Heart, Lock } from 'lucide-react'
import { useStore } from './store.jsx'
import { ErrorBoundary } from './Recovery.jsx'
import { UiProvider, BackButton } from './ui.jsx'
import { isRootTab, RETIRED_ROUTES, FAKE_ROUTES } from './nav.js'
import Home from './pages/Home.jsx'
import Prep from './pages/Prep.jsx'
import Explore from './pages/Explore.jsx'
import AskHoa from './pages/AskHoa.jsx'
import Me from './pages/Me.jsx'
import { Budget, Guests, Compare } from './pages/Tools.jsx'
import { TuoiVoChong, KimLau } from './pages/Calc.jsx'
import { NotFound, CamNang, Article } from './pages/Misc.jsx'
import { Settings, FaqPage, Quote, Favorites, Community, CoupleVote, CoupleDiary } from './pages/Pages2.jsx'
import { Documents, VendorDetail } from './pages/Docs.jsx'
import { Profile, Mail, Help, HelpGuide, Tutorial, Legal, AccountDeletion, CommunityWrite, PostDetail, Bookmarks, Schedule, Board, Magazine, Taste, Invitations, InvitationEdit, InvitationView, Rsvp, LANDINGS, Landing, TagSearch } from './pages/Pages3.jsx'
import Studios from './pages/Studios.jsx'
import { AiStudio, AiTool, About, Seating, CatPage } from './pages/More.jsx'
import { COUPLE } from './couple.js'

// Couple wordmark: short names with a serif italic ampersand. Names come from couple.js only.
const Wordmark = () => <span className="wordmark">{COUPLE.shortA}<i>&amp;</i>{COUPLE.shortB}</span>

const CATS_SLUGS = { hanbok: 1, suit: 1, jewelry: 1, honeymoon: 1, appliances: 1, 'honeymoon-gifts': 1, 'invitation-venues': 1, influencers: 1 }

const NAV = [
  ['/', 'Trang chủ', HomeI], ['/prep', 'Chuẩn bị', ClipboardList], ['/explore', 'Khám phá', Compass],
  ['/hoa', 'Hỏi Hoa', Sparkles], ['/me', 'Của tôi', User],
]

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
        {NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'nav' + (isActive ? ' on' : '')}><Icon size={22} aria-hidden="true" />{label}</NavLink>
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
          <Route path="/hoa" element={<AskHoa />} />
          <Route path="/me" element={<Me />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/guests" element={<Guests />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/community" element={<Community />} />
          <Route path="/couple-vote" element={<CoupleVote />} />
          <Route path="/couple-diary" element={<CoupleDiary />} />
          <Route path="/kim-lau" element={<KimLau />} />
          <Route path="/xem-tuoi-vo-chong" element={<TuoiVoChong />} />
          <Route path="/cam-nang" element={<CamNang />} />
          <Route path="/blog" element={<CamNang />} />
          <Route path="/blog/:slug" element={<Article />} />
          <Route path="/vote" element={<Navigate to="/couple-vote" replace />} />
          <Route path="/diary" element={<Navigate to="/couple-diary" replace />} />
          <Route path="/venues" element={<Explore />} />
          <Route path="/studios" element={<Explore />} />
          <Route path="/ai-studio" element={<AiStudio />} />
          <Route path="/ai-studio/:tool/*" element={<AiTool />} />
          <Route path="/ai-planner" element={<AskHoa />} />
          <Route path="/ai" element={<AskHoa />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/gioi-thieu" element={<About />} />
          <Route path="/guests/seating/*" element={<Seating />} />
          {Object.keys(CATS_SLUGS).map((k) => <Route key={k} path={'/' + k} element={<CatPage slug={k} />} />)}
          <Route path="/documents" element={<Documents />} />
          <Route path="/thiep-cuoi" element={<Invitations />} />
          <Route path="/invitation/market" element={<Invitations />} />
          <Route path="/invitation/my" element={<Invitations />} />
          <Route path="/invitation/new" element={<Invitations />} />
          <Route path="/invitation/:id/edit" element={<InvitationEdit />} />
          <Route path="/invitation/:id/mobile" element={<InvitationView />} />
          <Route path="/invitation/:id/photos" element={<InvitationView />} />
          <Route path="/invitation/:id/rsvp" element={<Rsvp />} />
          <Route path="/i/:slug" element={<Invitations />} />
          <Route path="/i2/:slug" element={<Invitations />} />
          <Route path="/vendor/:id" element={<VendorDetail />} />
          <Route path="/venue/:id" element={<VendorDetail />} />
          <Route path="/studio/:id" element={<VendorDetail />} />
          <Route path="/product/:id" element={<VendorDetail />} />
          <Route path="/vendors/:category" element={<Explore />} />
          <Route path="/search/tag/:tag" element={<TagSearch />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/mypage" element={<Me />} />
          <Route path="/mail" element={<Mail />} />
          <Route path="/help" element={<Help />} />
          <Route path="/help/:guideId" element={<HelpGuide />} />
          <Route path="/tutorial" element={<Tutorial />} />
          <Route path="/terms" element={<Legal k="terms" />} />
          <Route path="/privacy" element={<Legal k="privacy" />} />
          <Route path="/location-terms" element={<Legal k="location-terms" />} />
          <Route path="/chinh-sach-bien-tap" element={<Legal k="chinh-sach-bien-tap" />} />
          <Route path="/account-deletion" element={<AccountDeletion />} />
          <Route path="/community/write" element={<CommunityWrite />} />
          <Route path="/community/bookmarks" element={<Bookmarks />} />
          <Route path="/community/:id" element={<PostDetail />} />
          <Route path="/community/:id/edit" element={<PostDetail />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/my-schedule" element={<Schedule />} />
          <Route path="/board" element={<Board />} />
          <Route path="/so-sanh-studio" element={<Studios />} />
          <Route path="/magazine" element={<Magazine />} />
          <Route path="/taste" element={<Taste />} />
          <Route path="/my-inquiries" element={<Quote />} />
          <Route path="/quote/new" element={<Quote />} />
          <Route path="/quote/:id" element={<Quote />} />
          <Route path="/quote/:requestId/thread/:placeId" element={<Quote />} />
          <Route path="/budget/*" element={<Budget />} />
          {Object.keys(LANDINGS).map((k) => <Route key={k} path={'/' + k} element={<Landing k={k} />} />)}
          {[...RETIRED_ROUTES, ...FAKE_ROUTES].map((p) => <Route key={p} path={p} element={<Navigate to="/" replace />} />)}
          <Route path="/couple-diary/write/*" element={<Navigate to="/couple-diary" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ErrorBoundary>
        </main>
      </div>
    </div>
    </UiProvider>
  )
}
