# Enhancement Roadmap

Order = suggested sequence. Complexity S/M/L. All items keep the current single-user, local-first architecture.

## Essential
| # | Change | Problem → Benefit | Pri | Cx | Depends on |
|---|---|---|---|---|---|
| 1 | Export/import of all data as a JSON file (Me page) | F-21: browser storage can be cleared → lose the whole plan. Backup/restore + move between devices. | P2 | S | none |
| 2 | Make "Xóa dữ liệu" delete only app keys, keep AI keys unless chosen | F-22: accidental key loss. | P3 | S | none |
| 3 | Add Vitest + a Playwright smoke test (port crawl script into repo) | F-19: no regression safety net. | P2 | M | dev deps |
| 4 | Promote each page's first heading to `<h1>`; label the remaining inputs | F-08/F-09: screen-reader navigation. | P3 | M | none |
| 5 | Min 44px touch targets on mobile (CSS only) | F-10. | P3 | S | none |
| 6 | Resize large images before sending to AI (canvas, max 1568px) | F-16: fewer provider errors, less memory. | P3 | S | none |
| 7 | Model-list verification button in Settings ("Thử kết nối") that calls the provider's cheap list endpoint | F-15: user sees if the key/model works before using a tool. | P2 | S | user's API key |

## Optional / product decisions
| # | Idea | Note |
|---|---|---|
| A | Real vendor data and category pages (F-12) | Needs a data source; do not invent listings. |
| B | Backend (e.g. Supabase) for invitations/RSVP/partner sharing (F-01) | Large; only if multi-user is wanted. |
| C | AI Studio multi-step wizards + local "kết quả" gallery (IndexedDB) | Learned from the real site; keeps results on device. Medium. |
| D | Route-level code splitting | Only worth it if bundle grows; current 122 kB gzip is fine. |
| E | Remove unused `src/assets`, `src/App.css` (F-20) | Trivial cleanup. |
