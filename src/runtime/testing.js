// اختبارات اللغة: صفحات حقيقية فوق خادم حقيقي، بدون متصفح
import { createApp } from './server.js'
import { Doc, parseInto } from './dom.js'
import { $Fail, $kn } from './core.js'
import { $num, $failed } from './std.js'

const show = v => v === null || v === undefined ? 'none' : v === true ? 'yes' : v === false ? 'no' : typeof v === 'number' ? $num(v) : typeof v === 'object' ? JSON.stringify(v) : JSON.stringify(v)
class Bad extends Error { constructor(m, at) { super(m); this.at = at; this.test = true } }
export async function runTests({ client, server, meta, makeDb, host, filter, report }) {
  const probe = createApp({ client, server, meta, db: makeDb(), host }), list = probe.prog(probe.langs[0]).tests, res = []; probe.db.close?.()
  const first = probe.prog(probe.langs[0]).seed
  if (first && first.constructor.name !== 'AsyncFunction' && !filter) { const t0 = performance.now(), app = createApp({ client, server, meta, db: makeDb(), host }), r = { name: 'seed fills an empty database', file: null, ok: true, ms: 0, error: null }; try { await app.seed() } catch (e) { r.ok = false; r.error = { message: e.message, at: null, stack: $failed(e) ? null : e?.stack } } app.db.close?.(); r.ms = performance.now() - t0; res.push(r); report?.(r) }
  for (let i = 0; i < list.length; i++) {
    const t0 = performance.now(), app = createApp({ client, server, meta, db: makeDb(), host }), t = app.prog(app.langs[0]).tests[i]; if (filter && !t.name.includes(filter)) continue; const pages = []
    let err = null; const T = tools(app, pages); try { const c = new app.Ctx({ trusted: true, via: 'test' }); await Promise.race([t.run(c, T), new Promise((_, no) => setTimeout(() => no(new Bad('The test took longer than 20 seconds')), 20000).unref())]) } catch (e) { err = e || Error('A library threw ' + e) }
    for (const p of pages) app.conns.delete(p.k.id); app.db.close?.(); const r = { name: t.name, file: t.file, ok: !err, ms: performance.now() - t0, error: err && { message: err.message, at: err.at || (T.at != null ? [t.file, T.at] : null), stack: err.test || $failed(err) ? null : err.stack } }; res.push(r); report?.(r)
  }
  return res
}
function tools(app, pages) {
  return {
    ok(r, src, at) { if (typeof r === 'function') r = r(); if (!r[0]) throw new Bad(`Expected ${src}` + (r.length > 1 ? `\n    left:  ${show(r[1])}\n    right: ${show(r[2])}` : ''), at) },
    async fails(f, msg, src, at) { try { await f() } catch (e) { if (!$failed(e)) throw e; if (msg !== null && !e.message.includes(msg)) throw new Bad(`${src} failed with ${show(e.message)}, expected ${show(msg)}`, at); return } throw new Bad(`${src} was expected to fail, but it worked`, at) },
    as(u) { return new app.Ctx({ me: u, asUser: true, via: 'test' }) },
    async visit(c, path) { const p = new Page(app, c.root.me); pages.push(p); await p.open(path); return p },
    text: p => p.text(), path: p => p.path(), title: p => p.title, status: p => p.status, click: (p, t) => p.click(t), fill: (p, l, v) => p.fill(l, v), sees: async (p, t) => { await p.settle(); return p.text().includes(t) }, submit: p => p.submit(), press: (p, k) => p.press(k), count: async (p, t) => { await p.settle(); return p.count(t) }, go: (p, u) => p.open(u), check: (p, l) => p.check(l), pick: (p, l, v) => p.pick(l, v)
  }
}
class Page {
  constructor(app, me) { this.app = app; this.me = me ? me.id : null; this.k = { id: host9(), sid: 't' + host9(), lang: app.langs[0], subs: new Map(), send: r => this.A?.apply(r) }; app.conns.set(this.k.id, this.k); this.k.meh = 'x' }
  ctx() { const c = new this.app.Ctx({ lang: this.k.lang }); if (this.me) c.me = this.app.user(this.me); return c }
  async open(url) {
    const app = this.app, doc = new Doc(), root = doc.createElement('div'), P = this; doc.parse = parseInto; parseInto.doc = doc; doc.body.appendChild(root); this.doc = doc; this.root = root; this.k.subs.clear(); this.title = ''; let err = null
    const s = url.split(/[?#]/)[0].split('/'), l = app.langs.slice(1).includes(s[1]) ? s[1] : app.langs[0]; this.k.lang = l
    const E = this.E = { doc, root, test: 1, ext: app.ext, raw: parseInto, path: l === app.langs[0] ? url.split(/[?#]/)[0] : '/' + s.slice(2).join('/'), lang: l, langs: app.langs, me: app.me(this.ctx()), cache: {}, status: 200, cells: null, head(k, v) { if (k === 'title') P.title = v }, later: f => f(), unsub: e => this.k.subs.delete(e.k), moved(u) { E.path = u },
      ask: e => { const c = P.ctx(), r = app.run(c, e.id, e.a), ok = q => { if (e.k) app.sub(P.k, e.id, e.a, q); return q }; return r.then ? r.then(ok) : ok(r) },
      async send(m) {
        const c = P.ctx(); let r = null
        if (m.auth) { await app.auth(c, m.auth, m.a); P.me = c.root.me?.id || null; return { me: app.me(c) } }
        r = m.f ? await app.act(c, m.f, JSON.parse(JSON.stringify(m.a))) : app.mutate(c, JSON.parse(JSON.stringify(m))); if (c.out.cookies.length) P.me = c.root.me?.id || null
        return { r: r ?? null, ...(c.wrote ? await app.refresh(P.k, c.wrote) : {}), me: app.me(P.ctx()) }
      }, oops: e => { if ($failed(e)) { P.A.notice(e.message, 'bad'); P.failed = e.message } else err ||= e || Error('A library threw ' + e) } }
    this.k.of = () => this.ctx(); this.A = app.client(E); this.A.boot(false); this.err = () => { const e = err; err = null; return e }; if (E.redirect) return this.open(E.redirect); await this.settle()
  }
  async settle() { for (let i = 0; i < 400; i++) { this.A.flush(); if (this.E.n > 0) { await new Promise(r => { this.E.idle = r; setTimeout(r, 25) }); continue } await this.app.commit(); await this.app.commit(); this.A.flush(); if (!(this.E.n > 0)) break } const e = this.err(); if (e) throw e }
  get status() { return this.E.status }
  path() { return this.E.path }
  text() { const f = n => n.nodeType === 3 ? n.data : n.nodeType === 8 ? '' : n.localName === 'dialog' && !n.open ? '' : n.childNodes.map(f).join(n.nodeType === 1 && /^(div|main|section|ul|table|tr|form|header|footer|nav|tbody|article|aside|body)$/.test(n.localName) ? '\n' : ' '); return f(this.doc.body).replace(/[ \t]+/g, ' ').replace(/ ?\n[\n ]*/g, '\n').trim() }
  shown(n) { for (let q = n; q; q = q.parentNode) if (q.localName === 'dialog' && !q.open) return false; return true }
  name(n) { return (n.getAttribute('aria-label') || n.textContent).replace(/\s+/g, ' ').trim() }
  find(t) { const a = [...this.root.all()].filter(n => this.shown(n) && (['button', 'a', 'summary', 'label'].includes(n.localName) || n.ev?.click)), x = a.filter(n => this.name(n) === t); return x.find(n => n.localName === 'button') || x[0] || a.find(n => this.name(n).includes(t)) }
  input(l) { for (const n of this.root.all()) if (['input', 'textarea', 'select'].includes(n.localName) && this.shown(n)) { const L = n.parentNode, s = n.getAttribute('aria-label') || L.childNodes.find(c => c.localName === 'span')?.textContent.trim(); if (s === l) return n } throw new Bad(`No field labelled ${show(l)} on ${this.path()}. Fields: ${[...this.root.all()].filter(n => ['input', 'textarea', 'select'].includes(n.localName)).map(n => n.getAttribute('aria-label') || n.parentNode.childNodes.find(c => c.localName === 'span')?.textContent.trim()).join(', ') || 'none'}`) }
  async click(t) {
    const n = this.find(t); if (!n) throw new Bad(`Nothing to click called ${show(t)} on ${this.path()}. The page says:\n${this.text().slice(0, 600)}`); if (n.disabled) throw new Bad(`${show(t)} is disabled`)
    const b = n.localName === 'label' && [...n.all()].find(x => x.localName === 'input'); if (b && b.getAttribute('type') === 'checkbox') { b.checked = !b.checked; b.dispatch('change'); return this.settle() }
    const e = n.dispatch('click', { button: 0 }); await this.settle(); if (n.localName === 'a' && !e.prevented && n.getAttribute('href')?.[0] === '/') return this.nav(n.getAttribute('href')); if (n.localName === 'button' && n.getAttribute('type') === 'submit') { let f = n; while (f && f.localName !== 'form') f = f.parentNode; if (f) return this.submit(f) }
  }
  async nav(u) { this.E.path = u; await this.A.nav(u, 1); await this.settle() }
  async submit(f) {
    f ||= [...this.root.all()].find(n => n.localName === 'form'); if (!f) throw new Bad('There is no form on this page')
    for (const n of f.all()) if (['input', 'textarea', 'select'].includes(n.localName)) { const v = n.value, L = n.getAttribute('aria-label') || n.parentNode.childNodes.find(c => c.localName === 'span')?.textContent, a = k => n.hasAttribute(k) ? Number(n.getAttribute(k)) : null, len = [...v].length, no = m => { this.A.notice(`${L}: ${m}`, 'bad'); this.blocked = L }; if (n.getAttribute('type') === 'checkbox') continue; if (n.hasAttribute('required') && !v.trim()) return no('required'), this.settle(); if (v && a('minlength') !== null && len < a('minlength')) return no('too short'), this.settle(); if (v && a('maxlength') !== null && len > a('maxlength')) return no('too long'), this.settle(); if (v && n.getAttribute('type') === 'number' && ((a('min') !== null && +v < a('min')) || (a('max') !== null && +v > a('max')))) return no('out of range'), this.settle(); if (v && n.getAttribute('type') === 'email' && !/^\S+@\S+$/.test(v)) return no('not an email'), this.settle() }
    f.dispatch('submit'); await this.settle()
  }
  async fill(l, v) { const n = this.input(l); n.value = v === null ? '' : typeof v === 'number' ? $num(v) : String(v); n.dispatch('input'); n.dispatch('change'); await this.settle() }
  async check(l) { const n = this.input(l); n.checked = !n.checked; n.dispatch('change'); await this.settle() }
  async pick(l, t) {
    const set = [...this.root.all()].find(f => f.localName === 'fieldset' && this.shown(f) && (f.getAttribute('aria-label') || f.childNodes.find(c => c.localName === 'legend')?.textContent || '').trim() === l); if (set) { const w = set.childNodes.find(c => c.localName === 'div'), k = w.childNodes.find(c => c.textContent.trim() === t); if (!k) throw new Bad(`${show(l)} has no option ${show(t)}. Options: ${w.childNodes.map(c => c.textContent).join(', ')}`); for (const c of w.childNodes) c.firstChild.checked = c === k; k.firstChild.dispatch('change'); return this.settle() }
    const n = this.input(l), o = n.childNodes.find(c => c.textContent.trim() === t); if (!o) throw new Bad(`${show(l)} has no option ${show(t)}. Options: ${n.childNodes.map(c => c.textContent).join(', ')}`); n.value = o.getAttribute('value'); n.dispatch('change'); await this.settle() }
  async press(k) { const f = [...this.root.all()].find(n => n.ev?.keydown); (f || this.root).dispatch('keydown', { key: k, isComposing: false }); await this.settle() }
  count(t) { let c = 0, i = -1; const s = this.text(); while ((i = s.indexOf(t, i + 1)) >= 0) c++; return c }
}
const host9 = () => Math.random().toString(36).slice(2)
export { $Fail, $kn }
