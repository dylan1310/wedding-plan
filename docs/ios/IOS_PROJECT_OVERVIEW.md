# iOS Project Overview

| Checkpoint | Status | Evidence |
|---|---|---|
| C0 Discovery & architecture | **PASS** – ADR accepted (owner 'ok'); Xcode now installed | docs/ios/IOS_C0_REPORT.md |
| C1 iOS foundation | **PARTIAL** – builds, launches on iPhone 17 Simulator, native storage written; UI automation + restart test pending | docs/ios/IOS_C1_REPORT.md |
| C2–C7 | Not started | – |

Confirmed decisions: manual JSON transfer Web<->iOS; TestFlight distribution; private single-user; no backend. Documents: ARCHITECTURE_DECISION, RISK_REGISTER, UX_SPECIFICATION, DATA_ARCHITECTURE, C0_REPORT.

## C2 — Core application & mobile UX: PARTIAL
4 XCUITests pass on iPhone 17 Simulator, web regression 264/264, native export via Share sheet. Polish and import automation outstanding. See IOS_C2_REPORT.md.

## C3 — Data transfer hardening: PARTIAL
Nameless guests preserved, memory merged, interrupted-import marker, fixture-based unit tests (11/11). Web 264/264, iOS UI 4/4. See IOS_C3_REPORT.md.

## C4 — Native integration: PARTIAL
AI keys in iOS Keychain (verified on Simulator; plist free of key), camera/photo permission strings, iOS UI 5/5, unit 11/11, web 264/264. iOS tests need ad-hoc signing. See IOS_NATIVE_INTEGRATION_REPORT.md.
