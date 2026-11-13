# Backend Architecture Decision (assessment only — nothing built)

Status: **DECISION REQUIRED from the product owner.** No backend code, server, database, or deployment was created. This document is a recommendation, not completed work.

## 1. Current state (verified from code)
- Pure client app (Vite + React). All data lives in the browser's `localStorage` (`plancuoi-state-v1`, `pc-*` keys). No server, no accounts, no network calls except optional direct AI calls using the user's own key.
- Features that *imply* more than one user or a server, but are local-only today: partner invite code (`pc-partner`, random local string), RSVP page (adds a guest to the local list), invitation sharing (`/invitation/:id/...`), community, quotes/enquiries (`/quote`), mailbox (`/mail`), referral, business account, couple vote/diary, login/register pages (`Auth`), notifications inbox (always empty).
- Data-loss risk: clearing browser data deletes everything. Mitigated since this work by JSON export/import with preview, merge/replace, undo, and a 14-day backup reminder (see DATA_PROTECTION_IMPLEMENTATION_REPORT.md).

## 2. Option A — Private single-user app (recommended unless sharing is a real need)
What it is: keep it client-only. Treat it as a personal tool for one person/couple on one browser.

Work needed:
1. Keep and extend backup (done: export/import/undo). Optional: automatic periodic download reminder (done as a banner), File System Access API auto-save (Chromium only).
2. Document clearly in the UI/README that data is local to this browser/profile.
3. Relabel or disable features that imply other users: partner code ("saved on this device only, does not connect to another device"), RSVP link ("manual entry only"), quotes/mail/community/business/referral/auth (hide from navigation or mark "not available in personal mode").
4. Optional: PWA/offline install; host as static files (any static host) or just run locally.

| | |
|---|---|
| Advantages | Zero hosting cost, no accounts, no server security surface, nothing to breach, works offline, already implemented |
| Limitations | No sync across devices; partner cannot edit simultaneously (workaround: hand over a JSON file); no real RSVP collection from guests; no real messaging |
| Complexity | Low (days) |
| Dependencies | None new |
| Risks | Data loss if user never exports; plaintext AI key in localStorage (acceptable for one private user on a trusted device) |
| Sequence | 1) relabel features, 2) README/local-only notice, 3) optional PWA, 4) done |

## 3. Option B — Multi-user product
What it is: server-backed accounts, shared data between partners, guest-facing RSVP, messaging.

Architecture sketch (proposal, not decided):
- **Auth**: email+password or magic link with a managed provider (e.g. Supabase Auth / Firebase Auth / Auth0), httpOnly session cookies, password reset, rate limiting.
- **Data model** (relational): `users`, `weddings` (owner, date, region, budget), `wedding_members` (user, role: owner/partner/viewer), `guests` (wedding, name, side, rsvp_status, contact), `tasks` (wedding, title, date, done), `budget_items` (wedding, category, planned, spent), `favorites`, `invitations` (wedding, template, public_slug, content JSON), `rsvp_responses` (invitation, guest, answer, headcount, message, created_at), `notifications`, `messages` (thread, sender, body), `audit_log`.
- **API**: REST or tRPC over HTTPS; resource routes per table; public unauthenticated endpoints limited to `GET /invitations/:slug` and `POST /invitations/:slug/rsvp` (rate limited, CAPTCHA, input validation).
- **Sync**: server is source of truth; client keeps an offline cache; optimistic updates with per-record `updated_at`/version and last-write-wins (or field-level merge) conflict handling. Realtime for partner collaboration via websocket/SSE or the provider's realtime feature.
- **AI**: move provider keys server-side behind a proxy endpoint (removes the plaintext-key-in-browser risk; add per-user quotas).
- **Messaging/email**: transactional email provider for invitations and notifications; opt-in/opt-out and unsubscribe handling.
- **Security & privacy**: row-level authorization per wedding, OWASP review, secrets in env not code, backups, PII retention/deletion policy (guest names and contacts are personal data of third parties), cookie/consent handling, audit log.
- **Migration**: import the existing JSON backup into a new account (reuse `parseBackup`), one-time, with preview; keep export for portability.
- **Hosting**: static front end on a CDN + managed backend (Supabase/Firebase) is the lowest-ops path; custom Node + Postgres is more flexible but needs ops.

| | |
|---|---|
| Advantages | Cross-device sync, real partner collaboration, real RSVP collection, notifications/email, safe AI key handling |
| Limitations | Ongoing cost and operations, privacy/legal obligations, account recovery support |
| Complexity | High (weeks to months for auth + sync + RSVP + messaging + security review) |
| Dependencies | Auth provider, database host, email provider, domain/TLS, monitoring |
| Risks | Security incidents, personal-data compliance, sync conflicts, abuse of public RSVP endpoint, scope creep |
| Sequence | 1) decide scope, 2) auth + data model, 3) migrate guests/tasks/budget with sync, 4) partner sharing, 5) public RSVP, 6) email/notifications, 7) AI proxy, 8) security review, 9) migration tool, 10) launch |

## 4. Recommendation
Choose **Option A** unless the product owner confirms a need for real partner sync or guest RSVP collection. The project was stated to be personal and non-commercial, which fits A. Option B should start only with explicit approval, a chosen hosting/auth provider, and an agreed privacy approach for guest data.

## 5. Decisions needed from the product owner
1. Single user on one device (A) or multiple users/devices (B)?
2. If B: partner sync, guest RSVP, email/messaging — which are required for v1?
3. If B: preferred hosting/auth provider and budget?
4. If A: relabel vs. hide the multi-user-implying features?
