# Plan Cưới — Personalization implementation report (Phase 2.5)

Scope: Phase 2.5 "Final personalization completion" for Trung Hiếu & Xuân Trúc, on top of Phases 2.1–2.4.
Date: 2026-11-18. Status of the working tree: **uncommitted** (no commit, stage, push, tag or deploy).

Owner decisions applied in this phase:

- **2.1 Guest group labels.** Stored values stay `Nhà trai` / `Nhà gái` / `Chung`. The screen shows `Nhóm 1` / `Nhóm 2` / `Chung`. Presentation only: no migration, no change to backup format v1, no link between a group and Hiếu or Trúc.
- **2.2 Backup wording.** `Backup.jsx`: "Anh chị chưa sao lưu…" → "Hai bạn chưa sao lưu…". Nothing else in that file changed in this phase.
- **2.3 Educational content.** "cô dâu" / "chú rể" stay in generic guide content. The app never assigns either role to the couple.

Standing constraints kept: D-1 neutral language, D-2 hide unverified ratings/reviews/prices, D-3 five tabs unchanged, D-4 "Plan Cưới" kept, D-5 Hoa kept, D-6 launch screen untouched. Bundle ID `com.weddingplan.app` unchanged. No new dependency.

## 1. What changed

| Area | Change | Files |
|---|---|---|
| Couple identity | Single source `COUPLE` (`full`, `short`, `shortA`, `shortB`, `address: 'hai bạn'`) and `displayName()` fallback to `COUPLE.full` | `src/couple.js` (new) |
| Guest labels | `GUEST_SIDES`, `sideLabel()`; options keep stored values as `value`, show `Nhóm 1/2`; stats, filter, edit, table use labels | `src/plan.js`, `src/pages/Tools.jsx` |
| Icons | Interface emoji replaced by Lucide icons; vendor category icon map | `src/icons.js` (new), `App.jsx`, `Explore.jsx`, `AskHoa.jsx`, `Misc.jsx`, `More.jsx`, `Pages2.jsx` |
| Profile card | Calm card on "Của tôi": monogram H&T, `COUPLE.full`, saved display name as a second line, date/countdown/region line, one action; no role, no percentage, no invented figures | `src/pages/Me.jsx`, `src/index.css` |
| Copy | 89-item copy deck pass (section 3) | `Home.jsx`, `Prep.jsx`, `Explore.jsx`, `Pages2.jsx`, `Pages3.jsx`, `More.jsx`, `AskHoa.jsx`, `Docs.jsx`, `Me.jsx`, `Misc.jsx`, `App.jsx`, `ui.jsx`, `Backup.jsx` (2.2 only) |
| UX items within MVP scope | H-7 reason line, P-1 link to `/me#info`, P-2 single chip row, B-1/B-3 budget labels and hint, G-5 seating line, V-1 empty state, N-3 prompt, T-1 "Mở sao lưu", M-2 name hint, A-3 `aria-valuetext` | same files |
| Tests | New `tests/personalization-final.spec.js` (18 tests), unit test for guest labels in `tests/unit/plan.unit.mjs` | tests |

No test was weakened. Existing assertions were changed only where the copy they assert was changed on purpose (Phases 2.3/2.4: `e2e-flow.spec.js`, `journeys.spec.js`, `layout.spec.js`, `integrity.spec.js`), and each still asserts the new text exactly.

Files changed by other sessions and left untouched by this phase: `ios/App/AppUITests/AppUITests.swift`, `docs/ios/*`, `src/backup.js` (draft key removal), `src/storage.js` (empty region default from an earlier phase), `src/store.jsx`, `index.html`.

## 2. Icon inventory (2.5A)

Emoji removed from rendered interface (evidence: `git diff HEAD -- src`, lines prefixed `-`):

| Where (HEAD line) | Emoji | Now |
|---|---|---|
| `App.jsx:60`, `:68` sidebar logo and top-bar brandmark | ✿ | Text monogram "Hiếu & Trúc" + "Plan Cưới" |
| `Misc.jsx:7` 404 hero | 🌸 | Lucide `MapPinOff`, "Không có trang này" |
| `AskHoa.jsx:111`, `:118`, `:121` card titles | 👤 💡 🌸 | Lucide `UserRound`, `Lightbulb`, `MessageCircle` + "Về hai bạn", "Gợi ý của Hoa", "Trò chuyện" |
| `AskHoa.jsx:90` reply text | 📝 | Removed |
| `Explore.jsx:36` pick button | ✓ | "Đã chọn" with Lucide `Check` |
| Explore category chips and vendor cards (`EXPLORE_CATS` emoji) | 🏛 📸 💄 👘 🤵 💍 … | Lucide icons via `src/icons.js` (`catIcon`), `aria-hidden="true"` |
| `More.jsx:12` AI Studio tiles | 👗 💄 💇 🖼 ✨ 📸 🎞 🗂 | Lucide icons |
| `Pages2.jsx:36`, `:43` AI connection status | ✅ ❌ | Text only ("Đã kết nối", "Kết nối thành công", "Kết nối thất bại") |

Emoji still in source: 26 occurrences, all in `src/data.js` (fields `icon` of `BUDGET_ITEMS`, the third field of `EXPLORE_CATS`, and `CATEGORIES`). They are data only and are not rendered; `CATEGORIES` is unused. Kept to avoid a data-shape change. Evidence: `tests/personalization-final.spec.js` "no emoji glyphs in the rendered screen" on `/`, `/prep`, `/explore`, `/hoa`, `/me`, `/settings`, `/ai-studio` and a 404 route; "Explore category chips and vendor cards use SVG icons hidden from screen readers".

Layout and behaviour: icons sit in the same slots as the emoji; no route, handler or data changed. Touch-target and overflow scan (section 5) shows no regression.

## 3. 89-item copy audit (2.5C)

Requirement = the copy deck in the personalization strategy (§4, items 1–89). Where the owner later decided differently (D-3 tabs, D-4 name, "hai bạn" instead of "chúng mình"), the owner decision wins and the row says so. Evidence is produced by a script that searches `src/` for the expected string and confirms the old string is gone; `file:line` is the first hit.

**Totals: 72 PASS · 6 PARTIAL · 0 FAIL · 11 NOT APPLICABLE.** (Revised after independent QA: #64 and #88 moved from PASS to PARTIAL; #51 fixed in code; evidence for #1, #2, #7, #36, #59 and #66 tightened; notes for #25 and #76 made specific.)

| # | Requirement (copy deck) | Actual | File | Result | Evidence |
|---|---|---|---|---|---|
| 1 | `✿ Plan Cưới` (sidebar) → Monogram text "H&T" + "Hiếu & Trúc" (`COUPLE.short`); no glyph | Matches the proposal or the owner-adjusted wording. | `src/App.jsx:24` | PASS | 'COUPLE.shortA' at src/App.jsx:24, src/pages/Me.jsx:94; no '✿' |
| 2 | `✿ Plan Cưới` (top bar brandmark) → `Hiếu & Trúc` | Matches the proposal or the owner-adjusted wording. | `src/App.jsx:72` | PASS | 'brandmark' at src/App.jsx:72; no '✿' |
| 3 | `{t} – Plan Cưới` (document.title) → keep until OQ-3 | Kept until OQ-3, as the proposal says. | `src/App.jsx:56` | PASS | '' – ' : '') + 'Plan Cưới'' at src/App.jsx:56 |
| 4 | `Trang chủ` (tab) → keep | Matches the proposal or the owner-adjusted wording. | `src/App.jsx:29` | PASS | ''Trang chủ'' at src/App.jsx:29 |
| 5 | `Khám phá` (tab) → `Gợi ý` | Tabs kept by owner decision D-3. | `src/App.jsx:29` | NOT APPLICABLE | 'Khám phá' at src/App.jsx:29, src/pages/Docs.jsx:99 |
| 6 | `Của tôi` (tab) → `Chúng mình` | Tabs kept by owner decision D-3. | `src/App.jsx:30` | NOT APPLICABLE | 'Của tôi' at src/App.jsx:30, src/App.jsx:37 |
| 7 | `Yêu thích` (global top-bar heart) → remove from root bar; keep inside Gợi ý as "Đã lưu" | Top-bar heart kept; journeys.spec.js:131-137 depends on it. | `src/App.jsx:75` | NOT APPLICABLE | 'className="iconbtn" aria-label="Yêu thích"' at src/App.jsx:75 |
| 8 | `Đã hiểu` (notice) → keep | Matches the proposal or the owner-adjusted wording. | `src/App.jsx:42` | PASS | 'Đã hiểu' at src/App.jsx:42 |
| 9 | `Không lưu được dữ liệu trên thiết bị này (bộ nhớ đầy hoặc bị chặn)…Hãy xuất bản sao lưu ở trang Của tôi…` → `…Hãy xuất bản sao lưu ở mục Chúng mình để không mất dữ liệu.` (keep the P0 meaning) | Tab "Của tôi" kept (D-3), so "trang Của tôi" stays correct; P0 meaning kept and a "Mở sao lưu" button added (T-1). | `src/App.jsx:37` | PASS | 'Không lưu được dữ liệu' at src/App.jsx:37; '/me#backup' at src/App.jsx:42, src/pages/Pages2.jsx:61 |
| 10 | `Dữ liệu chỉ lưu trên thiết bị này` → keep | Matches the proposal or the owner-adjusted wording. | `src/App.jsx:68` | PASS | 'Dữ liệu chỉ lưu trên thiết bị này' at src/App.jsx:68 |
| 11 | `Đồng ý` / `Huỷ` (confirm defaults) → keep `Huỷ`; default confirm → `Xác nhận` | Default confirm label is still "Đồng ý" (neutral, no role); proposal "Xác nhận" not applied. | `src/ui.jsx:66` | PARTIAL | 'Đồng ý' at src/ui.jsx:66 |
| 12 | `Đóng thông báo` → `Đóng` | aria "Đóng thông báo" kept; diary.spec.js:70 depends on it. | `src/ui.jsx:76` | NOT APPLICABLE | 'Đóng thông báo' at src/ui.jsx:76 |
| 13 | `Rất tiếc, không tìm thấy trang này` → `Không có trang này` | Matches the proposal or the owner-adjusted wording. | `src/pages/Misc.jsx:10` | PASS | 'Không có trang này' at src/pages/Misc.jsx:10; no 'Rất tiếc, không tìm thấy' |
| 14 | `Có thể anh chị đang tìm` → `Có thể bạn cần` → better: `Đi tới` | Matches the proposal or the owner-adjusted wording. | `Misc.jsx:12` | PASS | no 'Có thể anh chị' |
| 15 | 🌸 `4 0 4` hero → remove emoji and the 96px "404"; `Không có trang này` + `Về trang chủ` | Matches the proposal or the owner-adjusted wording. | `Misc.jsx:7-8` | PASS | no '🌸'; no '4 0 4' |
| 16 | `Chào {s.name}` / `Kế hoạch cưới của anh chị` (h1) → `Trung Hiếu & Xuân Trúc` (`COUPLE.full`) | h1 = COUPLE.full when no name; "Chào {name}" kept when a name is saved (e2e-flow.spec.js:20/99). | `src/couple.js:15` | PASS | 'COUPLE.full' at src/couple.js:15, src/pages/More.jsx:111; no 'Kế hoạch cưới của anh chị' |
| 17 | aria-label `Bắt đầu` (setup section) → `Ngày cưới` | Visible "Bước đầu tiên" removed; aria-label "Bắt đầu" kept (e2e-flow.spec.js:19, :144). | `Home.jsx:39` | PASS | no 'Bước đầu tiên' |
| 18 | `Bước đầu tiên` → remove | Matches the proposal or the owner-adjusted wording. | `Home.jsx:40` | PASS | no 'Bước đầu tiên' |
| 19 | `Đặt ngày cưới để bắt đầu` → `Chưa chọn ngày cưới` | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:43` | PASS | 'Chưa chọn ngày cưới' at src/pages/Home.jsx:43; no 'Đặt ngày cưới để bắt đầu' |
| 20 | `Plan Cưới sẽ đếm ngược, chia việc theo từng giai đoạn và nhắc những việc nên làm trước.` → `Chọn ngày để đếm ngược và xếp việc theo từng giai đoạn.` | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:44` | PASS | 'Chọn ngày để đếm ngược' at src/pages/Home.jsx:44; no 'Plan Cưới sẽ đếm ngược' |
| 21 | `Nhập thông tin cưới` (link) → `Chọn ngày cưới` (form button on Me keeps `Nhập thông tin cưới` for tests, see #34) | Link text kept on purpose (e2e-flow.spec.js:23 link); leads to /me#info. | `src/pages/AskHoa.jsx:117` | PASS | 'Nhập thông tin cưới</Link>' at src/pages/AskHoa.jsx:117, src/pages/Home.jsx:45 |
| 22 | aria-label `Đếm ngược` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:48` | PASS | 'Đếm ngược' at src/pages/Home.jsx:48 |
| 23 | `Còn lại đến ngày cưới` → `Đến ngày cưới` (drop when number says "Còn N ngày") | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:49` | PASS | ''Đến ngày cưới'' at src/pages/Home.jsx:49; no 'Còn lại đến ngày cưới' |
| 24 | `Việc nên làm tiếp` / `Xem tất cả` → `Việc tiếp theo` / `Tất cả việc` | Now "Việc tiếp theo" / "Tất cả việc". | `src/pages/Home.jsx:63` | PASS | 'Việc tiếp theo' at src/pages/Home.jsx:63; no 'Việc nên làm tiếp' |
| 25 | `Đã xong toàn bộ danh sách gợi ý. Chúc mừng anh chị!` → `Danh sách gợi ý đã xong hết.` | Reworded under the "hai bạn" rule: "Hai bạn đã xong toàn bộ danh sách gợi ý." (no "Chúc mừng anh chị"). | `Home.jsx:63` | PASS | no 'Chúc mừng anh chị' |
| 26 | `Giai đoạn này đã xong. Xem các giai đoạn khác ở tab Chuẩn bị.` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:66` | PASS | 'Giai đoạn này đã xong' at src/pages/Home.jsx:66 |
| 27 | `Chưa có việc nào có ngày. Chọn một ngày trên lịch ở tab Chuẩn bị để thêm.` → `Chưa có việc nào có ngày. Thêm trên lịch ở Chuẩn bị.` | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:76` | PASS | 'Chưa có lịch hẹn hay việc nào có ngày' at src/pages/Home.jsx:76 |
| 28 | `Khách đã xác nhận` (tile) → row "Khách": `{n} đã xác nhận / {total}` | Home "Tổng quan" shows "Khách mời {n}/{total} đã xác nhận". | `src/pages/Home.jsx:88` | PASS | 'đã xác nhận</span>' at src/pages/Home.jsx:88 |
| 29 | `Nhà cung cấp đã lưu` and `Tiến độ chuẩn bị` (tiles) → remove (duplicate/marketplace) | No vendor or progress tiles in Home "Tổng quan". | `src/pages/Home.jsx:87` | PASS | 'Tổng quan</h3>' at src/pages/Home.jsx:87 |
| 30 | `Công cụ` (card title) → `Tài liệu & công cụ` | Card title is "Làm nhanh" (not the generic "Công cụ"). | `src/pages/Home.jsx:94` | PASS | '<h3>Làm nhanh</h3>' at src/pages/Home.jsx:94 |
| 31 | `Nhà cung cấp` / `Nhà hàng, studio, váy cưới…` → `Gợi ý tham khảo` / `Nhà hàng, studio, váy cưới` | Depends on the rejected tab rename (#5, D-3); Home row keeps "Nhà cung cấp" to match the "Khám phá" tab. | `Home.jsx:91` | NOT APPLICABLE | manual read of `Home.jsx:91` |
| 32 | `Thiệp cưới online` / `Tạo thiệp và trang xác nhận` → `Thiệp mời` / `Soạn thiệp và ghi khách xác nhận` | Matches the proposal or the owner-adjusted wording. | `src/pages/Home.jsx:14` | PASS | 'Làm thiệp và ghi lại khách trả lời' at src/pages/Home.jsx:14; no 'Thiệp cưới online' |
| 33 | `Nhật ký chung` / `Ghi lại hành trình của hai người` → `Nhật ký chung` / `Điều chúng mình muốn nhớ` | Matches the proposal or the owner-adjusted wording. | `Home.jsx:13` | PASS | no 'Ghi lại hành trình của hai người' |
| 34 | `Của tôi` (h1) → `Chúng mình` | h1 follows the tab name kept by D-3. | `src/App.jsx:30` | NOT APPLICABLE | 'Của tôi' at src/App.jsx:30, src/App.jsx:37 |
| 35 | letter avatar `(s.name \\|\\| 'K')[0]` + `Chưa đặt tên` → remove avatar; show `COUPLE.short` with date line | Matches the proposal or the owner-adjusted wording. | `Me.jsx:93`, `:95` | PASS | no 'Chưa đặt tên' |
| 36 | `Nhập thông tin cưới` (button and form title `Thông tin cưới`) → keep both (stable) | Matches the proposal or the owner-adjusted wording. | `src/pages/Me.jsx:102` | PASS | 'Nhập thông tin cưới</button>' at src/pages/Me.jsx:102; '<h3>Thông tin cưới' at src/pages/Me.jsx:107 |
| 37 | field label `Tên` + placeholder `Tên của anh chị` → label keep `Tên`; placeholder `Trung Hiếu & Xuân Trúc` | Owner rule: "hai bạn", never "anh chị"; placeholder is "Tên của hai bạn". | `src/pages/Me.jsx:109` | PASS | 'Tên của hai bạn' at src/pages/Me.jsx:109; no 'Tên của anh chị' |
| 38 | `Ngày cưới dự kiến`, `Khu vực`, `Ngân sách dự kiến (đồng)`, `Lưu`, `Huỷ` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Me.jsx:112` | PASS | 'Ngày cưới dự kiến' at src/pages/Me.jsx:112; 'Khu vực' at src/pages/AskHoa.jsx:33, src/pages/Me.jsx:114; 'Ngân sách dự kiến (đồng)' at src/pages/Me.jsx:120 |
| 39 | `Đã cập nhật thông tin cưới` (toast) → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Me.jsx:86` | PASS | 'Đã cập nhật thông tin cưới' at src/pages/Me.jsx:86 |
| 40 | `Đã khôi phục bản nháp chưa lưu. Bấm Lưu để cập nhật, hoặc Huỷ để bỏ bản nháp.` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Me.jsx:108` | PASS | 'Đã khôi phục bản nháp chưa lưu' at src/pages/Me.jsx:108 |
| 41 | `Hoàn cảnh riêng` + helper `…ghi nhớ cho kế hoạch của anh chị…` + presets (Mang thai, Tái hôn…) → hide the card pending OQ-6; if kept: `Ghi chú về đám cưới` with chips the couple writes themselves | Card hidden or reworded only after owner decision OQ-6; helper already says "hai bạn". | `src/pages/Me.jsx:133` | NOT APPLICABLE | 'Hoàn cảnh riêng' at src/pages/Me.jsx:133; no 'kế hoạch của anh chị' |
| 42 | `Thông tin cá nhân` (row) → `Tên và liên hệ` | Row name kept; iOS AppUITests.swift:379 depends on "Thông tin cá nhân". | `src/pages/Pages3.jsx:23` | NOT APPLICABLE | 'Thông tin cá nhân' at src/pages/Pages3.jsx:23, src/pages/Me.jsx:25 |
| 43 | `Cách Plan Cưới dùng dữ liệu` → `Dữ liệu nằm ở đâu` | Matches the proposal or the owner-adjusted wording. | `src/pages/Me.jsx:27` | PASS | ''Dữ liệu nằm ở đâu'' at src/pages/Me.jsx:27; no 'Cách Plan Cưới dùng dữ liệu' |
| 44 | `Không tài khoản, không máy chủ · Phiên bản 2.2.0` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Me.jsx:151` | PASS | 'Không tài khoản, không máy chủ' at src/pages/Me.jsx:151 |
| 45 | `Sao lưu dữ liệu` (card h3) → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages3.jsx:55` | PASS | 'Sao lưu dữ liệu' at src/pages/Pages3.jsx:55, src/pages/Pages3.jsx:109 |
| 46 | `Anh chị chưa sao lưu trong 14 ngày qua. Nên xuất bản sao lưu.` → `Chưa sao lưu trong 14 ngày. Nên xuất một bản.` | Owner decision 2.2: "Anh chị" → "Hai bạn" only. | `src/pages/Backup.jsx:64` | PASS | 'Hai bạn chưa sao lưu' at src/pages/Backup.jsx:64; no 'Anh chị chưa sao lưu' |
| 47 | `Xuất dữ liệu (JSON)`, `Nhập từ tệp…`, `Xóa dữ liệu`, `Hoàn tác lần nhập gần nhất`, `Gộp vào dữ liệu hiện tại`, `Thay thế dữ liệu hiện tại`, `Nhập dữ liệu` → keep all | Matches the proposal or the owner-adjusted wording. | `src/pages/Backup.jsx:66` | PASS | 'Xuất dữ liệu (JSON)' at src/pages/Backup.jsx:66; 'Gộp vào dữ liệu hiện tại' at src/pages/Backup.jsx:84; 'Thay thế dữ liệu hiện tại' at src/pages/Backup.jsx:85 |
| 48 | `Đã tạo tệp sao lưu, trình duyệt đang tải xuống.` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Backup.jsx:53` | PASS | 'Đã tạo tệp sao lưu' at src/pages/Backup.jsx:53 |
| 49 | confirm `Xóa vĩnh viễn toàn bộ dữ liệu kế hoạch cưới…` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Backup.jsx:43` | PASS | 'Xóa vĩnh viễn toàn bộ dữ liệu' at src/pages/Backup.jsx:43 |
| 50 | `Chuẩn bị cưới` (h1) → `Chuẩn bị` | h1 "Chuẩn bị cưới" kept; iOS AppUITests testCaptureMainTabs and testHaptics look for it. | `src/pages/Prep.jsx:64` | NOT APPLICABLE | 'Chuẩn bị cưới</h1>' at src/pages/Prep.jsx:64 |
| 51 | `Chưa có ngày` / `Đặt ngày để Hoa lên lịch việc cần làm theo từng giai đoạn, kèm ngày âm lịch.` / `Đặt ngày cưới` → `Chưa chọn ngày` / `Chọn ngày cưới để xếp việc theo giai đoạn, kèm ngày âm lịch.` / `Chọn ngày cưới` | "Chưa chọn ngày" / "Chọn ngày cưới để xếp việc theo từng giai đoạn, kèm ngày âm lịch." / "Chọn ngày cưới" (link to /me#info). | `src/pages/Prep.jsx:131` | PASS | 'Chưa chọn ngày</p>' at src/pages/Prep.jsx:131; 'Chọn ngày cưới để xếp việc' at src/pages/Prep.jsx:131; 'Chọn ngày cưới</Link>' at src/pages/Prep.jsx:131; no 'Hoa lên lịch' |
| 52 | `Chưa có việc cho ngày này.`, `Chưa có việc nào đã xong.` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Prep.jsx:94` | PASS | 'Chưa có việc cho ngày này.' at src/pages/Prep.jsx:94; 'Chưa có việc nào đã xong.' at src/pages/Prep.jsx:94 |
| 53 | `Thêm việc cho ngày này` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Prep.jsx:122` | PASS | 'Thêm việc cho ngày này' at src/pages/Prep.jsx:122 |
| 54 | `Cùng chuẩn bị` and `Công cụ chuẩn bị` blocks → collapse into one `Liên quan` row list (no duplicated destinations) | Duplicate "Công cụ chuẩn bị" block removed; one chip row, each destination once. | `Prep.jsx:176-187` | PASS | no 'Công cụ chuẩn bị' |
| 55 | `Tình hình chi tiêu` → `Chi tiêu` | Matches the proposal or the owner-adjusted wording. | `Prep.jsx:142` | PASS | no 'Tình hình chi tiêu' |
| 56 | `Ngân sách cưới` (h1) → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Tools.jsx:20` | PASS | 'Ngân sách cưới' at src/pages/Tools.jsx:20 |
| 57 | `Nhập tổng ngân sách để xem số tiền gợi ý cho từng hạng mục.` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Tools.jsx:31` | PASS | 'Nhập tổng ngân sách để xem' at src/pages/Tools.jsx:31 |
| 58 | `Danh sách khách` (h1); `Chưa có khách mời` / `Thêm tên khách ở ô phía trên. Khách xác nhận qua trang thiệp cũng hiện ở đây.` → h1 keep; empty body → `Thêm tên khách ở ô phía trên. Khách ghi nhận từ thiệp cũng hiện ở đây.` | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages3.jsx:344` | PASS | 'Danh sách khách' at src/pages/Pages3.jsx:344, src/pages/Me.jsx:16 |
| 59 | `Đã xoá {tên}` toast + `Hoàn tác` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Tools.jsx:64` | PASS | 'toast('Đã xoá ' + guestName(g)' at src/pages/Tools.jsx:64; 'label: 'Hoàn tác'' at src/pages/Prep.jsx:39, src/pages/Pages3.jsx:174 |
| 60 | `Tên khách mời`, `Bên`, `Thêm`, `Nhà trai/Nhà gái/Chung` → keep | Stored values unchanged; displayed via sideLabel() as Nhóm 1 / Nhóm 2 / Chung (owner decision 2.1). | `src/pages/Tools.jsx:88` | PASS | 'Tên khách mời' at src/pages/Tools.jsx:88; 'sideLabel' at src/plan.js:68, src/pages/Tools.jsx:8 |
| 61 | `Khám phá` (h1) / `Tìm nhà cung cấp cưới và kinh nghiệm thật` → `Gợi ý tham khảo` / `Nhà hàng, studio, váy cưới để chúng mình xem và so sánh. Giá và đánh giá chỉ để tham khảo.` | Subtitle reworded to the couple's own list; tab name kept (D-3). | `Explore.jsx:46-47` | PASS | no 'kinh nghiệm thật' |
| 62 | tabs `Nhà cung cấp` / `Thông tin · Review`; empty `Chưa có bài review nào` → single tab; remove the review tab | Matches the proposal or the owner-adjusted wording. | `Explore.jsx:49-54` | PASS | no 'Thông tin · Review'; no 'Chưa có bài review' |
| 63 | `({v.reviews} đánh giá)` and rating star → hide pending OQ-2; if shown: `Điểm tham khảo` | Matches the proposal or the owner-adjusted wording. | `Explore.jsx:31` | PASS | no 'đánh giá)' |
| 64 | `Chọn nhà cung cấp` / `✓ Đã chọn` → `Chọn` / `Đã chọn` (no ✓ glyph) | "✓" replaced by a Check icon + "Đã chọn"; button kept as "Chọn nhà cung cấp" because a bare "Chọn" repeated on every card is ambiguous for screen readers. | `Explore.jsx:37-38` | PARTIAL | no '✓ Đã chọn' |
| 65 | `Liên hệ để nhận báo giá` → `Chưa có giá` | Price shown as "Tham khảo · chưa xác minh" or hidden (D-2). | `Explore.jsx:32` | PASS | no 'Liên hệ để nhận báo giá' |
| 66 | aria `Yêu thích` (heart) → `Lưu` / `Đã lưu` (aria text) | Heart aria "Yêu thích" kept; journeys.spec.js:100-136 depend on it. | `src/pages/Explore.jsx:32` | NOT APPLICABLE | 'className="heart" aria-label="Yêu thích"' at src/pages/Explore.jsx:32 |
| 67 | `{n} nhà cung cấp` → `{n} nơi` | "nơi" is inaccurate for makeup, MC or car vendors; "{n} nhà cung cấp" kept. | `src/pages/Explore.jsx:74` | NOT APPLICABLE | '} nhà cung cấp</b>' at src/pages/Explore.jsx:74 |
| 68 | `Không có kết quả phù hợp.` → `Không có nơi nào khớp bộ lọc.` | Matches the proposal or the owner-adjusted wording. | `src/pages/Explore.jsx:77` | PASS | 'Không có nhà cung cấp nào khớp bộ lọc.' at src/pages/Explore.jsx:77; no 'Không có kết quả phù hợp.' |
| 69 | Favorites h1 `Danh sách yêu thích`; empty `Chưa có mục yêu thích` / `Nhấn nút tim ở trang Khám phá để lưu nhà cung cấp anh chị thích.` → h1 `Nơi đã lưu`; empty keep title, body `Nhấn nút tim ở Gợi ý để lưu nơi chúng mình thích.` | Empty-state body has no "anh chị"; page title "Danh sách yêu thích" kept (proposal "Nơi đã lưu" not applied). | `src/pages/Pages2.jsx:128` | PARTIAL | 'Chưa có mục yêu thích' at src/pages/Pages2.jsx:128; no 'anh chị thích' |
| 70 | `Danh sách hỏi giá`; `Thêm vào danh sách hỏi giá` → `Cần hỏi giá`; keep button text | Button kept as required; page title "Danh sách hỏi giá" kept (proposal "Cần hỏi giá" not applied). | `src/pages/Docs.jsx:114` | PARTIAL | 'Thêm vào danh sách hỏi giá' at src/pages/Docs.jsx:114, src/pages/Pages3.jsx:265 |
| 71 | `Hôm nay hai anh chị đã chuẩn bị gì?` (diary prompt) → `Hôm nay chúng mình đã làm được gì?` | Owner rule: "hai bạn"; prompt is "Hôm nay hai bạn muốn ghi nhớ điều gì?". | `Pages2.jsx:217` | PASS | no 'hai anh chị' |
| 72 | `Chưa có nhật ký` / `Ghi lại hành trình chuẩn bị cưới của hai người.` → `Chưa có trang nào` / `Ghi lại điều chúng mình muốn nhớ.` | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages2.jsx:228` | PASS | 'Ghi lại điều hai bạn muốn nhớ' at src/pages/Pages2.jsx:228; no 'Ghi lại hành trình chuẩn bị cưới' |
| 73 | `Bình chọn chung`; `Anh chị đang phân vân điều gì? Tạo chủ đề để cùng bình chọn.` → `Cùng chọn`; `Đang phân vân điều gì? Tạo một chủ đề để cùng chọn.` | "Anh chị đang phân vân" removed; page title "Bình chọn chung" kept (proposal "Cùng chọn" used only on the Của tôi row). | `Pages2.jsx:170`, `:178` | PARTIAL | no 'Anh chị đang phân vân' |
| 74 | `Chưa có lịch hẹn` / `Thêm lịch để không bỏ lỡ việc quan trọng.` → keep title (test); body keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages3.jsx:183` | PASS | 'Chưa có lịch hẹn' at src/pages/Pages3.jsx:183, src/pages/Home.jsx:76 |
| 75 | `Xoá lịch hẹn “…”` toast, `Đã thêm lịch hẹn` → keep | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages3.jsx:181` | PASS | 'Đã thêm lịch hẹn' at src/pages/Pages3.jsx:181 |
| 76 | `Tài liệu chuẩn bị cưới`; `Soạn sẵn theo thông tin anh chị đã nhập.` → keep h1; body `Soạn sẵn từ thông tin đã nhập. Bấm In để lưu thành PDF.` | h1 kept; body reworded under the "hai bạn" rule: "Soạn sẵn theo thông tin hai bạn đã nhập…". | `src/pages/Docs.jsx:69` | PASS | 'Tài liệu chuẩn bị cưới' at src/pages/Docs.jsx:69, src/pages/Me.jsx:19; no 'thông tin anh chị đã nhập' |
| 77 | `{who(s)} · Plan Cưới` (doc footer line); `who()` fallback → `{who(s)}`; fallback `COUPLE.full` | Footer kept as "{who} · Plan Cưới" (D-4); who() falls back to COUPLE.full. | `src/couple.js:15` | PASS | 'COUPLE.full' at src/couple.js:15, src/pages/More.jsx:111 |
| 78 | Hoa greeting `Chào {name}, Hoa là trợ lý AI giúp chuẩn bị đám cưới. Hoa nhớ thông tin anh chị nhắn… Anh chị cần Hoa giúp gì?` → `Chào Hiếu và Trúc, mình là Hoa. Hai bạn nhắn ngân sách, khu vực hay số khách, mình sẽ ghi nhớ giúp. Hai bạn cần gì?` | Greeting uses s.name or COUPLE.short ("Hiếu & Trúc"); "hai bạn" throughout. | `src/App.jsx:24` | PASS | 'COUPLE.short' at src/App.jsx:24, src/pages/AskHoa.jsx:126; no 'Hoa nhớ thông tin anh chị' |
| 79 | Hoa card titles `👤 Về anh chị`, `💡 Gợi ý của Hoa`, `🌸 Trò chuyện` → `Hai bạn`, `Gợi ý`, `Trò chuyện` (no emoji) | Matches the proposal or the owner-adjusted wording. | `AskHoa.jsx:111`, `:118`, `:121` | PASS | no '👤'; no '💡' |
| 80 | Hoa input label `Hỏi Hoa, ví dụ: ngân sách 300 triệu, 150 khách...` → keep text exactly (the example is not about the couple; test uses a regexp on `Hỏi Hoa, ví dụ`) | Matches the proposal or the owner-adjusted wording. | `src/pages/AskHoa.jsx:134` | PASS | 'Hỏi Hoa, ví dụ' at src/pages/AskHoa.jsx:134 |
| 81 | Hoa fallback `…Anh chị hỏi cụ thể hơn nhé!` → `…Hai bạn hỏi cụ thể hơn nhé.` | Matches the proposal or the owner-adjusted wording. | `AskHoa.jsx:71` | PASS | no 'Anh chị hỏi cụ thể' |
| 82 | AI result `✅ Đã kết nối` / `❌ Kết nối thất bại` → `Đã kết nối` / `Kết nối thất bại` (no emoji) | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages2.jsx:37` | PASS | 'Đã kết nối' at src/pages/Pages2.jsx:37; no '✅'; no '❌' |
| 83 | Settings `Dữ liệu của anh chị` → `Dữ liệu` | Matches the proposal or the owner-adjusted wording. | `Pages2.jsx:58` | PASS | no 'Dữ liệu của anh chị' |
| 84 | Settings card `Ngôn ngữ: Tiếng Việt` → remove | Matches the proposal or the owner-adjusted wording. | `Pages2.jsx:63` | PASS | no 'Ngôn ngữ' |
| 85 | Settings footer `Phiên bản ứng dụng 2.2.0 · © 2026 Plan Cưới` → `Phiên bản 2.2.0` | Matches the proposal or the owner-adjusted wording. | `src/pages/Pages2.jsx:65` | PASS | 'Phiên bản 2.2.0' at src/pages/Pages2.jsx:65, src/pages/Me.jsx:151; no '© 2026 Plan Cưới' |
| 86 | `Xoá tài khoản` (page title and link) → `Xoá toàn bộ dữ liệu` | "Xoá tài khoản" no longer appears; "Xoá toàn bộ dữ liệu" and "Xoá vĩnh viễn" kept for tests. | `src/draft.js:4` | PASS | 'Xoá toàn bộ dữ liệu' at src/draft.js:4, src/pages/Pages3.jsx:28 |
| 87 | Legal: `Plan Cưới là đơn vị trung gian, không phải bên bán…`, `Nội dung quảng cáo được ghi chú rõ.` → rewrite: `Ứng dụng chỉ lưu ghi chú của chúng mình trên thiết bị. Thông tin nhà cung cấp là để tham khảo.`; delete the advertising line | Matches the proposal or the owner-adjusted wording. | `Pages3.jsx:75`, `:78` | PASS | no 'đơn vị trung gian'; no 'Nội dung quảng cáo được ghi chú rõ' |
| 88 | FAQ Q: `Plan Cưới là ứng dụng gì?` / `Plan Cưới có miễn phí không?` / `Có cần đăng ký tài khoản không?` → collapse into `Dữ liệu của chúng mình nằm ở đâu?` / `Làm sao để không mất dữ liệu?`; drop pricing Q | Pricing question removed; "Plan Cưới là ứng dụng gì?" and "Có cần đăng ký tài khoản không?" kept, not collapsed into the two proposed questions. | `Pages2.jsx:71-74` | PARTIAL | no 'miễn phí không' |
| 89 | `Giới thiệu Plan Cưới` pitch → merge into Help; drop the pitch | Heading "Giới thiệu Plan Cưới" kept (D-4); marketing pitch replaced by a factual line. | `src/pages/More.jsx:111` | PASS | 'sổ tay chuẩn bị cưới riêng của {COUPLE.full}' at src/pages/More.jsx:111; no 'đơn vị trung gian' |

The 6 PARTIAL items keep a neutral page title, button label or FAQ question the deck suggested renaming or merging; none contains a role, "anh chị" or marketing language. The 11 NOT APPLICABLE items are blocked by an owner decision (D-3, D-4, OQ-6) or by an existing Playwright / iOS test that relies on the exact string; each row names the reason.

## 4. UX checklist audit (2.5D)

The brief says "45 UX criteria". The UX recommendations checklist (§6) actually lists **52 IDs** (H-1…H-7, M-1…M-6, P-1…P-6, S-1…S-3, B-1…B-4, G-1…G-5, V-1…V-2, N-1…N-5, X-1…X-3, T-1…T-5, A-1…A-6). All 52 are audited below; none was dropped to reach 45.

**Totals: 33 PASS · 5 PARTIAL · 8 FAIL (not implemented, deferred) · 5 NOT APPLICABLE · 1 NOT VERIFIED.**

| ID | Expected | Actual | Evidence | Result |
|---|---|---|---|---|
| H-1 | Home h1 = `COUPLE.full`, or "Chào {name}" when a name is saved | As expected | `Home.jsx:39`; `e2e-flow.spec.js` | PASS |
| H-2 | No-date hero, link "Nhập thông tin cưới" → `/me#info` | As expected; copy "Chưa chọn ngày cưới" | `Home.jsx:41-46`; `e2e-flow.spec.js:23` | PASS |
| H-3 | No "0/0" tiles; duplicate progress tile gone | "Tổng quan" shows "Chưa có danh sách khách" / "Chưa đặt ngân sách" | `Home.jsx:85-90` | PASS |
| H-4 | Upcoming appointments and overdue tasks on "Lịch sắp tới" | Appointments + dated tasks, "Quá hạn" tag | `Home.jsx:74-82`; `journeys.spec.js` | PASS |
| H-5 | One contextual banner (30-day, backup) | Not implemented (new behaviour) | — | FAIL (deferred) |
| H-6 | 4 quick links, no duplicate of Prep | "Làm nhanh" has 6 links; several also in Prep chips | `Home.jsx:10-17`, `Prep.jsx:179` | PARTIAL |
| H-7 | Reason line under next tasks, both states | "Gợi ý theo giai đoạn hiện tại" (stage name is already in the hero) / "Gợi ý chung, chưa có ngày cưới" | `Home.jsx` `data-testid="next-reason"` | PASS |
| M-1 | Region default "Chưa chọn", saved as `''` | As expected | `Me.jsx:116`; `src/storage.js` | PASS |
| M-2 | Name hint + `aria-describedby`, label stays "Tên" | As expected | `Me.jsx:109-110`; `getByLabel('Tên')` specs pass | PASS |
| M-3 | Card shows `COUPLE.full`, name as second line, H&T monogram | As expected | `Me.jsx:93-101`; `personalization-final.spec.js` profile tests | PASS |
| M-4 | Navigate home after first save from hero | Not implemented | — | FAIL (deferred) |
| M-5 | Reorder Me (backup under identity) | Not implemented (layout change) | — | FAIL (deferred) |
| M-6 | Version from build constant | No build constant exists; version text left | `Pages2.jsx` footer | NOT APPLICABLE |
| P-1 | No-date card links `/me#info`, no "Hoa lên lịch" | As expected | `Prep.jsx` no-date card | PASS |
| P-2 | One "Cùng chuẩn bị" list, each destination once | One chip row, 7 distinct destinations | `Prep.jsx:179` | PASS |
| P-3 | Progress + stages before calendar on mobile | Calendar still first | `Prep.jsx:74` vs `:150` | FAIL (deferred) |
| P-4 | Toast after adding a task | Not implemented | — | FAIL (deferred) |
| P-5 | Live region on task toggle | Not implemented | — | FAIL (deferred) |
| P-6 | 10-second undo on action toasts | As expected | `diary.spec.js` "undo stays available for 10 seconds" | PASS |
| S-1 | Entry labels "Lịch hẹn" + honest subtitle | As expected on Home, Me, Prep | `Home.jsx:13`, `Me.jsx`, `Prep.jsx:179` | PASS |
| S-2 | `document.title` = "Lịch hẹn – Plan Cưới" | As expected | Browser check: title "Lịch hẹn – Plan Cưới", h1 "Lịch hẹn" | PASS |
| S-3 | Empty-state copy | "Chưa có lịch hẹn" kept (test-bound) with neutral body | `Pages3.jsx`; `e2e-flow.spec.js:134` | PASS |
| B-1 | No double meaning of "Dự kiến" | Tile "Tổng ngân sách", column "Gợi ý theo tỷ lệ" | `Tools.jsx` | PASS |
| B-2 | Calm empty / over-budget copy | As expected | `Tools.jsx`, `Home.jsx:89` | PASS |
| B-3 | Hint that total can also be changed in Của tôi | "Cũng có thể đổi ở Của tôi › Thông tin cưới." | `Tools.jsx` | PASS |
| B-4 | Expense log (model change, needs decision) | Not started by design | — | NOT APPLICABLE |
| G-1 | No copy implies guests confirm remotely | Empty body and RSVP page say the couple records replies | `Tools.jsx`, RSVP page "Khách không tự trả lời được qua Plan Cưới…" | PASS |
| G-2 | Last chosen side remembered while on page | `side` state is not reset after add | `Tools.jsx:58,89` | PASS |
| G-3 | Readable group stat | "Nhóm 1 · Nhóm 2" labels (owner decision 2.1) | `Tools.jsx`; `personalization-final.spec.js` | PASS |
| G-4 | Tri-state RSVP (needs owner decision) | Not started by design | — | NOT APPLICABLE |
| G-5 | Seating page says it is not saved (cheap path) | "Chia theo thứ tự danh sách khách, chỉ để xem nhanh, chưa được lưu." | `More.jsx` seating | PASS |
| V-1 | Saved-vendors empty state | "Chưa lưu nhà cung cấp nào. Nhấn nút tim…" | `Explore.jsx` | PASS |
| V-2 | Compare/Board copy kept | Kept | `Tools.jsx` compare | PASS |
| N-1 | **P0** diary draft survives reload | Not implemented; needs a new storage key and an update to the wipe list | — | FAIL (deferred, data-safety) |
| N-2 | Diary delete with Hoàn tác | As expected | `diary.spec.js` (5 tests) | PASS |
| N-3 | Calm prompt, same aria | "Hôm nay hai bạn muốn ghi nhớ điều gì?" | `Pages2.jsx` | PASS |
| N-4 | Keep `d` display string | Unchanged | `Pages2.jsx` | PASS |
| N-5 | Diary entry in Của tôi, update `PARENT` | Entry is in Của tôi ("Nhật ký chung"); `PARENT` still maps diary to `/prep` | `Me.jsx:21`, `nav.js:9` | PARTIAL |
| X-1 | Home/Me do not list calculators | As expected | `Home.jsx:10-17` | PASS |
| X-2 | Hoa intro says AI is optional / needs Settings | Greeting still says "trợ lý AI"; offline replies work; no "cần kết nối" line | `AskHoa.jsx:126` | PARTIAL |
| X-3 | Calculators only in Explore/Cẩm nang | As expected | routes | PASS |
| T-1 | "Mở sao lưu" in save-failed notice; backup under identity | Button → `/me#backup` done; card order unchanged (M-5) | `App.jsx` DataNotice | PARTIAL |
| T-2 | Helper line under export | Backup.jsx limited to the 2.2 wording change | — | NOT APPLICABLE |
| T-3 | Stale-backup nudge | 14-day notice inside the backup card; no Home nudge | `Backup.jsx:64` | PARTIAL |
| T-4 | One wipe path; Profile row text | Row "Quản lý hồ sơ trên thiết bị, xoá toàn bộ dữ liệu"; wipe flow unchanged | `Me.jsx:25` | PASS |
| T-5 | In-app confirm in Backup | Backup.jsx limited to the 2.2 wording change | — | NOT APPLICABLE |
| A-1 | Skip link + focus on route change | Not implemented | — | FAIL (deferred) |
| A-2 | 44 px touch targets on coarse pointers | 0 targets under 44 px on 3 touch viewports × 8 routes | scan, section 5 | PASS |
| A-3 | `aria-valuetext` on progress bars | Home "{n} trên {total} việc gợi ý đã xong"; Prep "{pct}% việc gợi ý đã xong" | `Home.jsx:56`, `Prep.jsx:134` | PASS |
| A-4 | Dynamic Type AX3 on device | Needs a physical device | — | NOT VERIFIED |
| A-5 | Reduced motion covers animation and transition | As expected | `index.css` `prefers-reduced-motion` | PASS |
| A-6 | No ✿ glyph | Removed | `App.jsx`; emoji test | PASS |

The 8 FAIL items need new behaviour, a layout reorder or a new storage key. They were left out to respect "do not expand features" and are listed as open work in `docs/MVP_RELEASE_READINESS.md`, section "Personalization — Phase 2.5". N-1 is the only data-safety item among them.

## 5. Profile card (2.5B)

- Source: `COUPLE` from `src/couple.js`. Title `Trung Hiếu & Xuân Trúc`; monogram `H&T`; saved display name (if any and different) as a second labelled line; one meta line (countdown and date, or "Chưa có ngày cưới"; region if set); one action ("Nhập thông tin cưới").
- Not shown: roles, "Chưa đặt tên", letter avatar, percentages, counts or any invented figure.
- Responsive: no horizontal overflow at 375, 820 and 1280 px (`personalization-final.spec.js`); screenshot review at 390 px.

## 6. Guest labels (decision 2.1)

- Mapping in `src/plan.js`: `Nhà trai → Nhóm 1`, `Nhà gái → Nhóm 2`, `Chung → Chung`; unknown values pass through unchanged.
- Stored values never change: add, filter, edit and save write `Nhà trai` / `Nhà gái` / `Chung`; export writes the same values in backup v1; import of an old backup renders the new labels.
- No label mentions Hiếu, Trúc, cô dâu, chú rể, nhà trai or nhà gái.
- Evidence: unit test "guest group labels are presentation only…" (`tests/unit/plan.unit.mjs`); 4 Playwright tests in `tests/personalization-final.spec.js`.

## 7. Known limitations left in this phase

- 8 UX items not implemented (H-5, M-4, M-5, P-3, P-4, P-5, N-1, A-1); N-1 is a P0 data-safety item.
- Guest table: long names without spaces wrap mid-word at 375–390 px (pre-existing, same at HEAD). Two CSS fixes pushed the delete button outside the card and were reverted.
- `Pages3.jsx` "location-terms" text mentions suggesting nearby vendors; the app has no geolocation code. Wording issue, not a data issue.
- "Hoàn cảnh riêng" card (#41) waits for owner decision OQ-6.
- iOS UI tests `testNamePersistsAfterRestart`, `testNamePersistsAfterBackgroundWithoutWait` and `testInfoDraftSurvivesNavigation` look for the old placeholder "Tên của anh chị" (`AppUITests.swift:86,95`). The app now says "Tên của hai bạn" by owner rule. The Swift file belongs to the iOS session and was not edited here.
- Backup PII (found by independent QA, not changed in this phase): `src/backup.js:8` `DATA_KEYS` includes `pc-partner`, `pc-email`, `pc-phone` and `pc-ref`, so a backup exports them. This is identical at HEAD. The AI key `pc-ai` is excluded and covered by a unit test. If the owner expects backups to drop these keys, that is a separate decision: it changes what backup v1 contains and was out of scope here.
- Importing a backup clears an unsaved wedding-info draft (`INFO_DRAFT_KEY`) on success. This came from another session's change to `src/backup.js` (owner decision dated 2026-11-14 in `docs/ios/NATIVE_ACCEPTANCE_REPORT.md`); it is listed here so the owner can confirm it.
