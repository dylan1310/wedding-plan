// Danh sách route để smoke test: lấy từ App.jsx + các slug sinh động.
import fs from 'node:fs'
const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const p3 = fs.readFileSync(new URL('../src/pages/Pages3.jsx', import.meta.url), 'utf8')
const land = [...(p3.match(/export const LANDINGS = \{([\s\S]*?)\n\}/)?.[1] || '').matchAll(/^\s{2}'?([a-z0-9-]+)'?:/gm)].map((m) => '/' + m[1])
const cats = [...(app.match(/CATS_SLUGS = \{([^}]*)\}/)?.[1] || '').matchAll(/'?([a-z-]+)'?:/g)].map((m) => '/' + m[1])
const sub = (r) => r.replace(/\/\*$/, '').replace(/:(\w+)/g, (_, k) => (k === 'slug' ? 'le-dam-ngo-can-chuan-bi-gi' : k === 'category' ? 'studio' : k === 'tool' ? 'dress-tour' : k === 'tag' ? 'abc' : k === 'id' ? '201' : '1'))
const reg = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((r) => r !== '*')
export const ROUTES = [...new Set([...reg.map(sub), ...land, ...cats])]
