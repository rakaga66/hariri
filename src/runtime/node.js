// خادم HTTP على Node: ملفات، صفحات، بيانات، بث حي، ورفع ملفات. الحماية مفعلة من البداية
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import crypto from 'node:crypto'
import { createApp, fromJson } from './server.js'
import { $failed, $seg } from './std.js'

const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', txt: 'text/plain; charset=utf-8', xml: 'application/xml', pdf: 'application/pdf', map: 'application/json', zip: 'application/zip', hariri: 'text/plain; charset=utf-8', vsix: 'application/zip', wasm: 'application/wasm', ps1: 'text/plain; charset=utf-8', cmd: 'text/plain; charset=utf-8' }
export const mime = f => MIME[/\.(\w+)$/.exec(f)?.[1].toLowerCase()] || 'application/octet-stream'
const HTTP = Symbol('http') // خطأ من عندنا له رقم رد
const N = 32768, B32 = 'abcdefghijklmnopqrstuvwxyz234567'
export function nodeHost({ log = console.error, secrets = () => undefined, ext = {}, timers = new Set(), auditKey = '' } = {}) {
  const parse = h => { const [, n, s, k] = h.split('$'); return { n: +n, s: Buffer.from(s, 'base64'), k: Buffer.from(k, 'base64') } }, scrypt = (p, s, n) => new Promise((ok, no) => crypto.scrypt(p, s, 32, { N: n, maxmem: 128 * n * 8 * 2 }, (e, k) => e ? no(e) : ok(k))), dummy = 's$' + N + '$' + Buffer.alloc(16).toString('base64') + '$' + Buffer.alloc(32).toString('base64')
  return {
    now: Date.now, log, ext, auditKey, secret: secrets, soon: f => setImmediate(f), wait: (f, ms) => setTimeout(f, ms).unref(), every(ms, f) { const t = setInterval(f, Math.max(1000, ms)); t.unref(); timers.add(t); return () => clearInterval(t) },
    uid() { let s = ''; for (const b of crypto.randomBytes(16)) s += B32[b & 31]; return s }, token: () => crypto.randomBytes(32).toString('base64url'), sha: s => crypto.createHash('sha256').update(s).digest('hex'), hmac: (t, k) => crypto.createHmac('sha256', k).update(t).digest('hex'), same: (a, b) => { const h = x => crypto.createHash('sha256').update(x).digest(); return crypto.timingSafeEqual(h(a), h(b)) },
    hashPw(p) { const s = crypto.randomBytes(16); return `s$${N}$${s.toString('base64')}$${crypto.scryptSync(p, s, 32, { N, maxmem: 128 * N * 8 * 2 }).toString('base64')}` }, async checkPw(p, h) { const q = parse(h || dummy), k = await scrypt(p, q.s, q.n); return crypto.timingSafeEqual(k, q.k) && !!h },
    async http(m, url, body, headers) { if (!/^https?:\/\//i.test(url)) throw Error('http needs a full address'); const h = new Headers(m === 'get' ? {} : { 'content-type': 'application/json' }); for (const k in headers || {}) { try { h.set(k, headers[k]) } catch { throw Error(`The header "${k}" has a character that HTTP does not allow`) } } // رسالة Node تكتب القيمة كاملة، وهي غالبًا مفتاح
      const r = await fetch(url, { method: m.toUpperCase(), headers: h, body: m === 'get' ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(15000) }), text = (await r.text()).slice(0, 5e6); let json = null; try { json = JSON.parse(text) } catch {} return { status: r.status, ok: r.ok, text, json } }
  }
}
const SNIFF = [['image/png', b => b.readUInt32BE(0) === 0x89504e47], ['image/jpeg', b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff], ['image/gif', b => b.toString('latin1', 0, 4) === 'GIF8'], ['image/webp', b => b.toString('latin1', 8, 12) === 'WEBP'], ['image/avif', b => /^ftypavi[fs]/.test(b.toString('latin1', 4, 12))], ['video/mp4', b => b.toString('latin1', 4, 8) === 'ftyp'], ['video/webm', b => b.readUInt32BE(0) === 0x1a45dfa3], ['audio/mpeg', b => b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)], ['audio/wav', b => b.toString('latin1', 8, 12) === 'WAVE'], ['audio/ogg', b => b.toString('latin1', 0, 4) === 'OggS'], ['application/pdf', b => b.toString('latin1', 0, 5) === '%PDF-']]
export const sniff = b => { if (b.length < 12) return null; for (const [t, f] of SNIFF) if (f(b)) return t; return null }

export function serve({ client, server, meta, assets, db, publicDir, uploadDir, dev, port = 3000, hostName = '127.0.0.1', log = console.error, secrets, ext, trustProxy = false, csp = {}, headers = {}, limits = {}, devHook, maxUpload = 25e6, auditKey }) {
  const timers = new Set(), host = nodeHost({ log, secrets, ext, timers, auditKey }), app = createApp({ client, server, meta, db, host, dev, limits }), up = uploadDir && meta.files ? uploadDir : null, cookie = 'hariri_s', packed = new Map()
  if (meta.frames?.length) csp = { ...csp, 'frame-src': [...(csp['frame-src'] || []), ...meta.frames] }
  const policy = Object.entries({ 'default-src': ["'self'"], 'script-src': ["'self'"], 'style-src': ["'self'"], 'style-src-attr': ["'unsafe-inline'"], 'img-src': ["'self'", 'data:', 'blob:', 'https:'], 'media-src': ["'self'", 'blob:', 'https:'], 'object-src': ["'none'"], 'base-uri': ["'none'"], 'form-action': ["'self'"], 'frame-ancestors': ["'self'"] }).map(([k, v]) => k + ' ' + [...v, ...(csp[k] || [])].join(' ')).concat(Object.entries(csp).filter(([k]) => !/^(default|script|style|img|media|object)-src|base-uri|form-action|frame-ancestors|style-src-attr/.test(k)).map(([k, v]) => k + " 'self' " + v.join(' '))).join(';')
  const SEC = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'content-security-policy': policy, 'cross-origin-opener-policy': 'same-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()' }
  const send = (q, s, code, h, body) => {
    const b = Buffer.isBuffer(body) ? body : Buffer.from(body ?? ''), t = h['content-type'] || '', big = b.length > 900 && /text|json|javascript|svg|xml/.test(t), ae = String(q.headers['accept-encoding'] || '')
    const fin = (d, enc) => { s.writeHead(code, { ...SEC, ...h, ...(big ? { vary: 'accept-encoding' } : {}), ...(enc ? { 'content-encoding': enc } : {}), 'content-length': d.length }); s.end(q.method === 'HEAD' ? undefined : d) }
    if (!big) return fin(b); if (/\bbr\b/.test(ae)) return zlib.brotliCompress(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } }, (e, d) => e ? fin(b) : fin(d, 'br')); if (/gzip/.test(ae)) return zlib.gzip(b, { level: 6 }, (e, d) => e ? fin(b) : fin(d, 'gzip')); fin(b)
  }
  const pack = (k, b, t) => { let p = packed.get(k); if (!p) { const txt = /text|json|javascript|svg/.test(t); p = { raw: b, br: txt && !dev ? zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }) : null, gz: txt && !dev ? zlib.gzipSync(b, { level: 9 }) : null }; packed.set(k, p) } return p }
  const asset = (q, s, k, b, t) => { const p = pack(k, b, t), ae = String(q.headers['accept-encoding'] || ''), [d, enc] = p.br && /\bbr\b/.test(ae) ? [p.br, 'br'] : p.gz && /gzip/.test(ae) ? [p.gz, 'gzip'] : [p.raw, '']; s.writeHead(200, { ...SEC, 'content-type': t, 'cache-control': dev ? 'no-store' : 'public, max-age=31536000, immutable', vary: 'accept-encoding', ...(enc ? { 'content-encoding': enc } : {}), 'content-length': d.length }); s.end(q.method === 'HEAD' ? undefined : d) }
  const json = (q, s, code, v, h = {}) => send(q, s, code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...h }, JSON.stringify(v))
  // الجسم الأكبر من الحد: نقرا الباقي ونرميه عشان يوصل الرد 413 للمرسل، ولو كان ضخم نقفل الاتصال
  const body = (q, max) => new Promise((ok, no) => {
    const a = [], stop = max * 3, big = () => no(Object.assign(Error('too large'), { [HTTP]: 413, mb: Math.round(max / 1e6) })); let n = 0
    if (+q.headers['content-length'] > stop) { q.big = 1; return big() }
    q.on('data', d => { n += d.length; if (n <= max) return a.push(d); a.length = 0; if (n > stop && !q.big) { q.big = 1; q.pause(); big() } }); q.on('end', () => n > max ? big() : ok(Buffer.concat(a))); q.on('error', no); q.on('close', () => { if (!q.complete) no(Object.assign(Error('The request was cut off'), { [HTTP]: 400 })) })
  })
  const home = q => { const o = q.headers.origin; if (!o) return true; try { return new URL(o).host === q.headers.host } catch { return false } }, text = s => { try { return decodeURIComponent(s) } catch { return String(s) } }
  const cookies = q => Object.fromEntries(String(q.headers.cookie || '').split(/;\s*/).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)] })), secure = q => trustProxy && q.headers['x-forwarded-proto'] === 'https', origin = q => (secure(q) ? 'https' : 'http') + '://' + q.headers.host
  const ctx = (q, lang) => { const ck = cookies(q), s = app.session(ck[cookie]), c = new app.Ctx({ lang: app.langs.includes(lang) ? lang : app.langs[0], ip: (trustProxy && String(q.headers['x-forwarded-for'] || '').split(',').at(-1).trim()) || q.socket.remoteAddress || '', dark: ck.mode === 'dark' }); c.mode = /^(dark|light)$/.test(ck.mode) ? ck.mode : ''; if (s) { const u = app.user(s.user); if (u) { c.sid = s.id; c.me = u } } return c }
  const setc = (q, c) => { const o = c.out.cookies; if (!o.length) return {}; const [v, age] = o.at(-1); return { 'set-cookie': `${cookie}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure(q) ? '; Secure' : ''}` } }
  // ترويسات خاصة من hariri.json: عنوان كامل، أو بداية عنوان آخرها *
  const extra$ = Object.entries(headers).map(([u, h]) => [u, Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), String(v)]))]), dress = (s, p) => { const h = Object.assign({}, ...extra$.filter(([u]) => u.endsWith('*') ? p.startsWith(u.slice(0, -1)) : u === p).map(x => x[1])); if (Object.keys(h).length) { const w = s.writeHead.bind(s); s.writeHead = (code, x) => w(code, { ...x, ...h }) } }
  const file = (q, s, f, extra = {}) => fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { s.writeHead(404, SEC); return s.end('Not found') } const tag = `"${st.size.toString(36)}-${Math.trunc(st.mtimeMs).toString(36)}"`, h = { ...SEC, 'content-type': mime(f), etag: tag, 'cache-control': dev ? 'no-store' : 'public, max-age=3600', 'accept-ranges': 'bytes', ...extra }; if (q.headers['if-none-match'] === tag) { s.writeHead(304, h); return s.end() }
    const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; if (a > z) { s.writeHead(416, { 'content-range': `bytes */${st.size}` }); return s.end() } s.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${st.size}`, 'content-length': z - a + 1 }); return q.method === 'HEAD' ? s.end() : fs.createReadStream(f, { start: a, end: z }).pipe(s) }
    s.writeHead(200, { ...h, 'content-length': st.size }); q.method === 'HEAD' ? s.end() : fs.createReadStream(f).pipe(s)
  })
  const oops = (q, s, e, c, asJson) => { const known = $failed(e), code = known ? e.code || 400 : e?.[HTTP] || 500; // خطأ مكتبة JavaScript ممكن يكون فيه status ونص فيه مفتاح، فما نثق إلا بعلامتنا
     if (!known && code === 500) log(e ?? Error('A library threw ' + e)); if (s.headersSent) return s.end(); if (q.big) s.setHeader('connection', 'close'); const m = e?.mb && e[HTTP] ? app.say(c?.lang, 'big', { n: e.mb }) : known || e?.[HTTP] ? e.message : dev ? String(e && e.message) : c?.lang === 'ar' ? 'صار خطأ في الخادم' : 'Server error'; if (asJson) return json(q, s, code, { e: m, c: code, ...(known && e.field ? { f: e.field } : {}) }); send(q, s, code, { 'content-type': MIME.html, 'cache-control': 'no-store' }, `<!doctype html><meta charset=utf-8><title>${code}</title><link rel=stylesheet href="${meta.css}"><div id=app><main class="_c _p"><h1>${code}</h1><p>${String(m).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p></main></div>${dev && devHook ? devHook.head : ''}`) }
  const inner = async (q, s, u) => {
    const p = u.pathname; let c
    try {
      if (p === '/_h/live') { c = ctx(q, u.searchParams.get('l')); if (app.conns.size > 20000) return json(q, s, 503, { e: 'busy' }); const id = host.token(), k = { id, sid: c.sid, lang: c.lang, ip: c.ip, subs: new Map(), meh: JSON.stringify(app.me(c)), send: v => { s.write('data: ' + JSON.stringify(v) + '\n\n') } }; s.writeHead(200, { ...SEC, 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive', 'x-accel-buffering': 'no' }); s.write(`retry: 1500\nevent: hi\ndata: ${id}\n\n`); app.conns.set(id, k); const t = setInterval(() => s.write(': \n\n'), 25000); q.on('close', () => { clearInterval(t); app.conns.delete(id) }); return }
      if (p === '/_h/page') { c = ctx(q); app.spend(c, 'read'); const k1 = app.conns.get(u.searchParams.get('c')), k = k1 && k1.sid === c.sid ? k1 : null, t = String(u.searchParams.get('p') || '/'), r = await app.page(c, t, k); return json(q, s, 200, r.to ? { to: r.to } : { c: k ? k.id : '', me: r.me, cache: Object.fromEntries(Object.entries(r.cache).map(([a, b]) => [a, [b[0], b[1]]])) }) }
      if (q.method !== 'POST') return json(q, s, 405, { e: 'method' }); if (!q.headers['x-hariri'] || !home(q)) return json(q, s, 403, { e: 'origin' })
      if (p === '/_h/up') { c = ctx(q); if (!up) return json(q, s, 404, { e: 'This app takes no files' }); app.spend(c, 'upload'); if (app.prog(c.lang).user && !c.me) c.deny(); const b = await body(q, maxUpload), t = sniff(b), name = text(q.headers['x-name'] || 'file').slice(0, 200); if (!app.limit('bytes:' + c.ip, 5e8, 600000, b.length)) c.fail('slow', 429); if (!t) c.fail('file', 400, { f: name }); const ex = t === 'image/jpeg' ? 'jpg' : t === 'audio/mpeg' ? 'mp3' : t.split('/')[1], id = host.uid() + '.' + ex; await fs.promises.mkdir(up, { recursive: true }); await fs.promises.writeFile(path.join(up, id), b); db.file.put(id, { name, size: b.length, type: t, at: Date.now() }); return json(q, s, 200, { url: '/_f/' + id, name, size: b.length, type: t }) }
      let m; try { m = fromJson((await body(q, 2e6)).toString('utf8')) } catch (e) { if (e[HTTP]) throw e; return json(q, s, 400, { e: 'json' }) } if (!m || typeof m !== 'object') return json(q, s, 400, { e: 'json' }); c = ctx(q, m.l); const k0 = app.conns.get(m.c), k = k0 && k0.sid === c.sid ? k0 : null
      if (k && Array.isArray(m.un)) for (const x of m.un) k.subs.delete(x)
      if (p === '/_h/q') { if (!Array.isArray(m.q) || m.q.length > 200) c.fail('bad'); const r = []; for (const x of m.q) try { app.spend(c, 'read'); const [id, a] = Array.isArray(x) ? x : c.fail('bad'), v = await app.run(c, id, a); if (k) app.sub(k, id, a, v); r.push([v[0], v[1]]) } catch (e) { if (!$failed(e)) { log(e); r.push({ e: app.say(c.lang, 'bad') }) } else r.push({ e: e.message }) } return json(q, s, 200, { q: r }) }
      if (p === '/_h/sub') { if (!k || !Array.isArray(m.q)) return json(q, s, 200, {}); for (const x of m.q.slice(0, 500)) if (Array.isArray(x) && typeof x[0] === 'string') { const [id, a, h] = x; app.sub(k, id, a, Object.assign([null, h], { deps: [] })) } for (let i = k.subs.size; i--;) app.spend(c, 'read'); return json(q, s, 200, { ...await app.refresh(k, null), me: app.me(k.of ? k.of() : ctx(q)) }) }
      if (p === '/_h/do') {
        app.spend(c, 'change'); let r = null
        if (m.auth) { await app.auth(c, m.auth, m.a); return json(q, s, 200, { me: app.me(c) }, setc(q, c)) }
        if (typeof m.f === 'string') r = await app.act(c, m.f, Array.isArray(m.a) ? m.a : []); else r = app.mutate(c, m); const w = c.wrote, o = { r: r ?? null }
        if (w) { if (k) { const x = await app.refresh(k, w); o.u = x.u; if ('me' in x) o.me = x.me } else { o.w = 1; if (w.has(app.prog(c.lang).user)) o.me = app.me(c) } } if (c.out.cookies.length) o.me = app.me(c); return json(q, s, 200, o, setc(q, c))
      }
      return json(q, s, 404, { e: 'unknown' })
    } catch (e) { oops(q, s, e, c, true) }
  }
  const srv = http.createServer(async (q, s) => {
    let c; try {
      let u, p; try { u = new URL(q.url.replace(/^\/+/, '/'), 'http://x'); p = decodeURIComponent(u.pathname) } catch { s.writeHead(400, SEC); return s.end() } if (p.includes('\0')) { s.writeHead(400, SEC); return s.end() }
      if (devHook && devHook.handle(q, s, u)) return
      if (p.startsWith('/_a/')) { const a = assets.get(p); if (!a) { s.writeHead(404, SEC); return s.end() } return asset(q, s, p, a.body, a.type) }
      if (p.startsWith('/_f/') && up) { if (!/^\/_f\/[\w-]+(\.\w+)?$/.test(p)) { s.writeHead(404, SEC); return s.end() } return file(q, s, path.join(up, p.slice(4)), { 'content-security-policy': "default-src 'none'; sandbox", 'cache-control': 'private, max-age=31536000, immutable', ...(/\.(png|jpg|gif|webp|avif|mp4|webm|mp3|wav|ogg)$/.test(p) ? {} : { 'content-disposition': 'attachment' }) }) }
      if (p.startsWith('/_h/')) return inner(q, s, u)
      if (extra$.length) dress(s, p) // بعد عناوين اللغة الداخلية: ترويسات أمانها ما تتغير
      const at = $seg(u.pathname), hit = await (async () => { if (q.method === 'GET' || q.method === 'HEAD' || ['POST', 'PUT', 'DELETE', 'PATCH'].includes(q.method)) { if (!app.prog(app.langs[0]).apis.length) return null; c = ctx(q); if (q.method !== 'GET' && !home(q)) { if (app.prog(c.lang).apis.some(a => a.method === q.method && a.re.test(at))) c.deny(); return null } if (!app.prog(c.lang).apis.some(a => a.method === (q.method === 'HEAD' ? 'GET' : q.method) && a.re.test(at))) return null; app.spend(c, 'api'); const b = q.method === 'GET' || q.method === 'HEAD' ? '' : (await body(q, 2e6)).toString('utf8'); return app.api(c, q.method === 'HEAD' ? 'GET' : q.method, at, { path: p, body: b, headers: { ...q.headers, cookie: '' }, query: Object.fromEntries(u.searchParams) }) } return null })().catch(e => { oops(q, s, e, c, true); return 0 })
      if (hit === 0) return; if (hit) return json(q, s, 200, hit.v, setc(q, c))
      if (publicDir && /\.\w+$/.test(p)) { const f = path.join(publicDir, p); if (!f.startsWith(path.resolve(publicDir) + path.sep) || /(^|[\\/])\./.test(p)) { s.writeHead(404, SEC); return s.end() } if (await fs.promises.stat(f).then(x => x.isFile(), () => false)) return file(q, s, f) } // ومو ملف؟ ممكن صفحة عنوانها فيه نقطة
      if (q.method === 'POST') { s.writeHead(303, { ...SEC, location: u.pathname }); return s.end() } if (q.method !== 'GET' && q.method !== 'HEAD') { s.writeHead(405, SEC); return s.end() }
      if (p === '/robots.txt' || p === '/sitemap.xml') { s.writeHead(404, SEC); return s.end() }
      c = ctx(q); const r = await app.page(c, u.pathname); if (r.to) { s.writeHead(302, { ...SEC, location: r.to, 'cache-control': 'no-store' }); return s.end() }
      send(q, s, r.status, { 'content-type': MIME.html, 'cache-control': 'no-cache', ...setc(q, c) }, app.shell(r, { origin: origin(q), mode: c.mode, head: dev && devHook ? devHook.head : '' }))
    } catch (e) { oops(q, s, e, c) }
  })
  // ملف ما يستخدمه أي صف ينحذف بعد ساعة: سواء ما انحفظ أصلًا، أو انحذف صفه، أو تبدّل بغيره
  const tidy = (age = 3600000) => Promise.all(db.file.sweep(Date.now() - age).map(id => fs.promises.rm(path.join(up, id), { force: true }).catch(log)))
  srv.requestTimeout = 120000; srv.headersTimeout = 15000; const jobs = []
  return app.seed().then(() => new Promise((ok, no) => { jobs.push(...app.jobs()); if (up) jobs.push(host.every(600000, () => tidy())); srv.once('error', no); srv.listen(port, hostName, () => ok({ app, tidy, port: srv.address().port, url: `http://${hostName === '0.0.0.0' ? 'localhost' : hostName}:${srv.address().port}`, close: () => new Promise(r => { timers.forEach(clearInterval); jobs.length = 0; for (const k of app.conns.values()) k.send({}); srv.closeAllConnections(); srv.close(() => { try { db.close?.() } catch {} r() }) }) })) }))
}
