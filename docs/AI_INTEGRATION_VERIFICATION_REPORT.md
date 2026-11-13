# AI Integration Verification Report

## Overall status: real provider calls **BLOCKED / NOT VERIFIED** (no API key available in this work). Nothing below claims a real call succeeded.

## Implemented
- `src/ai.js`: direct browser calls using the user's own key — OpenAI `POST /v1/chat/completions` (Bearer), Anthropic `POST /v1/messages` (`x-api-key`, `anthropic-version: 2023-06-01`, `anthropic-dangerous-direct-browser-access: true`), Gemini `POST /v1beta/models/{model}:generateContent` (`x-goog-api-key`). Non-JSON error bodies are handled (no crash).
- **Test Connection** (Settings › Kết nối AI): validates config (missing key, whitespace/too short), shows a loading state and disables the button, sends one tiny real request, 20 s timeout via `AbortController`, distinguishes no-key / bad-format / timeout / network / API error, shows provider, model, latency, and only a **masked key** (`AIz…7890`); the full key is never rendered.
- Disconnect clears the key. Keys are excluded from backup export and survive import/wipe.

## Tests (mocked at the network layer with `page.route`; these prove UI + request handling only)
no key → message · success shows masked key and not the full key · API 400 error shown · network abort → friendly message · Hỏi Hoa answer rendered from mocked Gemini response · key persists across reload · disconnect clears. All pass.

## Model / endpoint verification against official docs (web search of official doc sites, today = 2026-11-13)
| Provider | Default in app | Finding | Status |
|---|---|---|---|
| Anthropic | `claude-haiku-5-5` | Docs list Claude Haiku 5.5 with ID `claude-haiku-5-5` (no date suffix); Messages endpoint/headers as used | Documented; **real call not executed** |
| OpenAI | `gpt-4o-mini` | Model page marks it **Deprecated**, announced shutdown **2027-01-14**; Chat Completions endpoint still lists it. The deprecations page names a replacement that I could not confirm from a second source | **PARTIALLY OK now, will break**; user should change the model field |
| Google | `gemini-2.5-flash`, `gemini-2.5-flash-image` | Official changelog says 2.5 models are not deprecated but access is limited to prior users and new projects are steered to newer Flash models; forum reports of 404s. Docs reference newer stable Flash models | **UNCERTAIN**; a new key may get 404 |

Because defaults may be stale, the model field in Settings is editable and a failed Test Connection shows the provider's error message (e.g. "model not found"). I deliberately did **not** swap defaults to newer IDs I could only confirm from search summaries and could not execute. Recommended next step for the owner: click Test Connection with a real key per provider, and set the model that works.

## Security
- Keys are stored in plaintext `localStorage` (`pc-ai`) and sent from the browser to the provider. Acceptable for a private single-user app on a trusted device. Any XSS or browser extension could read them. No `innerHTML`/`eval` found in the code (F-23), which lowers but does not remove the risk.
- For any public deployment, move calls to a backend proxy holding the keys with per-user quotas (see BACKEND_ARCHITECTURE_DECISION.md, Option B).
- Anthropic's browser-access header exists because direct browser calls are discouraged for production.

## Open
- F-16: image uploads are not downscaled/size-limited (provider limits may reject large photos).
- Real-API verification for all three providers: BLOCKED.
