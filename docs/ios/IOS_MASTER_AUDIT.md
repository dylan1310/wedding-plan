# Wedding Plan — Master Audit (Stage 0)

Date: 2026-11-13 · Scope: whole repository (web + iOS shell) · Mode: read-only audit + baseline test run. No source files changed in Stage 0.

Inputs: independent audits A1+A5 (architecture/data) and A2 (design/skills). The lead re-checked every P1 finding against source (marked **verified**). Existing reports were treated as claims to check, not as evidence.

---

## 1. Executive summary

The app builds and every automated suite passes, apart from one known iOS flake. Data handling still has real defects that would hurt a user:

- **"Xoá vĩnh viễn" does not fully wipe.** The undo snapshot (which holds the full plan, email and phone) survives, and the Backup page still offers "Hoàn tác".
- **Native export always claims success.** The app shows a success message even when the share sheet failed or was cancelled.
- **The Seating page shows blank guest names.**

Many routes pretend that services exist: login, Gmail, business contact, push notifications and referrals. A private, single-user app has none of these. Design-wise the app is consistent but generic: one red does every job, about 100 emoji serve as icons, there is no focus styling and no motion system. None of the five requested design skills is installed, and two of them have no verifiable official source.

**Gate: PASS** (audit complete, baseline recorded). Stage 1 may start.

## 2. Actual project configuration (read from source)

| Item | Value | Evidence |
|---|---|---|
| Bundle ID (app) | `com.weddingplan.app` | `ios/App/App.xcodeproj/project.pbxproj` PRODUCT_BUNDLE_IDENTIFIER |
| Bundle ID (UI tests) | `com.weddingplan.app.UITests` | same file |
| Marketing version / build | 1.0 / 1 | pbxproj |
| Other version strings | `package.json` 0.0.0; Me page hard-codes "2.2.0" | `src/pages/Me.jsx:125` |
| Deployment target | iOS 15.0, iPhone + iPad | pbxproj |
| Signing | Automatic, **no DEVELOPMENT_TEAM**, no entitlements, no `PrivacyInfo.xcprivacy` | pbxproj, ios/App/App |
| Capacitor | core 8.6.2; plugins App, Filesystem, Haptics, Keyboard, Preferences, Share, StatusBar, SecureStorage 0.14.0 | `ios/App/CapApp-SPM/Package.swift` |
| Icon / splash | Look like Capacitor defaults (one 512 px icon, 3 identical splash PNGs); not hash-confirmed | `Assets.xcassets` |
| Web bundle | one main chunk, 425.8 kB (gzip 130.1 kB) | `vite build` |
| Version control | **Not a git repository**, so there is no history or rollback point | — |
| Apple account | Free Apple ID only, so TestFlight is **BLOCKED** | owner |

## 3. Checkpoint status (before this roadmap)

| Checkpoint | Previous claim | Audit result |
|---|---|---|
| C1 Capacitor shell | Done | Holds. Builds and runs on Simulator. |
| C2 Native storage + UI tests | PARTIAL | Holds. One flaky UI test (see §5). |
| C3 Backup integrity | PARTIAL | Overstated: the wipe under-deletes; the merge duplicates edited guests. |
| C4 Native integration (Share, Keychain) | PARTIAL | Overstated: export success is not checked, and the Keychain test cannot tell Keychain apart from the fallback. |
| Real device | Not run | Unchanged |
| TestFlight | — | BLOCKED (no paid membership) |

## 4. Test baseline (run 2026-11-13)

| Suite | Command | Result |
|---|---|---|
| Lint | `npx oxlint src` | 0 errors, **13 warnings** (corrected in Priority 0: the first audit read only the last 3 lines of output and reported 3. Re-checked on a `git archive HEAD` copy of baseline `231480a`: 13 warnings, 0 errors. Examples: impure `Date` at render in Calc.jsx and Pages2.jsx, mixed exports in Pages3.jsx) |
| Unit | `npm run test:unit` | **12/12 pass** |
| Web build | `npx vite build` | OK |
| Playwright (desktop + mobile, smoke + journeys) | `npx playwright test` | **265/265 pass** (2.6 min) |
| iOS XCUITest (ad-hoc signed, iPhone 17 Sim, iOS 27.2) | `xcodebuild test … CODE_SIGN_IDENTITY=-` ×3 | Run 1: 6/6 · **Run 2: 5/6** · Run 3: 6/6 |

The run-2 failure was `testApiKeySurvivesRestartViaKeychain` ("Chưa vào được trang Cài đặt"). Diagnostic screenshot `settings-missing-1794581105.png`: after scrolling, the settings row sat under the fixed tab bar, so the tap landed on "Khám phá". This is a test flake, not an app defect.

## 5. Verified defects

### P1

| # | Defect | Evidence | Failure scenario |
|---|---|---|---|
| D1 | Permanent delete leaves the undo snapshot and other side keys behind | `src/backup.js:123` removes only `DATA_KEYS`. `pc-backup-prev`, `pc-migrate-prev`, `pc-corrupt-last` and `pc-last-export` survive, and WebView localStorage is never cleared. **verified** | User deletes everything → Backup page → "Hoàn tác" restores the "deleted" plan, email and phone. |
| D2 | Native export reports success regardless of outcome | `src/backup.js:28` runs fire-and-forget with `.catch(()=>{})`; `src/pages/Backup.jsx:47` always shows "Đã xuất tệp sao lưu." The cache file with all personal data is never deleted. **verified** | Share fails or is cancelled, the user believes a backup exists, and data is lost later. |
| D3 | Seating page renders blank names | `src/pages/More.jsx:151` uses `g.name`, but guests are `{n, side, ok}` (`src/pages/Tools.jsx:33`). **verified** | Every table lists empty rows. |
| D4 | Silent split-brain when native storage init fails | `src/storage.js` catch falls back to WebView localStorage; `main.jsx` ignores the result; no timeout. | A session's edits go to localStorage; the next healthy launch reads Preferences, so those edits vanish. A hung bridge gives a blank screen. |
| D5 | Unguarded `JSON.parse` on imported keys; no ErrorBoundary | `src/pages/Pages3.jsx:68,81`; no `ErrorBoundary` in src. **verified** | A backup with a malformed `pc-notif` or `pc-blocked` crashes those routes to a white screen. |
| D6 | Fake-service features | `/auth`, `/join`, `/mail` ("via Gmail"), `/business/*`, `/contact`, `/support` ("sent", nothing sent), `/notifications` (no push), `/referral` (`capacitor://localhost` link on iOS), points/shop/coupons, partner code (Me.jsx). Privacy copy says "trình duyệt/localStorage" on iOS and does not describe the AI data flow. | Misleads the user about what happens to their data. |

### P2 (selected)

- `nativeWriteFailed` stays set and is never reset. Keychain writes are not tracked by `flushStorage`. The AI key is written to the Keychain on every keystroke.
- `applyBackup` rollback cannot trigger on native because writes are optimistic. There is no flush before reload.
- Merge de-duplicates by identical JSON. Guests have no ids and are edited by array index, so an edited guest is duplicated after merge.
- `pc-email`, `pc-phone`, `pc-ref` and `pc-partner` are exported (owner decision pending).
- A corrupt state is overwritten on mount. There is only one `pc-corrupt-last` slot, and no UI restores it.
- Every `set()` re-serialises the whole state, including unbounded AI chat history.
- AskHoa: `chat.slice(0,-2)` races when a second message is sent during an await.
- The event popup appears every launch, and "Ẩn trong hôm nay / 1 tuần" persists only in sessionStorage. The popup has no dialog role, focus trap or Esc handling.
- Me page shows "Báo giá 0" while `s.quotes` has entries; the version is hard-coded as 2.2.0.
- About 110 routes, many of them `Stub` pages or duplicates (/venues vs /studios, /ai vs /ai-planner). `/blog/:slug` holds placeholder text.
- Latent: the first-run copy from WebView localStorage can resurrect data once D1 is fixed, and it copies a plaintext `pc-ai` into UserDefaults before the Keychain migration runs.

## 6. False or overstated claims in earlier reports

- "Xoá vĩnh viễn removes all data": false (D1).
- `IOS_PROJECT_OVERVIEW.md` says "iOS UI 5/5" (there are now 6 tests) and "C2–C7 Not started" (C2–C4 are described below it).
- "Export via Share sheet verified": only checks that some sheet-like element appears.
- Keychain persistence test: it cannot tell Keychain storage from the silent Preferences fallback. C4 already admits this; it was confirmed manually via plist inspection only.
- `testNavigateBetweenTabs` cannot fail meaningfully, because the tab label text equals the page heading.

## 7. Security and privacy

- **AI keys:** no leak found. Keys travel only in request headers, never in URLs. There is no `console.*` in src, keys are excluded from backups (`pc-ai` is not in `DATA_KEYS`), and they are masked in the UI. On native they are stored in the Keychain.
- **Residual risks:**
  - The Keychain silently falls back to plaintext Preferences.
  - The first-run copy window can place a plaintext key in UserDefaults.
  - There is no Content-Security-Policy.
  - The export cache file holds personal data and is never removed.
- No secrets are in the repository. Tests use only `TESTKEY-not-real-*`.

## 8. Design system and skills status

The current design (detail in A2 audit):

- One red (#d6243f) is used for every role, and there are no semantic tokens.
- 206 inline `style={{}}` blocks; about 100 emoji used as icons (Pages3, More, Pages2 and Misc import no lucide).
- 10 radii and 18 font sizes.
- No `:focus-visible`; several inputs set `outline:0`.
- Muted text is about 4.3:1 against the background (estimate, to be measured in Stage 8).
- Three stacked navigation layers.
- No animation exists, so missing reduced-motion handling is not a bug yet.
- The font is loaded from Google Fonts with a render-blocking link, which is a risk offline on iOS.
- `src/App.css` is unused.

Requested skills:

| Skill | Installed | Official source | Status |
|---|---|---|---|
| impeccable | No | github.com/pbakaus/impeccable (owner-given, Apache-2.0) | Usable after owner approves install. `npx impeccable install` runs code and adds auto-run hooks; prefer the plugin or a manual copy without hooks. |
| scroll-craft | No | github.com/nateherkai/scroll-craft (owner-given, MIT) | Fits only invitation/showcase pages. Needs ffmpeg and Playwright; has an optional paid API. Author tested only on Windows. |
| gsap | No | github.com/greensock/gsap-skills (GreenSock org) | Low risk. Adding the `gsap` npm dependency needs owner approval. |
| hallmark | No | **No verified official source** (several same-name repos) | BLOCKED until the owner names the repo. |
| taste | No | **No verified official source** (Leonxlnx/taste-skill plus forks) | BLOCKED until the owner confirms the repo. |

No skill will be claimed as used unless it is installed and inspected.

## 9. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| No git, so no rollback point | High: a bad edit cannot be reverted | Owner approval to `git init` (local only, no push), or file snapshots in scratchpad before each stage |
| Data loss from D1, D2 or D4 | High | Stage 2/3 fixes with tests first |
| Not tested on a real device | Medium: Keychain, Share and Files behaviour may differ | Owner runs the manual checklist (Stage 9) |
| Flaky UI test hides regressions | Medium | Stage 1: accessibility identifiers, a hittable-above-tab-bar check |
| Skills unavailable | Medium: Stage 4 is weaker | Owner decides on install; otherwise proceed without them, labelled as such |
| Removing fake features changes the product | Medium | Owner approves the removal list (Stage 7) |

## 10. Decisions needed from the owner

1. Can I run `git init` locally as a rollback point? (No remote, no push.)
2. Skills: approve installing impeccable, gsap-skills and scroll-craft? Which repos are the real `hallmark` and `taste`?
3. Can I add the `gsap` npm dependency (invitation/showcase pages only)?
4. Should `pc-email`, `pc-phone`, `pc-ref` and `pc-partner` stay in backups?
5. Remove or relabel the fake-service routes (D6)?
6. Self-host the Be Vietnam Pro font (removes the Google Fonts request)?

**Answers (2026-11-13):**

1. `git init` approved, local commits only (baseline `231480a`).
2. Skills: the answer was contradictory (all three selected *and* "install nothing"), so I will re-ask before Stage 4.
3. Not answered yet.
4. Drop `pc-email`, `pc-phone`, `pc-ref` and `pc-partner` from exports. Old files must still import.
5. Hide the fake routes from navigation, keep the code, and make the copy honest.
6. Not answered yet.

## 11. Execution order

1. **Stage 1:**
   - Deterministic accessibility IDs and a fix for the tab-bar mis-tap flake.
   - A stronger export assertion.
   - An events popup that respects "Ẩn" (persisted) and gets dialog semantics.
   - Status bar; icon and splash (placeholder art until the owner supplies a design).
   - A first-launch migration test.
2. **Stage 2:**
   - D1 full wipe (including snapshots and WebView localStorage).
   - D2 export result handling plus cache-file cleanup.
   - D3 Seating.
   - Stable guest IDs and ID-based merge.
   - Cross-platform round-trip tests.
3. **Stage 3:**
   - D4 init-failure notice and timeout.
   - D5 guarded parse plus ErrorBoundary.
   - Write tracking, flush and reset of `nativeWriteFailed`.
   - Keychain-fallback warning; debounced key save.
4. **Stage 4:** design system document plus tokens (skills per the owner decision).
5. **Stage 5:** web visual/UX: tokens adopted, emoji → lucide, focus ring, single header.
6. **Stage 6:** iOS polish: safe areas, haptics, keyboard, status bar.
7. **Stage 7:** product completeness: fake features (per decision), Me stats, version string, privacy copy.
8. **Stage 8:** visual, accessibility and performance audit with measured contrast.
9. **Stage 9:** release readiness: PrivacyInfo, team, manual device checklist. TestFlight stays BLOCKED.

## 12. Evidence locations

- A1+A5 full audit: `scratchpad/audit-A1-A5.md` (session scratchpad, not in repo).
- A2 full audit: `scratchpad/audit-A2.md`.
- Playwright log: `scratchpad/pw-baseline.log`.
- iOS flake screenshot: `scratchpad/snap/settings-missing-1794581105.png`.

## 13. Master progress table

| Stage | Name | Status | Gate |
|---|---|---|---|
| 0 | Repository audit | Done | **PASS** |
| 1 | C1/C2 closure (IDs, popup, icon, status bar) | Not started | — |
| 2 | C3 data integrity | Not started | — |
| 3 | Storage hardening | Not started | — |
| 4 | Design system | Not started | Skills partly BLOCKED |
| 5 | Web visual/UX | Not started | — |
| 6 | iOS polish | Not started | — |
| 7 | Product completeness | Not started | Needs owner decision 5 |
| 8 | Visual/a11y/perf audit | Not started | — |
| 9 | Release readiness | Not started | TestFlight BLOCKED |
