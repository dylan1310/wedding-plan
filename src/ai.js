import { readJSON, readSecret, removeRaw, removeSecret, writeJSON, writeSecret, secretsAvailable } from './storage.js'
// Gọi trực tiếp API AI từ trình duyệt bằng khoá của chính người dùng (lưu localStorage, không qua server nào khác).
export const PROVIDERS = {
  openai: { name: 'ChatGPT (OpenAI)', model: 'gpt-4o-mini', link: 'https://platform.openai.com/api-keys' },
  gemini: { name: 'Gemini (Google)', model: 'gemini-2.5-flash', imageModel: 'gemini-2.5-flash-image', link: 'https://aistudio.google.com/apikey' },
  claude: { name: 'Claude (Anthropic)', model: 'claude-haiku-5-5', link: 'https://console.anthropic.com/settings/keys' },
}
const K = 'pc-ai'
// iOS: khoá API nằm trong Keychain (khoá 'pc-ai-keys'); phần cấu hình còn lại ở kho thường. Web: giữ nguyên localStorage.
const KEYS_SECRET = 'pc-ai-keys'
export const loadAi = () => {
  const c = { provider: 'gemini', keys: {}, models: {}, ...readJSON(K, {}) }
  if (secretsAvailable()) {
    let kc = {}; try { kc = JSON.parse(readSecret(KEYS_SECRET) || '{}') } catch { kc = {} }
    // Di chuyển khoá cũ (từ kho thường) vào Keychain một lần, rồi xoá bản thường.
    if (Object.keys(c.keys || {}).length) { kc = { ...c.keys, ...kc }; writeSecret(KEYS_SECRET, JSON.stringify(kc)); writeJSON(K, { ...c, keys: {} }); try { localStorage.removeItem(K) } catch { /* ignore */ } }
    c.keys = kc
  }
  return c
}
export const saveAi = (c) => {
  if (!secretsAvailable()) return writeJSON(K, c)
  writeSecret(KEYS_SECRET, JSON.stringify(c.keys || {}))
  return writeJSON(K, { ...c, keys: {} })
}
// Xoá khoá AI và cấu hình AI khỏi thiết bị (kho thường, Keychain trên iOS, localStorage của WebView).
export const clearAi = () => { removeRaw(K); removeSecret(KEYS_SECRET); try { localStorage.removeItem(K) } catch { /* ignore */ } }
export const connected = () => { const c = loadAi(); return !!c.keys[c.provider] }

const b64 = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file) })

// Trả về { text, image } (image là data URL nếu có)
export async function askAI(prompt, { image, wantImage, system, signal } = {}) {
  const c = loadAi(); const p = c.provider; const key = c.keys[p]
  if (!key) throw new Error('Chưa kết nối AI. Vào Cài đặt › Kết nối AI để nhập khoá.')
  const model = c.models[p] || PROVIDERS[p].model
  const img = image ? { data: await b64(image), mime: image.type || 'image/jpeg' } : null
  if (p === 'openai') {
    const content = [{ type: 'text', text: prompt }]
    if (img) content.push({ type: 'image_url', image_url: { url: `data:${img.mime};base64,${img.data}` } })
    const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model, messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content }] }) })
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || r.statusText)
    return { text: j.choices?.[0]?.message?.content || '' }
  }
  if (p === 'claude') {
    const content = []
    if (img) content.push({ type: 'image', source: { type: 'base64', media_type: img.mime, data: img.data } })
    content.push({ type: 'text', text: prompt })
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: 1500, ...(system ? { system } : {}), messages: [{ role: 'user', content }] }) })
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || r.statusText)
    return { text: (j.content || []).map((x) => x.text || '').join('') }
  }
  const m = wantImage ? (c.models.geminiImage || PROVIDERS.gemini.imageModel) : model
  const parts = [{ text: prompt }]
  if (img) parts.push({ inlineData: { mimeType: img.mime, data: img.data } })
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}), contents: [{ parts }], ...(wantImage ? { generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } } : {}) }) })
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || r.statusText)
  const out = j.candidates?.[0]?.content?.parts || []
  const im = out.find((x) => x.inlineData)
  return { text: out.map((x) => x.text || '').join(''), image: im ? `data:${im.inlineData.mimeType};base64,${im.inlineData.data}` : undefined }
}

export const maskKey = (k) => (!k ? '' : k.length <= 8 ? '••••' : k.slice(0, 3) + '…' + k.slice(-4))

// Kiểm tra kết nối: gửi một yêu cầu nhỏ thật tới nhà cung cấp. Không bao giờ trả về khoá đầy đủ.
export async function testConnection(timeoutMs = 20000) {
  const c = loadAi(); const p = c.provider; const key = c.keys[p]
  const info = { provider: PROVIDERS[p].name, model: c.models[p] || PROVIDERS[p].model, key: maskKey(key) }
  if (!key) return { ok: false, kind: 'no-key', error: 'Chưa nhập khoá API.', ...info }
  if (/\s/.test(key) || key.length < 10) return { ok: false, kind: 'bad-format', error: 'Khoá API có vẻ không hợp lệ (quá ngắn hoặc chứa khoảng trắng).', ...info }
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeoutMs); const t0 = Date.now()
  try {
    const r = await askAI('Trả lời đúng một từ: OK', { signal: ctl.signal })
    return { ok: true, ms: Date.now() - t0, reply: (r.text || '').trim().slice(0, 40), ...info }
  } catch (e) {
    const aborted = e.name === 'AbortError'
    const net = e instanceof TypeError
    return { ok: false, ms: Date.now() - t0, kind: aborted ? 'timeout' : net ? 'network' : 'api',
      error: aborted ? `Hết thời gian chờ (${timeoutMs / 1000}s).` : net ? 'Không kết nối được tới nhà cung cấp (mạng, tường lửa, hoặc trình duyệt chặn).' : String(e.message || e).slice(0, 300), ...info }
  } finally { clearTimeout(t) }
}
