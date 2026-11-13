import fs from 'fs'
const S = process.argv[2]
const base = fs.readFileSync(S + '/routes.txt', 'utf8').split('\n').filter(Boolean).filter((r) => r !== '*')
const extra = (process.argv[3] || '').split(' ').filter(Boolean).map((x) => '/' + x)
const sub = (r) => r.replace(/\/\*$/, '').replace(/:(\w+)/g, (_, k) => (k === 'slug' ? 'le-dam-ngo-can-chuan-bi-gi' : k === 'category' ? 'studio' : k === 'tool' ? 'dress-tour' : k === 'tag' ? 'abc' : '1'))
const routes = [...new Set([...base.map(sub), ...extra, '/zzz-not-found'])]
const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json()
const ws = new WebSocket(tab.webSocketDebuggerUrl)
let n = 0; const pend = new Map(); let errs = []
const send = (method, params = {}) => new Promise((r) => { const i = ++n; pend.set(i, r); setTimeout(() => { if (pend.has(i)) { console.log('TIMEOUT', method, params.url || ''); pend.delete(i); r({ result: { value: '{"len":0,"h1":0,"ovf":0,"noNameBtn":0,"noLabelInput":0,"imgNoAlt":0,"small":0,"hasMain":false,"title":"TIMEOUT","text":""}' } }) } }, 8000); ws.send(JSON.stringify({ id: i, method, params })) })
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id) } else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 140)); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console: ' + (m.params.args[0]?.value || '').toString().slice(0, 120)) }
await new Promise((r) => (ws.onopen = r))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await send('Runtime.enable'); await send('Page.enable')
const VP = { desktop: [1920, 1080], laptop: [1440, 900], tablet: [768, 1024], mobile: [390, 844] }
const probe = `(()=>{const q=(s)=>[...document.querySelectorAll(s)];const vis=(e)=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
const name=(e)=>(e.getAttribute('aria-label')||e.innerText||e.title||e.getAttribute('placeholder')||'').trim();
const m=document.querySelector('.main')||document.body;
return JSON.stringify({len:m.innerText.length,h1:q('h1').length,ovf:document.documentElement.scrollWidth-innerWidth,
noNameBtn:q('button,a[href]').filter(vis).filter(e=>!name(e)&&!e.querySelector('img[alt]')).length,
noLabelInput:q('input,select,textarea').filter(vis).filter(e=>!e.closest('label')&&!e.getAttribute('aria-label')&&!e.id).filter(e=>e.type!=='hidden').length,
imgNoAlt:q('img').filter(e=>!e.hasAttribute('alt')).length,
small:q('button,a[href],input,select').filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.height<32||r.width<32}).length,
hasMain:!!document.querySelector('main'),title:document.title,text:m.innerText.slice(0,60).replace(/\\n/g,' | ')})})()`
const out = []
for (const [vp, [w, h]] of Object.entries(VP)) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: vp === 'mobile' })
  for (const r of routes) {
    errs = []
    await send('Page.navigate', { url: 'http://localhost:5173' + r })
    await sleep(vp === 'desktop' ? 700 : 450)
    const res = await send('Runtime.evaluate', { expression: probe, returnByValue: true })
    out.push({ vp, r, errs: [...errs], ...JSON.parse(res.result.value) })
  }
}
fs.writeFileSync(S + '/audit.json', JSON.stringify(out, null, 1))
ws.close(); await fetch(`http://127.0.0.1:9222/json/close/${tab.id}`)
console.log('done', out.length)
