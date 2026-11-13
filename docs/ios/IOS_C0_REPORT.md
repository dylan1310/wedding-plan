# C0 – Discovery and Architecture Report

**Status: PARTIAL.** Documents complete and consolidated; exit criteria need owner approval of the ADR, and the Apple environment is BLOCKED. No implementation was started. Nothing was built or run for iOS.

## Objective and scope
Audit repo, evaluate Capacitor / React Native / SwiftUI, define portable data architecture, identify Apple prerequisites, define MVP scope and risks.

## Agents involved
Lead (consolidation, verification of environment facts) · A1 architecture · A2 mobile UX · A4 data/storage. A3, A5, A6, A7 not engaged at C0 (no implementation yet).

## Files created (all under docs/ios/)
IOS_ARCHITECTURE_DECISION.md (A1) · IOS_RISK_REGISTER.md (A1) · IOS_UX_SPECIFICATION.md (A2) · IOS_DATA_ARCHITECTURE.md (A4) · IOS_PROJECT_OVERVIEW.md · this report. No source files modified in this checkpoint.

## Recommendation (from ADR, weights are A1's judgment – owner to confirm)
Capacitor 8 + existing React app, with a `platform/` adapter layer and a dedicated mobile shell. Weighted scores /100: Capacitor 79, SwiftUI 70, React Native/Expo 67. Measured: src/ = 2,487 JS/JSX lines, 86% DOM/router/CSS-bound UI; reuse Capacitor ≈ all, RN ≈ 14% (logic only), SwiftUI 0% as code. App.jsx has 100 `<Route>` elements (the "~114" figure is the Playwright route list incl. parameterised variants – verified count 100). Capacitor 8.6.2 needs Xcode 26+ (verified by A1). RN engines exclude Node 25.9 (verified by A1). Unverified (marked in ADR): $99 fee, internal-tester beta-review exemption, WebView performance.

## Verified environment (Lead)
Node 25.9 / npm 11.12; only Command Line Tools; no Xcode, no simctl, no iOS SDK, 0 signing identities; Apple Developer membership unknown; 63 GiB free.

## Key findings by area
- **Data:** BACKUP_VERSION stays 1; inner schemaVersion 2; v1 files stay importable. Gaps: `Pages3.jsx:143` `localStorage.clear()` (also deletes AI keys + undo snapshot) · interrupted import not detected · `migrateState` silently drops guests without a name · merge dedupes by exact JSON only, guests have no id, `memory` not merged · replace deletes keys absent in file · guest status/count/note/phone not implemented · 5 UI files bypass storage.js. Owner decision needed: pc-email, pc-phone, pc-ref, pc-partner are exported today.
- **UX:** theme picker is a no-op (no dark theme); no viewport-fit=cover / safe-area CSS; `window.confirm` for destructive actions; import/clear force full reload; blob-download export unreliable on iOS; RSVP boolean cannot express declined; small fixed font sizes; some stub controls. 44px targets and 390x844 Playwright already exist.
- **Risks (top 3):** Guideline 4.2 rejection of thin web wrapper at external TestFlight beta review · no Xcode / unknown Apple account blocks all build/sign/TestFlight work · sync `loadState` vs async native storage (boot-race data loss).

## Tests executed in C0
None for iOS. Earlier web baseline (previous phase): backup+journeys 36/36 PASS; full 264-suite not re-run this session.

## Exit criteria
| Criterion | Status |
|---|---|
| ADR written with alternatives, criteria, trade-offs, risks, implications | PASS (document exists; content produced by A1, spot-checked by Lead for route count, versions, environment) |
| ADR approved | **PENDING owner approval** |
| Architecture diagram | PASS (in ADR section 6) |
| Agent responsibilities/dependencies defined | PASS (ADR + this report) |
| No unresolved critical architecture decision | PARTIAL – weights, public-vs-private-tester path, exported personal keys, Xcode/Apple account unresolved |
| Apple environment | **BLOCKED** (no Xcode, no account info) |

## Owner decisions needed before C1
1. Approve Capacitor (or override) and confirm scoring weights.
2. Install Xcode 26+ with iOS runtime; confirm Apple Developer Program membership (needed for TestFlight; unknown today).
3. TestFlight audience: internal only (fewer review risks) vs external (beta review, 4.2 exposure).
4. Whether pc-email/pc-phone/pc-ref/pc-partner stay in backups.
5. MVP scope: A2's module list is a proposal, needs confirmation.
6. Sequence: finish pending web Option A items (RSVP status, quotes, photos, etc.) before or in parallel with iOS foundation?

## Recommendation for next checkpoint
Do not start C1 until 1–3 are answered. Web-only prep that needs no Xcode and no further decision: route all storage through storage.js (fix the 5 bypassing files and `localStorage.clear()`), add the async-ready storage adapter seam, import atomicity/interruption detection, with the full Playwright suite as regression gate.
