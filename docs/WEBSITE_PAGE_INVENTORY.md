# Page Inventory

Source: CDP crawl after fixes, 1440×900 row of a 4-viewport run (96 URLs × 4). Role: single local user (no auth/roles exist). Dependencies: localStorage store (`plancuoi-state-v1`); AI pages optionally call OpenAI/Gemini/Anthropic with the user's key.

"Passed (automated)" = renders, no runtime error, no horizontal overflow at 4 viewports, has main landmark + title, one h1, controls named. Business behaviour is NOT implied. The 9 category pages (/hanbok, /suit, …) and 12 SEO landing pages were crawled only in the first (pre-fix) pass: they rendered with no errors/overflow; the post-fix re-run of those 21 URLs did not finish (see verification report), so their a11y status is UNVERIFIED after fixes.

| Route | Module | Title | Audit status |
|---|---|---|---|
| `/` | Content/Legal/Help | Chưa định ngày cưới – Plan Cưới | Issues: 1 unnamed ctl, 1 unlabeled input |
| `/account-deletion` | Content/Legal/Help | Xoá tài khoản và dữ liệu – Plan Cưới | Issues: 0 h1 |
| `/ai` | AI | 👤 Về anh chị – Plan Cưới | Issues: 0 h1, 1 unnamed ctl, 1 unlabeled input |
| `/ai-planner` | AI | 👤 Về anh chị – Plan Cưới | Issues: 0 h1, 1 unnamed ctl, 1 unlabeled input |
| `/ai-studio` | AI | AI Studio – Plan Cưới | Passed (automated) |
| `/ai-studio/dress-tour` | AI | 👗 Thử váy cưới AI – Plan Cưới | Issues: 0 h1 |
| `/auth` | Account | Đăng nhập – Plan Cưới | Issues: 0 h1 |
| `/blog` | Content/Legal/Help | Cẩm nang cưới – Plan Cưới | Passed (automated) |
| `/blog/le-dam-ngo-can-chuan-bi-gi` | Content/Legal/Help | Lễ dạm ngõ cần chuẩn bị gì – Plan Cưới | Passed (automated) |
| `/board` | Planning | Chưa có nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/budget` | Planning | Ngân sách cưới – Plan Cưới | Issues: 0 h1, 10 unlabeled input |
| `/business` | Account | Đăng ký làm nhà cung cấp cưới – Plan Cưới | Issues: 0 h1 |
| `/cam-nang` | Content/Legal/Help | Cẩm nang cưới – Plan Cưới | Passed (automated) |
| `/chinh-sach-bien-tap` | Content/Legal/Help | Chính sách biên tập – Plan Cưới | Issues: 0 h1 |
| `/community` | Community/Social | Cộng đồng – Plan Cưới | Issues: 1 unlabeled input |
| `/community/1` | Community/Social | Không tìm thấy bài viết – Plan Cưới | Issues: 0 h1 |
| `/community/1/edit` | Community/Social | Không tìm thấy bài viết – Plan Cưới | Issues: 0 h1 |
| `/community/bookmarks` | Community/Social | Chưa lưu bài nào – Plan Cưới | Issues: 0 h1 |
| `/community/notifications` | Community/Social | Chưa có thông báo – Plan Cưới | Issues: 0 h1 |
| `/community/write` | Community/Social | Plan Cưới | Issues: 0 h1 |
| `/compare` | Planning | So sánh nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/contact` | Content/Legal/Help | Gửi câu hỏi cho bộ phận hỗ trợ – Plan Cưới | Issues: 0 h1 |
| `/couple-diary` | Community/Social | Chưa có nhật ký – Plan Cưới | Issues: 0 h1, 1 unlabeled input |
| `/couple-vote` | Community/Social | Tạo chủ đề mới – Plan Cưới | Issues: 0 h1, 3 unlabeled input |
| `/coupons` | Account | Chưa có mã giảm giá nào – Plan Cưới | Issues: 0 h1 |
| `/deals` | Marketplace | Plan Cưới | Issues: 0 h1 |
| `/deals/1` | Marketplace | Combo chụp ảnh + váy cưới – Plan Cưới | Issues: 0 h1 |
| `/diary` | Community/Social | Chưa có nhật ký – Plan Cưới | Issues: 0 h1, 1 unlabeled input |
| `/documents` | Planning | Tài liệu chuẩn bị cưới – Plan Cưới | Passed (automated) |
| `/event/1` | Account | Sự kiện – Plan Cưới | Passed (automated) |
| `/events` | Account | Sự kiện – Plan Cưới | Passed (automated) |
| `/explore` | Marketplace | Khám phá – Plan Cưới | Issues: 18 unnamed ctl |
| `/faq` | Content/Legal/Help | Câu hỏi thường gặp – Plan Cưới | Passed (automated) |
| `/favorites` | Marketplace | Chưa có mục yêu thích – Plan Cưới | Issues: 0 h1 |
| `/gallery` | Community/Social | Thư viện ý tưởng – Plan Cưới | Passed (automated) |
| `/gioi-thieu` | Content/Legal/Help | Giới thiệu Plan Cưới – Plan Cưới | Passed (automated) |
| `/guests` | Planning | Danh sách khách – Plan Cưới | Issues: 0 h1, 1 unnamed ctl, 2 unlabeled input |
| `/guests/seating` | Planning | Sơ đồ bàn tiệc – Plan Cưới | Passed (automated) |
| `/help` | Content/Legal/Help | Hướng dẫn sử dụng – Plan Cưới | Passed (automated) |
| `/help/1` | Content/Legal/Help | Không tìm thấy – Plan Cưới | Issues: 0 h1 |
| `/hoa` | AI | 👤 Về anh chị – Plan Cưới | Issues: 0 h1, 1 unnamed ctl, 1 unlabeled input |
| `/i/le-dam-ngo-can-chuan-bi-gi` | Invitations | Thiệp cưới online – Plan Cưới | Passed (automated) |
| `/i2/le-dam-ngo-can-chuan-bi-gi` | Invitations | Thiệp cưới online – Plan Cưới | Passed (automated) |
| `/invitation/1/edit` | Invitations | Không tìm thấy thiệp – Plan Cưới | Issues: 0 h1 |
| `/invitation/1/mobile` | Invitations | Không tìm thấy thiệp – Plan Cưới | Issues: empty/unknown-id state, 0 h1 |
| `/invitation/1/photos` | Invitations | Không tìm thấy thiệp – Plan Cưới | Issues: empty/unknown-id state, 0 h1 |
| `/invitation/1/rsvp` | Invitations | Plan Cưới | Issues: 0 h1, 1 unlabeled input |
| `/invitation/market` | Invitations | Thiệp cưới online – Plan Cưới | Passed (automated) |
| `/invitation/my` | Invitations | Thiệp cưới online – Plan Cưới | Passed (automated) |
| `/invitation/new` | Invitations | Thiệp cưới online – Plan Cưới | Passed (automated) |
| `/join` | Account | Đăng nhập – Plan Cưới | Issues: 0 h1 |
| `/kim-lau` | Content/Legal/Help | Kim Lâu là gì? Tính tuổi Kim Lâu khi cưới hỏi – Plan Cưới | Passed (automated) |
| `/location-terms` | Content/Legal/Help | Điều khoản dịch vụ dựa trên vị trí – Plan Cưới | Issues: 0 h1 |
| `/magazine` | Community/Social | Tạp chí cưới – Plan Cưới | Passed (automated) |
| `/mail` | Account | Soạn thư cho nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/me` | Account | Của tôi – Plan Cưới | Issues: 1 unlabeled input |
| `/merge-game` | Community/Social | Plan Cưới | Issues: 0 h1 |
| `/my-inquiries` | Planning | Bảng nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/my-schedule` | Planning | Thêm lịch hẹn (xem váy, thử món, chụp ảnh...) – Plan Cưới | Issues: 0 h1 |
| `/mypage` | Account | Của tôi – Plan Cưới | Issues: 1 unlabeled input |
| `/notifications` | Account | Plan Cưới | Issues: 0 h1 |
| `/notifications/inbox` | Account | Chưa có thông báo – Plan Cưới | Issues: 0 h1 |
| `/points` | Account | 0 điểm – Plan Cưới | Passed (automated) |
| `/prep` | Planning | Tháng 11/2026 – Plan Cưới | Issues: 0 h1, 3 unnamed ctl, 1 unlabeled input |
| `/privacy` | Content/Legal/Help | Chính sách bảo mật – Plan Cưới | Issues: 0 h1 |
| `/product/1` | Marketplace | White Palace Phạm Văn Đồng – Plan Cưới | Passed (automated) |
| `/profile` | Account | Plan Cưới | Issues: 0 h1 |
| `/quote` | Planning | Bảng nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/quote/1` | Planning | Bảng nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/quote/1/thread/1` | Planning | Bảng nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/quote/new` | Planning | Bảng nhà cung cấp – Plan Cưới | Issues: 0 h1 |
| `/referral` | Account | Mời bạn bè - mỗi người được 1.000 điểm – Plan Cưới | Issues: 0 h1 |
| `/schedule` | Planning | Thêm lịch hẹn (xem váy, thử món, chụp ảnh...) – Plan Cưới | Issues: 0 h1 |
| `/search/tag/abc` | Marketplace | Chưa có nội dung cho #abc – Plan Cưới | Issues: 0 h1 |
| `/settings` | Account | Giao diện – Plan Cưới | Issues: 0 h1 |
| `/settings/blocked` | Account | Chưa chặn ai – Plan Cưới | Issues: 0 h1 |
| `/shop` | Marketplace | Cửa hàng – Plan Cưới | Passed (automated) |
| `/store` | Marketplace | Cửa hàng – Plan Cưới | Passed (automated) |
| `/studio/1` | Marketplace | White Palace Phạm Văn Đồng – Plan Cưới | Passed (automated) |
| `/studios` | Marketplace | Khám phá – Plan Cưới | Issues: 18 unnamed ctl |
| `/support` | Content/Legal/Help | Gửi câu hỏi cho bộ phận hỗ trợ – Plan Cưới | Issues: 0 h1 |
| `/taste` | Community/Social | Phong cách tiệc? – Plan Cưới | Issues: 0 h1 |
| `/terms` | Content/Legal/Help | Điều khoản sử dụng – Plan Cưới | Issues: 0 h1 |
| `/thiep-cuoi` | Invitations | Thiệp cưới online – Plan Cưới | Passed (automated) |
| `/tips` | Content/Legal/Help | Mẹo và hướng dẫn chuẩn bị cưới – Plan Cưới | Passed (automated) |
| `/tutorial` | Content/Legal/Help | Plan Cưới | Issues: 0 h1 |
| `/vendor/1` | Marketplace | White Palace Phạm Văn Đồng – Plan Cưới | Passed (automated) |
| `/vendors/studio` | Marketplace | Khám phá – Plan Cưới | Issues: 18 unnamed ctl |
| `/venue/1` | Marketplace | White Palace Phạm Văn Đồng – Plan Cưới | Passed (automated) |
| `/venues` | Marketplace | Khám phá – Plan Cưới | Issues: 18 unnamed ctl |
| `/vote` | Community/Social | Tạo chủ đề mới – Plan Cưới | Issues: 0 h1, 3 unlabeled input |
| `/wrapped` | Community/Social | Plan Cưới | Issues: 0 h1 |
| `/xem-tuoi-vo-chong` | Content/Legal/Help | Xem tuổi vợ chồng có hợp nhau không – Plan Cưới | Passed (automated) |
| `/beta` | Content/Legal/Help | Bản thử nghiệm – Plan Cưới | Passed (automated) |
| `/hanbok` | Marketplace | Hanbok – Plan Cưới | Issues: 0 h1 |
| `/zzz-not-found` | Content/Legal/Help | Rất tiếc, không tìm thấy trang này – Plan Cưới | Issues: 0 h1 |

Totals: 96 URLs · 30 pass every automated check · 66 with issues (mostly missing h1 — F-09).
