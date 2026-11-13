# UI/UX Enhancement Report

| Area | Before | After | Status |
|---|---|---|---|
| Pages without visible h1 | 58 of 96 | 0 of 114 (exactly one per route, automated) | VERIFIED |
| Mobile horizontal overflow (390px) | 114 routes (top bar 549px) + inline grids | 0 of 114 | VERIFIED |
| Interactive targets under 44px on mobile (measured at 390px) | 670 (audit #1) | 23 across 114 routes | PARTIALLY_FIXED |
| Unnamed buttons / unlabeled inputs | many | 0 on 114 routes (heuristic) | VERIFIED |
| Category pages (hanbok, suit, jewelry, honeymoon, appliances, honeymoon-gifts, invitation-venues, influencers) | "Danh sách đang được cập nhật" placeholder | Structured guidance (what it is, what to weigh, what to ask a vendor, links to budget/prep/Hỏi Hoa). **No vendor names, prices or ratings were invented.** The pages say plainly that no vendor list exists | FIXED |
| Header bell / heart | dead / wrong target | go to /notifications and /favorites | VERIFIED |
| Favorites | silently capped at 3 | uncapped (compare still max 3) | FIXED |

## Remaining small targets (23)
Mostly 24px checkboxes (meets WCAG 2.2 minimum of 24px, below the 44px guideline) and inline text links/buttons such as "Xem tất cả", "Xem lịch", "Gửi nhu cầu" (37px), "Nhập ngay ›".

## Not done (honest)
- `/store` still uses its own page; landing/SEO/blog texts (F-13) and `/invitation/:id/mobile|photos` (F-11) are unchanged: OPEN.
- Reusable component extraction was limited to shared `Back`/`Card`/`Empty`/`List` patterns and CSS classes (`.ptitle`, `.crumb-h1`); no design-system overhaul.
- No visual regression, no colour-contrast audit, no keyboard-only pass.
