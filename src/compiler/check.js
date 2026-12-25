// المحلل الدلالي: الأسماء، الأنواع، null-safety، تدفق الأسرار، الأصول، ومكان كل دالة
import { HTMLISH } from './parser.js'
import { kids } from './tree.js'
import { asked, signed } from './who.js'
import { strict, fnFrom } from './open.js'
import { parse } from './parser.js'
import { T, r, list, opt, map, secret, rec, fnT, tvar, row, Origin, flow, show, isNum, okBound, subst, assign, fieldsOf, join, sig, METHODS, MUTS, FNS, HTTP, eachRow, rowLabel, holds, seal, veil, occurs, rowHides, meet, files, vague, flat, funs, quiet } from './types.js'
import { TAGS, propOf, VARIANTS, WHEN, GIVES, COLORS, MOTION_NAMES } from './vocab.js'
import { near } from './diag.js'
import { contrast, THEME } from './color.js'
import { constant } from './eval.js'
import { $dash } from '../runtime/std.js'
const secs = ms => +(ms / 1000).toFixed(3) + 's'

// أسماء من لغات ثانية مالها تعريف هنا
// نفس الملف مهما انكتب: ./a.mp4 وa.mp4 وx/../a.mp4، والحرف الكبير مثل الصغير لأن ويندوز وماك ما يفرقون
const plainPath = f => { const o = []; for (const x of String(f).normalize('NFC').replace(/\\/g, '/').split('/')) if (x === '..' && o.length && o.at(-1) !== '..') o.pop(); else if (x && x !== '.') o.push(x); return o.join('/').toLowerCase() }
export const keeps = (list, f) => list.some(g => new RegExp('^' + plainPath(g).split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(plainPath(f)))
const ALIEN = { Math: 'n.round, n.floor, n.ceil, n.abs', Date: 'now', fetch: 'http.get(…)', axios: 'http.get(…)', parseInt: 'x.int', parseFloat: 'x.num', Number: 'x.num', int: 'x.int', float: 'x.num', str: '"{x}"', String: '"{x}"', JSON: 'json(…), parse(…)', localStorage: 'var x = … saved', sessionStorage: 'var x = … saved', setTimeout: 'wait(2s)', sleep: 'wait(2s)', setInterval: 'every 2s', alert: 'notice', useState: 'var', useEffect: 'on change', Promise: 'together', require: 'use', None: 'none', nil: 'none', NULL: 'none', Null: 'none', True: 'yes', TRUE: 'yes', False: 'no', FALSE: 'no', range: '0..n', len: '.count', console: 'print' }
// n رقم السطر، وperson معرّف الشخص مو صفه: السجل يبقى حتى لو انحذف حسابه
const AUDIT = 'store Audit\n  n int unique\n  at time\n  who text\n  person text\n  ip text\n  via text\n  verb text\n  store text\n  row text index\n  changes list {field text, before text?, after text?, hidden flag}\n  seal text\n'
const WORDS = new Set(['yes', 'no', 'none', 'not', 'if', 'match', 'true', 'false', 'null', 'undefined']) // كلمات تبدأ قيمة: لو صارت اسم ما ينقرأ أبدًا
const JSRES = new Set('p v E ev break case catch class const continue debugger default delete do else enum export extends finally for function if import in instanceof new return super switch this throw try typeof var void while with yield let static await async eval arguments implements interface package private protected public undefined NaN Infinity Object Array String Number Math Date JSON Promise Map Set Symbol Error'.split(' '))
const EXITS = new Set(['Return', 'Fail', 'Go', 'Stop', 'Skip'])

const SLOW = new Set(['wait', 'net', 'ext', 'auth'])
const AUTH = new Set(['login', 'logout', 'signup']), KNOWN = new Set([...Object.values(METHODS), ...Object.values(MUTS), HTTP].flatMap(o => Object.keys(o)))
// نوع فيه json أو map: نفس القيمة لها أكثر من كتابة
const loose = (t, seen = new Set()) => { t = r(t); if (t.k === 'json' || t.k === 'map') return true; if (seen.has(t.d || t)) return false; seen.add(t.d || t); return !!(t.of && loose(t.of, seen)) || (t.k === 'rec' || t.k === 'shape' ? Object.values(fieldsOf(t) || {}).some(x => loose(x, seen)) : t.k === 'kind' && t.d.cases.some(c => c.fields.some(f => f.ty && loose(f.ty, seen)))) }
const ACTS = { Return: 'return', Fail: 'fail', Print: 'print', Notice: 'notice', Go: 'go', Delete: 'delete', Expect: 'expect', Try: 'try', Together: 'together', Background: 'background', As: 'as', Stop: 'stop', Skip: 'skip', Pause: 'debug' }
// مقارنة الكلام: بدون تشكيل ولا تطويل ولا علامات، والهمزات والتاء المربوطة سوا
const plain = t => String(t).normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]/gu, '')
const seek = (W, k, c) => { for (let i = c; i + k.length <= W.length; i++) if (k.every((t, j) => W[i + j].t === t)) return i; return -1 }
// وين راح النص: password أو email أو url. واللي يتقارن بكلمة سر (اكتبها مرة ثانية) كلمة سر مثلها
export function boxOf(sym) {
  const seen = new Set(), found = new Set(), go = (s, same) => { if (!s || seen.has(s)) return; seen.add(s); for (const to of s.goes || []) if (typeof to === 'string') { if (!same || to === 'password') found.add(to) } else go(to.same || to.sym, same || !!to.same) }
  go(sym); return ['password', 'email', 'url'].find(k => found.has(k))
}
export class Checker {
  constructor(mods, opts = {}) { this.casts = [] // json.as(…) في برنامج صارم
    this.mods = mods; this.opts = opts; this.stores = []; this.pages = []; this.fns = []; this.views = []; this.tests = []; this.apis = []; this.jobs = []; this.externs = []; this.tops = []; this.motions = []; this.looks = []; this.kinds = []; this.films = []; this.themes = new Map()
    this.app = null; this.theme = []; this.colors = new Map(); this.queries = []; this.ops = new Map(); this.names = new Map(); this.links = []; this.exprs = []; this.uses = new Set(); this.narrow = new Map(); this.rx = false; this.meO = new Origin()
  }
  err(n, code, x) { const s = n.s ?? n.ns, e = n.e ?? n.ne; if (code === 'S005') this.told = [this.diag, s, e]; if (code === 'S001' && this.told?.[0] === this.diag && this.told[1] >= s && this.told[2] <= e) return /* انقال قبل شوي عن نفس السر */; this.diag.err([n.s ?? n.ns, n.e ?? n.ne], code, x) }
  warn(n, code, x) { this.diag.warn([n.s ?? n.ns, n.e ?? n.ne], code, x) }
  js(name) { let b = JSRES.has(name) ? name + '$' : name, c = b, i = 2; while (this.names.has(c)) c = b + '$' + i++; this.names.set(c, 1); return c }

  run() {
    this.mk = new Map(); this.odd = new Set() // حقول قيمتها دالة: اسمها ممكن يشبه دالة من المكتبة
    const fnT = t => !!t && (t.t === 'fn' || fnT(t.of)), odd = n => { if (n.name && fnT(n.type)) this.odd.add(n.name); if (n.k === 'Rec') for (const i of n.items) if (i.name && ['Lam', 'Id', 'Mem'].includes(i.x?.k)) this.odd.add(i.name); for (const k in n) { const v = n[k]; if (v && typeof v === 'object') Array.isArray(v) ? v.forEach(x => x && typeof x === 'object' && odd(x)) : odd(v) } }
    for (const m of this.mods) m.ast.decls.forEach(odd)
    for (const m of this.mods) this.declare(m)
    this.strict = this.app?.props.strict; if (this.strict && !this.audit) { const m = this.app.mod, { s, e } = this.strict; this.enter(m); this.logOf({ k: 'Audit', s, e, w: e - s, mod: m, skip: [], show: [], rules: [] }, m.put) } // الصارم معه السجل
    this.wear(); for (const m of this.mods) this.imports(m)
    if (this.app?.props.languages) this.langs = this.app.props.languages
    for (const m of this.mods) { this.enter(m); this.shapes(m) }
    this.user = this.stores.find(s => s.login) || null
    for (const m of this.mods) { this.enter(m); this.storesOf(m) }
    this.auditOf(); for (const m of this.mods) { this.enter(m); for (const d of m.ast.decls) if (d.k === 'Let' || d.k === 'Var') this.top(d) }
    for (const f of this.fns) this.fn(f)
    for (const m of this.mods) { this.enter(m); for (const d of m.ast.decls) this.decl(d) }
    this.place(); this.linkcheck(); this.unused(); this.shut()
    return this
  }
  enter(m) { this.mod = m; this.diag = m.diag; this.scope = m.scope; this.ctx = { side: 'any', fx: null }; this.narrow = new Map() }

  // ─── التصريحات ───
  // أسماء ورثها كل كائن في JavaScript: لو صارت حقل يختلط الموجود بالموروث
  field(n) { if (n.name && Object.hasOwn(Object.prototype, n.name)) { this.err({ s: n.ns ?? n.s, e: n.ne ?? n.e }, 'N021', { name: n.name }); return false } return true }
  word(n) { if (WORDS.has(n.name)) this.err({ s: n.ns ?? n.s, e: n.ne ?? n.e }, 'N020', { name: n.name }) }
  declare(m) {
    m.scope = { up: null, v: new Map(), top: true }; this.mod = m; this.diag = m.diag
    const put = (d, kind, x = {}) => {
      this.word(d)
      const old = m.scope.v.get(d.name); if (old) { this.err({ s: d.ns, e: d.ne }, 'N001', { name: d.name }); d.sym = { name: d.name, kind, d, mod: m, top: true, js: this.js(d.name), s: d.ns, e: d.ne, uses: [], ...x }; return null } // نكمل الفحص على المكرر بدون ما ينستخدم
      const sym = { name: d.name, kind, d, mod: m, top: true, js: this.js(d.name), s: d.ns, e: d.ne, uses: [], ...x }; d.sym = sym; m.scope.v.set(d.name, sym); return sym
    }
    m.put = put; for (const d of m.ast.decls) {
      d.mod = m
      switch (d.k) {
        case 'App': if (this.app) this.err(d, 'N002', { what: 'app' }); this.app = d; break
        case 'Theme': if (d.name) { if (this.themes.has(d.name)) this.err({ s: d.ns, e: d.ne }, 'N001', { name: d.name }); this.themes.set(d.name, d); break } for (const i of d.items) { this.theme.push(i); if (i.type === 'color') this.colors.set(i.name, i) } break
        case 'Store': if (put(d, 'store')) { if (this.stores.some(s => s.name === d.name)) this.err({ s: d.ns, e: d.ne }, 'N001', { name: d.name }); this.stores.push(d) } break
        case 'Shape': put(d, 'shape'); break
        case 'Kind': if (put(d, 'kind')) { this.kinds.push(d); for (const c of d.cases) { this.word(c); if (d.cases.find(x => x.name === c.name) !== c) { this.err(c, 'N001', { name: c.name }); continue } const o = m.scope.v.get(c.name); if (o && o.kind !== 'case') this.err(c, 'N001', { name: c.name }); else if (o) (o.more ||= [o]).push({ name: c.name, kind: 'case', d, c, top: true, mod: m, uses: [] }); else m.scope.v.set(c.name, { name: c.name, kind: 'case', d, c, top: true, mod: m, s: c.s, e: c.e, uses: [] }) } } break
        case 'Fn': if (put(d, 'fn')) this.fns.push(d); break
        case 'View': if (!/^\p{Lu}/u.test(d.name) && !/^\p{Lo}/u.test(d.name)) this.warn({ s: d.ns, e: d.ne }, 'W001', { name: d.name[0].toUpperCase() + d.name.slice(1) }); if (put(d, 'view')) this.views.push(d); break
        case 'Page': this.pages.push(d); break
        case 'Film': if (put(d, 'film')) this.films.push(d); break
        case 'Layout': if (this.layout) this.err(d, 'N002', { what: 'layout' }); this.layout = d; break
        case 'Look': put(d, 'look'); break
        case 'Motion': if (put(d, 'motion')) this.motions.push(d); break
        case 'Secret': put(d, 'secret'); this.secrets = (this.secrets || []); this.secrets.push(d); break
        case 'Test': this.tests.push(d); break
        case 'Every': this.jobs.push(d); break
        case 'Audit': if (this.audit) { this.err({ s: d.s, e: d.s + 1 }, 'N002', { what: 'audit' }); break } this.logOf(d, put); break
        case 'Seed': if (this.seed) this.err(d, 'N002', { what: 'seed' }); this.seed = d; break
        case 'Api': this.apis.push(d); break
        case 'UseJs': for (const x of d.sigs) { x.from = d; if (put(x, 'extern')) this.externs.push(x) } break
        case 'Let': case 'Var': put(d, d.k === 'Var' ? 'var' : 'let', { reactive: d.k === 'Var' }); this.tops.push(d); break
      }
    }
  }
  // مخزن السجل: يعرفه الفاحص مثل أي مخزن، وتنقرا منه الصفحات، وما يكتب فيه إلا الخادم نفسه
  logOf(d, put) {
    this.audit = d; const st = parse(AUDIT, { err() {}, warn() {} }).decls[0], at = { s: d.s, e: d.s + (d.w || 5) }, go = n => { for (const k in n) { const v = n[k]; if (k === 's' || k === 'ns') n[k] = at.s; else if (k === 'e' || k === 'ne') n[k] = at.e; else if (v && typeof v === 'object') go(v) } }
    go(st); st.built = 1; st.rules = d.rules; st.mod = d.mod; d.store$ = st; const old = this.stores.find(q => q.name === st.name); if (old) old.mod.diag.err([old.ns, old.ne], 'N001', { name: st.name }); else if (put(st, 'store')) this.stores.push(st)
  }
  // أسماء skip وshow: موجودة فعلًا، والسر ما ينكشف
  auditOf() {
    const A = this.audit; if (!A) return; this.enter(A.mod); for (const w of ['skip', 'show']) for (const q of A[w]) {
      const s = this.look(q.store), d = s?.kind === 'store' && !s.d.built ? s.d : null; if (!d) { this.err({ s: q.ss, e: q.se }, 'N018', { name: q.store, near: near(q.store, this.stores.filter(x => !x.built).map(x => x.name)) }); continue } this.ref(s, { s: q.ss, e: q.se }); if (!q.field) continue
      const f = d.fmap[q.field]; if (!f) this.err(q, 'N004', { name: q.field, on: d.name, near: near(q.field, Object.keys(d.fmap)) }); else if (w === 'show' && holds(f.ty)) this.err(q, 'S001', { what: 'the audit log' })
    }
  }
  // هوية ثانية باسم: تبدّل من الأساسية اللي تذكره بس. تنختار من الأمر، أو من الفيلم، أو من app
  wear() {
    const base = new Set([...Object.keys(THEME), ...this.theme.map(i => i.name)]), from = this.app?.props.theme, film = this.opts.film && this.films.find(d => d.name === this.opts.film)?.set.theme, near$ = n => near(n, [...this.themes.keys()])
    for (const d of this.themes.values()) for (const i of d.items) if (i.type === 'color' && !base.has(i.name)) d.mod.diag.err([i.s, i.e], 'N023', { name: i.name, theme: d.name })
    if (from && !this.themes.has(from.name)) this.app.mod.diag.err([from.s, from.e], 'N022', { name: from.name, near: near$(from.name) })
    for (const d of this.films) { const t = d.set.theme; if (t && !this.themes.has(t.v)) d.mod.diag.err([t.s, t.e], 'N022', { name: t.v, near: near$(t.v) }) }
    this.film = this.opts.film ? this.films.find(d => d.name === this.opts.film) : null; this.worn = this.opts.theme || film?.v || from?.name; const d = this.themes.get(this.worn); if (d) for (const i of d.items) { this.theme = this.theme.filter(x => x.name !== i.name); this.theme.push(i); if (i.type === 'color') this.colors.set(i.name, i) }
    for (const i of this.theme) if (i.type === 'travel' && !MOTION_NAMES.includes(i.m.v)) { const m = this.motions.find(q => q.name === i.m.v); if (m) i.m.sym = m.sym; else (m0 => m0.err([i.m.s, i.m.e], 'N011', { name: i.m.v, near: near(i.m.v, [...MOTION_NAMES, ...this.motions.map(q => q.name)]) }))(this.mods.find(q => q.ast?.some?.(d => d.k === 'Theme' && d.items.includes(i)))?.diag || this.mods.at(-1).diag) }
  }
  imports(m) {
    this.enter(m)
    for (const d of m.ast.decls) if (d.k === 'Use' && d.target) {
      if (!d.names.length) { for (const [n, s] of d.target.scope.v) if (!m.scope.v.has(n) && !s.imported) m.scope.v.set(n, s) }
      else for (const n of d.names) {
        const s = d.target.scope.v.get(n.name)
        if (!s) { this.err(n, 'N003', { name: n.name, from: d.target.file, near: near(n.name, [...d.target.scope.v.keys()]) }); continue }
        if (m.scope.v.has(n.as) && m.scope.v.get(n.as) !== s) { this.err(n, 'N001', { name: n.as }); continue }
        m.scope.v.set(n.as, s); this.ref(s, n)
        if (s.kind === 'kind') for (const c of s.d.cases) if (!m.scope.v.has(c.name)) m.scope.v.set(c.name, d.target.scope.v.get(c.name))
      }
    }
  }
  ty(n, tps) { // عقدة نوع ← نوع
    if (!n) return null
    switch (n.t) {
      case 'opt': return opt(this.ty(n.of, tps)); case 'list': return { ...list(this.ty(n.of, tps)), ...(n.lo !== undefined && { lo: n.lo, hi: n.hi }) }; case 'map': return map(this.ty(n.of, tps)); case 'secret': return secret(this.ty(n.of, tps))
      case 'fn': return fnT(n.params.map(p => this.ty(p, tps)), n.ret ? this.ty(n.ret, tps) : T.unit)
      case 'rec': n.fields.forEach(f => this.field(f)); return rec(Object.fromEntries(n.fields.map(f => [f.name, this.ty(f.type, tps)])))
      case 'inline': { const d = { k: 'Kind', name: n.nm || 'kind', tps: [], cases: n.cases, s: n.s, e: n.e, inline: true }; d.sym = { js: this.js('K$' + (n.nm || 'kind').replace('.', '_')), kind: 'kind', d }; this.kinds.push(d); for (const c of n.cases) if (!this.scope.v.has(c.name)) this.scope.v.set(c.name, { name: c.name, kind: 'case', d, c, top: true, mod: this.mod, s: c.s, e: c.e, uses: [] }); else { const o = this.scope.v.get(c.name); if (o.kind === 'case') (o.more ||= [o]).push({ name: c.name, kind: 'case', d, c, top: true, uses: [] }) } for (const c of n.cases) for (const f of c.fields || []) { this.field(f); if (c.fields.find(x => x.name === f.name) !== f) this.err({ s: f.ns ?? f.s, e: f.ne ?? f.e }, 'N001', { name: f.name }); f.ty ||= this.ty(f.type) } return { k: 'kind', d, args: [] } }
    }
    const b = { ...(n.lo !== undefined && n.lo !== null ? { lo: n.lo } : {}), ...(n.hi !== undefined && n.hi !== null ? { hi: n.hi } : {}) }
    if (tps?.includes(n.name)) return tps.map?.get?.(n.name) || { k: 'tp', name: n.name }
    if (['email', 'url'].includes(n.name)) return { k: 'text', fmt: n.name, hi: 320, ...b }
    if (n.name === 'password') { if (this.strict && !n.weak && [n.lo, n.hi].some(x => x !== undefined && x !== null && x < 12)) { n.weak = 1; this.err(n, 'S029', {}) } return secret({ k: 'text', fmt: 'password', lo: this.strict ? 12 : 8, hi: 200, ...b }) }
    if (['image', 'video', 'file'].includes(n.name)) this.takesFiles = true
    if (n.name === 'image' || n.name === 'video') return { k: 'file', media: n.name }
    if (n.name === 'duration') return T.dur
    if (n.name !== 'err' && n.name !== 'none' && n.name !== 'unit' && n.name !== 'page' && T[n.name]) return Object.keys(b).length ? { k: n.name, ...b } : T[n.name]
    const s = this.look(n.name)
    if (s) {
      this.ref(s, n)
      if (s.kind === 'store' && n.field) { const f = s.d.fmap?.[n.field] || s.d.fields.find(x => x.name === n.field); if (f && !f.ty) { if (f.type.t === 'inline') f.type.nm = s.d.name + '.' + f.name; f.ty = this.ty(f.type) } if (f) { const t = r(f.ty); return t.k === 'secret' ? t.of : t.k === 'opt' && r(t.of).k === 'secret' ? opt(r(t.of).of) : f.ty } this.err(n, 'N004', { name: n.field, on: s.d.name, near: near(n.field, s.d.fields.map(x => x.name)) }); return T.err }
      if (s.kind === 'store') return row(s.d)
      if (s.kind === 'shape' || s.kind === 'kind') { if (n.args.length !== s.d.tps.length) this.err(n, 'T001', { name: n.name, want: s.d.tps.length, got: n.args.length }); return { k: s.kind, d: s.d, args: s.d.tps.map((_, i) => n.args[i] ? this.ty(n.args[i], tps) : T.err) } }
    }
    const pool = ['num', 'int', 'text', 'flag', 'time', 'duration', 'money', 'color', 'email', 'url', 'password', 'image', 'video', 'file', 'json', ...this.typeNames()]
    this.err(n, 'T002', { name: n.name, near: { string: 'text', str: 'text', boolean: 'flag', bool: 'flag', number: 'num', float: 'num', integer: 'int', date: 'time', array: 'list' }[n.name.toLowerCase()] || near(n.name, pool) }); return T.err
  }
  typeNames() { const o = []; for (let s = this.scope; s; s = s.up) for (const [n, x] of s.v) if (['store', 'shape', 'kind'].includes(x.kind)) o.push(n); return o }
  shapes(m) { for (const d of m.ast.decls) { if (d.k === 'Shape') { let c; d.ftypes = () => { if (!c) { const sv = [this.mod, this.diag, this.scope]; this.enter(m); c = Object.fromEntries(d.fields.map(f => [f.name, this.ty(f.type, d.tps)])); [this.mod, this.diag, this.scope] = sv } return c } } if (d.k === 'Kind') for (const c of d.cases) for (const f of c.fields) f.node = d } }
  storesOf(m) {
    const once = fs => fs.forEach(f => { this.field(f); if (fs.find(x => x.name === f.name) !== f) this.err({ s: f.ns ?? f.s, e: f.ne ?? f.e }, 'N001', { name: f.name }) })
    for (const d of m.ast.decls) if (d.k === 'Shape') { once(d.fields); d.ftypes() } else if (d.k === 'Kind') for (const c of d.cases) { once(c.fields); for (const f of c.fields) f.ty = this.ty(f.type, d.tps) }
    // نوع يحتوي نفسه بمعامل يكبر كل مرة (N<list t> داخل N<t>) ما له نهاية
    for (const d of m.ast.decls) if ((d.k === 'Shape' || d.k === 'Kind') && d.tps.length) {
      const seen = new Set(), todo = [{ k: d.k.toLowerCase(), d, args: d.tps.map(n => ({ k: 'tp', name: n })) }], walk = t => { t = r(t); if (t.k === 'kind' || t.k === 'shape') todo.push(t); else if (t.of) walk(t.of); else if (t.k === 'rec') Object.values(t.f).forEach(walk) }
      for (let t; (t = todo.pop()) && seen.size < 60;) { const k = show(t); if (seen.has(k)) continue; seen.add(k); const mp = new Map(t.d.tps.map((n, i) => [n, t.args[i]])); for (const x of t.k === 'shape' ? Object.values(t.d.ftypes()) : t.d.cases.flatMap(c => c.fields.map(f => f.ty ||= this.ty(f.type, t.d.tps)))) walk(subst(x, mp)) }
      if (seen.size >= 60) this.err({ s: d.ns ?? d.s, e: d.ne ?? d.e }, 'T038', { name: d.name })
    }
    const stores = [...m.ast.decls.filter(d => d.k === 'Store'), ...(this.audit?.mod === m ? [this.audit.store$] : [])]
    for (const d of stores) {
      d.fmap = Object.create(null)
      for (const f of d.fields) {
        this.word(f); this.field(f); if (d.fmap[f.name] || f.name === 'id') { this.err(f, 'N001', { name: f.name }); f.ty = T.err; continue }
        if (f.type.t === 'inline') f.type.nm = d.name + '.' + f.name
        let t = f.ty || this.ty(f.type); if (f.mods.secret) t = secret(t); f.ty = t; d.fmap[f.name] = f
        const b = r(t.k === 'opt' ? t.of : t); if (b.k === 'row' && b.st.k !== 'Store') f.ty = T.err
        if (b.k === 'fn') this.err(f, 'T003', { type: show(t) }); if (f.mods.unique && loose(t)) this.err(f, 'T040', { name: f.name, type: show(t) })
      }
    }
    for (const d of m.ast.decls) if (d.k === 'Shape') { const t = d.ftypes(); for (const f of d.fields) if (f.init) { f.ctx = this.ctx = { side: 'any', fx: new Map(), calls: new Map() }; this.fit(f.init, t[f.name], 'default') } }
    for (const d of stores) {
      for (const f of d.fields) if (f.init) { f.ctx = this.ctx = { side: 'server', fx: new Map(), calls: new Map(), trusted: true }; this.withFacts(this.user ? [['me', row(this.user, this.meO)]] : [], () => this.fit(f.init, f.ty, 'default')) }
      for (const ru of d.rules) {
        for (const o of ru.only) if (!d.fmap[o]) this.err(ru, 'N004', { name: o, on: d.name, near: near(o, Object.keys(d.fmap)) })
        if (ru.cond) { ru.ctx = this.ctx = { side: 'server', fx: new Map(), calls: new Map(), trusted: true, rule: true }; this.withFacts(this.user ? [['me', row(this.user, this.meO)]] : [], () => this.fieldScope(row(d), () => this.cond(ru.cond))); const c = ru.cond; if (c.k === 'Flag') ru.all = c.v }
      }
      if (d.login) { const f = d.fmap[d.login.field]; if (!f) this.err(d.login, 'N004', { name: d.login.field, on: d.name, near: near(d.login.field, Object.keys(d.fmap)) }); else f.mods.unique = true; if (!d.fields.some(x => r(x.ty).k === 'secret' && r(x.ty).of.fmt === 'password')) this.err(d.login, 'S004', { store: d.name }) }
    }
  }
  // قاعدة تنفع هالمخزن فعلًا: صاحب الصف لو فيه حقل يشير لحساب، وإلا الجميع
  aRule(st) { if (st.built) return this.user?.fields.some(f => f.name === 'role') ? 'when me.role == admin' : 'when me'; if (st === this.user) return 'when it == me'; const f = Object.values(st.fmap || {}).find(f => { let t = f.ty && r(f.ty); if (t?.k === 'opt') t = r(t.of); return this.user && t?.k === 'row' && t.st === this.user }); return f ? `when ${f.name} == me` : this.user ? 'when me' : 'everyone' }
  rulesFor(st, verb, field) { const all = st.rules.filter(x => x.verbs.includes(verb)); const sp = field ? all.filter(x => x.only.includes(field)) : []; return sp.length ? sp : all.filter(x => !x.only.length) }
  open(st, verb) { return this.rulesFor(st, verb).some(x => x.all === true) }
  top(d) {
    this.at = d; this.top_(d)
  }
  top_(d) { d.ctx = this.ctx = { side: 'any', fx: new Map(), calls: new Map(), top: true }; const t = d.type ? this.ty(d.type) : null; const x = t ? (this.fit(d.x, t, 'value'), t) : this.x(d.x); d.sym.type = this.settle(x); this.leak(d.x, d.sym.type, 'page'); d.sym.reactive = d.k === 'Var' || !!d.x.rx; d.fx = this.ctx.fx; d.done = true }
  settle(t) { t = r(t); if (t.k === 'none') return opt(tvar()); if (t.lo !== undefined || t.fmt) return t.k === 'text' && !t.fmt ? T.text : t; return t }

  // القيمة الافتراضية: اللي تناديه وتلمسه ينحفظ لحاله معها، وينحسب على الدالة بعد
  deft(p, t, js) { const c = this.ctx, { fx, calls } = c; p.fx = c.fx = new Map(); p.calls = c.calls = new Map(); this.fit(p.init, t, 'default'); if (js) this.whole(p.init); c.fx = fx; c.calls = calls; for (const k of ['fx', 'calls']) for (const [a, b] of p[k]) if (!c[k].has(a)) c[k].set(a, b) }
  fn(d) {
    if (d.done) return; if (d.busy) return; d.busy = true
    const sv = this.save(); this.enter(d.mod)
    const tps = [...d.tps]; tps.map = new Map(d.tps.map(n => { const v = tvar(); v.name = n; v.rigid = true; return [n, v] }))
    this.scope = { up: d.mod.scope, v: new Map() }
    d.ctx = this.ctx = { side: d.trusted || d.server || d.needs ? 'server' : 'any', fx: new Map(), calls: new Map(), fn: d, trusted: d.trusted, ret: d.ret ? this.ty(d.ret, tps) : null }
    d.pt = d.params.map(p => { const t = p.type ? this.ty(p.type, tps) : tvar(); if (p.init) this.deft(p, t); return t }); d.params.forEach((p, i) => this.def(p, 'param', d.pt[i])) // القيمة الافتراضية تنحسب عند اللي ينادي، فما تشوف باقي المعاملات
    if (d.needs) this.cond(d.needs)
    const nf = d.needs ? this.facts(d.needs).yes : []
    this.withFacts(nf, () => {
      if (d.expr) { if (d.ctx.ret) this.fit(d.expr, d.ctx.ret, 'result'); else d.ctx.ret = this.x(d.expr) }
      else { d.rets = 0; const ends = this.stmts(d.body, 'act'); if (!d.ctx.ret) d.ctx.ret = T.unit; else if (r(d.ctx.ret).k !== 'unit' && !ends && r(d.ctx.ret).k !== 'opt') this.err({ s: d.ns, e: d.ne }, 'T004', { name: d.name, type: show(d.ctx.ret) }) }
    })
    d.rt = d.ctx.ret; d.done = true
    for (const q of d.expects) { this.ctx = { side: 'any', fx: new Map(), calls: new Map() }; this.scope = { up: d.mod.scope, v: new Map() }; this.cond(q.x); this.exprs.push({ d, q }) }
    this.restore(sv)
  }
  save() { const o = [this.mod, this.diag, this.scope, this.ctx, this.narrow, this.rx, this.bg]; this.bg = false; return o }
  restore(s) { [this.mod, this.diag, this.scope, this.ctx, this.narrow, this.rx, this.bg] = s }
  decl(d) {
    this.enter(d.mod)
    const cli = x => { this.ctx = { side: 'client', fx: new Map(), calls: new Map(), ...x }; d.ctx = this.ctx }
    switch (d.k) {
      case 'View': {
        cli({ view: d }); this.scope = { up: d.mod.scope, v: new Map() }; this.viewSig(d); for (const p of d.params) this.def(p, 'vparam', p.ty, { reactive: true, bind: p.var })
        this.vstmts(d.body); for (const c of d.inits || []) { for (const [f, at] of c.calls) if (!d.ctx.calls.has(f)) d.ctx.calls.set(f, at); for (const [f, at] of c.shown || []) (d.ctx.shown ||= new Map()).set(f, at) } break
      }
      case 'Page': {
        cli({ page: d }); this.scope = { up: d.mod.scope, v: new Map() }
        for (const p of d.path) if (typeof p === 'object') { p.ty = p.type ? this.ty(p.type) : T.text; this.def(p, 'param', p.ty); if (!['text', 'int', 'num', 'kind'].includes(r(p.ty).k)) this.err(p, 'T005', { type: show(p.ty) }) }
        if (d.needs) { const c = this.ctx, fx = c.fx, calls = c.calls; d.gate = { ctx: { fx: c.fx = new Map(), calls: c.calls = new Map() }, mod: d.mod }; this.cond(d.needs); if (d.redirect) this.x(d.redirect); for (const [k, v] of c.fx) if (!fx.has(k)) fx.set(k, v); for (const [k, v] of c.calls) if (!calls.has(k)) calls.set(k, v); c.fx = fx; c.calls = calls }
        if (d.each) { const t = this.x(d.each); if (r(t).k !== 'list') this.err(d.each, 'T006', { want: 'list', got: show(t) }) }
        this.withFacts(d.needs ? this.facts(d.needs).yes : [], () => this.vstmts(d.body))
        const h = d.body.filter(b => b.k === 'El' && b.tag === 'title'); if (h.length > 1) this.warn(h.at(-1), 'W002', {})
        const pat = d.path.map(p => typeof p === 'string' ? p : '{}').join(''); if (this.pages.some(q => q !== d && q.pat === pat)) this.err({ s: d.ps, e: d.pe }, 'N005', { path: pat }); d.pat = pat; break
      }
      case 'Film': {
        const uses = this.uses; if (this.film !== d) this.uses = new Set(uses); cli({ film: d }); this.scope = { up: d.mod.scope, v: new Map() }; const q = d.set, bad = (n, want) => this.err(n, 'F009', { want }), int = Number.isInteger
        if (q.size && !q.size.v.every(n => int(n) && n >= 16 && n <= 7680 && !(n % 2))) bad(q.size, 'size: two even whole numbers, for example 1080 1920'); if (q.fps && !(int(q.fps.v) && q.fps.v >= 1 && q.fps.v <= 120)) bad(q.fps, 'fps: a whole number from 1 to 120'); if (q.loudness && !(q.loudness.v >= -40 && q.loudness.v <= -5)) bad(q.loudness, 'loudness: a number from -40 to -5')
        const plain = (t, up = []) => { t = r(t); return ['text', 'int', 'num', 'flag', 'dur', 'color', 'err'].includes(t.k) || (['opt', 'list'].includes(t.k) && plain(t.of, up)) || (['rec', 'shape'].includes(t.k) && !(t.k === 'shape' && up.includes(t.decl ?? t.name)) && Object.values(fieldsOf(t)).every(f => plain(f, t.k === 'shape' ? [...up, t.decl ?? t.name] : up))) }
        for (const p of d.params) { p.ty = p.type ? this.ty(p.type) : p.init ? this.settle(this.x(p.init)) : T.text; if (p.init && p.type) this.fit(p.init, p.ty, 'default'); if (!plain(p.ty)) this.err(p, 'F010', { type: show(p.ty) }); this.def(p, 'param', p.ty) }
        const top = l => { for (const b of l) { if (b.k === 'El' && (!TAGS[b.tag].film || ['footage', 'captions'].includes(b.tag))) this.err({ s: b.ts, e: b.te }, 'F003', { what: b.tag, where: b.tag === 'footage' ? 'scene' : 'scene, over' }); else for (const x of [b.k === 'El' ? null : b.body, b.then, b.els, b.empty, ...(b.arms || []).map(a => a.body)]) if (x) top(x) } }; top(d.body)
        this.follow(d); this.vstmts(d.body); if (this.opts.rules?.keepLook) this.keepLook(d, [this.opts.rules.keepLook].flat()); if (!this.has$(d.body, 'scene')) this.err({ s: d.ns, e: d.ne }, 'F011', { name: d.name }); this.uses = uses; break
      }
      case 'Layout': cli({ layout: d }); this.scope = { up: d.mod.scope, v: new Map() }; this.vstmts(d.body); break
      case 'Look': cli({ look: d }); this.looks.push(d); for (const p of d.props) this.prop(p, null); break
      case 'Motion': cli({ look: d }); this.looks.push(d); for (const st of d.steps) for (const p of st.props) this.prop(p, { svg: 2 }); break
      case 'Test': this.ctx = d.ctx = { side: 'server', fx: new Map(), calls: new Map(), trusted: true, test: true }; this.scope = { up: d.mod.scope, v: new Map() }; this.stmts(d.body, 'act'); break
      case 'Seed': this.ctx = d.ctx = { side: 'server', fx: new Map(), calls: new Map(), trusted: true, noone: true }; this.scope = { up: d.mod.scope, v: new Map() }; this.stmts(d.body, 'act'); break
      case 'Every': this.ctx = d.ctx = { side: 'server', fx: new Map(), calls: new Map(), trusted: true, noone: true }; this.fit(d.dur, T.dur, 'interval'); this.scope = { up: d.mod.scope, v: new Map() }; this.stmts(d.body, 'act'); break
      case 'Api': {
        this.ctx = d.ctx = { side: 'server', fx: new Map(), calls: new Map(), api: d, trusted: false, ret: null }; this.scope = { up: d.mod.scope, v: new Map() }
        for (const p of d.path) if (typeof p === 'object') { p.ty = p.type ? this.ty(p.type) : T.text; this.def(p, 'param', p.ty) }
        for (const p of d.params) { p.ty = p.type ? this.ty(p.type) : T.json; if (p.init) this.deft(p, p.ty); this.def(p, 'param', p.ty) }
        if (d.needs) this.cond(d.needs)
        this.withFacts(d.needs ? this.facts(d.needs).yes : [], () => this.stmts(d.body, 'act'))
        eachRow(d.ctx.ret || T.unit, t => { t.o.all = true }); break
      }
    }
  }
  viewSig(d) { if (d.sigd) return; d.sigd = true; const sv = this.save(); this.enter(d.mod); for (const p of d.params) { p.ty = p.type ? this.ty(p.type) : tvar(); if (p.init) { const c = this.ctx = { side: 'client', fx: new Map(), calls: new Map(), view: d }; this.fit(p.init, p.ty, 'default'); (d.inits ||= []).push(c) } } this.restore(sv) }

  // ─── النطاقات والتضييق ───
  def(n, kind, type, x = {}) {
    if (n.name === '_') return null
    this.word(n)
    const s = { name: n.name, kind, type, file: this.diag?.file, s: n.ns ?? n.s, e: n.ne ?? n.e, uses: [], js: JSRES.has(n.name) ? n.name + '$' : n.name, ...x }
    if (this.scope.v.has(n.name)) this.err({ s: s.s, e: s.e }, 'N001', { name: n.name })
    this.scope.v.set(n.name, s); n.sym = s; (this.locals ||= []).push({ s, diag: this.diag }); return s
  }
  ref(s, n) { if (!s?.uses) return; s.uses.push(n); (this.refs ||= []).push({ file: this.diag?.file, s: n.s, e: n.e, sym: s }) }
  look(name) { for (let s = this.scope; s; s = s.up) { if (s.fields && (name in s.fields.st.fmap || name === 'id')) return { field: s, name }; const x = s.v.get(name); if (x) return x } return null }
  push(f, x = {}) { const o = this.scope; this.scope = { up: o, v: new Map(), ...x }; try { return f() } finally { this.scope = o } }
  fieldScope(t, f) { return this.push(() => { this.def({ name: 'it', s: 0, e: 0 }, 'it', t); return this.push(f, { fields: r(t) }) }) }
  recScope(t, f) { return this.push(() => { this.def({ name: 'it', s: 0, e: 0 }, 'it', t); return this.push(f, { recf: t }) }) }
  // مفتاح القيمة: رقم الرمز ثم المسار. الاسم ما يكفي، لأن where داخل where فيها it ثانية بنفس الحقول
  num(s) { if (!s) return 0; if (!s.uid) { s.uid = this.uid = (this.uid || 0) + 1; (this.syms ||= []) [s.uid] = s } return s.uid }
  // اللي يبقى معروف داخل دالة تشتغل بعدين: ثابت ما يتغير. المتغير والحقول ممكن تتبدل قبل ما تنادى
  lasting() { const m = new Map(); for (const [k, t] of this.narrow) { const q = /^#(\d+)$/.exec(k), s = q && this.syms[q[1]]; if (k === 'me' || (s && s.kind !== 'var' && !s.bind && !s.reactive)) m.set(k, t) } return m }
  // دالة تنادى بعد الشرط ممكن تغيّر اللي انعرف منه. نكتفي بالأسماء: حقول ومتغيرات تنكتب، وصفوف تنحذف، ودخول وخروج. الزيادة هنا تطلب سؤال ثاني بس، والنقص يكسر البرنامج
  marks(body, look, own = new Set()) {
    const t = { f: new Set(), v: new Set(), del: false, me: 0, any: false, fns: [] }, w = q => {
      if ((q.k === 'Let' || q.k === 'Var') && q.name) own.add(q.name); if (q.k === 'Delete') t.del = true
      if (q.k === 'Assign') { if (q.target.k === 'Mem') t.f.add(q.target.name); else if (q.target.k === 'Id') t.v.add(q.target.name) }
      if (q.k === 'Id') { const s = look(q.name); if (s?.kind === 'fn') t.fns.push(s.d); else if (!s && AUTH.has(q.name)) t.me = Math.max(t.me, q.name === 'logout' ? 2 : 1) }
      if (q.k === 'Call') { const f = q.f, s = f.k === 'Id' && look(f.name); if (f.k === 'Id' ? own.has(f.name) || ['param', 'vparam', 'let', 'var', 'item'].includes(s?.kind) : f.k !== 'Mem' || this.odd.has(f.name) || !(KNOWN.has(f.name) || (f.o.k === 'Id' && look(f.o.name)?.kind === 'store'))) t.any = true } // دالة وصلت كقيمة: ممكن تكون أي دالة
      kids(q).forEach(w)
    }; (Array.isArray(body) ? body : [body]).forEach(q => q && w(q)); own.forEach(n => t.v.delete(n)); return t
  }
  own(d) { let m = this.mk.get(d); if (!m) this.mk.set(d, m = this.marks(d.expr || d.body, n => d.mod.scope.v.get(n), new Set(d.params.map(p => p.name)))); return m }
  reach(t) {
    const o = { f: new Set(), v: new Set(), del: false, me: 0 }, seen = new Set(), go = q => { q.f.forEach(x => o.f.add(x)); q.v.forEach(x => o.v.add(x)); o.del ||= q.del; o.me = Math.max(o.me, q.any ? 2 : q.me); for (const d of q.any ? this.fns : q.fns) if (!seen.has(d)) { seen.add(d); go(this.own(d)) } }; go(t); return o
  }
  spoilt(k, ty, t) {
    const p = k.split('.'), s = k[0] === '#' && this.syms[p[0].slice(1)]; if (p[0] === 'me' && (t.me === 2 || (t.me && p.length > 1))) return true // بعد login فيه me، بس حقوله لشخص ثاني
    if (s && t.v.size && (s.bind || (s.top && t.v.has(s.name)))) return true; if (p.slice(1).some(x => t.f.has(x))) return true
    return !!t.del && p.length > 1 && r(ty).k === 'row' && (t.del === true || r(ty).st === t.del) // حذف صف يفرّغ الحقول اللي تشير له
  }
  spoil(t) { for (let m = this.narrow; m; m = m.up) for (const [k, ty] of [...m]) if (this.spoilt(k, ty, t)) for (const q of [...m.keys()]) if (q === k || q.startsWith(k + '.')) m.delete(q) }
  here(n) { return this.reach(this.marks(n, x => this.look(x))) }
  key(n) { if (n.k === 'Cut') return this.key(n.x); if (n.k === 'Id') return n.name === 'me' ? 'me' : n.field ? `#${this.num(n.itsym)}.${n.name}` : n.sym ? '#' + this.num(n.sym) : null; if (n.k === 'Mem') { const k = this.key(n.o); return k && k + '.' + n.name } return null }
  facts(c) {
    const o = { yes: [], no: [] }, add = (n, side) => { const k = this.key(n); if (k && n.ty && r(n.ty).k === 'opt') o[side].push([k, r(n.ty).of]) }
    if (c.k === 'Id' || c.k === 'Mem') { add(c, 'yes'); if (c.k === 'Mem' && c.safe) add(c.o, 'yes') }
    else if (c.k === 'Not') { const f = this.facts(c.x); return { yes: f.no, no: f.yes } }
    else if (c.k === 'Bin' && c.op === 'and') { const a = this.facts(c.a), b = this.facts(c.b); return { yes: [...this.kept(a.yes, c.b), ...b.yes], no: [] } }
    else if (c.k === 'Bin' && c.op === 'or') { const a = this.facts(c.a), b = this.facts(c.b); return { yes: [], no: [...this.kept(a.no, c.b), ...b.no] } }
    else if (c.k === 'Bin' && (c.op === '!=' || c.op === '==')) {
      const n = c.b.k === 'None' ? c.a : c.a.k === 'None' ? c.b : null; if (n) add(n, c.op === '!=' ? 'yes' : 'no')
      else if (c.op === '==') for (const [p, q] of [[c.a, c.b], [c.b, c.a]]) if (r(q.ty || T.err).k !== 'opt') { add(p, 'yes'); if (p.k === 'Mem' && p.safe) add(p.o, 'yes') }
    }
    return o
  }
  kept(fs, n) { if (!fs.length) return fs; const t = this.here(n); return fs.filter(([k, ty]) => !this.spoilt(k, ty, t)) }
  // النوع بعد الشرط. nar: الشرط من داخل where نفسه، والقيمة تنحسب قبله، فممكن تكون none
  nw(n) { const k = this.key(n), t = k && this.narrow.get(k); if (t && this.qn && this.qn.get(k) !== t) n.nar = 1; return t }
  withFacts(fs, f, own) { if (!fs.length && !own) return f(); const o = this.narrow; this.narrow = new Map(o); this.narrow.up = own === 'later' ? null : o; for (const [k, t] of fs) this.narrow.set(k, t); try { return f() } finally { this.narrow = o } }
  // القيمة تغيّرت: اللي انعرف عنها قبل ما عاد يصح، هنا وفي كل اللي حولنا. row: حقل في صف، والصف نفسه ممكن يكون له اسم ثاني
  forget(k, row) { const s = row && '.' + row; for (let m = this.narrow; m; m = m.up) for (const q of [...m.keys()]) if ((k && (q === k || q.startsWith(k + '.'))) || (s && (q + '.').includes(s + '.'))) m.delete(q) }
  // حلقة تغيّر قيمة: من أول لفة ما نعتمد على شي يتغير في آخرها
  loops(body) {
    const w = q => { if (!q || typeof q !== 'object') return; if (Array.isArray(q)) return q.forEach(w); if (q.k === 'Assign') { let t = q.target, p = ''; if (t.k === 'Mem') this.forget(null, t.name); while (t.k === 'Mem') { p = '.' + t.name + p; t = t.o } const s = t.k === 'Id' && this.look(t.name); if (s && !s.field) this.forget('#' + this.num(s) + p) } for (const [k, v] of Object.entries(q)) if (k !== 'ty' && k !== 'sym' && v && typeof v === 'object') w(v) }; w(body); this.spoil(this.here(body))
  }

  // ─── الجمل ───
  stmts(body, mode) { return this.push(() => this.withFacts([], () => this.run_(body, 0, mode), true)) }
  run_(body, i, mode) {
    for (; i < body.length; i++) {
      const b = body[i], ends = this.stmt(b, mode)
      if (ends) { if (i < body.length - 1) { this.warn(body[i + 1], 'W003', {}); body.length = i + 1 } return true } // ما بعده ما يشتغل أبدًا، فما يتولّد له كود
      let fs = []
      if (b.k === 'If' && !b.els && b.exits) fs = this.facts(b.cond).no
      if (b.k === 'Expect' && b.x && !this.ctx.fn) fs = this.facts(b.x).yes
      if (fs.length) { const at = i + 1; return this.withFacts(fs, () => this.run_(body, at, mode)) }
    }
    this.fin = new Map(this.narrow); return false
  }
  vstmts(body) { return this.stmts(body, 'view') }
  has$(l, tag) { return l.some(b => (b.k === 'El' && b.tag === tag) || [b.k === 'El' ? null : b.body, b.then, b.els, ...(b.arms || []).map(a => a.body)].some(x => x && this.has$(x, tag))) }
  feet$(l) { return l.flatMap(b => b.k === 'El' && b.tag === 'footage' ? [b] : [b.body, b.then, b.els, b.empty, ...(b.arms || []).map(a => a.body)].flatMap(x => x ? this.feet$(x) : [])) }
  // مشهد، فوتج، كابشن، أو صوت. الأرقام المكتوبة صريحة تنفحص هنا، والمحسوبة تنفحص وقت حساب الجدول الزمني
  filmEl(b, d) {
    const c = this.ctx, A = b.args, tag = b.tag, at = { s: b.ts, e: b.te }, val = n => { const p = b.props.find(p => p.name === n && !p.look); return p && p.args[0] ? constant(p.args[0]) : undefined }, bad = (n, want) => this.err(n, 'F009', { want }), stage = tag === 'scene' || tag === 'over'
    if (!c.film) { this.err(at, 'F001', { tag }); return } if (stage ? c.scene : ['footage', 'captions'].includes(tag) && !c.scene) this.err(at, 'F003', { what: tag, where: stage ? 'film' : 'scene' })
    if (!A[0] && ['footage', 'voice', 'sound'].includes(tag)) { this.err(at, 'F017', { tag, file: tag === 'footage' ? 'footage/clip.mp4' : tag === 'voice' ? 'sound/voice.wav' : 'sound/click.wav' }); return }
    if (b.act) this.err(at, 'F002', { what: '->' }); if (c.later) this.err(at, 'F014', { what: tag })
    if (A[0]) { if (tag === 'scene') this.fit(A[0], T.dur, 'length'); else if (tag === 'captions') this.fit(A[0], T.int, 'words'); else this.fit(A[0], T.text, 'file') }
    const DUR = ['from', 'to', 'at', 'dissolve', 'via', 'early'], NUM = { duck: [0, 1], speed: [.1, 10], volume: [0, 4], zoom: [1, 8], aim: [0, 1] }, own = { scene: ['dissolve', 'via', 'says', 'early'], footage: ['from', 'to', 'speed', 'volume', 'zoom', 'aim', 'mute', 'words'], voice: ['at', 'from', 'to', 'volume', 'words'], sound: ['at', 'from', 'to', 'volume', 'duck'] }[tag] || []
    for (const p of b.props) {
      const def = !p.look && !p.group && propOf(p.name, false), film = def && (def[2] === 'film' || (['from', 'to'].includes(p.name) && tag !== 'scene' && tag !== 'over'))
      if (film && !own.includes(p.name)) { this.err(p, 'F012', { name: p.name, tag, list: own.join(', ') || 'none' }); continue }
      if (!film) { if (['voice', 'sound'].includes(tag)) { this.err(p, 'F012', { name: p.name, tag, list: own.join(', ') }); continue } this.prop(p, d, b); continue }
      if (p.cond) this.err(p, 'F013', { name: p.name })
      for (const a of p.args) { if (!a || a.k === 'Kw') continue; if (p.name === 'says') { this.x(a); continue } if (p.name === 'words') { this.wordsOf(b, a); continue } this.fit(a, DUR.includes(p.name) ? T.dur : T.num, p.name); const v = constant(a), q = NUM[p.name]; if (v !== undefined && q && !(v >= q[0] && v <= q[1])) bad(a, `${p.name}: ${q[0]} to ${q[1]}`); if (v !== undefined && !q && v < 0) bad(a, `${p.name}: 0s or more`) }
    }
    if (['footage', 'voice', 'sound'].includes(tag)) {
      const f = constant(A[0]), h = this.opts.host; if (f !== undefined && h?.media) { const m = h.media(f, this.mod.file); if (m === 'outside') this.err(A[0], 'M003', { path: f }); else if (!m) this.err(A[0], 'F004', { path: f }) }
      const a = val('from') ?? 0, z = val('to'); if (z !== undefined && z <= a) this.err(b.props.find(p => p.name === 'to'), 'F008', {})
      else if (b.words && f !== undefined) for (const [n, t] of [['from', val('from')], ['to', z]]) { const w = t !== undefined && b.words.find(w => w[1] + 30 < t && t < w[2] - 30); if (w) this[this.opts.rules?.wholeWords ? 'err' : 'warn'](b.props.find(p => p.name === n), 'F006', { word: w[0], at: secs(t), start: secs(w[1]), end: secs(w[2]) }) }
      return
    }
    if (tag === 'captions') return; { const v = b.props.find(p => p.name === 'via'), q = v && b.props.find(p => p.name === 'dissolve'); if (q) this.err(q, 'F012', { name: 'dissolve', tag: 'a scene with via', list: 'one of the two' }) }
    const feet = this.feet$(b.body), len = A[0] && constant(A[0]); if (len !== undefined && A[0] && len <= 0) bad(A[0], 'length: more than 0s'); if (tag === 'scene' && !A[0] && !b.heard && !feet.some(f => f.props.some(p => p.name === 'to'))) this.err(at, 'F005', {})
    if (tag === 'scene' && b.ms === undefined) { const q = feet.find(f => f.props.some(p => p.name === 'to')), g = (n, or) => { const a = q.props.find(p => p.name === n)?.args[0]; return a ? constant(a) : or }, t = len ?? (q && !A[0] ? (g('to') - g('from', 0)) / g('speed', 1) + g('after', 0) : NaN); if (t > 0) b.ms = t }
    const bg0 = c.bg, fg0 = c.fg, h0 = c.lastH; if (feet.length || tag === 'over') c.bg = null; else this.contrastOf(b); c.scene = b; c.lastH = 0
    this.push(() => { b.clock = this.def({ name: 'clock', s: 0, e: 0 }, 'item', T.num, { reactive: true, auto: 1 }); this.vstmts(b.body) }); c.scene = null; c.bg = bg0; c.fg = fg0; c.lastH = h0
  }
  // المشاهد تتبع الكلام: كل مشهد مكتوب وش ينقال فيه، وطوله يطلع من توقيت الكلمات في ملف الصوت
  follow(d) {
    const T$ = d.body.filter(b => b.k === 'El' && b.tag === 'scene'), says = b => b.props.find(p => p.name === 'says' && !p.look), S = T$.filter(says); if (!S.length) return; for (const b of S) { b.heard = { w: [] }; this.x(says(b).args[0]) }
    const v = d.body.find(b => b.k === 'El' && b.tag === 'voice' && b.props.some(p => p.name === 'words')), P = (b, n) => b.props.find(p => p.name === n)?.args, K = (b, n, or) => { const a = P(b, n)?.at(n === 'via' ? 1 : 0); if (!a) return or; this.x(a); return constant(a) ?? or }
    if (!v) { this.err(says(S[0]), 'F020', {}); return } const w = P(v, 'words')[0]; if (!v.words) this.quiet(() => this.wordsOf(v, w)); if (!v.words) return
    const fps = d.set.fps?.v || 30, ms = 1000 / fps, fr = t => Math.round(t / ms), a0 = K(v, 'from', 0), at0 = K(v, 'at', 0), W = v.words.filter(x => x[2] > a0).map(x => ({ t: plain(x[0]), a: x[1] - a0 + at0, b: x[2] - a0 + at0, raw: x[0] })).filter(x => x.t); let c = 0
    for (const b of S) {
      const p = says(b), text = constant(p.args[0]), L = text === undefined ? [] : text.split(/\s+/).filter(x => plain(x)); if (!L.length) { this.err(p, 'F019', { name: 'says', want: 'the words in quotes' }); return }
      const i = seek(W, L.map(plain), c); if (i < 0) { const k = L.findIndex((x, j) => plain(x) !== W[c + j]?.t); this.err(p.args[0], 'F021', { word: L[Math.max(0, k)], got: W.slice(c, c + Math.max(4, k + 2)).map(x => x.raw).join(' ') || '-' }); return }
      if (i > c) this.warn(p.args[0], 'F022', { text: W.slice(c, i).map(x => x.raw).join(' ') }); c = i + L.length; const x = fr(K(b, 'via', K(b, 'dissolve', 0))); b.heard = { x, w: W.slice(i, c).map((q, j) => ({ ...q, text: L[j] })), at: b === T$[0] ? 0 : Math.max(0, fr(W[i].a) - fr(K(b, 'early', x ? x * ms : 2 * ms))) }
    }
    if (c < W.length) this.warn(says(S.at(-1)).args[0], 'F022', { text: W.slice(c).map(x => x.raw).join(' ') })
    S.forEach((b, i) => {
      const q = S[i + 1], h = b.heard; let gap = 0; for (let j = T$.indexOf(b) + 1; j < (q ? T$.indexOf(q) : 0); j++) { const m = T$[j], len = m.args[0] && (this.x(m.args[0]), constant(m.args[0])); if (len === undefined || !m.args[0]) { this.err({ s: m.ts, e: m.te }, 'F023', {}); return } gap += fr(len) - fr(K(m, 'via', K(m, 'dissolve', 0))) }
      const own = b.args[0] && (this.x(b.args[0]), constant(b.args[0])); h.len = q ? q.heard.at + q.heard.x - h.at - gap : own ? fr(own) : fr(h.w.at(-1).b + 500) - h.at; h.len <= 0 ? this.err({ s: b.ts, e: b.te }, 'F024', {}) : b.ms = h.len * ms; h.off = h.at * ms
    })
  }
  // قاعدة اختيارية للمشروع: لقطات الكاميرا المذكورة ما يتغير لونها، لا عليها ولا فوقها
  keepLook(d, list) {
    const as = (p, l) => l.map(q => ({ ...q, s: p.s, e: p.e })), flat = ps => (ps || []).flatMap(p => p.look ? (p.sym ? as(p, flat(p.sym.d.props)) : []) : p.group ? flat(p.group) : [p, ...(p.args || []).flatMap(a => a?.sym?.kind === 'motion' ? as(p, flat(a.sym.d.steps.flatMap(s => s.props))) : [])])
    // اسم الملف: مكتوب، أو جاي من مدخل view. غير كذا ما ينعرف إلا بعد حساب الفيلم، ووقتها يفحصه أمر film
    const file = (x, up) => { const v = constant(x); if (v !== undefined || x?.k !== 'Id') return v; for (let i = up.length; i--;) if (up[i].view) { const k = up[i].view.params.findIndex(p => p.name === x.name); return k < 0 || !up[i].argv?.[k] ? undefined : file(up[i].argv[k], up.slice(0, i)) } }
    // env: نداءات view اللي الاسم مكتوب داخلها. واللي ينحط داخل view يطلع مكان slot، فكل اللي فوق slot فوقه
    const all = (l, up = [], env = [], give = []) => l.flatMap(b => { if (up.includes(b)) return []; const U = [...up, b], g = give.at(-1); return [{ b, up, env }, ...all(kids(b), U, env, give), ...b.view ? all(b.view.body, U, [...env, b], [...give, { l: b.body || [], env }]) : [], ...b.k === 'Slot' && g ? all(g.l, U, g.env, give.slice(0, -1)) : []] })
    const ON = ['bright', 'contrast', 'saturate', 'gray', 'hue', 'invert', 'tint', 'curve', 'blend', 'vignette', 'backdrop'], kids = b => [b.body, b.then, b.els, b.empty, ...(b.arms || []).map(a => a.body)].filter(Boolean).flat(), S = [], O = [], told = new Set()
    for (const { b } of all(d.body)) if (b.k === 'El' && b.tag === 'scene') S.push(b); else if (b.k === 'El' && b.tag === 'over') O.push(b); const top = O.flatMap(o => all([o]))
    for (const s of S) { const L = all([s]), F = L.filter(x => x.b.k === 'El' && x.b.tag === 'footage' && x.b.args[0]); for (const { b, up, env } of F) { const f = file(b.args[0], env); if (f !== undefined && !keeps(list, f)) continue; const say = p => { if (f === undefined) { b.painted ||= p.name; return } const at = p.s + ':' + p.name; if (told.has(at)) return; told.add(at); this.err(p, 'F015', { name: p.name, file: f }) }; for (const x of [b, ...up]) flat(x.props).filter(p => ON.includes(p.name)).forEach(say); for (const x of [...L, ...top]) if (x.b !== b && !up.includes(x.b)) flat(x.b.props).filter(p => p.name === 'backdrop' || p.name === 'vignette' || (p.name === 'blend' && !(x.b.args || []).length)).forEach(say) } }
  }
  quiet(f) { const d = this.mod.diag.list, n = d.length; f(); d.length = n }
  // said وmoment: توقيت كلمات المشهد من بدايته. الكلمة المكررة تنأخذ بالترتيب
  heardAt(n, A) {
    const h = this.ctx.scene?.heard; if (!h) { this.err(n, 'F025', { name: n.std }); return } const text = A[0] ? constant(A[0]) : h.w.map(x => x.text).join(' '); if (!h.w.length) { n.heard = n.std === 'said' ? [] : 0; return }
    if (text === undefined) { this.err(A[0], 'F019', { name: n.std, want: 'the words in quotes' }); return } const L = text.split(/\s+/).filter(x => plain(x)), k = L.map(plain), i0 = L.length ? seek(h.w, k, A[0] ? h.c || 0 : 0) : -1, i = i0 < 0 && L.length ? seek(h.w, k, 0) : i0
    if (i < 0) { this.err(A[0], 'F026', { text, got: h.w.map(x => x.text).join(' ') }); return } if (A[0] && n.std === 'said') h.c = i + L.length; const l = h.w.slice(i, i + L.length).map((x, j) => ({ text: L[j], at: Math.max(0, Math.round(x.a - h.off)), until: Math.round(x.b - h.off) })); n.heard = n.std === 'said' ? l : l[0].at
  }
  // توقيت الكلمات: قائمة {word, start, end} بالثواني، أو ناتج Whisper كما هو
  wordsOf(b, a) {
    this.fit(a, T.text, 'words'); const f = constant(a), h = this.opts.host, to = f !== undefined && h?.media?.(f, this.mod.file); if (f === undefined) { this.err(a, 'F016', {}); return } if (to === 'outside') { this.err(a, 'M003', { path: f }); return } if (h?.media && !to) { this.err(a, 'F004', { path: f }); return } if (!to) return
    let w = null; try { const j = JSON.parse(h.read(to)); w = (Array.isArray(j) ? j : j.words || j.segments.flatMap(s => s.words || [])).map(x => [String(x.word ?? x.text ?? x.w).trim(), Math.round((x.start ?? x.s) * 1000), Math.round((x.end ?? x.e) * 1000)]) } catch {}
    if (!w || w.some(x => !Number.isFinite(x[1]) || !Number.isFinite(x[2]) || x[2] < x[1])) { this.err(a, 'F007', { path: f }); return } b.words = w.filter(x => x[0]).sort((x, y) => x[1] - y[1])
  }
  goes(x) { if (x.k === 'Path') this.links.push({ n: x, diag: this.diag }); this.fit(x, T.text, 'path') }
  bind(b, mode) {
    const want = b.type ? this.ty(b.type) : null; this.tweens = mode === 'view' && b.k === 'Let' && b.x.k === 'Call' ? b.x : null
    let t = want ? (this.fit(b.x, want, 'value'), want) : this.x(b.x)
    if (!want && r(t).k === 'unit') this.err(b.x, 'T007', {})
    if (b.orelse) {
      if (r(t).k !== 'opt' && r(t).k !== 'err') this.warn(b.x, 'W004', {})
      if (b.orelse.body) { const ex = mode === 'view' ? this.vstmts(b.orelse.body) : this.stmts(b.orelse.body, mode); if (mode !== 'view' && !ex) this.err(b, 'T008', {}) }
      else if (b.orelse.go) this.goes(b.orelse.go)
      else if (b.orelse.missing && mode !== 'view') this.err(b, 'P012', {})
      t = r(t).k === 'opt' ? r(t).of : t
    }
    t = this.settle(t)
    const isVar = b.k === 'Var'
    this.def(b, isVar ? 'var' : 'let', t, { reactive: mode === 'view' && (isVar || !!b.x.rx || !!b.x.remote || !!b.orelse), view: mode === 'view', act: mode !== 'view', d: b })
  }
  stmt(b, mode) {
    b.mode = mode; this.at = b; if (this.ctx.film && ['On', 'Tick', 'Frame', 'Watch', 'Var', 'Slot'].includes(b.k)) { this.err(b, 'F002', { what: { On: 'on', Tick: 'every', Frame: 'every', Watch: 'on change', Var: 'var', Slot: 'slot' }[b.k] }); return false } if (mode === 'view' && Object.hasOwn(ACTS, b.k)) { this.err(b, 'P030', { word: ACTS[b.k] }); return false }
    switch (b.k) {
      case 'Let': case 'Var': this.bind(b, mode); return false
      case 'If': {
        this.cond(b.cond); const f = this.facts(b.cond), late0 = this.ctx.later; if (this.ctx.film && b.cond.rx) this.ctx.later = true
        const a = this.withFacts(f.yes, () => this.stmts(b.then, mode)), te = a ? null : this.fin, c = b.els ? this.withFacts(f.no, () => this.stmts(b.els, mode)) : false, ce = b.els ? (c ? null : this.fin) : te && new Map(f.no)
        for (const [k, t] of te || ce || []) if (!this.narrow.has(k) && (te && ce ? ce.has(k) : b.els)) this.narrow.set(k, t) // اللي صار معروف في آخر كل طريق يوصل هنا يبقى معروف بعدها
        this.ctx.later = late0; b.exits = a; return !!(a && c)
      }
      case 'For': {
        const t = r(this.x(b.list)); let of = T.err
        if (t.k === 'list') of = t.of; else if (t.k !== 'err') this.err(b.list, 'T006', { want: 'list', got: show(t) })
        this.push(() => { this.def(b.item, 'item', of, { reactive: mode === 'view' }); if (b.idx) this.def(b.idx, 'idx', T.int, { reactive: mode === 'view' }); this.ctx.loop = (this.ctx.loop || 0) + 1; if (mode !== 'view') this.loops(b.body); this.stmts(b.body, mode); this.ctx.loop-- })
        if (b.empty) this.stmts(b.empty, mode); return false
      }
      case 'While': if (mode === 'view') this.err(b, 'P023', {}); this.loops(b.body); this.cond(b.cond); this.ctx.loop = (this.ctx.loop || 0) + 1; this.withFacts(this.facts(b.cond).yes, () => this.stmts(b.body, mode)); this.ctx.loop--; return false
      case 'MatchS': { const t = this.x(b.x); let all = b.arms.length > 0; for (const a of b.arms) if (!this.arm(a, t, b.x, () => this.stmts(a.body, mode), mode === 'view')) all = false; this.exhaust(b, t); return all }
      case 'Return': {
        const c = this.ctx; if (!c.fn && !c.api) { if (b.x) this.err(b, 'P024', {}); return true }
        if (c.ret) { if (b.x) this.fit(b.x, c.ret, 'result'); else if (r(c.ret).k !== 'unit') this.err(b, 'T006', { want: show(c.ret), got: 'nothing' }) } else c.ret = b.x ? this.settle(this.x(b.x)) : T.unit
        if (c.api && b.x) eachRow(b.x.ty, t => { t.o.all = true }); if (c.api && b.x) this.leak(b.x, b.x.ty, 'api'); return true
      }
      case 'Fail': this.fit(b.x, T.text, 'message'); return true
      case 'Print': this.leak(b.x, this.x(b.x), 'log'); this.whole(b.x); return false
      case 'Notice': this.eff('ui', b); this.leak(b.x, this.x(b.x), 'notice'); return false
      case 'Go': this.eff('ui', b); this.goes(b.x); return true
      case 'Delete': { const t = r(this.x(b.x)); if (t.k === 'row' || (t.k === 'list' && r(t.of).k === 'row')) { const st = t.k === 'row' ? t.st : r(t.of).st; b.store = st; this.op(b, st, 'delete'); this.spoil({ f: new Set(), v: new Set(), del: st }) } else if (t.k !== 'err') this.err(b.x, 'T009', { got: show(t) }); return false }
      case 'Assign': this.assignS(b); return false
      case 'Expect': if (!this.ctx.test) this.err(b, 'P025', {}); if (b.fails) { this.ctx.failing = true; if (b.act) this.stmt(b.act, 'act'); else this.x(b.x); this.ctx.failing = false } else this.cond(b.x); if (b.fails?.k) this.fit(b.fails, T.text, 'message'); return false
      case 'Try': { this.eff('open', b); const a = this.stmts(b.body, mode); const c = this.push(() => { if (b.name) this.def(b.name, 'let', rec({ message: T.text })); return this.stmts(b.handler, mode) }); return a && c }
      case 'Together': this.eff('wait', b); for (const s of b.body) this.stmt(s, mode); if (!b.body.every(s => ['Let', 'ExprStmt'].includes(s.k))) this.err(b, 'P026', {}); return false
      case 'Background': { this.eff('open', b); const o = this.bg, nr = this.narrow; this.loops(b.body); this.narrow = this.lasting(); this.bg = true; try { this.stmts(b.body, mode) } finally { this.bg = o; this.narrow = nr } return false } // يشتغل بعدين، والكود اللي بعده ما ينتظره
      case 'As': if (!this.ctx.test) this.err(b, 'P025', {}); { const t = r(this.x(b.x)); if (t.k !== 'none' && t.k !== 'err' && !(t.k === 'row' && t.st === this.user)) this.err(b.x, 'T006', { want: this.user?.name || 'user', got: show(t) }) } { const o = this.ctx.trusted; this.ctx.trusted = false; this.withFacts(this.user && r(b.x.ty).k === 'row' ? [['me', row(this.user, this.meO)]] : [], () => this.stmts(b.body, mode)); this.ctx.trusted = o } return false
      case 'Stop': case 'Skip': if (!this.ctx.loop) this.err(b, 'P027', { word: b.k.toLowerCase() }); return true
      case 'Pause': return false
      case 'ExprStmt': { const t = this.x(b.x); if (!['Call', 'Add'].includes(b.x.k) && r(t).k !== 'err') this.warn(b, 'W005', {}); return false }
      case 'El': this.el(b); return false
      case 'Use$': this.useView(b); return false
      case 'Slot': if (!this.ctx.view && !this.ctx.layout) this.err(b, 'P028', {}); else if (this.ctx.view) this.ctx.view.slot = true; return false
      case 'On': { const only = { draw: ['canvas'], finished: ['video', 'audio'] }[b.ev]; if (only && !only.includes(this.ctx.inside)) this.err(b, 'P057', { ev: b.ev, tag: only.join(' / ') }) } b.arg && this.x(b.arg); this.push(() => { if (b.name) this.def(b.name, 'let', GAVE[GIVES[b.ev]]); this.handler(b.body, b) }); return false
      case 'Frame': this.push(() => { if (b.name) this.def(b.name, 'let', T.dur); this.handler(b.body, b) }); return false
      case 'Watch': this.x(b.x); this.handler(b.body, b); return false
      case 'Tick': this.fit(b.dur, T.dur, 'interval'); this.handler(b.body, b); return false
    }
    throw Error('stmt ' + b.k)
  }
  // قيمة تطلع كاملة (json أو print): الصفوف اللي فيها تنشال منها الأسرار واللي ما يحق للشخص يقراه، فلازم نعرف مين يسأل
  whole(n) { let who = false, open = false; const w = t => { t = r(t); if (t.k === 'row') { t.o.all = true; who = true } else if (['var', 'json', 'tp'].includes(t.k)) open = true; else if (t.k === 'fn') { w(t.ret); if (t.params.some(p => funs(p))) open = true } else if (t.of) w(t.of); else if (t.k === 'rec') Object.values(t.f).forEach(w); else t.args?.forEach(w); if (t.k === 'shape' || t.k === 'kind') open = true }; w(n.ty || T.err); if (who || open) { n.whole = true; this.eff(who ? 'who' : 'open', n) } }
  handler(body, at) { const o = this.ctx.inAct; this.ctx.inAct = true; const rx = this.rx; at.live = true; this.withFacts([], () => this.stmts(body, 'act'), 'later'); this.rx = rx; this.ctx.inAct = o }
  link(d, n) { const m = this.ctx.calls, o = m?.get(d), bg = !!this.bg, stored = !!this.ctx.stored; if (m && (!o || (o.bg && !bg) || (o.stored && !stored))) m.set(d, { n, diag: this.diag, bg: bg && (!o || o.bg), stored: stored && (!o || o.stored) }); const p = this.ctx.giving; if (p) (p.gives ||= []).push({ c: d, n, diag: this.diag, stored }); else if (this.ctx.side === 'client' && !this.ctx.inAct && !this.ctx.fn) { const h = this.ctx.shown ||= new Map(), w = h.get(d); if (!w || (w.stored && !stored)) h.set(d, { n, diag: this.diag, stored }) } }
  // شي ما يشتغل إلا في المتصفح، والصفحة أول رسمة لها في الخادم
  screen(n, name) { if (n === this.boxed || this.ctx.stored) return; this.eff('screen', n); if (this.ctx.side !== 'client' || this.ctx.inAct || this.ctx.fn) return; const p = this.ctx.giving; if (p) (p.gives ||= []).push({ c: { k: 'Fn', screen: true, name }, n, diag: this.diag }); else this.err(n, 'S033', { name }) }
  // slow = اللي حوله ينتظره. اللي داخل background ما ينتظره أحد
  eff(e, n) { const c = this.ctx; if (SLOW.has(e) && !this.bg && c.fx && !c.fx.has('slow')) c.fx.set('slow', { n, diag: this.diag }); if ((e === 'ui' || e === 'here') && c.side === 'server' && !c.test) this.err(n, 'S002', {}); if (c.fx && !c.fx.has(e)) c.fx.set(e, { n, diag: this.diag }) }
  op(n, st, verb, fields = []) {
    if (st.built) return this.err(n, 'S026', {})
    this.eff('db', n); this.eff('write', n); if (verb === 'create' && this.ctx.side === 'client' && !this.ctx.inAct && !this.ctx.fn) { const p = this.ctx.giving; if (p) (p.gives ||= []).push({ c: { k: 'Fn', writes: true, name: 'add' }, n, diag: this.diag }); else this.err(n, 'S016', { name: 'add' }) } if (this.ctx.trusted) return
    for (const f of verb === 'change' ? fields : [null]) if (!(this.ctx.failing && this.ctx.test) /* expect … fails: الرفض هو المطلوب، والخادم يرفض وقت الاختبار */ && !this.rulesFor(st, verb, f).some(x => x.all !== false)) this.err(n, 'S003', { verb, store: st.name, field: f, rule: this.aRule(st) })
    if (this.ctx.side === 'client') { const o = this.ops.get(st) || this.ops.set(st, { create: new Set(), change: new Set(), delete: false }).get(st); if (verb === 'delete') o.delete = true; else fields.forEach(f => o[verb].add(f)); if (verb === 'create') o.canCreate = true }
  }
  lval(n) { // هل يقبل الإسناد؟
    if (n.k === 'Id') { this.x(n); const s = n.sym; if (!s) return n.ty; if (s.kind === 'var' || s.bind) { s.assigned = true; n.lv = 'cell'; return s.type } if (s.kind === 'builtin' && s.rw) { this.eff('ui', n); n.lv = 'sys'; return s.type } if (r(n.ty).k !== 'err') this.err(n, s.kind === 'let' ? 'T010' : 'T011', { name: n.name, kind: s.kind }); return T.err }
    if (n.k === 'Mem') {
      const ot = r(this.lvObj(n.o)); const q = ot.k === 'opt' ? r(ot.of) : ot; if (ot.k === 'opt') this.err(n, 'T012', { name: this.src(n.o), field: n.name, type: show(ot) })
      if (q.k === 'row') { const f = q.st.fmap[n.name]; n.lv = 'row'; n.st = q.st; n.o.ty ||= q; if (!f) { this.err({ s: n.ns, e: n.ne }, 'N004', { name: n.name, on: q.st.name, near: near(n.name, Object.keys(q.st.fmap)) }); return T.err } this.op(n, q.st, 'change', [n.name]); if (this.ctx.side !== 'server') q.o.f.add(n.name); n.ty = f.ty; return f.ty }
      const fs = fieldsOf(q); if (n.name in fs) { n.lv = 'path'; n.ty = fs[n.name]; return n.ty } if (q.k !== 'err') this.err({ s: n.ns, e: n.ne }, 'N004', { name: n.name, on: show(q), near: near(n.name, Object.keys(fs)) }); return T.err
    }
    if (n.k === 'Idx') { const t = r(this.lvObj(n.o)); n.lv = 'path'; if (t.k === 'list') { this.fit(n.i, T.int, 'index'); n.ty = t.of; return t.of } if (t.k === 'map') { this.fit(n.i, T.text, 'key'); n.ty = t.of; return t.of } }
    if (n.k !== 'Id') this.x(n); this.err(n, 'T011', { name: this.src(n), kind: 'value' }); return T.err
  }
  lvObj(n) { const t = r(this.x(n)); if (t.k === 'row' || (t.k === 'err' && n.k !== 'Id')) return t; const q = this.lval(n); return r(q).k === 'opt' && t.k !== 'opt' ? t : q } // سألنا عنها قبل، فهي موجودة
  src(n) { return this.mod.src.slice(n.s, n.e) }
  assignS(b) {
    let t = this.lval(b.target); if (b.op !== '=' && r(t).k === 'opt') t = this.narrow.get(this.key(b.target)) || t; if (r(t).k === 'list' && b.op === '+=') { this.fit(b.x, t, 'value'); return }
    if (b.op !== '=' && this.ctx.side === 'client' && b.target.lv === 'row' && holds(t)) this.err(b.target, 'S005', { name: b.target.name })
    if (b.op !== '=') { const vt = this.x(b.x), o = this.arith(b.op[0], t, vt, b, b.target, b.x); if (r(o).k !== 'err' && !assign(t, o)) this.err(b.x, 'T006', { want: show(t), got: show(o) }); b.at = t; return }
    this.fit(b.x, t, 'value'); const g = b.target, k = this.key(g); this.forget(k, g.lv === 'row' ? g.name : null)
    if (k && r(t).k === 'opt' && !['opt', 'none', 'err', 'var', 'json'].includes(r(b.x.ty).k)) this.narrow.set(k, r(t).of) // خذت قيمة، فهي موجودة من هنا لين آخر الكتلة
  }
  arm(a, t, subj, f, rxv = false) {
    return this.push(() => {
      t = r(t); const inner = t.k === 'opt' ? r(t.of) : t // النمط يقارن قيمة السر، واللي ينربط منه يبقى سر
      for (const p of a.pats) this.pat(p, t)
      if (rxv) for (const p of a.pats) for (const y of [p.bind, ...(p.binds || []).map(q => q.sym)]) if (y) y.rxv = true
      if (a.guard) this.cond(a.guard)
      const nn = t.k === 'opt' && a.pats.every(p => !(p.k === 'PLit' && p.x.k === 'None') && p.k !== 'PAny'), k = this.key(subj)
      return this.withFacts(nn && k ? [[k, inner]] : [], f)
    })
  }
  pat(p, t) {
    t = r(t); let inner = t.k === 'opt' ? r(t.of) : t; const sec = inner.k === 'secret', hide = q => sec ? veil(q) : q; if (sec) inner = r(inner.of)
    if (p.k === 'PLit') { const q = this.x(p.x); if (p.x.k === 'None' ? t.k !== 'opt' && t.k !== 'err' : !join(inner, q)) this.err(p, 'T013', { want: show(t), got: show(q) }) }
    else if (p.k === 'PRange') { if (p.lo) this.x(p.lo); if (p.hi) this.x(p.hi); if (!isNum(inner) && inner.k !== 'err') this.err(p, 'T013', { want: show(t), got: 'number' }) }
    else if (p.k === 'PName') {
      if (inner.k === 'kind') {
        const c = inner.d.cases.find(x => x.name === p.name); if (!c) { if (inner.d.cases.length) this.err(p, 'N006', { name: p.name, kind: inner.d.name, near: near(p.name, inner.d.cases.map(x => x.name)), options: inner.d.cases.map(x => x.name) }); return }
        p.case = c; p.kd = inner.d; this.look(p.name)?.uses?.push(p); if (p.binds.length > c.fields.length) this.err(p, 'T014', { name: c.name, want: c.fields.length, got: p.binds.length })
        const m = new Map(inner.d.tps.map((n, i) => [n, inner.args[i]])); p.binds.forEach((b, i) => c.fields[i] && this.def(b, 'let', hide(subst(c.fields[i].ty, m))))
      } else { if (p.binds.length) this.err(p, 'N006', { name: p.name, kind: show(t), options: [] }); p.bind = this.def(p, 'let', hide(inner)) }
    }
  }
  exhaust(b, t) {
    t = r(t); if (t.k === 'err') return
    const inner = this.un(t.k === 'opt' ? t.of : t), plain = b.arms.filter(a => !a.guard).flatMap(a => a.pats)
    if (plain.some(p => p.k === 'PAny' || p.bind) && (t.k !== 'opt' || plain.some(p => p.k === 'PAny' || (p.k === 'PLit' && p.x.k === 'None')))) return
    const miss = []; if (t.k === 'opt' && !plain.some(p => p.k === 'PLit' && p.x.k === 'None')) miss.push('none')
    if (inner.k === 'kind') miss.push(...inner.d.cases.filter(c => !plain.some(p => p.case === c)).map(c => c.name + (c.fields.length ? `(${c.fields.map(f => f.name).join(', ')})` : '')))
    else if (inner.k === 'flag') { for (const v of [true, false]) if (!plain.some(p => p.k === 'PLit' && p.x.v === v)) miss.push(v ? 'yes' : 'no') } else miss.push('_')
    if (miss.length) this.err({ s: b.s, e: b.x.e }, 'T015', { miss })
  }

  // ─── العناصر ───
  el(b) {
    const d = TAGS[b.tag], c = this.ctx; this.uses.add(b.tag); const A = b.args; if (d.film) return this.filmEl(b, d)
    if (c.film && (d.input || b.act || d.meta || ['dialog', 'form', 'native', 'video', 'audio', 'embed', 'canvas', 'menu'].includes(b.tag))) { this.err({ s: b.ts, e: b.te }, 'F002', { what: b.act ? '->' : b.tag }); return } if (['embed', 'canvas', 'menu'].includes(b.tag)) this.webby(b.tag)
    if (A.length < d.need) { this.err(b, 'P031', { tag: b.tag }); return }
    if (d.need === 1 && !d.input && A[0].k === 'Id') A[0].alone = b.tag
    if (d.input || b.tag === 'dialog') {
      const t = this.lval(A[0]), q = r(r(t).k === 'opt' ? r(t).of : r(t)), b0 = q.k === 'secret' ? r(q.of) : q; b.vt = t; b.live = true
      if (A[0].lv === 'cell' || A[0].lv === 'path') this.mark(A[0])
      const okk = { check: ['flag'], toggle: ['flag'], dialog: ['flag'], slider: ['num', 'int'], area: ['text'], pick: ['file', 'text', 'kind', 'row', 'int', 'num'], choice: ['text', 'kind', 'row', 'int', 'num'], field: ['text', 'num', 'int', 'money', 'time'] }[b.tag]
      if (!okk.includes(b0.k) && b0.k !== 'err' && b0.k !== 'var') this.err(A[0], 'T016', { tag: b.tag, want: okk, got: show(t) })
      if ((b.tag === 'choice' || (b.tag === 'pick' && b0.k !== 'file')) && !b.props.some(p => p.name === 'from') && b0.k !== 'kind') this.err(b, 'T017', {})
      if (A[1]) this.leak(A[1], this.x(A[1]), 'page'); else if (b.tag !== 'dialog' && !b.props.some(p => p.name === 'spoken')) this.err({ s: b.ts, e: b.te }, 'A001', { tag: b.tag })
      if (b.tag === 'dialog' && !A[1] && !b.props.some(p => p.name === 'spoken')) this.err({ s: b.ts, e: b.te }, 'A001', { tag: b.tag })
    } else if (b.tag === 'native') { if (A[0].k !== 'Call') this.err(A[0], 'T018', {}); else { this.nativeOk = true; this.boxed = A[0]; this.x(A[0]); this.nativeOk = false } b.live = true } else A.forEach((a, i) => {
      if (a.k === 'Id' && !this.look(a.name) && this.isLook(a.name)) { }
      if (a.k === 'Id') { const s = this.look(a.name); if (s?.kind === 'look') { b.props.unshift({ k: 'Prop', s: a.s, e: a.e, name: a.name, look: true, args: [] }); A.splice(i, 1); return } }
      const t = this.leak(a, this.x(a), 'page'); if (r(t).k === 'unit') this.err(a, 'T007', {})
      if (['list', 'rec', 'map', 'fn', 'row', 'shape'].includes(r(t).k) && !['image', 'video', 'audio'].includes(b.tag)) this.err(a, 'T019', { type: show(t) })
      if (['progress', 'meter', 'canvas'].includes(b.tag) && !isNum(t) && r(t).k !== 'err') this.err(a, 'T006', { want: 'num', got: show(t) })
    })
    if (b.tag === 'icon') { const n = A[0]; if (n && n.k === 'Str' && n.parts.length === 1 && n.parts[0].text !== undefined && !this.opts.icons?.includes(n.parts[0].text)) this.err(n, 'N007', { name: n.parts[0].text, near: near(n.parts[0].text, this.opts.icons || []) }) }
    const bg0 = c.bg, col0 = c.fg; for (const p of b.props) this.prop(p, d, b); this.contrastOf(b)
    const gone = b.props.find(p => p.name === 'opacity' && !p.cond && p.args[0] && constant(p.args[0]) === 0), moves = gone && b.props.find(p => !p.group && ['scrub', 'reveal'].includes(p.name)); if (moves && !b.props.some(p => p.name === 'still' && p.group)) this.warn({ s: gone.s, e: gone.e }, 'W010', { name: moves.name })
    if (b.act) this.handler(b.act, b)
    if (b.tag === 'embed') { const u = A[0], at = u.k === 'Str' ? /^https:\/\/[a-z0-9.-]+(?=\/|$)/i.exec(u.parts[0]?.text || '') : null; if (!at || (at[0].length === u.parts[0].text.length && u.parts.length > 1)) this.err(u, 'P056', {}); else (this.frames ||= new Set()).add(at[0].toLowerCase()) }
    if ((b.tag === 'embed' || b.tag === 'canvas' || b.tag === 'meter') && !b.props.some(p => p.name === 'spoken' || p.name === 'decorative')) this.err({ s: b.ts, e: b.te }, 'A003', { tag: b.tag })
    if (b.tag === 'datetime' && !['time', 'err', 'var'].includes(this.un(A[0].ty).k)) this.err(A[0], 'T006', { want: 'time', got: show(A[0].ty) })
    if (b.tag === 'image' && !b.props.some(p => p.name === 'alt' || p.name === 'decorative')) this.err({ s: b.ts, e: b.te }, 'A002', {})
    if ((b.tag === 'button' || b.tag === 'link') && !A.length && !b.props.some(p => p.name === 'spoken') && !this.hasText(b.body)) this.err({ s: b.ts, e: b.te }, 'A003', { tag: b.tag })
    if (b.tag === 'link' && !b.props.some(p => p.name === 'to') && !b.act) this.err({ s: b.ts, e: b.te }, 'A004', {})
    const h = /^h([1-4])$/.exec(b.tag); if (h) { if (c.lastH && +h[1] > c.lastH + 1) this.warn({ s: b.ts, e: b.te }, 'A005', { got: b.tag, want: 'h' + (c.lastH + 1) }); c.lastH = +h[1] }
    if (d.meta) return
    if (['thead', 'tfoot'].includes(b.tag) && c.inside !== 'table') this.err({ s: b.ts, e: b.te }, 'P058', { tag: b.tag }); const in0 = c.inside; c.inside = b.tag; if (b.tag === 'table') { const l = b.body, at = l.findIndex(q => !(q.k === 'El' && ['caption', 'thead'].includes(q.tag))), z = l.findLastIndex(q => !(q.k === 'El' && q.tag === 'tfoot')); l.forEach((q, i) => { if (q.k === 'El' && ((q.tag === 'thead' && at >= 0 && i > at) || (q.tag === 'tfoot' && i < z))) this.err({ s: q.ts, e: q.te }, 'P058', { tag: q.tag }) }) }
    this.vstmts(b.body); c.inside = in0; c.bg = bg0; c.fg = col0
  }
  isLook() { return false }
  mark(n) { while (n.k === 'Mem' || n.k === 'Idx') n = n.o; if (n.sym) n.sym.assigned = true }
  hasText(b) { return b.some(x => x.k === 'Use$' || x.k === 'Slot' || (x.k === 'El' && (x.props.some(p => p.name === 'alt') || (x.args.length && !['icon', 'image', 'canvas', 'embed', 'meter'].includes(x.tag)) || this.hasText(x.body))) || (x.then && (this.hasText(x.then) || this.hasText(x.els || []))) || (x.k === 'For' && this.hasText(x.body)) || (x.k === 'MatchS' && x.arms.some(a => this.hasText(a.body)))) }
  // شي ما يشتغل إلا داخل فيلم: في قطعة view نأجل الحكم لين نعرف وين تنستخدم
  filmy(n, name) { const v = this.ctx.view || this.ctx.look; if (this.ctx.film) return true; if (v) { v.filmy ||= name; return true } this.err(n, 'F001', { tag: name }); return false }
  // وعكسها: ما ينرسم في فيلم أبدًا. لو في قطعة، نقوله عند استخدامها داخل الفيلم
  webby(name) { const v = this.ctx.view || this.ctx.look; if (v) v.webby ||= name }
  useView(b) {
    (this.vuses ||= []).push({ b, by: this.ctx.film ? null : this.ctx.view || this.ctx.look || 'page', diag: this.diag })
    const s = this.look(b.name)
    if (!s || s.kind !== 'view') { const pool = [...Object.keys(TAGS), ...this.views.map(v => v.name)]; this.err({ s: b.ns, e: b.ne }, 'N008', { name: b.name, near: HTMLISH[b.name] || near(b.name, pool) }); b.args.forEach(a => this.x(a)); this.vstmts(b.body); return }
    this.ref(s, { s: b.ns, e: b.ne }); b.view = s.d; this.viewSig(s.d); this.args(b, s.d.params, s.d.params.map(p => p.ty), b.args, b.name, true)
    for (const p of b.props) this.prop(p, null, b)
    if (b.act) this.handler(b.act, b); if (b.body.length) { this.vstmts(b.body); b.hasSlot = true }
    this.link(s.d, b)
  }
  // يوزع المعاملات بالترتيب أو بالاسم
  args(call, params, types, args, name, viewArgs) {
    const out = new Array(params.length).fill(null); let i = 0
    for (const a of args) {
      let k; if (a.argName) { k = params.findIndex(p => p.name === a.argName); if (k < 0) { this.err(a, 'N009', { name: a.argName, on: name, near: near(a.argName, params.map(p => p.name)) }); this.x(a); continue } } else { while (out[i]) i++; k = i }
      if (k >= params.length) { this.err(a, 'T014', { name, want: params.length, got: args.length }); this.x(a); continue }
      out[k] = a
      if (viewArgs && params[k].var) { const t = this.lval(a); if (a.lv) this.mark(a); if (!assign(types[k], t)) this.err(a, 'T006', { want: show(types[k]), got: show(t) }) } else { const c = this.ctx, o = c.giving; if ((viewArgs || this.nativeOk) && !c.inAct && (a.k === 'Id' || a.k === 'Lam')) c.giving = a.given = viewArgs ? params[k] : {}; this.fit(a, types[k], 'argument', params[k].name); this.goesTo(a, params[k]); c.giving = o }
    }
    params.forEach((p, k) => { if (!out[k] && !p.init && r(types[k]).k !== 'opt') this.err({ s: call.ns ?? call.s, e: call.ne ?? call.e }, 'T020', { name, param: p.name, type: show(types[k]) }) })
    // القيمة الناقصة يحسبها اللي ينادي: فاللي تناديه وتلمسه ينحسب عليه هو
    params.forEach((p, k) => { if (out[k] || !p.calls) return; for (const [f] of p.calls) this.link(f, call); if (this.ctx.side === 'client' && (p.fx.has('srv') || p.fx.has('net'))) this.err(call, 'S008', { name: `${name}: ${p.name}` }); else if (this.ctx.fx) for (const [e, at] of p.fx) if (!this.ctx.fx.has(e)) this.ctx.fx.set(e, at) })
    call.argv = out
  }
  prop(p, tag, el) {
    if (this.ctx.film && !p.look && (p.group ? !['behind', 'front'].includes(p.name) : ['reveal', 'smooth', 'follow', 'sticky', 'move', 'scrub', 'story', 'tip', 'snap', 'shared'].includes(p.name))) this.err(p, 'F002', { what: p.name }); else if (!p.look && ['scrub', 'story', 'tip', 'snap', 'shared'].includes(p.name)) this.webby(p.name)
    if (this.ctx.film && !p.look && ['enter', 'exit', 'play', 'loop', 'after', 'until'].includes(p.name)) { if (p.cond) this.err(p, 'F013', { name: p.name }); if (this.ctx.later) this.err(p, 'F014', { what: p.name }) } else if (p.name === 'until' && !p.look && !this.filmy(p, p.name)) return
    if (p.cond) this.cond(p.cond)
    if (p.group) { this.state(p, tag, el, []); return }
    if (p.look) { const s = this.look(p.name); if (s?.kind === 'look') { p.sym = s; this.ref(s, p); (this.vuses ||= []).push({ b: { ns: p.s, ne: p.e, name: p.name, view: s.d }, by: this.ctx.film ? null : this.ctx.view || this.ctx.look || 'page', diag: this.diag }) } else this.err(p, 'N010', { name: p.name, near: near(p.name, [...this.lookNames(), ...PNAMES]) }); return }
    const def = propOf(p.name, tag?.svg); if (def[2] === 'film') { this.err(p, 'F001', { tag: p.name }); return }
    if (p.name === 'ease' && p.args[0]?.v === 'curve' && (p.args.slice(1).some(a => !a) || [1, 3].some(i => { const v = constant(p.args[i]); return v !== undefined && !(v >= 0 && v <= 1) }))) { this.err(p, 'P040', {}); return } if (p.name === 'ease' && p.args[0]?.v !== 'curve' && p.args[1]) { this.err(p.args[1], 'P040', {}); return }
    if (def[2] === 'fit' && !this.filmy(p, 'fit')) return; if (el && Object.hasOwn(ONLY, p.name) && !ONLY[p.name].includes(el.tag)) { this.err(p, 'P061', { name: p.name, tags: ONLY[p.name] }); return }
    if (def[2] === 'paint' || (p.name === 'backdrop' && ['shift', 'split'].includes(p.args[0]?.v))) { this.paint(p); return }
    if (p.name === 'backdrop' && p.args[1]) { const a = p.args[1], q = r(this.x(a)).k, size = p.args[0].v === 'blur'; if (!['err', 'var'].includes(q) && !(size ? ['size', 'num', 'int'] : ['num', 'int']).includes(q)) this.err(a, 'T006', { want: size ? 'size' : 'num', got: show(a.ty) }); return }
    if (p.name === 'say' && !this.part) { this.err(p, 'P050', {}); return } if (['scrub', 'reveal', 'group', 'story', 'bywords', 'tip'].includes(p.name)) this.uses.add('.' + p.name)
    if (p.name === 'scrub' && el?.props?.some(q => q.name === 'reveal')) { this.err(p, 'P053', {}); return }
    p.args.forEach((a, i) => {
      if (!a) return; const spec = def[0][i], kind = typeof spec === 'string' ? spec.replace('?', '') : 'kw'
      if (a.font) { if (!['display', 'mono', 'body', ...this.theme.filter(t => t.type === 'font').map(t => t.name)].includes(a.v)) this.err(a, 'N024', { name: a.v, near: near(a.v, ['display', 'mono', 'body', ...this.theme.filter(t => t.type === 'font').map(t => t.name)]) }); return }
      if (['quote', 'name'].includes(kind) || (kind === 'text' && FIXED.has(p.name))) { this.leak(a, this.x(a), 'page'); if (['fn', 'unit', 'list', 'rec', 'map', 'row', 'shape'].includes(r(a.ty).k)) { this.err(a, 'T019', { type: show(a.ty) }); return } if (kind === 'text') this.written(p, a, i); return }
      if (a.k === 'Kw') { if (a.motion && !MOTION_NAMES.includes(a.v)) { const s = this.look(a.v); if (s?.kind === 'motion') { a.sym = s; this.ref(s, a) } else this.err(a, 'N011', { name: a.v, near: near(a.v, [...MOTION_NAMES, ...this.motions.map(m => m.name)]) }) } return }
      if (kind === 'link') { if (a.k === 'Path') this.links.push({ n: a, diag: this.diag }); else if (a.k === 'Str' && a.parts.length && a.parts[0].text?.startsWith('/')) this.links.push({ n: a, diag: this.diag }); this.fit(a, T.text, 'link'); return }
      if (kind === 'any') { if (p.name === 'within' && a.k === 'Range') { for (const q of [a.a, a.b]) if (q) this.fit(q, T.num, 'range'); a.ty = list(T.num); return } this.x(a); if (p.name === 'from' && r(a.ty).k === 'list') { let of = this.un(r(a.ty).of); if (of.k === 'opt') of = r(of.of); if (of.k === 'row') of.o.f.add(rowLabel(of)) } if (p.name === 'from' && r(a.ty).k !== 'list' && r(a.ty).k !== 'err') this.err(a, 'T006', { want: 'list', got: show(a.ty) }); return }
      if (a.k === 'Range') { if (a.a) this.x(a.a); if (a.b) this.x(a.b); a.ty = T.size; return }
      if (kind === 'color' || kind === 'paint') { const o = this.colorCtx; this.colorCtx = true; this.fit(a, T.color, p.name); this.colorCtx = o; return }
      if (kind === 'dur') return this.fit(a, T.dur, p.name)
      if (kind === 'text') { this.leak(a, this.x(a), 'page'); const v = p.name === 'dash' ? constant(a) : undefined; if (typeof v === 'string' && $dash(v) === 'none') this.err(a, 'P060', { got: v }); return }
      if (a.k === 'Id' && (a.name === 'full' || a.name === 'half' || a.name === 'auto' || a.name === 'fit') && !this.look(a.name)) { a.k = 'Kw'; a.v = { full: '100%', half: '50%', auto: 'auto', fit: 'fit-content' }[a.name]; return }
      const t = this.x(a), q = r(t).k; if (!['num', 'int', 'size', 'err', 'var'].includes(q)) this.err(a, 'T006', { want: kind === 'num' || kind === 'int' ? 'num' : 'size', got: show(t) }); else if (kind === 'level' ? p.args[1] ? false : q === 'size' : q === 'size' && (kind === 'num' || kind === 'int')) this.err(a, 'T006', { want: 'num', got: 'size' })
    })
  }
  // hover(…) وgroup(hover(…)) وabove(900px, …): كل حالة ومكانها، واللي ما ينفع مع بعض نقوله
  state(p, tag, el, up) {
    const w = WHEN[p.name], fail = why => this.err({ s: p.s, e: p.s + p.name.length }, 'P051', { name: p.name, why }), out = up.at(-1)
    if (out && WHEN[out].p) { fail('part'); return } if (out === 'group' && !w.s && !w.not) { fail('group'); return } if (out === 'not' && !w.s) { fail('not'); return }
    if (p.size) { this.x(p.size); if (!/^[\d.]+(px|rem|em)$/.test(constant(p.size))) { this.err(p.size, 'P048', { prop: p.name, want: '900px' }); return } }
    if ((p.name === 'group' || p.name === 'not') && p.group.some(q => !q.group)) { fail(p.name); return }
    const was = this.part; if (w.p) this.part = p.name
    for (const q of p.group) if (q.group) { this.uses.add('.' + p.name); this.state(q, tag, el, [...up, p.name]) } else {
      const d = !q.look && propOf(q.name, tag?.svg); if (d && !d[1] && d[2] !== 'paint' && q.name !== 'bywords') this.err(q, 'P052', { name: q.name, state: p.name }); else this.prop(q, tag, el)
      if (q.cond) this.err(q.cond, 'P054', { state: p.name })
    }
    this.part = was
  }
  // نص يدخل ملف الأنماط نفسه: لازم يكون مكتوب، وبالشكل اللي تتوقعه الخاصية
  written(p, a, i) {
    const v = constant(a), bad = want => this.err(a, 'P048', { prop: p.name, want }); if (typeof v !== 'string') return bad(FIXED.get(p.name)[1]); if (!FIXED.get(p.name)[0].test(v)) return bad(FIXED.get(p.name)[1])
    if (p.name === 'zones' && i === p.args.findLastIndex(q => q)) { const rows = p.args.filter(Boolean).map(q => String(constant(q)).trim().split(/\s+/)), at = {}; if (rows.some(q => q.length !== rows[0].length)) return this.err(p, 'P049', { why: 'rows' }); rows.forEach((q, y) => q.forEach((n, x) => { if (n !== '.') { const b = at[n] ||= { x0: x, x1: x, y0: y, y1: y, n: 0 }; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y1 = y; b.n++ } })); const odd = Object.entries(at).find(([, b]) => b.n !== (b.x1 - b.x0 + 1) * (b.y1 - b.y0 + 1)); if (odd) this.err(p, 'P049', { why: 'box', name: odd[0] }) }
  }
  // هذي تنرسم بفلتر ثابت، فلازم أرقامها وألوانها مكتوبة صريحة، ومكانها الفيلم بس
  paint(p) {
    const sh = p.name === 'backdrop'; if (!this.filmy(p, sh ? `backdrop ${p.args[0].v}` : p.name)) return; const A = sh ? p.args.slice(1) : p.args.filter(Boolean), was = this.colorCtx
    for (const a of A) { if (!a) { this.err(p, 'F019', { name: `${p.name} ${p.args[0].v}`, want: 'a distance, for example 24px' }); return } const hue = p.name === 'tint' && a !== p.args[2]; this.colorCtx = hue; this.fit(a, hue ? T.color : sh ? T.size : T.num, p.name); this.colorCtx = was; if (hue ? !this.hex(a) : constant(a) === undefined || (sh && !/^-?[\d.]+(px|rem)$/.test(constant(a)))) { this.err(a, 'F019', { name: p.name, want: hue ? 'two colours, for example tint #080001 #ff1a1a' : p.name === 'tint' ? 'how much, from 0 to 1, for example tint #000509 #dbf5ff .45' : sh ? 'a distance, for example 24px' : 'plain numbers, for example curve 0 .2 .6 1' }); return } }
  }
  lookNames() { const o = []; for (let s = this.scope; s; s = s.up) for (const [n, x] of s.v) if (x.kind === 'look') o.push(n); return o }
  hex(a) { if (!a) return null; if (a.k === 'Color') return [a.v, a.v]; if (a.k === 'Id' && a.theme) { const c = this.colors.get(a.name) || THEME[a.name]; return c ? [c.v, c.dark || (THEME[a.name] && !this.colors.has(a.name) ? THEME[a.name].dark : c.v)] : null } return null }
  contrastOf(b) {
    const g = n => { const p = b.props.find(p => p.name === n && !p.group && !p.cond); return p && { h: this.hex(p.args[0]), p } }, bg = g('bg'), fg = g('color'), c = this.ctx
    const looks = b.props.some(p => p.look)
    if (bg) c.bg = bg.h; else if (looks || b.props.some(p => ['primary', 'danger'].includes(p.name))) c.bg = null
    if (fg) c.fg = fg.h; else if (looks) c.fg = null
    const under = c.bg === undefined ? (this.colors.has('paper') ? [this.colors.get('paper').v, this.colors.get('paper').dark || this.colors.get('paper').v] : [THEME.paper.v, THEME.paper.dark]) : c.bg
    const ink = c.fg === undefined ? this.hex({ k: 'Id', theme: 1, name: 'ink' }) : c.fg
    if (!under || !ink || (!bg && !fg)) return
    if (!['h1', 'h2', 'h3', 'h4', 'text', 'span', 'small', 'strong', 'em', 'quote', 'badge', 'link', 'button', 'code', 'td', 'th', 'item'].includes(b.tag) && !(bg && fg)) return
    const big = ['h1', 'h2', 'h3'].includes(b.tag), need = big ? 3 : 4.5
    for (let i = 0; i < 2; i++) { const q = contrast(ink[i], under[i]); if (q !== null && q < need) { this.warn((fg || bg).p, 'A006', { ratio: q.toFixed(2), need, fg: ink[i], bg: under[i], mode: i ? 'dark' : 'light' }); return } }
  }

  // ─── التعابير ───
  leak(n, t, where) { if (!seal(t)) this.err(n, 'S001', { what: where }); return t }
  // نص من قيمة: السجلات والصفوف ما لها شكل نصي
  asText(n, t) { // نص للعرض: وحدها أو في قائمة. ونوع عام ما نعرف كيف ينطبع إلا لو كان رقمًا أو نصًا
    let q = this.un(t); while (q.k === 'opt' || q.k === 'list' || q.k === 'secret') q = r(q.of); if (q.k === 'json') this.whole(n); if (q.k === 'var') q.bound = meet(q.bound, 'say')
    if (['fn', 'unit', 'rec', 'row', 'shape', 'map'].includes(q.k)) this.err(n, 'T019', { type: show(t) }) }
  // ناتج دالة جاهزة على قيمة فيها سر: يبقى سر، إلا العدد والمقارنة. ولو نوع العناصر ما انعرف للحين ينختم
  carry(name, g, ret, own, lam) {
    if (['count', 'length', 'empty', 'index'].includes(name) || ['flag', 'unit', 'meth'].includes(r(ret).k)) return ret; let sec = own
    for (const [k, v] of Object.entries(g.vars)) if (!(lam && k === 'a') && !occurs(v, ret) && !seal(v)) sec = true
    return sec && !holds(ret) ? veil(ret) : ret
  }
  cond(n) { let t = r(this.x(n)); if (n.k === 'Id' && n.name === 'me' && this.ctx.rule && t.k === 'row') t = n.ty = opt(t); if (!['flag', 'opt', 'err', 'none', 'var'].includes(t.k) && this.narrow.has(this.key(n))) t = n.ty = opt(t); // سبق وانعرف إنها موجودة، والسؤال عنها مرة ثانية مو غلط
    if (t.k === 'secret' && r(t.of).k === 'flag') return t
    if (!['flag', 'opt', 'err', 'none', 'var'].includes(t.k)) this.err(n, 'T021', { type: show(t), k: t.k, src: this.src(n) }); if (t.k === 'var') assign(t, T.flag); return t }
  fit(n, want, what, param) {
    let w = r(want); const t = this.x(n, want), q = r(t)
    if (want.k === 'var' && w.k === 'int' && q.k === 'num') { let v = want, wide = v.wide; while (v.ref.k === 'var') { v = v.ref; wide &&= v.wide } if (wide) v.ref = w = T.num } // area(2, 1.5): النوع العام يتّسع من int إلى num
    if ((w.k === 'money' || (w.k === 'opt' && r(w.of).k === 'money')) && ['num', 'int'].includes(q.k) && ['Num', 'Neg'].includes(n.k)) { n.coerce = 'money'; n.ty = T.money; return w }
    if (n.k === 'List' && w.k === 'list' && r(w.of).k === 'money') for (const i of n.items) if (i.k === 'Num') { i.coerce = 'money'; i.ty = T.money }
    if (this.cut(n, w, q)) return w
    if (w.k === 'fn' && q.k === 'fn' && n.k === 'Id' && n.sym?.kind === 'fn' && q.params.some((p, i) => { const g = w.params[i] && this.un(w.params[i]), t = this.un(p); return g?.k === 'row' && (t.k === 'rec' || t.k === 'shape') })) { // users.map(card): الدالة تاخذ سجل واللي بيوصلها صف، فتنلف بدالة تقصه
      const f = { ...n }, at = { s: n.s, e: n.e }, ps = q.params.map((_, i) => ({ name: '$' + i, ...at })); for (const k of Object.keys(n)) delete n[k]
      Object.assign(n, { k: 'Lam', argName: f.argName, ...at, params: ps, x: { k: 'Call', ...at, f, args: ps.map(p => ({ k: 'Id', name: p.name, ...at })) } }); return this.fit(n, want, what, param)
    }
    if (!assign(want, t)) {
      const leak = holds(t) && !holds(w)
      const shut = rowHides(want, t); if (shut) this.err(n, 'S017', { name: shut.f, store: shut.st, type: show(want) }); else if (leak && param) this.err(n, 'S013', { name: param }); else if (leak) this.err(n, 'S001', { what: this.ctx.side === 'client' ? 'page' : show(w) })
      else this.err(n, q.k === 'opt' && assign(want, q.of) ? 'T022' : 'T006', { want: show(want), got: show(t), what, src: this.src(n), k: q.k, w: w.k })
    } else { this.range(n, w); let f = w; while (f.k === 'opt' || f.k === 'secret') f = r(f.of); this.goesTo(n, f.fmt) }
    return w
  }
  // نص يروح لكلمة سر أو بريد: خانته في الصفحة تاخذ نوعها من المكان اللي راح له (boxOf)
  goesTo(n, to) { if (n.k === 'Id' && n.sym && to) (n.sym.goes ||= new Set()).add(to) }
  // صف ينعطى لمكان ينتظر سجل أو شكل: ينقص للحقول المكتوبة في النوع، فما يوصل معه شي ثاني
  cut(n, w, q) {
    const o = q.k === 'opt', t = w.k === 'opt' ? r(w.of) : w, s = o ? r(q.of) : q; if (s.k !== 'row' || (t.k !== 'rec' && t.k !== 'shape') || (o && w.k !== 'opt') || rowHides(t, s)) return false
    const tf = fieldsOf(t), fs = Object.keys(tf).filter(f => f === 'id' || f in s.st.fmap); if (!Object.entries(tf).every(([f, x]) => f === 'id' ? assign(x, T.text) : f in s.st.fmap ? (s.o.f.add(f), assign(x, this.fieldTy(s, f))) : r(x).k === 'opt')) return false
    const x = { ...n }; for (const k of Object.keys(n)) delete n[k]; Object.assign(n, { k: 'Cut', argName: x.argName, s: x.s, e: x.e, x, fs, o, ty: w, rx: x.rx }); return true
  }
  range(n, w) {
    if (w.k === 'opt') w = r(w.of); if (w.k === 'secret') w = r(w.of); if (w.lo === undefined && w.hi === undefined) return
    let v; if (n.k === 'Num' && isNum(w)) v = n.v; else if (n.k === 'Str' && w.k === 'text' && n.parts.every(p => p.text !== undefined)) v = [...n.parts.map(p => p.text).join('')].length; else return
    if ((w.lo !== undefined && v < w.lo) || (w.hi !== undefined && v > w.hi)) this.ctx.failing || this.err(n, 'T023', { v, lo: w.lo ?? '', hi: w.hi ?? '', unit: w.k === 'text' ? 'characters' : '' })
  }
  x(n, want) { const o = this.rx; this.rx = false; let t = this.x_(n, want) || T.err; const q = want && quiet(want, t); n.hush = q && q.d; if (q) t = q.t; n.ty = t; n.rx = this.rx; this.rx = o || this.rx; return t }
  secretOf(...ts) { return ts.some(t => r(t).k === 'secret') }
  un(t) { t = r(t); return t.k === 'secret' ? r(t.of) : t }
  x_(n, want) {
    switch (n.k) {
      case 'Num': if (n.u === 'f') { const fps = (this.ctx.film || this.film)?.set.fps?.v || 30; if (this.ctx.page || this.ctx.layout) this.err(n, 'F018', { n: n.v }); else this.filmy(n, `${n.v}f`); n.v = n.v * 1000 / fps; n.u = 'ms' } else if (n.u === 'db') { n.v = 10 ** (n.v / 20); n.u = undefined; return T.num } if (['ms', 's', 'm', 'h', 'd', 'w'].includes(n.u)) return T.dur; if (n.u) return T.size; return Number.isInteger(n.v) && !(n.dec && !want) ? T.int : T.num
      case 'Flag': return T.flag; case 'None': return T.none; case 'Color': return T.color; case 'Kw': return T.text
      case 'Paint': {
        const o = this.colorCtx, size = q => { const t = r(this.x(q)); if (!['size', 'num', 'int', 'err', 'var'].includes(t.k)) this.err(q, 'T006', { want: 'size', got: show(t) }) }
        for (const s of n.stops) { this.colorCtx = true; this.fit(s.c, T.color, n.fn); this.colorCtx = o; for (const q of [s.a, s.b]) if (q) size(q) }
        if (n.ang) { this.x(n.ang); if (n.ang.k !== 'Num' || n.ang.u !== 'deg') this.err(n.ang, 'P048', { prop: n.fn, want: '45deg' }) } if (n.pos) n.pos.forEach(size); if (n.rad) size(n.rad)
        if (n.src) { const t = this.leak(n.src, this.x(n.src), 'page'); if (!['text', 'file', 'err', 'var'].includes(this.un(t).k)) this.err(n.src, 'T006', { want: 'text', got: show(t) }) } return T.color
      }
      case 'Str': case 'Path': { let sec = false; for (const p of n.parts) if (p.x) { const t = r(this.x(p.x)); if (!seal(t)) sec = true; if (n.k === 'Str') this.asText(p.x, t); else if (['fn', 'unit'].includes(t.k)) this.err(p.x, 'T019', { type: show(t) }); if (n.k === 'Path' && t.k === 'opt') this.err(p.x, 'T022', { want: 'text', got: show(t), what: 'path', src: this.src(p.x), k: 'opt' }) } return sec ? secret(T.text) : T.text }
      case 'Lang': { this.rx = true; const L = this.langs || []; let sec = false; for (const l of Object.values(n.langs)) if (r(this.x(l)).k === 'secret') sec = true; const miss = L.filter(l => !n.langs[l]); if (!L.length) this.err(n, 'I001', { langs: Object.keys(n.langs).join(' ') }); else if (miss.length) this.err(n, 'I002', { miss: miss.join(', ') }); for (const l of Object.keys(n.langs)) if (L.length && !L.includes(l)) this.err(n.langs[l], 'I003', { lang: l, langs: L.join(' ') }); return sec ? secret(T.text) : T.text }
      case 'List': { let w = want && r(want).k === 'list' ? r(want).of : null; if (w && r(w).k === 'var') w = null; let t = w || null; for (const i of n.items) { if (i.spread) { const s = r(this.x(i.spread)); if (s.k !== 'list' && s.k !== 'err') { this.err(i.spread, 'T006', { want: 'list', got: show(s) }); continue } if (s.k === 'list') { const j = t ? join(t, s.of) : s.of; if (!j) this.err(i.spread, 'T024', { a: show(t), b: show(s.of) }); t = j || t } continue } if (w) this.fit(i, w, 'item'); else { const q = this.x(i); if (!t) t = q; else { const j = join(t, q); if (!j) this.err(i, 'T024', { a: show(t), b: show(q) }); else t = j } } } return list(t ? this.settle(t) : tvar()) }
      case 'Rec': {
        const w = want ? r(r(want).k === 'opt' ? r(want).of : want) : null, wf = w && ['rec', 'shape'].includes(w.k) ? fieldsOf(w) : w?.k === 'map' ? new Proxy({}, { has: () => true, get: () => w.of }) : {}
        let loose = null; const f = {}; for (const i of n.items) { if ((w?.k !== 'map' || i.name === '__proto__') && !this.field(i)) { this.x(i.x); continue } if (i.spread) { const s = r(this.x(i.spread)); if (s.k === 'row') { Object.assign(f, this.rowFields(i, s)) } else { if (s.k === 'opt') this.err(i.spread, 'T022', { want: 'a record', got: show(s), src: this.src(i.spread) }); if (!['rec', 'shape', 'opt', 'err'].includes(s.k)) loose = s; else loose ||= s.loose; Object.assign(f, fieldsOf(s)) } continue } f[i.name] = i.name in wf ? (this.fit(i.x, wf[i.name], 'field'), r(wf[i.name]).k === 'var' || r(wf[i.name]).k === 'tp' ? i.x.ty : wf[i.name]) : this.settle(this.x(i.x)) }
        // قيمة من shape معروف: الحقول الناقصة تاخذ قيمتها الافتراضية، والاسم الغلط خطأ
        if (w?.k === 'shape') {
          n.fill = []; for (const i of n.items) if (i.name && !(i.name in wf)) this.err(i, 'N004', { name: i.name, on: show(w), near: near(i.name, Object.keys(wf)) })
          for (const q of w.d.fields) if (!(q.name in f)) { if (!q.init && r(wf[q.name]).k !== 'opt') this.err(n, 'T020', { name: w.d.name, param: q.name, type: show(wf[q.name]) }); n.fill.push(q) }
          for (const i of n.items) if (i.spread) this.known(i, r(i.spread.ty)); for (const i of n.items) if (i.spread) i.pick = (i.pick || Object.keys(fieldsOf(r(i.spread.ty)))).filter(k => k in wf)
          for (const k in f) if (!(k in wf)) delete f[k]; else if (!n.items.some(i => i.name === k) && !assign(wf[k], f[k])) this.err(n, 'T006', { want: show(wf[k]), got: show(f[k]) })
          return w
        }
        const t = rec(f); if (loose) t.loose = loose; return t // فيه حقول ما نعرفها، فما ينتشر في مخزن ولا shape
      }
      case 'Id': return this.id(n, want)
      case 'Cut': this.x(n.x); return n.ty
      case 'Mem': return this.mem(n)
      case 'Idx': { let o = r(this.x(n.o)); if (o.k === 'secret') o = r(veil(o.of)); const q = o.k === 'opt' ? (this.err(n.o, 'T012', { name: this.src(n.o), field: '[…]', type: show(o) }), r(o.of)) : o; if (q.k === 'list') { this.fit(n.i, T.int, 'index'); return opt(q.of) } if (q.k === 'map') { this.fit(n.i, T.text, 'key'); return opt(q.of) } if (q.k === 'json') { this.eff('open', n); this.x(n.i); return opt(T.json) } this.x(n.i); if (q.k !== 'err') this.err(n, 'T025', { type: show(q) }); return T.err }
      case 'Not': this.cond(n.x); return T.flag
      case 'Neg': { if (n.x.k === 'Num' && n.x.u === 'db') { n.v = 10 ** (-n.x.v / 20); n.k = 'Num'; n.u = undefined; return T.num } const t = this.x(n.x); if (!isNum(t) && r(t).k !== 'err' && r(t).k !== 'var') this.err(n.x, 'T006', { want: 'num', got: show(t) }); return t }
      case 'Bin': return this.bin(n)
      case 'Range': { if (n.a) this.fit(n.a, T.int, 'range'); if (n.b) this.fit(n.b, T.int, 'range'); if (!n.a || !n.b) this.err(n, 'T026', {}); return list(T.int) }
      case 'Cond': { this.cond(n.c); const f = this.facts(n.c), a = this.withFacts(f.yes, () => this.x(n.a, want)), b = this.withFacts(f.no, () => this.x(n.b, want)), j = join(a, b); if (!j) { this.err(n.b, 'T024', { a: show(a), b: show(b) }); return T.err } return j }
      case 'Match': { const t = this.x(n.x); let o = null; for (const a of n.arms) this.arm(a, t, n.x, () => { const q = this.x(a.body, want); const j = o ? join(o, q) : q; if (!j) this.err(a.body, 'T024', { a: show(o), b: show(q) }); else o = j }); this.exhaust(n, t); return o || T.err }
      case 'Is': { const t = this.x(n.a); this.push(() => this.pat(n.pat, t)); const b = n.pat.bind ? n.pat : n.pat.binds?.find(q => q.name !== '_'); if (b) this.err(b, 'P037', { name: b.name }); return T.flag }
      case 'Or$': { const a = r(this.x(n.a, want)); if (a.k === 'opt' || a.k === 'none') { const b = this.x(n.b, a.k === 'opt' ? a.of : want), j = join(a.k === 'opt' ? a.of : b, b); if (!j) { this.err(n.b, 'T024', { a: show(a), b: show(b) }); return T.err } return j } this.x(n.b); if (a.k !== 'err' && a.k !== 'var') this.warn(n.b, 'W004', {}); return a }
      case 'Try$': this.eff('open', n); return opt(this.x(n.x))
      case 'Lam': return this.lam(n, want)
      case 'Query': return this.query(n)
      case 'Add': return this.add(n)
      case 'Call': return this.call(n, want)
      case 'Visit': if (!this.ctx.test) this.err(n, 'P025', {}); this.fit(n.path, T.text, 'path'); if (n.path.k === 'Path') this.links.push({ n: n.path, diag: this.diag, soft: 1 }); return T.page
    }
    throw Error('expr ' + n.k)
  }
  // كلمة عربية جديدة مثل انتقال(…): اسم لو أحد سماه، وإلا فهي كلمة اللغة
  ownWord(n) { if (n.kw && !this.look(n.name) && !this.colors.has(n.name)) { n.name = n.kw; n.kw = null } }
  id(n, want) {
    this.ownWord(n); const s = this.look(n.name)
    if (s?.field) {
      let q = s.field.up; let clash = null; for (let z = q; z; z = z.up) { const o = z.v?.get(n.name); if (o && !o.top && o.kind !== 'it') { clash = o; break } }
      if (clash && !this.ctx.by) this.err(n, 'N012', { name: n.name, store: s.field.fields.st.name })
      const it = s.field.up.v.get('it'); n.field = true; n.itsym = it; return this.fieldOf(n, it.type, n.name)
    }
    if (s) {
      n.sym = s; this.ref(s, n)
      switch (s.kind) {
        case 'store': this.reads(n, s.d); return list(row(s.d))
        case 'fn': { this.fn(s.d); this.link(s.d, n); this.spoil(this.reach(this.own(s.d))); if (!s.d.done && !s.d.ret) { this.err(n, 'T036', { name: n.name }); return T.err } return this.inst(s.d).t }
        case 'extern': { this.extSig(s.d); if (s.d.side === 'server') this.eff('srv', n); if (s.d.side === 'client') this.eff('ui', n); else { this.eff('js', n); this.whole({ ty: { k: 'rec', f: { ...s.d.pt } } }); if (![...s.d.pt, s.d.rt].every(flat)) this.eff('open', n) } return fnT(s.d.pt, s.d.rt) }
        case 'case': { const m = this.which(s, want) || n.pick || s; if (s.more) n.pick = m; if (m !== s) this.ref(m, n); if (m.c.fields.length) { this.err(n, 'T014', { name: m.c.name, want: m.c.fields.length, got: 0 }); return T.err } return { k: 'kind', d: m.d, args: m.d.tps.map(() => tvar()) } }
        case 'kind': case 'shape': case 'view': case 'look': case 'motion': case 'film': this.err(n, 'N013', { name: n.name, kind: s.kind }); return T.err
        case 'secret': this.eff('srv', n); if (this.ctx.side === 'client') this.err(n, 'S005', { name: n.name }); return secret(T.text)
      }
      if (s.top && !s.type) { if (s.busy) { this.err(n, 'N014', { name: n.name }); return T.err } s.busy = true; const sv = this.save(); this.enter(s.mod); this.top(s.d); this.restore(sv); s.busy = false }
      if (s.top) { this.link(s.d, n); if (s.kind === 'var') { if (this.ctx.side === 'server' && !this.ctx.test) this.err(n, 'S006', { name: n.name }); this.eff('state', n) } }
      if (s.reactive || s.rxv) this.rx = true
      if (s.kind === 'vparam' && !this.ctx.fn) { // drawn: انحسبت وقت الرسم. sync: راحت لمكان ما ينتظر (دالة عادية أو lambda)، فما تنفع لها دالة خادم
        const c = this.ctx, wait = n.given || (n.callee && !c.inLam); if (c.giving) { (c.giving.from ||= []).push(s); if (!wait) s.sync = true } else if (!c.inAct) s.drawn = true; else if (!wait) s.sync = true
      }
      return this.nw(n) || s.type
    }
    if (n.name === 'me') { this.rx = true; n.sym = { kind: 'me', js: 'me' }; if (!this.user) { this.err(n, 'S007', {}); return T.err } this.eff('me', n); return this.nw(n) || opt(row(this.user, this.meO)) }
    if (n.name === 'now' || n.name === 'today') { this.eff('luck', n); n.sym = { kind: 'builtin', js: n.name }; return T.time }
    if (n.name === 'lang' || n.name === 'dark') { if (n.name === 'dark') this.eff('here', n); this.rx = true; n.sym = { kind: 'builtin', js: n.name, rw: true, type: n.name === 'dark' ? T.flag : T.text }; return n.sym.type }
    if (n.name === 'route') { this.eff('here', n); this.rx = true; n.sym = { kind: 'builtin', js: 'route' }; return T.text }
    if (n.name === 'request' && this.ctx.api) { n.sym = { kind: 'builtin', js: 'request' }; return rec({ path: T.text, body: T.text, headers: map(T.text), query: map(T.text) }) }
    if (this.colors.has(n.name) || COLORS.includes(n.name)) { n.theme = true; return T.color }
    if (n.name in FNS || n.name === 'http' || n.name === 'signup') { this.err(n, 'N015', { name: n.name }); return T.err }
    if (n.alone && propOf(n.name, false)) this.err(n, 'P059', { tag: n.alone }); else if (Object.hasOwn(ALIEN, n.name)) this.err(n, 'P021', { word: n.name, use: ALIEN[n.name] }); else this.err(n, 'N016', { name: n.name, near: near(n.name, this.visible()), quote: this.colorCtx }); return T.err
  }
  visible() { const o = [...(this.user ? ['me'] : []), 'now', 'today', 'lang', 'dark', ...Object.keys(FNS)]; for (let s = this.scope; s; s = s.up) { o.push(...s.v.keys()); if (s.fields) o.push(...Object.keys(s.fields.st.fmap)) } return o }
  reads(n, st) { this.eff('db', n); this.rx = true; if (!this.ctx.trusted && !this.ctx.rule && !this.rulesFor(st, 'read').some(x => x.all !== false)) this.err(n, 'S003', { verb: 'read', store: st.name, rule: this.aRule(st) }) }
  extSig(d) { if (d.pt) return; const sv = this.save(); this.enter(d.from.mod); this.ctx = { side: 'any', fx: new Map(), calls: new Map(), fn: d }; d.pt = d.params.map(p => { const t = p.type ? this.ty(p.type) : T.json; if (p.init) this.deft(p, t, d.side !== 'client'); return t }); d.rt = d.ret ? this.ty(d.ret) : T.unit; this.restore(sv) }
  inst(d) { // نسخة جديدة من توقيع الدالة العامة
    if (!d.done) return { p: d.pt || d.params.map(() => T.err), t: fnT(d.pt || [], d.ctx?.ret || T.err) }
    if (!d.gen) { d.gen = []; const w = t => { t = r(t); if (t.k === 'var') { if (!d.gen.includes(t)) d.gen.push(t) } else if (t.of) w(t.of); else if (t.k === 'rec') Object.values(t.f).forEach(w); else if (t.k === 'fn') { t.params.forEach(w); w(t.ret) } else t.args?.forEach(w) }; d.pt.forEach(w); w(d.rt) }
    if (!d.gen.length) return { p: d.pt, t: fnT(d.pt, d.rt) }
    const m = new Map(d.gen.map(v => [v, Object.assign(tvar(v.bound), v.sealed && { sealed: true }, { wide: d.pt.every(t => r(t) === v || !occurs(v, t)) })])), p = d.pt.map(t => subst(t, m)); return { p, t: fnT(p, subst(d.rt, m)) }
  }
  fieldOf(n, rt, name) { // حقل من صف مخزن
    const q = r(rt), st = q.st; const f = st.fmap[name]; const k = this.key(n), nar = k && this.narrow.get(k)
    if (this.ctx.side !== 'server') q.o.f.add(name)
    if (name === 'id') return T.text
    if (!st.rec && (r(f.ty.k === 'opt' ? f.ty.of : f.ty).k === 'row' || st.rules.some(z => z.verbs.includes('read') && z.only.includes(name)))) this.eff('open', n) // حقل مقيّد أو صف ثاني: الخادم يسأل عن صاحب الطلب قبل ما يعطيه
    // حقل سري ما يوصل المتصفح أبدًا، فالصفحة ما تسأل عنه ولا بشرط: where pin == q يخلي الزائر يخمّن السر حرف حرف
    if (holds(f.ty)) { if (this.ctx.side === 'client') this.err(n.k === 'Mem' ? { s: n.ns, e: n.ne } : n, 'S005', { name }); else this.eff('srv', n) }
    const t = this.fieldTy(q, name); return nar || t
  }
  // كل حقول الصف اللي يحق للشخص يقراها، لما ينفرد الصف داخل سجل: {...row}
  rowFields(i, q) { q.o.all = true; this.eff('who', i.spread); const f = {}; for (const x of q.st.fields) if (!holds(x.ty)) f[x.name] = this.fieldTy(q, x.name); i.pick = Object.keys(f); return f }
  fieldTy(q, name) {
    const st = q.st, f = st.fmap[name]; let t = f.ty; const b = r(t.k === 'opt' ? t.of : t)
    if (b.k === 'row') { t = row(b.st, q.o.child(name)); if (f.ty.k === 'opt' || (!this.ctx.trusted && !this.ctx.rule && !this.open(b.st, 'read'))) t = opt(t); f.ref = b.st }
    if (!this.ctx.trusted && !this.ctx.rule) { const fr = st.rules.filter(x => x.verbs.includes('read') && x.only.includes(name)); if (fr.length && !fr.some(x => x.all)) t = opt(t) }
    return t
  }
  mem(n) {
    if (n.o.k === 'Id') { const s = this.look(n.o.name); if (s?.kind === 'kind') { n.o.sym = s; this.ref(s, n.o); if (n.name === 'all') { n.kall = s.d; return list({ k: 'kind', d: s.d, args: [] }) } const c = s.d.cases.find(x => x.name === n.name); if (c) { if (c.fields.length) { this.err(n, 'T014', { name: c.name, want: c.fields.length, got: 0 }); return T.err } n.kcase = { d: s.d, c }; return { k: 'kind', d: s.d, args: s.d.tps.map(() => tvar()) } } this.err({ s: n.ns, e: n.ne }, 'N006', { name: n.name, kind: s.d.name, near: near(n.name, s.d.cases.map(c => c.name)), options: s.d.cases.map(c => c.name) }); return T.err } }
    const ot = r(this.x(n.o)); let q = ot, op = false
    if (ot.k === 'opt' && !n.safe && n.o.chain && !this.narrow.get(this.key(n.o))) n.safe = true // باقي السلسلة بعد ?. يتخطى معها
    if (ot.k === 'opt') { q = r(ot.of); op = true; if (!n.safe) { this.err({ s: n.ns, e: n.ne }, 'T012', { name: this.src(n.o), field: n.name, type: show(ot) }) } } else if (n.safe && ot.k !== 'err' && ot.k !== 'var') this.warn({ s: n.ns, e: n.ne }, 'W006', {})
    const wrap = t => { if (!(op && n.safe)) return t; n.chain = r(t).k !== 'opt'; return this.nw(n) || opt(t) }
    if (q.k === 'err') return T.err
    if (q.k === 'secret') { const t = this.memOf(n, r(q.of)); return t.k === 'meth' ? { ...t, sec: true } : t.k === 'err' || ['length', 'count', 'empty'].includes(n.name) ? t : veil(t) }
    const t = this.memOf(n, q); return wrap(t)
  }
  memOf(n, q) {
    if (n.kw && !(q.k === 'row' ? q.st.fmap[n.name] : ['rec', 'shape'].includes(q.k) && n.name in fieldsOf(q))) { n.name = n.kw; n.kw = null } // .الأول كلمة من اللغة، إلا لو السجل فيه حقل بهالاسم
    if (q.k === 'row') { if (n.name === 'id' || q.st.fmap[n.name]) return this.fieldOf(n, q, n.name); this.err({ s: n.ns, e: n.ne }, 'N004', { name: n.name, on: q.st.name, near: near(n.name, Object.keys(q.st.fmap)) }); return T.err }
    if (q.k === 'rec' || q.k === 'shape') { const f = fieldsOf(q); if (n.name in f) return this.nw(n) || f[n.name]; this.err({ s: n.ns, e: n.ne }, 'N004', { name: n.name, on: show(q), near: near(n.name, Object.keys(f)) }); return T.err }
    if (q.k === 'page') { n.meth = 'page'; if (n.name === 'text' || n.name === 'path' || n.name === 'title') return T.text; if (n.name === 'status') return T.int }
    if (q.k === 'var') { this.err(n.o, 'T027', { src: this.src(n.o) }); return T.err }
    if (q.k === 'json') this.eff('open', n); const M = METHODS[q.k]; const s = M && Object.hasOwn(M, n.name) ? M[n.name] : null
    if (!s) { this.err({ s: n.ns, e: n.ne }, 'N017', { name: n.name, type: show(q), near: { __proto__: null, size: 'count', len: 'count', length: 'count', filter: 'keep', push: 'add', toUpperCase: 'upper', toLowerCase: 'lower', includes: 'has', forEach: 'map' }[n.name] || near(n.name, Object.keys(M || {})), mut: Object.hasOwn(MUTS[q.k] || {}, n.name) }); return T.err }
    const g = sig(s); if (q.of) { if (g.vars.a) assign(g.vars.a, q.of); else g.vars.$ = q.of } n.meth = q.k
    if (g.params.some(p => !p.o)) { if (n.called) return { k: 'meth', g }; this.err({ s: n.ns, e: n.ne }, 'T028', { name: n.name, sig: s }); return T.err }
    if (n.called) return { k: 'meth', g }
    return this.zeroArg(n, g, q)
  }
  // محتوى ملف نصي وقت الترجمة. {lang} في المسار يعني ملف لكل لغة
  include(n, A) {
    const a = A[0], ps = a?.k === 'Str' ? a.parts : null, host = this.opts.host, per = ps?.some(p => p.x); if (A.length !== 1 || !ps || !ps.every(p => !p.x || (p.x.k === 'Id' && p.x.name === 'lang'))) { this.err(a || n, 'M002', {}); return T.text }
    const get = l => { const f = ps.map(p => p.x ? l : p.text).join(''), to = /^\.\.?\//.test(f) ? host?.resolve(f, this.mod.file, true) : null; if (!to) { this.err(a, 'M001', { path: f }); return '' } if (/(^|\/)\.(?!\.?(\/|$))|\.(env|pem|key|p12|pfx|ppk|jks|keystore|kdbx|db|sqlite3?)$|(^|\/)(id_(rsa|dsa|ecdsa|ed25519)|(credentials?|secrets?)(\.(json|ya?ml|toml|ini|txt))?)$/i.test(f)) { this.err(a, 'S015', { path: f }); return '' } if (host.outside?.(to, this.mod.file)) { this.err(a, 'M003', { path: f }); return '' } return host.read(to).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') }, str = t => ({ k: 'Str', s: n.s, e: n.e, parts: [{ text: t }], ty: T.text }), L = this.langs || []
    const o = per && L.length ? { k: 'Lang', langs: Object.fromEntries(L.map(l => [l, str(get(l))])) } : { k: 'Str', parts: [{ text: get(L[0] || this.app?.props?.lang || 'en') }] }; delete n.f; delete n.args; Object.assign(n, o); return this.x(n)
  }
  zeroArg(n, g, q) { if (['sum', 'min', 'max', 'avg'].includes(n.name) && g.vars.b) { const ok = isNum(q.of) || ['var', 'err'].includes(r(q.of).k) || (n.name !== 'sum' && n.name !== 'avg' && ['text', 'time'].includes(r(q.of).k)); if (!ok) { this.err({ s: n.ns, e: n.ne }, 'T029', { name: n.name, type: show(q.of) }); return T.err } assign(g.vars.b, q.of) } return this.carry(n.name, g, g.ret) }
  lam(n, want) {
    const w = want && r(want).k === 'fn' ? r(want) : null, c = this.ctx, il = c.inLam, st = c.stored, nr = this.narrow; if (!n.given) c.inLam = true; if (!n.given && !n.now) c.stored = true; if (!n.given && !n.now) this.narrow = this.lasting(); else this.spoil(this.here(n.x)) // تنعاد لكل عنصر
    try { return this.push(() => {
      for (const p of n.params) if (p.init) this.err(p.init, 'T039', { name: p.name })
      const ps = n.params.map((p, i) => { const t = p.type ? this.ty(p.type) : w?.params[i] || tvar(); this.def(p, n.params.length === 1 && p.name === 'it' ? 'it' : 'param', t); return t })
      if (w && n.params.length > w.params.length) this.err(n, 'T014', { name: 'this function', want: w.params.length, got: n.params.length })
      const t = this.x(n.x, w && r(w.ret).k !== 'var' ? w.ret : undefined); if (w && this.cut(n.x, r(w.ret), r(t))) return fnT(ps, w.ret); if (w && r(w.ret).k === 'flag' && r(t).k === 'opt') { n.truthy = true; return fnT(ps, T.flag) } return fnT(ps, t)
    }) } finally { c.inLam = il; c.stored = st; this.narrow = nr }
  }
  arith(op, a, b, n, na, nb) { const t = this.arith_(op, this.un(a), this.un(b), n, na, nb); return this.secretOf(a, b) && t.k !== 'err' && !holds(t) ? veil(t) : t }
  arith_(op, a, b, n, na, nb) {
    if (a.k === 'err' || b.k === 'err') return T.err
    if (a.k === 'opt' || b.k === 'opt') { const [q, z] = a.k === 'opt' ? [a, na] : [b, nb]; this.err(z, 'T022', { want: show(q.of), got: show(q), what: 'operand', src: this.src(z), k: 'opt' }); return T.err }
    if (a.k === 'var' || b.k === 'var') { const bd = { '+': 'add', '-': 'sub' }[op] || 'mul'; if (a.k === 'var' && b.k === 'var') { a.bound = meet(a.bound, bd); assign(a, b); return r(a) } const [v, o] = a.k === 'var' ? [a, b] : [b, a]; if (op === '*' || op === '/') { assign(v, T.num); return o.k === 'int' ? T.num : o } assign(v, o.k === 'int' ? T.num : { k: o.k, of: o.of }); return o.k === 'int' ? T.num : o }
    const k = a.k + op + b.k, num = x => x === 'num' || x === 'int'
    if (num(a.k) && num(b.k)) return op === '/' ? T.num : a.k === 'int' && b.k === 'int' ? T.int : T.num
    const tbl = { 'text+text': T.text, 'money+money': T.money, 'money-money': T.money, 'money/money': T.num, 'time-time': T.dur, 'time+dur': T.time, 'dur+time': T.time, 'time-dur': T.time, 'dur+dur': T.dur, 'dur-dur': T.dur, 'dur/dur': T.num, 'size+size': T.size, 'size-size': T.size }
    if (tbl[k]) return tbl[k]
    if (['money', 'dur'].includes(a.k) && num(b.k) && (op === '*' || op === '/')) return a.k === 'money' ? T.money : T.dur
    if ((a.k === 'size' && num(b.k) && (op === '*' || op === '/')) || (num(a.k) && b.k === 'size' && op === '*')) return T.size
    if (num(a.k) && ['money', 'dur'].includes(b.k) && op === '*') return b.k === 'money' ? T.money : T.dur
    if (op === '+' && a.k === 'list' && b.k === 'list') { const j = join(a.of, b.of); if (j) return list(j) }
    if (op === '+' && (a.k === 'text' || b.k === 'text')) { this.err(n, 'T030', { b: show(a.k === 'text' ? b : a), src: this.src(a.k === 'text' ? nb : na), other: this.src(a.k === 'text' ? na : nb), first: a.k === 'text' }); return T.err }
    if (['money', 'num', 'int'].includes(a.k) && ['money', 'num', 'int'].includes(b.k) && (op === '+' || op === '-')) { const z = a.k === 'money' ? nb : na; if (z.k === 'Num') { z.coerce = 'money'; z.ty = T.money; return T.money } }
    for (const [x, t] of [[na, a], [nb, b]]) if (t.k === 'fn' && x?.k === 'Id') { this.err(x, 'N015', { name: x.name }); return T.err }
    this.err(n, 'T031', { op, a: show(a), b: show(b) }); return T.err
  }
  bin(n) {
    const { op } = n
    if (op === 'and' || op === 'or') { this.cond(n.a); const f = this.facts(n.a); this.withFacts(op === 'and' ? f.yes : f.no, () => this.cond(n.b)); return T.flag }
    let a = this.x(n.a), b
    if (op === 'in') { const of = this.kindOf(a); b = r(this.x(n.b, of && !this.shared(n.a) ? list(of) : null)); if (b.k === 'list') { if (this.shared(n.a) && this.kindOf(b.of)) a = this.x(n.a, b.of); if (!join(b.of, a)) this.err(n, 'T032', { a: show(a), b: show(b.of) }) } else if (b.k === 'text') { if (this.un(a).k !== 'text' && this.un(a).k !== 'err') this.err(n.a, 'T006', { want: 'text', got: show(a) }) } else if (b.k !== 'err') this.err(n.b, 'T006', { want: 'list or text', got: show(b) }); return T.flag }
    b = this.x(n.b, this.kindOf(a)); if (this.shared(n.a) && this.kindOf(b)) a = this.x(n.a, this.kindOf(b))
    if (['==', '!='].includes(op)) { if (n.a.k === 'Id' && n.b.k === 'Id') { this.goesTo(n.a, { same: n.b.sym }); this.goesTo(n.b, { same: n.a.sym }) } const sa = this.un(a), sb = this.un(b); this.money(n, sa, sb); if (!join(this.un(n.a.ty), this.un(n.b.ty))) this.err(n, 'T032', { a: show(a), b: show(b) }); if (r(sa.k === 'opt' ? sa.of : sa).k === 'row') n.byId = true; if (r(sa).k === 'rec' || r(sa).k === 'list' || r(sa).k === 'kind') n.deep = true; else if (r(sa).k === 'none' || r(sb).k === 'none') { /* مقارنة بفارغ */ } return T.flag }
    if (['<', '<=', '>', '>='].includes(op)) { const sa = this.un(a), sb = this.un(b); if (sa.k === 'opt' || sb.k === 'opt') { const [q, z] = sa.k === 'opt' ? [sa, n.a] : [sb, n.b]; this.err(z, 'T022', { want: show(q.of), got: show(q), what: 'operand', src: this.src(z), k: 'opt' }); return T.flag } this.money(n, sa, sb); const ta = this.un(n.a.ty), tb = this.un(n.b.ty); if (ta.k === 'var') ta.bound = meet(ta.bound, 'ord'); if (tb.k === 'var') tb.bound = meet(tb.bound, 'ord'); if (!join(ta, tb) || !okBound('ord', ta)) this.err(n, 'T032', { a: show(a), b: show(b) }); return T.flag }
    if (op === 'mod') { this.fit(n.b, T.num, 'divisor'); if (n.b.k === 'Num' && n.b.v === 0) this.err(n.b, 'T033', {}); const t = this.un(a).k === 'int' && this.un(b).k === 'int' ? T.int : T.num; return this.secretOf(a, b) ? secret(t) : t }
    if (op === '/' && n.b.k === 'Num' && n.b.v === 0) this.err(n.b, 'T033', {})
    return this.arith(op, a, b, n, n.a, n.b)
  }
  money(n, a, b) { const m = x => r(x.k === 'opt' ? x.of : x).k === 'money'; if (m(a) && n.b.k === 'Num') { n.b.coerce = 'money'; n.b.ty = T.money } if (m(b) && n.a.k === 'Num') { n.a.coerce = 'money'; n.a.ty = T.money } }
  // اسم حالة مشترك بين أكثر من نوع: اختر حسب المتوقع
  kindOf(t) { t = this.un(t); if (t.k === 'opt') t = this.un(t.of); return t.k === 'kind' ? t : null }
  which(s, want) { const w = s.more && want && this.kindOf(want); return w && s.more.find(x => x.d === w.d) }
  shared(n) { const f = n.k === 'Call' ? n.f : n, s = f?.k === 'Id' && this.look(f.name); return s && s.kind === 'case' && !!s.more }
  query(n) {
    const s = r(this.x(n.src)); if (s.k === 'err') return T.err
    if (s.k !== 'list') { this.err(n.src, 'T006', { want: 'list', got: show(s) }); return T.err }
    // شرط على مخزن ينحسب في الخادم، فحقوله ما تنرسل للمتصفح إلا لو الصفحة تعرضها
    let q = r(s.of); const keep = q; n.onst = n.src.k === 'Id' ? n.src.sym?.kind === 'store' : n.src.k === 'Query' && n.src.onst && !n.src.limit && !n.src.skip; if (n.onst && q.k === 'row') q = row(q.st)
    const run = f => q.k === 'row' ? this.fieldScope(q, f) : ['rec', 'shape'].includes(q.k) ? this.recFields(q, f) : this.push(() => { this.def({ name: 'it', s: 0, e: 0 }, 'it', q); return f() })
    run(() => { if (n.where) { const o = this.qn; this.qn = this.narrow; this.cond(n.where); this.qn = o } for (const b of n.by) { const by = this.ctx.by; this.ctx.by = true; const t = this.un(this.x(b.x)), o = t.k === 'opt' ? r(t.of) : t; this.ctx.by = by; if (!okBound('ord', o) && o.k !== 'kind' && o.k !== 'flag') this.err(b.x, 'T034', { type: show(t) }) } })
    if (n.limit) this.fit(n.limit, T.int, 'limit'); if (n.skip) this.fit(n.skip, T.int, 'skip')
    return list(keep)
  }
  recFields(q, f) { const fs = fieldsOf(q); return this.fieldScope({ k: 'row', st: { name: 'item', fmap: Object.fromEntries(Object.entries(fs).map(([k, t]) => [k, { name: k, ty: t }])), rules: [], fields: [], rec: true }, o: new Origin() }, f) }
  // «...» في مكان له حقول معروفة: json ما نعرف وش فيه، فكان يضيع كله بدون كلمة
  known(i, s) { if (s.loose || !['row', 'rec', 'shape', 'opt', 'err'].includes(s.k)) this.err(i.spread, 'T041', { got: show(s.loose || s) }) }
  add(n) {
    const s = this.look(n.store); if (!s || s.kind !== 'store') { this.err({ s: n.ss, e: n.se }, 'N018', { name: n.store, near: near(n.store, this.stores.map(x => x.name)) }); this.x(n.rec); return T.err } if (s.d.built) { this.err(n, 'S026', {}); return T.err }
    this.ref(s, n); const st = s.d; n.st = st; const have = new Set()
    for (const i of n.rec.items) {
      if (i.spread) { const s = r(this.x(i.spread)), f = s.k === 'row' ? this.rowFields(i, s) : fieldsOf(s); if (s.k === 'opt') this.err(i.spread, 'T022', { want: 'a record', got: show(s), src: this.src(i.spread) }); this.known(i, s); for (const k in f) if (st.fmap[k]) { have.add(k); if (!assign(st.fmap[k].ty, f[k])) this.err(i.spread, 'T006', { want: `${k} ${show(st.fmap[k].ty)}`, got: show(f[k]) }) } i.pick = Object.keys(f).filter(k => st.fmap[k]); n.spreadF = [...(n.spreadF || []), ...i.pick]; continue }
      const f = st.fmap[i.name]; if (!f) { this.err(i, 'N004', { name: i.name, on: st.name, near: near(i.name, Object.keys(st.fmap)) }); this.x(i.x); continue } have.add(i.name); this.fit(i.x, f.ty, 'field')
    }
    // seed وevery ما وراهم شخص، فالقيمة الافتراضية me ما تنفع فيهم
    const byMe = f => { let y = false; const w = q => { if (!y && q && typeof q === 'object') { if (q.k === 'Id' && q.name === 'me') y = true; else for (const k of ['a', 'b', 'c', 'x', 'o', 'f', 'args', 'items']) if (q[k] && typeof q[k] === 'object') Array.isArray(q[k]) ? q[k].forEach(w) : w(q[k]) } }; w(f.init); return y }
    const miss = st.fields.filter(f => !have.has(f.name) && r(f.ty).k !== 'opt' && (!f.init || (this.ctx.noone && byMe(f)))); if (miss.length) this.err({ s: n.s, e: n.se }, 'T035', { store: st.name, miss: miss.map(f => f.name) })
    this.op(n, st, 'create', [...have]); n.rec.ty = T.unit; return row(st)
  }
  // حالة معها قيم، باسمها لحالها أو باسم نوعها قبلها
  made(n, d, c, A) { const mp = new Map(d.tps.map(p => [p, tvar()])); n.ccase = { c, d }; if (A.length > c.fields.length) { this.err(n, 'T014', { name: c.name, want: c.fields.length, got: A.length }); A.forEach(a => this.x(a)) } else this.args(n, c.fields, c.fields.map(f => subst(f.ty, mp)), A, c.name); return { k: 'kind', d, args: d.tps.map(p => mp.get(p)) } }
  call(n, want) {
    const f = n.f, A = n.args; if (f.k === 'Id') this.ownWord(f)
    if (f.k === 'Mem' && f.o.k === 'Id') { const s = this.look(f.o.name), c = s?.kind === 'kind' && s.d.cases.find(x => x.name === f.name); if (c) { f.o.sym = s; this.ref(s, f.o); return this.made(n, s.d, c, A) } } // Answer.got(3)
    if (f.k === 'Id') {
      let s = this.look(f.name); if (s?.kind === 'film') s = null
      if (s?.kind === 'store') { f.sym = s; this.ref(s, f); this.reads(f, s.d); n.get = s.d; if (A.length !== 1) { this.err(n, 'T014', { name: f.name, want: 1, got: A.length }); return T.err } this.fit(A[0], T.text, 'id'); return opt(row(s.d)) }
      if (s?.kind === 'case') { const m = this.which(s, want) || f.pick || s; f.sym = m; this.ref(s, f); return this.made(n, m.d, m.c, A) } // حالة بنفس الاسم في نوعين: اللي ينتظره المكان
      if (s?.kind === 'shape') { const d = s.d, mp = new Map(d.tps.map(p => [p, tvar()])), ft = d.ftypes(), q = { ns: f.s, ne: f.e }; f.sym = s; this.ref(s, f); this.args(q, d.fields, d.fields.map(x => subst(ft[x.name], mp)), A, f.name); n.shape = d; n.argv = q.argv; return { k: 'shape', d, args: d.tps.map(p => mp.get(p)) } }
      if (s?.kind === 'fn') {
        f.sym = s; this.ref(s, f); this.fn(s.d); this.link(s.d, n); const g = this.inst(s.d); this.args({ ...f, s: f.s, e: f.e }, s.d.params, g.p, A, f.name); const o = { ...f }; this.argvOf(n, s.d, A); n.fnc = s.d; this.spoil(this.reach(this.own(s.d)))
        if (!s.d.done && !s.d.ret) { this.err(f, 'T036', { name: f.name }); return T.err } if (s.d.hasFx === undefined) n.maybeRemote = true; this.rx = this.rx || this.ctx.side === 'client'; return g.t.ret
      }
      if (s?.kind === 'extern') { f.sym = s; this.ref(s, f); this.extSig(s.d); this.eff('ext', n); if (s.d.side === 'server') { this.eff('srv', n); if (this.ctx.side === 'client') this.err(n, 'S008', { name: f.name }) } if (s.d.side === 'client') { this.eff('ui', n); this.screen(n, f.name) } this.args(f, s.d.params, s.d.pt, A, f.name); if (this.ctx.side !== 'client') A.forEach(a => this.whole(a)); if (this.ctx.side !== 'client' && !flat(s.d.rt)) this.eff('open', n); n.argv = this.reorder(s.d.params, A); n.ext = s.d; return s.d.rt }
      if (!s && f.name === 'signup') return this.signup(n)
      if (!s && f.name === 'include') return this.include(n, A)
      if (!s && Object.hasOwn(FNS, f.name)) {
        const g = sig(FNS[f.name].sig), fx = FNS[f.name].fx; n.std = f.name; if (f.name === 'tween') { if (this.tweens !== n) this.err(n, 'P055', {}); this.rx = true } if (fx === 'auth') { if (!this.user) this.err(f, 'S007', {}); this.eff('auth', n) } else if (fx === 'srv') { this.eff('srv', n); if (this.ctx.side === 'client') this.err(n, 'S008', { name: f.name }) } else if (fx) this.eff(fx, n); if (f.name === 'uid' || f.name === 'random') this.eff('luck', n)
        if (fx === 'ui' && f.name !== 'here') this.screen(n, f.name); if (f.name === 'here') { this.rx = true; if (this.ctx.side !== 'client') this.eff('ui', n) } this.sigArgs(n, g, A, f.name); if (f.name === 'said' || f.name === 'moment') this.heardAt(n, A); else if (f.name === 'ending') { const t = A[0] && constant(A[0]), l = this.ctx.scene?.ms; if (l === undefined || !this.ctx.film) this.err(n, 'F027', {}); else if (t === undefined || !(t >= 0 && t <= l)) this.err(A[0] || n, 'F019', { name: 'ending', want: `a time that fits in the scene, from 0s to ${+(l / 1000).toFixed(2)}s` }); else n.heard = Math.round(l - t) } if (fx === 'auth' && this.user) { this.signed(f.name); if (f.name === 'login' && A[1]) { this.goesTo(A[0], this.un(this.user.fmap[this.user.login?.field]?.ty || T.text).fmt); this.goesTo(A[1], 'password') } } if (f.name === 'json' && A[0]) { this.leak(A[0], A[0].ty, 'json'); this.whole(A[0]) } return this.carry(f.name, g, g.ret)
      }
    }
    if (f.k === 'Mem') {
      if (f.o.k === 'Id' && f.o.name === 'http' && !this.look('http')) {
        const h = HTTP[f.name]; if (!h) { this.err({ s: f.ns, e: f.ne }, 'N017', { name: f.name, type: 'http', near: near(f.name, Object.keys(HTTP)) }); return T.err }
        this.eff('net', n); n.http = f.name; if (this.ctx.side === 'client') this.err(n, 'S009', {}); const g = sig(h); for (const a of A) delete a.argName; if (A.length === (f.name === 'get' ? 2 : 3) && A.at(-1).k !== 'Rec') { /* headers: مباشرة */ } this.sigArgs(n, g, A, 'http.' + f.name); return g.ret
      }
      // دوال التعديل: cart.add(x)
      const mut = MUTS.list[f.name] !== undefined || MUTS.map[f.name] !== undefined
      if (mut) { const ot = r(this.x(f.o)); if (ot.k === 'list' || ot.k === 'map') { const M = MUTS[ot.k]; if (M[f.name] !== undefined) { const t = this.lval(f.o); this.mark(f.o); n.mut = f.name; n.mk = ot.k; const g = sig(M[f.name]); if (g.vars.a) assign(g.vars.a, r(t).k === ot.k ? r(t).of : ot.of); this.sigArgs(n, g, A, f.name); return T.unit } } }
      if (f.name === 'as' && A.length === 1 && A[0].k === 'Id') { const t = r(this.x(f.o)), s = this.look(A[0].name); if (t.k === 'json' || (t.k === 'opt' && r(t.of).k === 'json')) { if (s?.kind === 'shape') { this.eff('open', n); n.cast = { k: 'shape', d: s.d, args: s.d.tps.map(() => tvar()) }; if (this.strict) this.casts.push({ n, t: n.cast, name: s.d.name, diag: this.diag }); s.uses.push(A[0]); return opt(n.cast) } this.err(A[0], 'T002', { name: A[0].name }); return T.err } }
      if (f.o.k === 'Visit' || (f.o.k === 'Id' && this.look(f.o.name)?.type && r(this.look(f.o.name).type).k === 'page')) { this.x(f.o); return this.pageCall(n, f.name, A) }
      f.called = true; const t = this.x(f)
      const q = r(t.k === 'opt' ? t.of : t)
      if (q.k === 'meth') {
        if (f.name === 'join' && f.meth === 'list') this.asText(f.o, f.o.ty); const g = q.g; n.meth = f.name; n.chain = f.chain && r(g.ret).k !== 'opt'; if (!A.length) { const ret = this.carry(f.name, g, this.zeroArg(f, g, r(r(f.o.ty).k === 'opt' ? r(f.o.ty).of : f.o.ty)), q.sec); return t.k === 'opt' ? opt(ret) : ret }
        this.sigArgs(n, g, A, f.name); if (f.name === 'sum' && g.vars.b && !isNum(g.vars.b) && !['var', 'err'].includes(r(g.vars.b).k)) this.err(A[0], 'T029', { name: 'sum', type: show(g.vars.b) }); const ret = this.carry(f.name, g, g.ret, q.sec, A.some(a => r(a.ty || T.err).k === 'fn')); return t.k === 'opt' ? opt(ret) : ret
      }
      if (r(f.o.ty || T.err).k === 'page') return this.pageCall(n, f.name, A)
      if (q.k === 'fn') return this.callVal(n, q, A)
      if (q.k !== 'err') { this.err(n, 'T037', { src: this.src(f), type: show(q) }) } A.forEach(a => a.ty || this.x(a)); return T.err
    }
    f.callee = true; const t = r(this.x(f)); if (t.k === 'fn') return this.callVal(n, t, A)
    A.forEach(a => this.x(a)); if (t.k === 'var') { const ret = tvar(); assign(t, fnT(A.map(a => a.ty), ret)); return ret }
    if (t.k !== 'err') this.err(n, 'T037', { src: this.src(f), type: show(t) }); return T.err
  }
  reorder(params, A) { const out = new Array(params.length).fill(null); let i = 0; for (const a of A) { if (a.argName) { const k = params.findIndex(p => p.name === a.argName); if (k >= 0) out[k] = a } else { while (out[i]) i++; if (i < params.length) out[i] = a } } return out }
  argvOf(n, d, A) { n.argv = this.reorder(d.params, A) }
  callVal(n, t, A) { if (A.length !== t.params.length) this.err(n, 'T014', { name: this.src(n.f), want: t.params.length, got: A.length }); A.forEach((a, i) => t.params[i] ? this.fit(a, t.params[i], 'argument') : this.x(a)); n.val = true; if (n.f.sym?.kind === 'vparam') this.eff('ui', n); this.spoil(this.reach({ f: new Set(), v: new Set(), any: true, fns: [] })); return t.ret }
  sigArgs(n, g, A, name) {
    if (A.length > g.params.length || A.length < g.params.filter(p => !p.o).length) { this.err(n, 'T014', { name, want: g.params.filter(p => !p.o).length, got: A.length }) }
    A.forEach((a, i) => { if (a.k === 'Lam' && g.params[i]?.t.k === 'fn') a.now = true; g.params[i] ? this.fit(a, g.params[i].t, 'argument') : this.x(a) }) // دوال المكتبة تنادي اللي عطيناها على طول، إلا add وأخواتها: تحفظه
  }
  signup(n) {
    const u = this.signup_(n); if (this.user) this.signed('signup'); return u
  }
  // بعد الدخول والتسجيل فيه me أكيد، لأن اللي ما ينجح يوقف الدالة. وبعد الخروج ما فيه
  signed(w) { this.spoil({ f: new Set(), v: new Set(), me: w === 'logout' ? 2 : 1 }); if (w !== 'logout') this.narrow.set('me', row(this.user, this.meO)) }
  signup_(n) {
    this.eff('auth', n); if (!this.user) { this.err(n, 'S007', {}); return T.err } n.std = 'signup'; const a = n.args[0]
    if (!a || a.k !== 'Rec' || n.args.length !== 1) { this.err(n, 'P019', { store: 'signup' }); return T.err } const all = a.items.find(i => i.spread); if (all) { this.x(all.spread); this.err(all.spread, 'S034', {}); return T.err }
    const q = { k: 'Add', s: n.s, e: n.e, store: this.user.name, ss: n.f.s, se: n.f.e, rec: a }; const sc = this.scope; const tr = this.ctx.trusted; this.ctx.trusted = true; const o = this.look(this.user.name); if (!o) this.scope = this.user.mod.scope; this.addAuth(q, sc); this.scope = sc; this.ctx.trusted = tr; n.st = this.user; n.signF = a.items.map(i => i.name)
    // حقول عليها قاعدة change خاصة ما تنرسل من نموذج التسجيل
    const self = q => q.k === 'Bin' && q.op === 'or' ? self(q.a) || self(q.b) : q.k === 'Bin' && q.op === 'and' ? self(q.a) && self(q.b) : q.k === 'Bin' && q.op === '==' && [q.a, q.b].some(z => z.k === 'Id' && z.name === 'it') && [q.a, q.b].some(z => z.k === 'Id' && z.name === 'me'), may = x => x.all === true || (x.cond && self(x.cond))
    if (!this.ctx.trusted) for (const i of a.items) { const f = this.user.fmap[i.name], own = this.user.rules.filter(x => x.verbs.includes('change') && x.only.includes(i.name)), gen = this.user.rules.filter(x => x.verbs.includes('change') && !x.only.length); if (own.length ? !own.some(may) : f?.init && !gen.some(may)) this.err(i, 'S010', { field: i.name, store: this.user.name }) }
    return T.unit
  }
  addAuth(q, sc) { const st = this.user, have = new Set(); this.scope = sc; for (const i of q.rec.items) { const f = st.fmap[i.name]; if (!f) { this.err(i, 'N004', { name: i.name, on: st.name, near: near(i.name, Object.keys(st.fmap)) }); this.x(i.x); continue } have.add(i.name); this.fit(i.x, f.ty, 'field') } const miss = st.fields.filter(f => !have.has(f.name) && !f.init && r(f.ty).k !== 'opt'); if (miss.length) this.err({ s: q.s, e: q.se }, 'T035', { store: st.name, miss: miss.map(f => f.name) }); this.eff('db', q) }
  pageCall(n, name, A) {
    const S = { __proto__: null, click: '(text)', fill: '(text, a)', sees: '(text) flag', submit: '()', press: '(text)', count: '(text) int', go: '(text)', check: '(text)', pick: '(text, text)' }; if (!S[name]) { this.err(n, 'N017', { name, type: 'page', near: near(name, Object.keys(S)) }); return T.err }
    const g = sig(S[name]); n.pagem = name; this.sigArgs(n, g, A, name); return g.ret
  }

  // ─── مكان كل دالة ───
  filmViews() {
    const V = this.vuses || []; for (let go = 1; go;) { go = 0; for (const { b, by } of V) if (b.view?.filmy && typeof by === 'object' && by && !by.filmy) { by.filmy = b.view.filmy; go = 1 } else if (b.view?.webby && by && typeof by === 'object' && !by.webby) { by.webby = b.view.webby; go = 1 } }
    for (const { b, by, diag } of V) if (by === null && b.view?.webby) diag.err([b.ns, b.ne], 'F002', { what: `${b.name} (${b.view.webby})` })
    for (const { b, by, diag } of V) if (by === 'page' && b.view?.filmy) diag.err([b.ns, b.ne], 'F001', { tag: `${b.name} (${b.view.filmy})` })
  }
  place() {
    this.filmViews()
    const all = [...this.fns, ...this.views, ...this.tops]
    const calls = d => d.ctx?.calls ? [...d.ctx.calls] : []
    const has = (d, e, seen = new Set()) => { if (seen.has(d)) return null; seen.add(d); const own = (d.ctx?.fx || d.fx)?.get(e); if (own) return { ...own, via: [] }; for (const [c, at] of calls(d)) { if ((e === 'slow' && at.bg) || (e === 'screen' && at.stored)) continue; const q = has(c, e, seen); if (q) return { n: at.n || at, diag: at.diag || d.mod.diag, via: [c.name, ...q.via] } } return null }
    const page = d => has(d, 'ui') || has(d, 'state') || has(d, 'here')
    for (const d of this.fns) {
      const srv = d.trusted || d.server || d.needs ? { n: d, via: [] } : has(d, 'db') || has(d, 'srv') || has(d, 'net'), ui = page(d)
      if (srv && ui && !d.trusted && !d.server && !d.needs) { ui.diag.err([ui.n.s, ui.n.e], 'S011', { fn: d.name, server: srv.via.concat('').join(' → '), }) }
      else if (srv && ui) ui.diag.err([ui.n.s, ui.n.e], 'S002', {})
      d.place = srv ? 'server' : ui ? 'client' : 'any'; d.auth = !!has(d, 'auth'); d.asksMe = !!has(d, 'me'); d.usesMe = d.asksMe || !!has(d, 'who'); d.opens = !!has(d, 'open'); // يفتح json ممكن فيه صف d.hasFx = d.place !== 'any'
      d.waitOn = !!(has(d, 'wait') || has(d, 'net') || has(d, 'ext'))
    }
    const wraps = (d, seen = new Set()) => { if (seen.has(d)) return false; seen.add(d); return d.place === 'server' || calls(d).some(([c]) => c.k === 'Fn' && wraps(c, seen)) }
    for (const d of this.fns) { d.asyncS = d.place !== 'client' && !!has(d, 'slow'); d.writes = !!has(d, 'write') || d.auth; d.screen = !!has(d, 'screen'); d.asyncC = d.place === 'server' || d.waitOn || d.auth || wraps(d) }
    // قيمة أعلى الملف تنحسب مرة وحدة لكل الناس، وقبل ما يطلب أحد شي. وقيمة حقل الـ shape تنكتب في الخادم والمتصفح
    const OUT = ['db', 'srv', 'who', 'me', 'auth', 'net', 'wait', 'ext', 'ui'], server = (d, seen = new Set()) => { for (const [c, at] of calls(d)) if (c.k === 'Fn' && !seen.has(c)) { seen.add(c); if (c.place === 'server' || server(c, seen)) return { n: at.n || at, diag: at.diag || d.mod.diag } } }, first = (d, es) => { for (const e of es) { const q = has(d, e); if (q) return q } return server(d) } // server fn ما تلمس بيانات تبقى دالة خادم
    for (const d of this.tests) { const q = page(d); if (q) q.diag.err([q.n.s, q.n.e], 'S002', {}) } for (const d of [...this.apis, ...this.jobs, ...(this.seed ? [this.seed] : [])]) { const q = page(d); if (q?.via.length) q.diag.err([q.n.s, q.n.e], 'S002', {}) } // الاختبار يشتغل في الخادم. اللي في المتصفح ينجرب بـ visit
    for (const d of this.looks) { const q = first(d, ['db', 'srv', 'net', 'wait', 'ext', 'auth', 'write']); if (q) q.diag.err([q.n.s, q.n.e], 'S022', { name: d.name }) } // شكل مشترك ينكتب في CSS، وما له صفحة تجيب له بيانات
    for (const d of this.films) { const q = first(d, [...OUT, 'luck']); if (q) q.diag.err([q.n.s, q.n.e], 'S024', { name: d.name }) } // نفس الكود يعطي نفس الفيلم، على أي جهاز
    for (const d of this.pages) if (d.gate) { const q = first(d.gate, ['db', 'srv', 'net', 'wait', 'ext', 'auth', 'write']); if (q) q.diag.err([q.n.s, q.n.e], 'S021', {}) } // شرط الصفحة ينسأل قبل ما توصل أي بيانات
    for (const d of this.tops) { const q = first(d, d.k === 'Var' ? OUT : [...OUT, 'luck']); if (q) q.diag.err([q.n.s, q.n.e], 'S014', { name: d.name }) }
    for (const m of this.mods) for (const d of m.ast.decls) {
      if (d.k === 'Shape') for (const f of d.fields) { const q = f.ctx && first(f, [...OUT, 'state', 'here']); if (q) q.diag.err([q.n.s, q.n.e], 'S018', { name: f.name, on: d.name }) }
      if (d.k === 'Store') { for (const f of d.fields) { if (!f.ctx) continue; const q = has(f, 'slow'), p = page(f); if (q) q.diag.err([q.n.s, q.n.e], 'S019', { what: 'default' }); else if (p?.via.length) p.diag.err([p.n.s, p.n.e], 'S002', {}) } for (const ru of d.rules) if (ru.ctx) { const w = has(ru, 'write'), q = has(ru, 'slow'), p = page(ru); if (w) w.diag.err([w.n.s, w.n.e], 'S020', {}); else if (q) q.diag.err([q.n.s, q.n.e], 'S019', { what: 'rule' }); else if (p?.via.length) p.diag.err([p.n.s, p.n.e], 'S002', {}) } }
    }
    // المهام والـ API والبيانات الأولية: تنتظر شي؟ اللي ما تنتظر تشتغل كلها كخطوة وحدة في القاعدة
    for (const d of [...this.apis, ...this.jobs, ...(this.seed ? [this.seed] : [])]) d.waits = !!has(d, 'slow')
    for (const d of this.apis) if (d.method === 'GET') { const q = has(d, 'write') || has(d, 'auth'); if (q) q.diag.err([q.n.s, q.n.e], 'S023', {}) } // رابط في موقع ثاني يكفي يفتحها باسم الزائر
    // معامل يسأل عنه needs ينحسب قبل ما نعرف مين يسأل، فقيمته الافتراضية ما تلمس شي برا الدالة
    for (const d of [...this.fns, ...this.apis]) if (d.needs) for (const p of asked(d.needs, d.params.filter(q => q.init))) if (['db', 'srv', 'net', 'ext', 'js', 'auth', 'wait', 'write', 'who'].some(e => has({ ctx: p, mod: d.mod }, e))) d.mod.diag.err([p.init.s, p.init.e], 'S035', { name: p.name })
    // دالة تنادى من الواجهة وتعمل على الخادم = أمر
    const wire = (d, diag) => { for (const [c, at] of calls(d)) if (c.k === 'Fn' && c.place === 'server' && !c.wire) { c.wire = true; const a = at.n || at; if (c.trusted && !c.needs) (at.diag || c.mod.diag).err([c.ns, c.ne], 'S012', { name: c.name }); if (!seal(c.rt)) (at.diag || c.mod.diag).err([a.s, a.e], 'S001', { what: 'page' }) } else if (c.k === 'Fn' && c.place !== 'server' && !c.seenC) { c.seenC = true; wire(c) } }
    for (const d of [...this.views, ...this.pages, ...(this.layout ? [this.layout] : [])]) { wire(d); for (const [c, at] of d.ctx?.shown || []) if (c.k === 'Fn' && (c.writes || (c.screen && !at.stored))) at.diag.err([at.n.s, at.n.e], c.writes ? 'S016' : 'S033', { name: c.name }) }
    // دالة تنعطى لعرض: ما تشتغل إلا لو العرض ناداها وقت الرسم، أو عطاها عرض ثاني يناديها
    const ps = this.views.flatMap(v => v.params); for (let go = true; go;) { go = false; for (const p of ps) if (p.sym?.drawn) for (const s of p.from || []) if (!s.drawn) s.drawn = go = true; for (const p of ps) if (p.sym?.sync) for (const s of p.from || []) if (!s.sync) s.sync = go = true }
    for (const p of ps) if (p.sym?.drawn) for (const g of p.gives || []) if (g.c.k === 'Fn' && (g.c.writes || (g.c.screen && !g.stored))) g.diag.err([g.n.s, g.n.e], g.c.writes ? 'S016' : 'S033', { name: g.c.name })
  }
  // السجل ما يقراه زائر
  shut() {
    if (this.strict) { const m = this.app.mod; this.enter(m); for (const i of this.strict.items) { const s = i.from !== undefined ? fnFrom(this, i)?.sym : this.look(i.store || i.fn), n = i.store ? { s: i.ss, e: i.se } : i; if (s && s.kind === (i.store ? 'store' : 'fn')) this.ref(s, n) } strict(this); for (const q of this.casts) if (files(q.t)) q.diag.err([q.n.s, q.n.e], 'S032', { name: q.name }); else if (vague(q.t)) q.diag.err([q.n.s, q.n.e], 'S036', { name: q.name }) }
    if (this.audit) for (const ru of this.audit.rules) if (ru.all === true || (ru.cond && !signed(ru.cond))) this.audit.mod.diag.err([ru.s, ru.e], 'S026', {})
  }
  linkcheck() {
    const pats = this.pages.map(p => new RegExp('^' + p.path.map(q => typeof q === 'string' ? q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '[^/]+').join('') + '$'))
    for (const { n, diag, soft } of this.links) {
      const s = n.parts.map(p => p.text ?? '\u0001').join('').split(/[?#]/)[0]
      if (!s.startsWith('/') || s.startsWith('//')) continue
      if (pats.some(p => p.test(s)) || this.opts.files?.has(s) || this.apis.some(a => s === a.path.map(q => typeof q === 'string' ? q : '\u0001').join(''))) continue
      if (/\.[a-z0-9]+$/i.test(s) && !this.opts.files) continue
      if (!soft && this.pages.length) diag.err([n.s, n.e], 'N019', { path: s.replace(/\u0001/g, '{…}'), near: near(s, this.pages.map(p => p.pat)) })
    }
  }
  unused() {
    for (const { s, diag } of this.locals || []) { if (s.kind === 'it' || s.name.startsWith('_') || !s.s) continue; const real = s.uses.length - (s.assigned && !s.view ? 1 : 0); if (real <= 0 && ['let', 'var', 'item'].includes(s.kind)) diag.warn([s.s, s.e], 'W008', { name: s.name }); else if (s.kind === 'var' && !s.assigned) diag.warn([s.s, s.e], 'W009', { name: s.name }) }
  }
}
const POINT = rec({ x: T.num, y: T.num, dx: T.num, dy: T.num, along: T.num, down: T.num, width: T.num, height: T.num })
const GAVE = { point: POINT, turned: rec({ dx: T.num, dy: T.num }), scrolled: rec({ x: T.num, y: T.num, along: T.num, down: T.num }), sized: rec({ width: T.num, height: T.num }), pen: T.pen }
const NAMED = /^[\p{L}_][\p{L}\p{M}\p{N}_-]*$/u
const ONLY = { __proto__: null, dateonly: ['field'], suggest: ['field'], across: ['td', 'th'], down: ['td', 'th'] }
const FIXED = new Map([['cut', [/^\s*(-?[\d.]+(px|rem|%)?\s+-?[\d.]+(px|rem|%)?\s*,\s*){2,}-?[\d.]+(px|rem|%)?\s+-?[\d.]+(px|rem|%)?\s*$/, '"0 0, 100 0, 50 100"']], ['zones', [/^\s*([\p{L}_][\p{L}\p{M}\p{N}_-]*|\.)(\s+([\p{L}_][\p{L}\p{M}\p{N}_-]*|\.))*\s*$/u, '"side main"']], ['zone', [NAMED, '"main"']], ['features', [/^\s*[a-z0-9]{4}(\s+[a-z0-9]{4})*\s*$/i, '"ss01 tnum"']], ['axis', [/^[a-zA-Z]{4}$/, '"wdth"']]])
const PNAMES = ['gap', 'pad', 'bold', 'center', 'primary', 'quiet', 'danger', 'width', 'size', 'color', 'bg', 'radius', 'border', 'shadow', 'middle', 'between', 'grow', 'muted', 'align', 'round', 'sticky', 'cover']
