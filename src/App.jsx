import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useNavigate, useLocation, Link } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Home as HomeI, ClipboardList, Compass, Sparkles, User, Search, HelpCircle, Bell, Heart, ChevronDown } from 'lucide-react'
import { useStore } from './store.jsx'
import { ErrorBoundary } from './Recovery.jsx'
import { readSession, writeSession } from './storage.js'
import { DEALS } from './data.js'
import Home from './pages/Home.jsx'
import Prep from './pages/Prep.jsx'
import Explore from './pages/Explore.jsx'
import AskHoa from './pages/AskHoa.jsx'
import Me from './pages/Me.jsx'
import { Budget, Guests, Compare } from './pages/Tools.jsx'
import { TuoiVoChong, KimLau } from './pages/Calc.jsx'
import { NotFound, CamNang, Article, Stub } from './pages/Misc.jsx'
import { Events, Points, Settings, FaqPage, Quote, Coupons, Favorites, Community, Store, TipsPage, CoupleVote, CoupleDiary } from './pages/Pages2.jsx'
import { Documents, VendorDetail } from './pages/Docs.jsx'
import { Profile, Mail, Business, Notifications, Inbox, Blocked, Help, HelpGuide, Tutorial, Contact, Support, Legal, AccountDeletion, Referral, Auth, MergeGame, CommunityWrite, PostDetail, Bookmarks, Schedule, Board, Gallery, Magazine, Taste, Wrapped, Invitations, InvitationEdit, InvitationView, Rsvp, LANDINGS, Landing, DealDetail, TagSearch } from './pages/Pages3.jsx'
import { AiStudio, AiTool, About, Seating, CatPage, TITLES } from './pages/More.jsx'

const CATS_SLUGS = { hanbok: 1, suit: 1, jewelry: 1, honeymoon: 1, appliances: 1, 'honeymoon-gifts': 1, 'invitation-venues': 1, influencers: 1, store: 1 }

const NAV = [
  ['/', 'Trang chủ', HomeI], ['/prep', 'Chuẩn bị', ClipboardList], ['/explore', 'Khám phá', Compass],
  ['/hoa', 'Hỏi Hoa', Sparkles], ['/me', 'Của tôi', User],
]
const TABS = [['/hoa', 'AI Planner'], ['/ai-studio', 'AI Studio'], ['/tips', 'Mẹo hay'], ['/deals', 'Ưu đãi'], ['/events', 'Sự kiện'], ['/shop', 'Mua sắm']]

function DataNotice() {
  const { saveFailed, notice, dismissNotice } = useStore()
  if (!saveFailed && !notice) return null
  const msg = saveFailed
    ? 'Không lưu được dữ liệu trên thiết bị này (bộ nhớ đầy hoặc bị chặn). Thay đổi gần đây có thể chưa được lưu. Hãy xuất bản sao lưu ở trang Của tôi để không mất dữ liệu.'
    : notice.note
  return (
    <div className="card" role={saveFailed ? 'alert' : 'status'} data-testid="data-notice" style={{ margin: '8px 16px', borderColor: 'var(--pink, #e8b4c0)' }}>
      <p>{msg}</p>
      {!saveFailed && <button className="btn sm" onClick={dismissNotice}>Đã hiểu</button>}
    </div>
  )
}

export default function App() {
  const { s, set } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(() => readSession('evt') !== '1')
  const loc = useLocation()
  useEffect(() => {
    const id = setTimeout(() => { const h = document.querySelector('main h1, main h2, main h3'); document.title = (h ? h.textContent.trim() + ' – ' : '') + 'Plan Cưới' }, 50)
    return () => clearTimeout(id)
  }, [loc.pathname])
  const close = () => { writeSession('evt', '1'); setModal(false) }
  return (
    <div className="shell">
      <aside className="side" aria-label="Điều hướng chính">
        <div className="logo"><b>✿</b> Plan Cưới</div>
        {NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'nav' + (isActive ? ' on' : '')}><Icon size={20} />{label}</NavLink>
        ))}
      </aside>
      <div className="main">
        <div className="top">
          <form className="search" onSubmit={(e) => { e.preventDefault(); nav('/explore?q=' + encodeURIComponent(q)) }}>
            <Search size={18} aria-hidden="true" /><input aria-label="Tìm kiếm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm nhà hàng, studio, váy cưới..." />
          </form>
          <Link to="/hoa" className="pill"><HelpCircle size={18} />Hướng dẫn</Link>
          <Link to="/notifications" className="circ" aria-label="Thông báo"><Bell size={18} /></Link>
          <Link to="/favorites" className="circ" aria-label="Yêu thích"><Heart size={18} /></Link>
          <Link to="/me" className="pill">{s.name || 'Khách'} <ChevronDown size={16} /></Link>
        </div>
        <nav className="tabs" aria-label="Mục chính">{TABS.map(([to, l]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{l}</NavLink>)}</nav>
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
          <Route path="/deals" element={<div className="page"><h1 className="ptitle">Ưu đãi</h1>{DEALS.map((d) => <div key={d.t} className="deal"><span style={{ fontSize: 36 }}>🧧</span><div><b>{d.t}</b><p>{d.d}</p></div></div>)}</div>} />
          <Route path="/tips" element={<TipsPage />} />
          <Route path="/events" element={<Events />} />
          <Route path="/shop" element={<Store />} />
          <Route path="/store" element={<Store />} />
          <Route path="/points" element={<Points />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/coupons" element={<Coupons />} />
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
          {Object.entries(TITLES).map(([p, t]) => <Route key={p} path={p + '/*'} element={<Stub title={t} />} />)}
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
          <Route path="/deals/:id" element={<DealDetail />} />
          <Route path="/event/:id" element={<Events />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/mypage" element={<Me />} />
          <Route path="/mail" element={<Mail />} />
          <Route path="/business/*" element={<Business />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/notifications/inbox" element={<Inbox />} />
          <Route path="/settings/blocked" element={<Blocked />} />
          <Route path="/help" element={<Help />} />
          <Route path="/help/:guideId" element={<HelpGuide />} />
          <Route path="/tutorial" element={<Tutorial />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/support" element={<Support />} />
          <Route path="/terms" element={<Legal k="terms" />} />
          <Route path="/privacy" element={<Legal k="privacy" />} />
          <Route path="/location-terms" element={<Legal k="location-terms" />} />
          <Route path="/chinh-sach-bien-tap" element={<Legal k="chinh-sach-bien-tap" />} />
          <Route path="/account-deletion" element={<AccountDeletion />} />
          <Route path="/referral" element={<Referral />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/join" element={<Auth />} />
          <Route path="/merge-game" element={<MergeGame />} />
          <Route path="/community/write" element={<CommunityWrite />} />
          <Route path="/community/bookmarks" element={<Bookmarks />} />
          <Route path="/community/notifications" element={<Inbox />} />
          <Route path="/community/:id" element={<PostDetail />} />
          <Route path="/community/:id/edit" element={<PostDetail />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/my-schedule" element={<Schedule />} />
          <Route path="/board" element={<Board />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/magazine" element={<Magazine />} />
          <Route path="/taste" element={<Taste />} />
          <Route path="/wrapped" element={<Wrapped />} />
          <Route path="/my-inquiries" element={<Quote />} />
          <Route path="/quote/new" element={<Quote />} />
          <Route path="/quote/:id" element={<Quote />} />
          <Route path="/quote/:requestId/thread/:placeId" element={<Quote />} />
          <Route path="/budget/*" element={<Budget />} />
          <Route path="/points/*" element={<Points />} />
          {Object.keys(LANDINGS).map((k) => <Route key={k} path={'/' + k} element={<Landing k={k} />} />)}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ErrorBoundary>
        </main>
      </div>
      {modal && (
        <div className="modal" onClick={close}>
          <div className="mbox" onClick={(e) => e.stopPropagation()}>
            <div className="in">
              <div style={{ fontSize: 80 }}>🌸</div>
              <span className="tag red">Sự kiện</span>
              <h2>Xem các sự kiện<br />đang diễn ra trên Plan Cưới</h2>
              <p style={{ color: '#52525b', marginBottom: 20 }}>Tổng hợp điểm thưởng khi điểm danh, mời bạn bè và viết bài trong cộng đồng.</p>
              <button className="btn" onClick={() => { close(); nav('/events') }}>Xem sự kiện</button>
            </div>
            <div className="f">
              <button onClick={() => { set({}); close() }}>Ẩn trong hôm nay</button>
              <button onClick={close}>Ẩn trong 1 tuần</button>
              <button onClick={close} style={{ borderRight: 0 }}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
