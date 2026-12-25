// يشغّل برنامج كامل داخل iframe معزول: الصفحة والخادم وقاعدة البيانات في نفس النافذة، بدون شبكة وبدون أي وصول للموقع اللي حوله
import { createApp } from '../runtime/server.js'
import { memdb } from '../runtime/memdb.js'
import { $Fail } from '../runtime/core.js'
import { $failed } from '../runtime/std.js'
import { sha256, hmac } from './sha.js'

// ما فيه قاعدة CSP تمنع WebRTC في المتصفحات الحالية، فنشيل بابه من هذي النافذة
for (const k of ['RTCPeerConnection', 'webkitRTCPeerConnection', 'WebTransport']) try { delete window[k]; Object.defineProperty(window, k, { value: undefined }) } catch {}
const D = document, W = window, up = window.parent, say = (type, x = {}) => up.postMessage({ hariri: 1, type, ...x }, '*'), RTL = ['ar', 'he', 'fa', 'ur']
const uid = (n = 26) => { let s = ''; for (const b of crypto.getRandomValues(new Uint8Array(n))) s += 'abcdefghijklmnopqrstuvwxyz234567'[b & 31]; return s }
const show = v => typeof v === 'string' ? v : v === undefined ? 'none' : JSON.stringify(v)
const oops = e => say('error', { text: String(e?.message || e), stack: $failed(e) ? '' : String(e?.stack || '') })
console.log = (...a) => say('log', { text: a.map(show).join(' ') }); console.warn = (...a) => say('warn', { text: a.map(show).join(' ') }); console.error = (...a) => a[0] instanceof Error ? oops(a[0]) : say('error', { text: a.map(show).join(' '), stack: '' })
addEventListener('error', e => { oops(e.error || e.message) }); addEventListener('unhandledrejection', e => { e.preventDefault(); oops(e.reason) })

// حلقة ما تنتهي توقف بعد ثانية ونص بدل ما تعلّق المتصفح
let t0 = 0; globalThis.$spin = () => { const n = performance.now(); if (!t0) { t0 = n; setTimeout(() => { t0 = 0 }) } else if (n - t0 > 1500) { t0 = 0; throw new Error('This loop ran for more than 1.5 seconds, so the playground stopped it') } return true }

function hostOf(after) {
  const made = {}, files = new Map(); return {
    files, file: u => files.get(u),
    now: Date.now, log: oops, ext: {}, soon: f => setTimeout(f), wait: (f, ms) => setTimeout(f, ms), every: (ms, f) => { const t = setInterval(async () => { await f(); after() }, Math.max(1000, ms)); return () => clearInterval(t) }, uid, token: () => uid(40), sha: sha256, hmac: (t, k) => hmac(k, t), same: (a, b) => sha256(a) === sha256(b),
    secret(n) { if (!made[n]) { made[n] = uid(20); say('warn', { text: `${n} is a secret, so the playground made up a value for it: ${made[n]}` }) } return made[n] },
    hashPw(p) { const s = uid(12); let h = p; for (let i = 0; i < 200; i++) h = sha256(s + h); return s + '$' + h }, async checkPw(p, x) { const s = (x || 'none$').split('$')[0]; let h = p; for (let i = 0; i < 200; i++) h = sha256(s + h); return !!x && x === s + '$' + h },
    async http() { throw new $Fail('The playground has no network') }
  }
}
async function run(m) {
  const css = new CSSStyleSheet(); css.replaceSync(m.css); D.adoptedStyleSheets = [css]; if (m.mode) D.documentElement.dataset.mode = m.mode
  const go = (arg, code, name) => (0, eval)(`(${arg}=>{${code}\n})\n//# sourceURL=${name}`), client = go('E', m.client, 'hariri-page.js'), server = go('$rt', m.server, 'hariri-server.js'), db = memdb(), host = hostOf(() => told()), app = createApp({ client, server, meta: m.meta, db, host })
  await app.seed()
  const langs = app.langs, split = u => { const p = u.split(/[?#]/)[0], s = p.split('/'), l = langs.slice(1).includes(s[1]) ? s[1] : langs[0]; return [l, l === langs[0] ? p : '/' + s.slice(2).join('/')] }, [lang, path] = split(m.path || '/')
  let me = null, A = null; const past = [], k = { id: uid(9), sid: uid(9), lang, subs: new Map(), send: r => A?.apply(r) }, ctx = () => { const c = new app.Ctx({ lang: k.lang, ip: 'here' }); if (me) c.me = app.user(me); return c }; k.of = ctx; k.meh = 'null'; app.conns.set(k.id, k)
  const tables = () => { const t = db.dump(), p = app.prog(langs[0]); return Object.fromEntries(Object.entries(t).map(([s, rows]) => [s, { count: rows.length, rows: rows.slice(-20).map(r => { const o = { ...r }; delete o.$st; if (s === p.user) for (const f in o) if (typeof o[f] === 'string' && /^\w{12}\$[0-9a-f]{64}$/.test(o[f])) o[f] = '(hash)'; return o }) }])) }, told = () => say('data', { tables: tables() })
  const root = D.getElementById('app'), html = D.documentElement; html.lang = lang; html.dir = RTL.includes(lang) ? 'rtl' : 'ltr'
  const local = v => JSON.parse(JSON.stringify(v)), E = {
    doc: D, root, local: 1, path, lang, langs, me: null, cache: {}, status: 200, cells: new Map(), anim: !matchMedia('(prefers-reduced-motion:reduce)').matches, dark: m.mode ? m.mode === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches, ext: {}, title: '',
    head(x, v) { if (x === 'title') { D.title = v; say('title', { text: v }) } }, later: f => setTimeout(f, 4000), unsub: e => k.subs.delete(e.k),
    moved(u, push, l) { if (push) past.push(E.here || u); E.here = u; E.path = u; k.lang = l; html.lang = l; html.dir = RTL.includes(l) ? 'rtl' : 'ltr'; say('path', { text: u }) },
    ask: e => { const c = ctx(), r = app.run(c, e.id, e.a), ok = q => { if (e.k) app.sub(k, e.id, e.a, q); return local(q) }; return r.then ? r.then(q => Object.assign(ok(q), {})) : ok(r) },
    async send(q) {
      const c = ctx(); let r = null
      if (q.auth) { await app.auth(c, q.auth, q.a); me = c.root.me?.id || null; told(); return { me: app.me(c) } }
      r = q.f ? await app.act(c, q.f, local(q.a)) : app.mutate(c, local(q)); if (c.out.cookies.length) me = c.root.me?.id || null
      const o = { r: r ?? null, ...(c.wrote ? await app.refresh(k, c.wrote) : {}), me: app.me(ctx()) }; if (c.wrote) told(); return local(o)
    },
    async up(f) { const q = { url: URL.createObjectURL(f), name: f.name, size: f.size, type: f.type }; host.files.set(q.url, q); return q }, oops: e => { if ($failed(e)) A.notice(e.message, 'bad'); else { oops(e); A.notice(html.lang === 'ar' ? 'صار خطأ، شوف الكونسول' : 'Something broke, see the console', 'bad') } },
    leave(u) { say('warn', { text: `The page wants to open ${u}. The playground does not leave this window.` }) }, setDark(v) { html.dataset.mode = v ? 'dark' : 'light' }, copy: t => say('copy', { text: t }), download: (n, t) => say('download', { name: n, text: t }), scroll: id => D.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), focus: id => D.getElementById(id)?.focus(), confirm: t => W.confirm(t), reload: () => say('reload'),
    watchSize(n, f) { const o = new MutationObserver(f); o.observe(n, { childList: true, subtree: true, characterData: true }); return () => o.disconnect() }, arrived(q, push) { const h = /#(.+)$/.exec(q); if (h) D.getElementById(decodeURIComponent(h[1]))?.scrollIntoView(); else if (push) scrollTo(0, 0) }
  }
  D.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const u = a.getAttribute('href'); if (u[0] === '#') return; e.preventDefault(); if (u[0] !== '/' || u[1] === '/') return E.leave(a.href); const [, p] = split(u); if (/^\/(api|_h)\//.test(p)) return E.leave(u); A.nav(u, 1).catch(oops) })
  addEventListener('message', e => { if (e.source !== up || !e.data?.hariri) return; if (e.data.type === 'go') A.nav(e.data.path, 1).catch(oops); if (e.data.type === 'back' && past.length) A.nav(past.pop(), 0).catch(oops) })
  E.here = m.path || '/'; A = app.client(E); A.boot(false); while (E.redirect) { E.here = E.redirect; const [l, p] = split(E.redirect); E.redirect = null; E.path = p; E.lang = k.lang = l; root.textContent = ''; A = app.client(E); A.boot(false) }
  app.jobs()
  say('path', { text: E.here }); told(); say('ready')
}
// هذي الصفحة تشغّل أي كود يوصلها، فما تشتغل إلا داخل إطار معزول ما له عنوان. بدونه الكود يقرأ اللي محفوظ لموقعنا ولكل موقع يشاركه العنوان
if (W.origin !== 'null') D.body.textContent = 'This page only runs inside the Hariri playground.'
else {
  addEventListener('message', function first(e) { if (e.source !== up || e.data?.type !== 'run' || !e.data.hariri) return; removeEventListener('message', first); run(e.data).catch(oops) })
  say('hello')
}
