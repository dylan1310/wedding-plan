# iOS Risk Register

Date: 2026-11-13. L = likelihood, I = impact (H/M/L, author judgment, not quantified). Owner = agent role responsible; "Owner (human)" = product owner action. Related: IOS_ARCHITECTURE_DECISION.md.

| ID | Risk | L | I | Mitigation | Owner |
|---|---|---|---|---|---|
| R-01 | App Store Guideline 4.2 ("beyond a repackaged website") rejection of a WebView app; external TestFlight goes through beta app review | M | H | Add real native features (Share/Files export-import, Keychain, haptics, native shell); prefer internal testers; keep reviewer notes explaining functionality | A1 Architecture / Release agent |
| R-02 | Full Xcode >= 26 not installed; no simulator/SDK/signing, so nothing can be built or tested | H (current state) | H | Owner installs Xcode; meanwhile do only Xcode-free work (adapters, storage refactor, web tests) | Owner (human) |
| R-03 | Apple Developer Program membership unknown; no certificate, bundle ID, or App Store Connect record | M | H | Owner confirms/enrolls ($99/yr, verify current price); without it only local device/simulator work, no TestFlight | Owner (human) |
| R-04 | Synchronous `loadState` vs async native storage causes boot race or data loss | M | H | Hydrate-then-render, in-memory cache with write-through, failure flag, migration tests | Storage/Data agent |
| R-05 | WKWebView `localStorage` eviction or non-durable backup if used as primary store | M | H | Do not use as primary on iOS; use Preferences/Filesystem; periodic export reminder | Storage/Data agent |
| R-06 | Backup JSON drift between Web and iOS (format/schema change on one side) | L | H | Single shared core module; round-trip tests (Web export -> iOS import and reverse); version fields stay | Storage/Data agent + QA agent |
| R-07 | Keychain secrets need a third-party Capacitor plugin (supply-chain, maintenance) | M | M | Vet plugin source/maintenance; fallback is small custom Swift plugin; keys excluded from backup | Security/AI agent |
| R-08 | Client-side AI keys extractable by device owner; direct provider calls from WebView may hit CORS (Anthropic needs a browser-access header already used) | M | M | Accept for private single-user, document; test each provider from WKWebView; optional CapacitorHttp [U] | AI agent |
| R-09 | Web regressions while introducing `platform/` adapters (5 files use localStorage directly, 4 clipboard, 2 file inputs) | M | M | Adapters default to web impl; run Playwright suite after each step | Web/QA agent |
| R-10 | Mobile UX poor in a WebView (hover patterns, desktop layouts, safe-area, keyboard overlap) across ~100 routes | H | M | Mobile shell, device-class CSS, manual pass per page group on a real iPhone | UX agent |
| R-11 | Capacitor 8 / Xcode 26 coupling: toolchain upgrades force project updates | M | L | Pin versions (8.6.x), SPM default, upgrade deliberately | Release agent |
| R-12 | Node 25.9 is outside React Native's declared engines (`^22.13 || ^24.3 || >=26`); only relevant if fallback to RN is taken | L | L | Use Node 24 LTS for any RN spike | A1 Architecture |
| R-13 | Large JSON import (5 MB limit) or photos excluded from backup surprises user | L | M | Clear UI message; photos out of v1 JSON scope | UX agent |
| R-14 | Unfinished Web scope items (noted in prior draft, not re-verified) shipped into iOS | M | M | Confirm scope freeze before MVP cut | Product owner / PM agent |
| R-15 | Unverified assumptions in ADR (internal vs external TestFlight review rules, $99 price, WebView perf) turn out wrong | M | M | Verify each [U] item on developer.apple.com / on device before committing dates | A1 Architecture |
