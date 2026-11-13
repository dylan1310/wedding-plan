# iOS UX Specification (Agent A2)

Status: DRAFT. Based on a read-only audit of the web app. Everything marked **[PROPOSAL]** needs owner confirmation; nothing here is a confirmed product requirement. Nothing was run on iOS (Checkpoint 1 is blocked, see IOS_PROJECT_OVERVIEW.md). Keep the existing identity: rose `--red:#d6243f`, `--red-l:#fdeef0`, bg `#f4f4f6`, font "Be Vietnam Pro", rounded cards, lucide-style icons, Vietnamese copy.

## 1. Journey inventory and MVP triage

Web has ~114 routes (`src/App.jsx:75-132`, plus generated CATS/TITLES/LANDINGS routes). Five tabs: Trang chủ `/`, Chuẩn bị `/prep`, Khám phá `/explore`, Hỏi Hoa `/hoa`, Của tôi `/me` (`App.jsx:22-25`).

| Journey | Web location | iOS triage [PROPOSAL] |
|---|---|---|
| Guests list + RSVP status | `/guests` (Tools.jsx:29), `/guests/seating/*`, `/invitation/:id/rsvp` (Pages3.jsx:367) | MVP (guest list, RSVP toggle). Seating = deferred |
| Budget | `/budget` (Tools.jsx:6) | MVP |
| Tasks / checklist | `/prep`, `/schedule`, Home weeks | MVP |
| Vendors and quotes | `/explore`, `/vendor/:id`, `/quote`, `/compare` | MVP read + save; quote form MVP-lite; compare deferred (owner decides) |
| Favorites | `/favorites`, `/bookmarks` | MVP |
| Notifications | `/notifications` (in-app list) | MVP as in-app list; local push = needs owner decision + permission flow |
| Photos / gallery | `/gallery`, `/invitation/:id/photos` | Deferred, or MVP-lite with PhotosPicker (owner decision) |
| Invitation | `/thiep-cuoi`, `/invitation/*`, `/i/:slug` | Deferred (web-only public links need a backend, none exists) |
| AI planner "Hỏi Hoa" | `/hoa`, `/ai-planner`, `/ai` (AskHoa.jsx) | MVP, user-supplied key |
| AI Studio tools | `/ai-studio/*` | Deferred |
| Backup export/import | `/backup` (Backup.jsx), `src/backup.js` | MVP (data safety is the only protection; no backend) |
| Profile / settings | `/me`, `/settings`, `/profile` | MVP |
| Content/marketing (blog, cam-nang, tips, deals, events, coupons, store, points, community, couple-vote/diary, kim-lau, xem-tuoi, Stub pages from TITLES) | many | Deferred / web-only, owner to confirm each |

## 2. Screen and navigation map

```
TabBar (5, bottom, keeps rose accent on selected)
├─ Trang chủ  : Home ──push→ Guests | Budget | Checklist | Schedule
├─ Chuẩn bị   : Prep (tasks) ──push→ Task detail ─ sheet: add/edit task
│                              ──push→ Guests ─ sheet: add/edit guest
│                              ──push→ Budget ─ sheet: add/edit item
├─ Khám phá   : Explore (search + category chips) ──push→ Vendor detail ─ sheet: Quote request
├─ Hỏi Hoa    : Chat ─ sheet: "Kết nối AI" (key setup)
└─ Của tôi    : Me ──push→ Favorites | Notifications | Settings | Backup
                     Settings ──push→ AI connect, Theme, Language
                     Backup  ─ sheet: Import preview (merge/replace)
                     system: Share Sheet (export), Files picker (import)
Global: search lives in Khám phá (web top-bar search → native search field in Explore).
        Notification bell + heart: Me tab rows or nav-bar trailing buttons.
```
Rules: one navigation stack per tab; tab state is preserved on re-select; tapping the active tab pops to root. Edge-swipe back everywhere. Add/edit forms are sheets (`.medium`/`.large` detents), destructive confirms are action sheets or alerts, not web `confirm()`.

## 3. Core flows

1. First launch and empty state: no splash modal (web shows an events modal each session, `App.jsx:46,177`). Show Home with empty-state cards: icon + one-line Vietnamese explanation + one primary button ("Thêm khách đầu tiên", "Đặt ngân sách"). Optional wedding-date/name sheet, skippable. Existing-data users see a prompt "Nhập bản sao lưu" on empty state (no cloud, so reinstall = data loss unless backup exists).
2. Add guest + RSVP: Guests list, "+" opens sheet (name, side Nhà trai/Nhà gái, RSVP state). Save on return key or button, field auto-focus, sheet dismisses, list scrolls to new row, light haptic. RSVP changed via leading/trailing swipe or tap on status chip; web currently only has boolean `ok` (Tools.jsx:32), so a richer RSVP set (pending/yes/no) is [PROPOSAL].
3. Budget entry: summary header (total, spent, remaining, progress); "+" sheet with numeric-pad amount, category picker; inline validation (negative/empty); over-budget shown in text plus colour (not colour alone).
4. Task check-off: tap checkbox row (>=44pt), selection haptic, row strikethrough, progress header updates; swipe to delete with Undo toast.
5. Export backup: Me > Backup > "Xuất dữ liệu" generates `plan-cuoi-backup-YYYY-MM-DD.json` (name from `backup.js:24`) and presents the Share Sheet (Save to Files, AirDrop, Mail). Show "Lần xuất gần nhất" date (exists on web). Warn the AI key is excluded (`backup.js:1`).
6. Import backup: Files picker (json) > validation (max 5 MB, as web `Backup.jsx:20`) > preview sheet with counts (web `summarize`) > choose Gộp (merge, default) or Thay thế (replace, destructive confirm sheet) > success banner > "Hoàn tác lần nhập gần nhất" persists (web `hasPrevious`). Replace web `location.reload()` (`Backup.jsx:30`) with an in-app state refresh. Invalid file: inline error with reason, no data changed.
7. AI planner + key setup: Hỏi Hoa without a key shows a clear banner "Chưa kết nối AI" with button to the key sheet (provider picker, secure field, paste, "Kiểm tra khoá"). Key goes to Keychain (not in backups). Show typing indicator, Stop button, retry on error, keep offline fallback replies if web has them (AskHoa.jsx:90-100 shows local `reply()`; verify). Messages that leave the device go only to the chosen provider; say so in the sheet.
8. Permission denial: for each permission (notifications, photos, camera if used) ask in context only, with a pre-prompt explaining value. If denied: feature stays usable without it, inline note + "Mở Cài đặt" button (deep link to app settings). Never block the main flow.

## 4. iOS specifics

- Safe areas: tab bar and sheets respect bottom home-indicator inset; top content under nav bar. Web has none: no `viewport-fit=cover` in `index.html:6`, no `env(safe-area-inset-*)` anywhere in `index.css`.
- Status bar: dark content on light backgrounds; follows theme.
- Keyboard: scroll focused field above keyboard, sheet resizes to large when keyboard shows, `.submitLabel` Done/Next, numeric keypad for money/phone, interactive dismiss on scroll. Chat composer pinned above keyboard.
- Touch targets >= 44x44pt for every control (web already enforces 44px under 900px, `index.css:154-173`; keep).
- Haptics: success on save/import, selection on check-off and tab re-select, warning on destructive confirm. Respect system setting.
- Pull-to-refresh: not needed (local data, no remote sync). Exception: none proposed.
- Modals as sheets: add/edit, import preview, key setup. Full-screen only for photo viewer.
- Offline: app is fully local; only AI and external links need network. Show "Không có mạng" inline in Hỏi Hoa; queue nothing silently.
- States: loading (skeleton/spinner only for AI and file parsing), empty (icon + CTA), error (message + retry, never raw exceptions). Storage failure analog of web `DataNotice` (`App.jsx:28-41`): persistent banner "Không lưu được" with Export action.
- Dynamic Type: all text uses text styles up to AX sizes; rows grow, no truncation of money or names; test at XXL and AX3. Web uses fixed px (e.g. 10-13px, `index.css:130,15`).
- VoiceOver: icon-only buttons need labels (web already has aria-labels for bell and heart, `App.jsx:63-64`); checkbox rows announce "checked/unchecked"; progress values spoken; sheet focus moves to title; Vietnamese voice.
- Dark mode: web has NO dark theme. Settings offers Sáng/Tối/Theo hệ thống (`Pages2.jsx:115`) and stores `pc-theme` (`Pages2.jsx:112`) but nothing reads it and no `prefers-color-scheme`/`data-theme` CSS exists (grep verified). iOS [PROPOSAL]: ship light only in MVP and hide the picker, or define dark tokens (rose accent lightened) before enabling.

## 5. Mobile UX problems in the web app (verified by reading code)

1. Theme picker is non-functional: `Pages2.jsx:110-115`, no consumer of `pc-theme` (only `backup.js:6` lists the key).
2. No safe-area support: `index.html:6`, `index.css` (bottom fixed nav `index.css:112`, only 6px padding).
3. Fixed bottom nav uses `100vh`/vh units (`index.css:7-8`) and `.page` bottom padding 90px hard-coded (`index.css:119`); iOS Safari dynamic toolbar may cause jumps (unverified on device).
4. Destructive/confirm flows use `window.confirm`/`alert`: `Backup.jsx:26,32,37`, `Pages3.jsx:143`, `Pages2.jsx:119`.
5. Import/clear trigger full `location.reload()` / `location.href='/'` (`Backup.jsx:30,34,39`), losing UI state.
6. Event modal opens every new session and blocks Home: `App.jsx:46,177-178`; it has no `role="dialog"`/Escape/aria-modal (grep found none in App.jsx).
7. Export uses anchor `download` via blob (`backup.js:19-24`): on iOS Safari this is unreliable; native needs Share Sheet.
8. Chat auto-scroll uses smooth scrollIntoView on every message (`AskHoa.jsx:104`), fine but no keyboard-aware composer (unverified).
9. Top bar carries search + 3 pills + 2 icon buttons and wraps on mobile (`App.jsx:51-66`, `index.css:151`): crowded; search should move into Explore.
10. Small font sizes 10-13px throughout (`index.css:15,36,59,130,136`), below comfortable reading; no Dynamic Type equivalent.
11. Guests only stores boolean `ok` per guest (`Tools.jsx:32`): cannot represent declined vs pending.
12. Partner linking is only a stored code (`Me.jsx:43-44`) with no function (unverified beyond that); "Liên kết lịch" is a stub alert (`Pages2.jsx:119`). Hide non-functional items on iOS.

Existing mobile coverage: Playwright smoke runs a 390x844 viewport (`tests/smoke.spec.js:4`) over all routes from `tests/routes.js`; touch-target CSS exists. It checks routes render, not the iOS-specific points above.

## 6. UX acceptance criteria

- [ ] Fresh install shows Home with empty-state CTAs, no blocking modal, usable in <= 2 taps to add first guest/task/budget item.
- [ ] Five tabs present with labels; tab stack state preserved; tapping active tab pops to root; edge-swipe back works.
- [ ] Every interactive control has a hit area >= 44x44pt (audit with Accessibility Inspector).
- [ ] No content hidden under the home indicator, notch or tab bar on iPhone SE and Pro Max sizes, portrait and landscape.
- [ ] Keyboard never covers the focused field or the Save button in any sheet or the chat composer.
- [ ] Add guest: sheet saves, list updates, RSVP changed in <= 1 tap/swipe; persists after app kill.
- [ ] Budget: amount uses numeric keypad; invalid input blocked with message; totals update immediately.
- [ ] Task check-off toggles with haptic, progress updates, Undo available after delete.
- [ ] Export presents the Share Sheet with a dated `.json` file; "Save to Files" works; last-export date updates.
- [ ] Import shows preview counts before any change; Merge and Replace both work; Replace requires confirm; invalid or >5 MB file changes nothing and shows an error; Undo restores previous data without app restart.
- [ ] AI: no key shows a setup prompt; invalid key shows a specific error; offline shows a network message; request can be cancelled; key is absent from exported backup.
- [ ] Denying any permission leaves the app usable and shows a path to Settings.
- [ ] Storage-write failure shows a persistent warning with Export action.
- [ ] VoiceOver traverses all MVP screens with meaningful Vietnamese labels, no unlabeled buttons.
- [ ] Dynamic Type at AX3 causes no clipped text or overlapping controls on MVP screens.
- [ ] Theme control either works in light/dark or is absent; no non-functional controls visible.
- [ ] Airplane mode: all non-AI features work.
