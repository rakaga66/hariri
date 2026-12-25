// المحلل النحوي: tokens ← شجرة AST. نزولي تكراري بأولويات، ويكمل بعد الخطأ
import { bare } from './bare.js'
import { lex } from './lexer.js'
import { TAGS, propOf, VARIANTS, WHEN, PAINTS, COLORS, EVENTS, GIVES, SOFT, SOFTCALL } from './vocab.js'
import { near } from './diag.js'

// أسماء من لغات ثانية ← الاسم عندنا
// كلمات من لغات ثانية تطلع من اليد بالعادة
export const FOREIGN = { const: 'let', function: 'fn', def: 'fn', func: 'fn', fun: 'fn', class: 'shape', struct: 'shape', interface: 'shape', enum: 'kind', import: 'use', component: 'view', model: 'store', table: 'store', schema: 'store', elif: 'else if', elseif: 'else if', switch: 'match', case: 'match', foreach: 'for', break: 'stop', continue: 'skip', throw: 'fail', raise: 'fail', remove: 'delete', insert: 'add', route: 'page', state: 'var' }
export const HTMLISH = { heading: 'h1', div: 'column', p: 'text', a: 'link', img: 'image', input: 'field', ul: 'list', li: 'item', textarea: 'area', select: 'choice', body: 'page', paragraph: 'text', hr: 'divider', checkbox: 'check', details: 'fold', modal: 'dialog', b: 'strong', i: 'em', label: 'text' }

class Bail extends Error {}
// موقع كما ينكتب في القائمة: https واسمه بس، بدون مسار. وhttp العادي لطلبات الخادم داخل الشبكة نفسها بس، لأن اللي يمشي بدون تشفير ينقرا
const NEAR = /^[a-z0-9_-]+$|\.(internal|local|localhost|lan|intranet|corp|test|home\.arpa)$|^(127|10)(\.\d+){3}$|^192\.168(\.\d+){2}$|^172\.(1[6-9]|2\d|3[01])(\.\d+){2}$|^\[(::1|f[cd][0-9a-f:]+)\]$/ // هذا الجهاز أو شبكة الشركة نفسها
export const siteName = (t, kind) => { let u; try { u = new URL(t) } catch { return null } return /^https?:\/\/[^\/\\?#@\s]+\/?$/i.test(t) && /^([a-z0-9_-]+\.)*[a-z0-9_-]+$|^\[[0-9a-f:]+\]$/.test(u.hostname) && (u.protocol === 'https:' || (kind === 'http' && NEAR.test(u.hostname))) ? u.origin : null }
const W = k => k.kw || k.v // الكلمة نفسها، حتى لو كانت من الكلمات اللي ممكن تكون اسم
// الأسماء اللي سماها الملف وهي نفسها كلمات تنسيق جديدة: متغيرات، وأشكال، ودوال، وألوان
function named(T) {
  const o = { any: new Set(), looks: new Set(), fns: new Set() }; if (!T.some(k => k.t === 'id' && (SOFT.has(W(k)) || SOFTCALL.has(W(k))))) return o
  const add = (k, s = o.any) => { if (k?.t === 'id' && (SOFT.has(W(k)) || (s === o.fns && SOFTCALL.has(W(k))))) s.add(k.v) }, params = i => { for (let d = 0; i < T.length && T[i].t !== 'nl'; i++) { const v = T[i].v; if (T[i].t !== 'op') continue; if ('([{'.includes(v)) { if (++d === 1) add(T[i + 1]) } else if (')]}'.includes(v)) { if (!--d) return } else if (v === ',' && d === 1) add(T[i + 1]) } }
  for (let i = 0; i < T.length; i++) {
    const k = T[i], n = T[i + 1], first = !i || ['nl', 'in', 'de'].includes(T[i - 1].t); if (k.t === 'op' && k.v === '=>') { const p = T[i - 1]; if (p?.t === 'id') add(p); else if (p?.v === ')') for (let j = i - 2; j > 0 && T[j].v !== '('; j--) add(T[j]) } if (k.t !== 'id' || !n) continue
    if (k.v === 'let' || k.v === 'var') add(n); else if (k.v === 'look' && first) add(n, o.looks)
    else if (k.v === 'for') { add(n); if (T[i + 2]?.v === ',') add(T[i + 3]) } else if (k.v === 'on' && first) add(T[i + 2])
    else if ((k.v === 'fn' || k.v === 'view') && n.t === 'id' && T[i + 2]?.v === '(') { add(n); add(n, o.fns); params(i + 2) } else if (k.v === 'is' && n.t === 'id' && T[i + 2]?.v === '(') params(i + 2)
    else if (k.v === 'use' && first) for (let j = i + 1; T[j] && T[j].t !== 'nl' && T[j].v !== 'from'; j++) for (const s of Object.values(o)) add(T[j], s)
    else if (k.v === 'theme' && first) { let j = i + 1; while (T[j] && T[j].t !== 'in') j++; for (; T[j] && T[j].t !== 'de'; j++) if (T[j].t === 'in' || T[j].t === 'nl') add(T[j + 1]) }
  }
  return o
}
const AFTER = new Set(['or', 'and', 'in', 'is', 'mod', 'where', 'by', 'limit', 'skip', 'desc', 'then', 'else', 'fails', 'good', 'bad', 'saved', 'var', 'needs', 'bare', 'for']) // كلمات تجي بعد قيمة، ما تبدأ قيمة
const BIN = { or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '<=': 4, '>': 4, '>=': 4, in: 4, is: 4, '..': 5, '+': 6, '-': 6, '*': 7, '/': 7, mod: 7 }
const STMT_END = new Set(['nl', 'eof', 'de'])
const VERBS = ['read', 'create', 'change', 'delete']

// كود متداخل أكثر من اللازم يفيض المكدس: رسالة في مكانه، مو انهيار
export function parse(src, diag) { let p; try { p = new Parser(lex(src, diag), diag, src); return p.program() } catch (e) { if (!(e instanceof RangeError)) throw e; const k = p?.k || { s: 0, e: 1 }; diag.err([k.s, Math.max(k.e, k.s + 1)], 'P045', {}); return { k: 'Program', s: 0, e: src.length, decls: [], comments: p?.T.comments || [] } } }
// أجزاء متغيرة في العنوان مكتوبة بطريقة لغة ثانية: :id و[id] و<id> و*
const PART = /(?<=\/)(?::(\w+)\??|\[+(?:\.{3})?(\w+)\]+|<(?:\w+:)?(\w+)>|\$(\w+)|\*+)(?=\/|$)/
// اللي يكتبونه بدل everyone أو when
export const WHOM = new Set(['public', 'all', 'any', 'anyone', 'anybody', 'everybody', 'private', 'owner', 'me', 'self', 'admin', 'authenticated'])

export class Parser {
  constructor(toks, diag, src) { this.mine = named(toks); this.T = toks; this.p = 0; this.diag = diag; this.src = src }
  get k() { return this.T[this.p] }
  peek(n = 1) { return this.T[Math.min(this.p + n, this.T.length - 1)] }
  is(v) { const k = this.k; return (k.t === 'id' || k.t === 'op') && (k.v === v || (k.kw !== undefined && k.kw === v)) }
  isT(t) { return this.k.t === t }
  next() { const k = this.k; if (this.p < this.T.length - 1) this.p++; return k }
  eat(v) { if (this.is(v)) return this.next(); return null }
  fail(code, x = {}, span) { let k = this.k; if (k.t === 'eof' && this.p) { let i = this.p; while (i && ['nl', 'de', 'in', 'eof'].includes(this.T[i].t)) i--; k = this.T[i] } /* آخر الملف: نأشر على آخر سطر مكتوب */ this.diag.err(span || [k.s, Math.max(k.e, k.s + 1)], code, x); throw new Bail() }
  show(k = this.k) { return { nl: 'end of line', in: 'indented block', de: 'end of block', eof: 'end of file', str: 'text', num: 'number', color: 'color', path: 'path' }[k.t] || `"${k.raw || k.v}"` }
  want(v) { return this.eat(v) || this.fail('P001', { want: `"${v}"`, got: this.show() }) }
  // nm: 1 اسم اختاره المبرمج، 2 يمكن اسمه ويمكن كلمة من المكتبة. المنسّق يحتاجها عشان ما يترجم أسماء الناس
  ident(what = 'name') { if (this.isT('id')) { const t = this.next(); t.nm = 1; return t } this.fail('P001', { want: what, got: this.show() }) }
  end() { if (this.isT('nl')) { this.next(); return } if (STMT_END.has(this.k.t)) return; if (this.is('saved')) this.fail('P029', {}); if (this.is('?')) this.fail('P034', {}); if (this.is('=')) this.fail('P033', {}); this.fail('P002', { got: this.show() }) }
  n(k, s, x) { return { k, s: s.s ?? s, e: this.T[Math.max(0, this.p - 1)].e, ...x } }
  // يتخطى باقي الجملة ومعها أي كتلة تابعة لها
  sync() {
    let d = 0
    while (!this.isT('eof')) {
      if (this.isT('in')) d++
      else if (this.isT('de')) { if (!d) return; d--; this.next(); if (!d) return; continue }
      else if (this.isT('nl') && !d) { this.next(); if (this.isT('in')) continue; return }
      this.next()
    }
  }
  guard(f) { const at = this.p; try { return f() } catch (e) { if (!(e instanceof Bail)) throw e; if (this.p === at) this.next(); this.sync(); return null } }
  block(f) {
    if (this.isT('nl')) this.next()
    if (this.is(':') && this.peek().t === 'nl') { const k = this.next(); this.diag.err([k.s, k.e], 'P032', { got: ':' }); this.next() }
    if (this.is('{')) this.fail('P032', { got: '{' }); if (this.is('=')) this.fail('P033', {}); if (!this.isT('in')) this.fail('P003', { got: this.show() })
    this.next(); const out = []
    while (!this.isT('de') && !this.isT('eof')) { if (this.isT('nl')) { this.next(); continue } const r = this.guard(f); if (r) Array.isArray(r) ? out.push(...r) : out.push(r) }
    if (this.isT('de')) this.next()
    return out
  }
  hasBlock() { return this.isT('in') || (this.isT('nl') && this.peek().t === 'in') }

  program() {
    const decls = [], s = this.k
    while (!this.isT('eof')) {
      if (this.isT('nl') || this.isT('de')) { this.next(); continue }
      if (this.isT('in')) { this.diag.err([this.k.s, this.k.s + 1], 'P004', {}); this.next(); this.sync(); continue }
      const d = this.guard(() => this.decl()); if (d) decls.push(d)
    }
    return { k: 'Program', s: s.s, e: this.k.e, decls, comments: this.T.comments }
  }
  decl() {
    const k = this.k
    if (k.t !== 'id') this.fail('P005', { got: this.show() })
    const m = { app: 'app', theme: 'theme', use: 'use', store: 'store', shape: 'shape', kind: 'kind', fn: 'fn', trusted: 'fn', server: 'fn', view: 'view', page: 'page', layout: 'layout', look: 'look', motion: 'motion', film: 'film', test: 'test', every: 'every', seed: 'seed', api: 'api', secret: 'secret', audit: 'audit', let: 'topvar', var: 'topvar' }[W(k)]
    if (k.v === 'import' && this.peek().v === '{') { this.next(); this.braced(k) }
    if (!m && Object.hasOwn(FOREIGN, k.v)) this.fail('P021', { word: k.v, use: FOREIGN[k.v] })
    if (k.v === 'type') this.fail('P021', { word: k.v, use: 'kind' }); if (['async', 'export', 'public'].includes(k.v)) { const d = this.peek(), two = d.v === 'default'; this.fail('P038', { word: two ? 'export default' : k.v }, [k.s, two ? d.e : k.e]) }
    if (!m) this.fail('P005', { got: this.show(), word: k.v })
    return this['d_' + m]()
  }
  strv() { if (!this.isT('str')) this.fail('P001', { want: 'text in quotes', got: this.show() }); return this.primary() }
  d_app() {
    const s = this.next(), name = this.strv(), props = {}
    if (this.hasBlock()) this.block(() => {
      const k = this.ident(), key = W(k); k.nm = 0
      if (key === 'languages') { props.languages = [this.ident('language code').v]; while (this.isT('id')) props.languages.push(this.next().v) }
      else if (key === 'theme') { const i = this.ident('theme name'); i.nm = 2; props.theme = { name: i.v, s: i.s, e: i.e } }
      else if (key === 'currency') props.currency = this.ident('currency code').v
      else if (['title', 'description', 'icon', 'url', 'image'].includes(key)) props[key] = this.strv()
      else if (key === 'strict') { if (props.strict) this.diag.err([k.s, k.e], 'N002', { what: 'strict' }); const at = { s: k.s, e: k.e, items: [] }; props.strict ||= at; if (this.hasBlock()) { this.listed(at.items); return } }
      else this.fail('P006', { word: key, options: ['languages', 'currency', 'theme', 'title', 'description', 'icon', 'url', 'image', 'strict'] }, [k.s, k.e])
      this.end()
    })
    else this.end()
    return this.n('App', s, { name, props })
  }
  // القائمة تحت strict: everyone اللي يوصل له أي زائر، والباقي مواقع وملفات من برا
  listed(out) {
    this.block(() => {
      const k = this.ident('everyone, http, image, video, audio, embed, font or js'), w = W(k), bad = (s = k.s, e = k.e) => this.fail('P062', { word: this.src.slice(s, e) }, [s, e]), add = (kind, key, text, s) => out.push({ kind, key, text, s, e: this.T[this.p - 1].e }); k.nm = 0
      if (!['everyone', 'http', 'image', 'video', 'audio', 'embed', 'font', 'js'].includes(w)) bad()
      do {
        const q = this.k, v = W(q); if (w !== 'everyone') { if (!this.isT('str')) bad(); const t = this.strv(), x = t.k === 'Str' && t.parts.every(p => p.x === undefined) ? t.parts.map(p => p.text).join('') : null, key = x && (w === 'js' ? x : siteName(x, w)); if (!key) bad(t.s, t.e); add(w, key, x, t.s); continue }
        if (!this.isT('id')) bad(); this.next(); q.nm = 0
        if (this.isT('path')) { if (!['page', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(v)) bad(q.s, this.k.e); const p = this.next(); this.parts(p); const at = p.v.map(z => z.text ?? `{${new Parser(z.toks, this.diag, this.src).ident('parameter name').v}}`); add(w, v + ' ' + p.v.map(z => z.text ?? '{}').join(''), v + ' ' + at.join(''), q.s) }
        else if (VERBS.includes(v) && this.isT('id')) { const a = this.ident('store name'), f = this.eat('.') ? this.ident('field name') : null, t = `${v} ${a.v}${f ? '.' + f.v : ''}`; add(w, t, t, q.s); Object.assign(out.at(-1), { store: a.v, ss: a.s, se: a.e }) }
        else { if (v !== 'signup' || (this.is('from') && this.peek().t === 'str')) q.nm = 1; let t = q.v, from; if (this.isT('id') && this.eat('from')) { if (!this.isT('str')) bad(); const p = this.strv(); from = p.k === 'Str' && p.parts.every(z => z.x === undefined) ? p.parts.map(z => z.text).join('') : null; if (!from) bad(p.s, p.e); t += ` from ${JSON.stringify(from)}` } add(w, t, t, q.s); Object.assign(out.at(-1), { fn: q.v, ...(from && { from }) }) }
      } while (this.eat(',')); if (!STMT_END.has(this.k.t)) bad(this.k.s, this.k.e); this.end()
    })
  }
  d_theme() {
    const s = this.next(), nm = this.isT('id') ? this.ident('theme name') : null, items = []
    this.block(() => {
      const k = this.ident(), it = { name: k.v, s: k.s, e: k.e }; k.nm = 2
      if (this.isT('color')) { it.type = 'color'; it.v = this.next().v; if (this.eat('dark')) { if (!this.isT('color')) this.fail('P001', { want: 'color', got: this.show() }); it.dark = this.next().v } }
      else if (this.isT('str')) { const one = () => { const v = this.strv(); if (v.k !== 'Str' || v.parts.some(p => p.x)) this.fail('P001', { want: 'text in quotes', got: 'a value that changes' }, [v.s, v.e]); return v }; it.type = 'font'; it.v = one(); if (this.eat('from')) { it.from = [one()]; while (this.eat(',')) it.from.push(one()) } }
      else if (k.v === 'travel' && this.isT('id')) { const m = this.ident('motion'); it.type = 'travel'; it.m = { k: 'Kw', motion: true, v: m.v, s: m.s, e: m.e }; if (this.isT('num')) { const d = this.next(); if (!['ms', 's'].includes(d.u)) this.fail('P001', { want: '300ms', got: String(d.v) + (d.u || '') }, [d.s, d.e]); it.dur = d.v * (d.u === 's' ? 1000 : 1) } }
      else if (this.isT('num')) { it.type = 'num'; const n = this.next(); it.v = n.v; it.u = n.u }
      else this.fail('P001', { want: 'color, font or number', got: this.show() })
      items.push(it); this.end()
    })
    return this.n('Theme', s, { items, ...(nm && { name: nm.v, ns: nm.s, ne: nm.e }) })
  }
  // { A, B } حول الأسماء من لغة ثانية
  braced(imp) { const a = this.k, names = []; let i = this.p + 1; while (!['nl', 'eof', 'de'].includes(this.T[i].t) && this.T[i].v !== '}') { if (this.T[i].t === 'id') names.push(this.T[i].v); i++ } const z = this.T[i].v === '}' ? this.T[i] : a, s = imp ? imp.s : a.s, use = names.join(', ') || 'A'; this.fail('P021', { word: this.src.slice(s, z.e), use: imp ? 'use ' + use : use }, [s, z.e]) }
  d_use() {
    const s = this.next(), names = []; if (this.is('{')) this.braced()
    if (this.is('js')) {
      this.next(); const from = this.strv(), sigs = []
      this.block(() => {
        const q = this.k, side = this.is('server') || this.is('client') ? this.next().v : null
        this.want('fn'); const id = this.ident(), f = this.sig(true)
        sigs.push(this.n('Extern', q, { name: id.v, ns: id.s, ne: id.e, side, ...f })); this.end()
      })
      return this.n('UseJs', s, { from, sigs })
    }
    while (this.isT('id') && !(this.is('from') && this.peek().t === 'str')) { const i = this.ident(); let as = null; if (this.eat('as')) as = this.ident().v; names.push({ name: i.v, as: as || i.v, s: i.s, e: i.e }); if (!this.eat(',')) break }
    if (names.length) this.want('from')
    const from = this.strv(); this.end()
    return this.n('Use', s, { names, from })
  }
  d_secret() {
    const s = this.next(), id = this.ident(); let env = id.v
    if (this.eat('from')) env = this.plain(this.strv())
    this.end(); return this.n('Secret', s, { name: id.v, ns: id.s, ne: id.e, env })
  }
  plain(n) { if (n.k !== 'Str' || n.parts.some(p => p.x)) { this.diag.err([n.s, n.e], 'P007', {}); return '' } return n.parts.map(p => p.text).join('') }

  fields(rules) {
    const fields = []
    this.block(() => {
      const k = this.ident('field name')
      if (rules) {
        if (VERBS.includes(k.v) && (this.is(',') || this.is('when') || this.is('everyone') || this.is('nobody') || (this.isT('id') && this.ruleAhead()))) { this.p--; rules.push(this.rule()); return }
        if (VERBS.includes(k.v) && (this.isT('nl') || (this.isT('id') && WHOM.has(this.k.v)))) this.fail('P042', { verb: k.v }, [k.s, this.isT('nl') ? k.e : this.k.e])
        if (VERBS.includes(k.v) && this.is(':')) this.fail('P021', { word: k.v + ':', use: k.v }, [k.s, this.k.e])
        if (k.v === 'login' && this.is('by')) { this.next(); k.nm = 0; rules.login = { s: k.s, e: this.k.e, field: this.ident().v }; this.end(); return }
      }
      const type = this.type(true), f = { name: k.v, raw: k.raw, s: k.s, e: k.e, type, mods: {} }
      for (;;) {
        if (this.is('unique') || this.is('index') || this.is('secret')) f.mods[this.next().v] = true
        else if (this.eat('=')) f.init = this.expr()
        else if (this.isT('str')) f.label = this.primary()
        else break
      }
      fields.push(f); this.end()
    })
    return fields
  }
  ruleAhead() { for (let i = this.p; !STMT_END.has(this.T[i].t); i++) if (['when', 'everyone', 'nobody'].includes(this.T[i].v)) return true; return false }
  rule() {
    const s = this.k, verbs = [], only = []
    do { const v = this.ident(); v.nm = 0; if (!VERBS.includes(v.v)) this.fail('P006', { word: v.v, options: VERBS }, [v.s, v.e]); verbs.push(v.v) } while (this.eat(','))
    while (this.isT('id') && !['when', 'everyone', 'nobody'].includes(this.k.v)) { only.push(this.ident().v); this.eat(',') }
    let cond, all = null
    if (this.eat('everyone')) all = true; else if (this.eat('nobody')) all = false; else { if (STMT_END.has(this.k.t)) this.fail('P042', { verb: verbs.at(-1) }); this.want('when'); cond = this.expr() }
    const r = this.n('Rule', s, { verbs, only, cond, all }); this.end(); return r
  }
  d_store() { const s = this.next(), id = this.ident(), rules = [], fields = this.fields(rules); return this.n('Store', s, { name: id.v, ns: id.s, ne: id.e, fields, rules, login: rules.login }) }
  // سجل التدقيق: skip مخازن وحقول ما تنكتب فيه، وshow حقول لها قاعدة قراءة وتنكتب قيمتها، وread مين يقراه
  d_audit() {
    const s = this.next(), o = { skip: [], show: [], rules: [], w: s.e - s.s }; s.nm = 0
    if (!this.hasBlock()) { this.end(); return this.n('Audit', s, { ...o, e: s.e }) }
    this.block(() => {
      const k = this.ident('read, skip or show'), w = W(k), bad = span => this.fail('P063', { word: this.src.slice(k.s, k.e) }, span || [k.s, k.e]); k.nm = 0
      if (w === 'read') { this.p--; const r = this.rule(); if (r.verbs.length > 1 || r.only.length) bad([r.s, r.e]); o.rules.push(r); return }
      if (w !== 'skip' && w !== 'show') bad()
      do { const a = this.ident('store name'), f = this.eat('.') ? this.ident('field name') : null; if (w === 'show' && !f) bad([k.s, a.e]); o[w].push({ store: a.v, ss: a.s, se: a.e, field: f?.v || null, s: f ? f.s : a.s, e: f ? f.e : a.e }) } while (this.eat(','))
      this.end()
    })
    return this.n('Audit', s, o)
  }
  tparams() { const tps = []; if (this.is('<') ) { this.next(); do tps.push(this.ident().v); while (this.eat(',')); this.want('>') } return tps }
  d_shape() { const s = this.next(), id = this.ident(), tps = this.tparams(); return this.n('Shape', s, { name: id.v, ns: id.s, ne: id.e, tps, fields: this.fields() }) }
  plainText() { const v = this.primary(), still = q => q.langs ? Object.values(q.langs).every(still) : q.k === 'Str' && !q.parts.some(p => p.x !== undefined); if (!still(v)) this.fail('P001', { want: 'text in quotes', got: 'a value that has to be worked out' }, [v.s, v.e]); return v }
  cases() {
    const cases = []
    do {
      const c = this.ident('case name'), fields = []
      if (this.is('(') && !this.k.sb) { this.next(); while (!this.is(')')) { const f = this.ident(); fields.push({ name: f.v, type: this.type(), s: f.s, e: f.e }); if (!this.eat(',')) break } this.want(')') }
      cases.push({ name: c.v, raw: c.raw, s: c.s, e: c.e, fields, label: this.isT('str') ? this.plainText() : null })
    } while (this.eat('|'))
    return cases
  }
  d_kind() {
    const s = this.next(), id = this.ident(), tps = this.tparams(); let cases
    if (this.eat('=')) { cases = this.cases(); this.end() }
    else { cases = []; this.block(() => { cases.push(...this.cases()); this.end() }) }
    return this.n('Kind', s, { name: id.v, ns: id.s, ne: id.e, tps, cases })
  }
  params(js) { // js: دالة من JavaScript، ومدخلها ممكن يكون نوع بدون اسم
    const ps = []; if (!this.eat('(')) return ps
    while (!this.is(')')) {
      const v = this.is('var') && this.peek().t === 'id' ? this.next() : null, id = this.ident('parameter name'), p = { name: id.v, s: id.s, e: id.e, var: !!v }
      if (!this.is(',') && !this.is(')') && !this.is('=')) p.type = this.type(); else if (js) id.nm = 0
      if (this.eat('=')) p.init = this.expr()
      ps.push(p); if (!this.eat(',')) break
    }
    this.want(')'); return ps
  }
  sig(js) {
    const tps = this.tparams(), params = this.params(js); let ret = null, needs = null
    if (!this.is('=') && !STMT_END.has(this.k.t) && !this.is('needs')) ret = this.type()
    if (this.eat('needs')) needs = this.needs()
    return { tps, params, ret, needs }
  }
  d_fn() {
    const s = this.k, trusted = !!this.eat('trusted'), server = !!this.eat('server'); this.want('fn')
    const id = this.ident('function name'), g = this.sig(), base = { name: id.v, ns: id.s, ne: id.e, trusted, server, ...g, expects: [] }
    if (this.eat('=')) {
      this.fnx = base.expects; const expr = this.exprEnd(); this.fnx = null
      if (this.hasBlock()) this.block(() => { const q = this.k; this.want('expect'); base.expects.push(this.n('Expect', q, { x: this.expr() })); this.end() })
      return this.n('Fn', s, { ...base, expr })
    }
    const body = this.block(() => this.stmt('act'))
    base.expects = body.filter(b => b.k === 'Expect'); return this.n('Fn', s, { ...base, body: body.filter(b => b.k !== 'Expect') })
  }
  d_view() { const s = this.next(), id = this.ident('view name'); const params = this.is('(') ? this.params() : []; return this.n('View', s, { name: id.v, ns: id.s, ne: id.e, params, body: this.block(() => this.stmt('view')) }) }
  parts(pt) { for (const p of pt.v) { const m = p.text !== undefined && PART.exec(p.text); if (m) this.fail('P043', { got: m[0], to: `{${m[1] || m[2] || m[3] || m[4] || 'name'}}` }, [p.s + m.index, p.s + m.index + m[0].length]) } }
  d_page() {
    const s = this.next(); if (!this.isT('path')) this.fail('P001', { want: 'a path such as /about', got: this.show() })
    const pt = this.next(), path = []; this.parts(pt)
    for (const p of pt.v) {
      if (p.text !== undefined) path.push(p.text)
      else { const q = new Parser(p.toks, this.diag, this.src), id = q.ident('parameter name'); path.push({ name: id.v, s: id.s, e: id.e, type: q.isT('eof') ? null : q.type() }) }
    }
    const x = { path, ps: pt.s, pe: pt.e }
    for (;;) {
      if (this.eat('needs')) { x.needs = this.needing(); if (this.eat('else')) { this.eat('go'); if (!this.isT('path')) { if (this.isT('str')) x.redirect = this.primary(); else this.fail('P001', { want: 'path', got: this.show() }) } else x.redirect = this.pathx() } }
      else if (this.eat('bare')) x.bare = true
      else if (this.eat('for')) x.each = this.expr(1)
      else break
    }
    return this.n('Page', s, { ...x, body: this.block(() => this.stmt('view')) })
  }
  // الفيلم: أسطر إعداد (المقاس، الفريمات، اللغة، الهوية، مستوى الصوت)، وبعدها المشاهد
  d_film() {
    const s = this.next(), id = this.ident('film name'), params = this.is('(') ? this.params() : [], set = {}, HEAD = ['size', 'fps', 'language', 'theme', 'loudness'], num = () => { const neg = this.eat('-'); if (!this.isT('num') || (this.k.u && this.k.u !== 'px')) this.fail('P001', { want: 'number', got: this.show() }); const n = this.next().v; return neg ? -n : n }
    const body = this.block(() => {
      const k = this.k; if (k.t !== 'id' || !HEAD.includes(k.v)) return this.stmt('view')
      this.next(); if (set[k.v]) this.diag.err([k.s, k.e], 'N002', { what: k.v }); const at = { s: this.k.s }
      if (k.v === 'size') at.v = [num(), num()]; else if (k.v === 'fps' || k.v === 'loudness') at.v = num(); else { const i = this.ident(k.v === 'theme' ? 'theme name' : 'language code'); i.nm = 2; at.v = i.v }
      at.e = this.T[this.p - 1].e; set[k.v] = at; this.end()
    })
    return this.n('Film', s, { name: id.v, ns: id.s, ne: id.e, params, set, body })
  }
  d_layout() { const s = this.next(); return this.n('Layout', s, { body: this.block(() => this.stmt('view')) }) }
  d_look() { const s = this.next(), id = this.ident(); this.want('='); const props = this.props(false); this.end(); return this.n('Look', s, { name: id.v, ns: id.s, ne: id.e, props }) }
  d_motion() {
    const s = this.next(), id = this.ident(), steps = []
    this.block(() => {
      const q = this.k; let at
      if (this.eat('from')) at = 0; else if (this.eat('to')) at = 100
      else if (this.isT('num') && this.k.u === '%') at = this.next().v
      else this.fail('P001', { want: 'from, to or a percentage', got: this.show() })
      steps.push({ at, props: this.props(2), s: q.s, e: q.e }); this.end()
    })
    return this.n('Motion', s, { name: id.v, ns: id.s, ne: id.e, steps })
  }
  d_test() { const s = this.next(), name = this.plain(this.strv()); return this.n('Test', s, { name, body: this.block(() => this.stmt('act')) }) }
  d_seed() { const s = this.next(); return this.n('Seed', s, { body: this.block(() => this.stmt('act')) }) }
  d_every() { const s = this.next(), dur = this.expr(6); return this.n('Every', s, { dur, body: this.block(() => this.stmt('act')) }) }
  d_api() {
    const s = this.next(), m = this.ident('GET, POST, PUT, PATCH or DELETE')
    if (!this.isT('path')) this.fail('P001', { want: 'path', got: this.show() })
    const pt = this.next(); this.parts(pt); const path = pt.v.map(p => { if (p.text !== undefined) return p.text; const q = new Parser(p.toks, this.diag, this.src), id = q.ident(); return { name: id.v, s: id.s, e: id.e, type: q.isT('eof') ? null : q.type() } })
    const params = this.is('(') ? this.params() : []; let needs = null
    if (this.eat('needs')) needs = this.needs()
    if (this.eat('=')) { const x = this.exprEnd(); return this.n('Api', s, { method: m.v, path, params, needs, body: [{ k: 'Return', s: x.s, e: x.e, x }] }) }
    return this.n('Api', s, { method: m.v, path, params, needs, body: this.block(() => this.stmt('act')) })
  }
  needs() { if (this.is('everyone')) { const k = this.next(); return this.n('Flag', k, { v: true }) } return this.needing() }
  // في needs الزائر غير المسجل ما ينطبق عليه شي عن me، فـ me.role تنقرأ me?.role مثل قواعد المخزن
  needing() { const x = this.expr(1), go = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(go); if (n.k === 'Mem' && n.o?.k === 'Id' && n.o.name === 'me') n.safe = true; for (const k in n) if (typeof n[k] === 'object') go(n[k]) }; go(x); return x }
  d_topvar() { return this.binding(true) }

  type(inline) {
    if (this.is(':')) { const k = this.next(); this.diag.err([k.s, k.e], 'P035', {}) }
    const s = this.k; let t
    const par = this.is('('); if (par) { this.next(); t = this.type(); this.want(')') }
    else if (this.eat('{')) { const fields = []; while (!this.is('}')) { const f = this.ident(); fields.push({ name: f.v, s: f.s, e: f.e, type: this.type() }); if (!this.eat(',')) break } this.want('}'); t = { t: 'rec', fields } }
    else {
      const id = this.ident('type'); id.nm = 0
      if (id.v === 'list' || id.v === 'map' || id.v === 'secret') t = { t: id.v, of: this.type() }
      else if (id.v === 'fn') { const ps = []; this.want('('); while (!this.is(')')) { ps.push(this.type()); if (!this.eat(',')) break } this.want(')'); t = { t: 'fn', params: ps, ret: this.typeAhead() ? this.type() : null } }
      else if (inline && this.inlineCases()) { this.p--; t = { t: 'inline', cases: this.cases() } }
      else { t = { t: 'name', name: id.v, s: id.s, e: id.e, args: [] }; if (this.is('.') && !this.k.sb && this.peek().t === 'id') { this.next(); const f = this.next(); t.field = f.v; t.e = f.e } if (this.is('<') && !this.k.sb) { this.next(); do t.args.push(this.type()); while (this.eat(',')); this.want('>') } }
    }
    if (t.t === 'name' && !par && (this.isT('num') || (this.is('-') && this.peek().t === 'num') || this.is('..'))) {
      const lim = () => { const neg = this.eat('-'); return this.isT('num') ? this.next().v * (neg ? -1 : 1) : null }
      t.lo = lim(); if (this.eat('..')) { t.hi = lim(); if (t.lo === null && t.hi === null) this.fail('P001', { want: 'number', got: this.show() }) } else t.hi = t.lo
    }
    if (this.is('?') ) { this.next(); t = { t: 'opt', of: t } }
    t.s = s.s; t.e = this.T[this.p - 1].e; return t
  }

  // نوع مكتوب في مكانه: open "Open" | closed. النصوص بينها ممكن تكون بأكثر من لغة
  inlineCases() { let i = 0; while (this.peek(i).t === 'str') i++; return this.peek(i).t === 'op' && this.peek(i).v === '|' }
  // بعد fn(…): نوع الناتج، أو صفة للحقل نفسه مثل secret وunique
  typeAhead() { let i = 0; while (this.peek(i).v === 'secret') i++; const k = this.peek(i); return k.t === 'op' ? k.v === '(' || k.v === '{' : k.t === 'id' && !['needs', 'unique', 'index', 'saved'].includes(k.v) }
  // تبدأ قيمة من هنا؟
  starts(i = 0) { const k = this.peek(i); if (k.v === 'not' && this.peek(i + 1).v === 'in') return false; return ['num', 'str', 'color', 'path'].includes(k.t) || (k.t === 'op' ? ['(', '[', '{', '-', '.', '..'].includes(k.v) : k.t === 'id' && !AFTER.has(k.v)) }

  // ─── الجمل ───
  body(mode) { // بعد -> أو =>: جملة في نفس السطر أو كتلة
    if (this.hasBlock()) return this.block(() => this.stmt(mode))
    const r = this.stmt(mode); return r ? [r] : []
  }
  stmt(mode) {
    const s = this.k
    if (this.is('else') || this.is('catch')) this.fail('P036', { word: s.v })
    if (s.t === 'id') {
      const h = this['s_' + s.v]
      const nx = this.peek()
      const assignLike = nx.t === 'op' && (['=', '+=', '-=', '*='].includes(nx.v) || ((nx.v === '.' || nx.v === '[' || nx.v === '(') && !nx.sb))
      if (h && Object.hasOwn(Parser.prototype, 's_' + s.v) && !(assignLike && !['if', 'for', 'match', 'return', 'go', 'delete', 'fail', 'print', 'on', 'while', 'notice', 'expect'].includes(s.v))) return h.call(this, mode)
      if (mode === 'view') {
        if (Object.hasOwn(TAGS, W(s)) && !assignLike && !this.mine.fns.has(s.v)) return this.element()
        if (/^\p{Lu}/u.test(s.v) || (this.peek().v === '(' && !this.peek().sb) || STMT_END.has(this.peek().t)) return this.viewcall()
      } else if (Object.hasOwn(TAGS, W(s)) && !assignLike && (nx.t === 'str' || STMT_END.has(nx.t))) this.fail('P008', { word: s.v }, [s.s, s.e])
    }
    if (s.t === 'id' && Object.hasOwn(FOREIGN, s.v)) { const nx = this.peek(); if (['id', 'str', 'num'].includes(nx.t) || (STMT_END.has(nx.t) && ['break', 'continue'].includes(s.v))) this.fail('P021', { word: s.v, use: FOREIGN[s.v] }) }
    const x = this.expr()
    for (const op of ['=', '+=', '-=', '*=']) if (this.is(op)) {
      this.next(); const v = this.exprEnd(); if (mode === 'view') this.diag.err([x.s, v.e], 'P009', {})
      return this.n('Assign', s, { target: x, op, x: v })
    }
    if (mode === 'view') { this.diag.err([x.s, x.e], 'P010', { word: s.v, near: HTMLISH[s.v] || near(s.v, Object.keys(TAGS)) }); this.sync(); return null }
    this.end(); return this.n('ExprStmt', s, { x })
  }
  exprEnd() { const x = this.expr(); if (x.k !== 'Match' || !x.arms) this.end(); return x }
  binding(top) {
    const s = this.next(), id = this.ident('name'); let type = null
    if (!this.is('=')) type = this.type()
    this.want('='); const x = this.expr(); let orelse; const saved = !!top && s.v === 'var' && this.eat('saved')
    if (this.eat('else')) {
      if (this.is('missing') || this.is('skip')) { const m = this.next(); orelse = { [m.v]: true }; this.end() }
      else if (this.inView && this.is('go')) { this.next(); orelse = { go: this.isT('path') ? this.pathx() : this.expr() }; this.end() }
      else orelse = { body: this.body(this.inView ? 'view' : 'act') }
    } else if (!(x.k === 'Match' && x.arms)) this.end()
    return this.n(s.v === 'var' ? 'Var' : 'Let', s, { name: id.v, ns: id.s, ne: id.e, type, x, orelse, ...(saved ? { saved: true } : {}) })
  }
  s_let(mode) { const o = this.inView; this.inView = mode === 'view'; try { return this.binding() } finally { this.inView = o } }
  s_var(mode) { return this.s_let(mode) }
  s_if(mode) {
    const s = this.next(), cond = this.expr()
    if (this.is('then')) this.fail('P011', {})
    const then = this.block(() => this.stmt(mode)); let els = null
    if (this.is('else')) { this.next(); els = this.is('if') ? [this.s_if(mode)] : this.block(() => this.stmt(mode)) }
    return this.n('If', s, { cond, then, els })
  }
  s_for(mode) {
    const s = this.next(), id = this.ident('item name'); let idx = null
    if (this.eat(',')) idx = this.ident('index name')
    this.want('in'); const list = this.expr(), body = this.block(() => this.stmt(mode)); let empty = null
    if (this.is('else')) { this.next(); empty = this.block(() => this.stmt(mode)) }
    return this.n('For', s, { item: { name: id.v, s: id.s, e: id.e }, idx: idx && { name: idx.v, s: idx.s, e: idx.e }, list, body, empty })
  }
  s_while(mode) { const s = this.next(), cond = this.expr(); return this.n('While', s, { cond, body: this.block(() => this.stmt(mode)) }) }
  s_match(mode) {
    const s = this.next(), x = this.expr()
    return this.n('MatchS', s, { x, arms: this.arms(() => this.body(mode)) })
  }
  arms(f) { const own = this.fnx; this.fnx = null; const out = this.block(() => { const q = this.k; if (own && q.v === 'expect' && this.peek().v !== '=>' && this.peek().v !== '|') { this.next(); own.push(this.n('Expect', q, { x: this.expr() })); this.end(); return null } const pats = [this.pattern()]; while (this.eat('|')) pats.push(this.pattern()); let guard = null; if (this.eat('if')) guard = this.expr(1); this.want('=>'); const body = f(); return this.n('Arm', q, { pats, guard, body }) }); this.fnx = own; return out.filter(Boolean) }
  pattern() {
    const s = this.k
    if (s.t === 'num' || s.t === 'str' || this.is('-')) { const x = this.expr(5); return x.k === 'Range' ? this.n('PRange', s, { lo: x.a, hi: x.b }) : this.n('PLit', s, { x }) }
    const id = this.ident('pattern')
    if (id.v === '_') return this.n('PAny', s)
    if (['yes', 'no', 'none'].includes(id.v)) { this.p--; id.nm = 0; return this.n('PLit', s, { x: this.primary() }) }
    const binds = []
    if (this.is('(') && !this.k.sb) { this.next(); while (!this.is(')')) { const b = this.ident(); binds.push({ name: b.v, s: b.s, e: b.e }); if (!this.eat(',')) break } this.want(')') }
    return this.n('PName', s, { name: id.v, binds })
  }
  s_return() { const s = this.next(), x = STMT_END.has(this.k.t) ? null : this.exprEnd(); if (!x) this.end(); return this.n('Return', s, { x }) }
  s_fail() { const s = this.next(), x = this.exprEnd(); return this.n('Fail', s, { x }) }
  s_print() { const s = this.next(), x = this.exprEnd(); return this.n('Print', s, { x }) }
  s_notice() { const s = this.next(), x = this.expr(); let tone = null; if (this.is('good') || this.is('bad')) tone = this.next().v; this.end(); return this.n('Notice', s, { x, tone }) }
  s_go() { const s = this.next(), x = this.isT('path') ? this.pathx() : this.expr(); this.end(); return this.n('Go', s, { x }) }
  s_delete() { const s = this.next(), x = this.expr(); this.end(); return this.n('Delete', s, { x }) }
  // expect <قيمة>، أو أمر ننتظر إنه ينرفض: expect delete note fails، expect note.title = "x" fails
  s_expect() {
    const s = this.next(), a = this.k; let x = null, act = null, fails = null
    if (this.is('delete')) { this.next(); act = this.n('Delete', a, { x: this.expr() }) } else { x = this.expr(); const o = this.k; if (['=', '+=', '-=', '*='].includes(o.v) && o.t === 'op') { this.next(); const v = this.expr(); if (!this.is('fails')) this.fail('P033', {}, [o.s, o.e]); act = this.n('Assign', a, { target: x, op: o.v, x: v }); x = null } }
    if (act && !this.is('fails')) this.want('fails'); if (this.eat('fails')) fails = this.isT('str') ? this.primary() : true; this.end(); return this.n('Expect', s, act ? { act, fails } : { x, fails })
  }
  s_try(mode) { const s = this.next(), body = this.block(() => this.stmt(mode)); this.want('catch'); const id = this.isT('id') ? this.next() : null; return this.n('Try', s, { body, name: id && { name: id.v, s: id.s, e: id.e }, handler: this.block(() => this.stmt(mode)) }) }
  s_together() { const s = this.next(); return this.n('Together', s, { body: this.block(() => this.stmt('act')) }) }
  s_background() { const s = this.next(); return this.n('Background', s, { body: this.block(() => this.stmt('act')) }) }
  s_stop() { const s = this.next(); this.end(); return this.n('Stop', s) }
  s_skip() { const s = this.next(); this.end(); return this.n('Skip', s) }
  s_pause() { const s = this.next(); this.end(); return this.n('Pause', s) }
  s_as(mode) { const s = this.next(), x = this.expr(); return this.n('As', s, { x, body: this.block(() => this.stmt(mode)) }) }
  s_slot() { const s = this.next(); this.end(); return this.n('Slot', s) }
  s_every(mode) {
    if (mode !== 'view') this.fail('P012', {}); const s = this.next()
    if (this.isT('id') && W(this.k) === 'frame' && ['->', 'id'].includes(this.peek().t === 'id' ? 'id' : this.peek().v)) { this.next(); let bind = null; if (this.isT('id')) { bind = this.ident('name'); bind.nm = 1 } return this.n('Frame', s, { name: bind && { name: bind.v, s: bind.s, e: bind.e }, body: this.evbody() }) }
    const dur = this.expr(6); return this.n('Tick', s, { dur, body: this.block(() => this.stmt('act')) })
  }
  s_on(mode) {
    if (mode !== 'view') this.fail('P012', {}); const s = this.next(), id = this.ident('event'), ev = W(id); id.nm = 0; let arg = null
    if (ev === 'change' && this.is('of')) { this.next(); const x = this.expr(); return this.n('Watch', s, { x, body: this.evbody() }) }
    if (!Object.hasOwn(EVENTS, ev)) this.fail('P006', { word: id.v, options: Object.keys(EVENTS) }, [id.s, id.e])
    if (ev === 'key') arg = this.strv(); let bind = null
    if (this.isT('id') && Object.hasOwn(GIVES, ev)) { bind = this.ident('name'); bind.nm = 1 } // on drag d -> x = d.x
    return this.n('On', s, { ev, arg, name: bind && { name: bind.v, s: bind.s, e: bind.e }, body: this.evbody() })
  }
  arrow() { if (!this.eat('->')) return false; if (this.isT('path') || this.is('/')) this.fail('P039', {}); return true }
  evbody() { if (!this.arrow() && !this.hasBlock()) this.fail('P001', { want: '"->" or an indented block', got: this.show() }); return this.body('act') }

  element() {
    const t = this.next(), tag = W(t), def = TAGS[tag], args = [], props = []
    const more = () => !STMT_END.has(this.k.t) && !this.is('->')
    while (more()) {
      const k = this.k
      const must = args.length < def.need
      if (!must && k.t === 'id' && !(this.peek().v === '.' && !this.peek().sb)) {
        const adj = this.peek().v === '(' && !this.peek().sb
        if (k.v === 'if' && args.length >= def.need + (def.input ? 0 : def.opt)) this.fail('P013', {}) // if بدون خاصية قبلها
        if (VARIANTS.has(W(k)) && adj && !this.mine.fns.has(k.v)) { props.push(this.variant(def.svg)); continue }
        const own = !adj && (this.mine.looks.has(k.v) || (args.length < def.need + def.opt && this.mine.any.has(k.v))), d = own ? null : propOf(W(k), def.svg)
        // button name quiet: خاصية تحتاج نص وما بعدها نص، يعني هذا اسم متغير وهو المحتوى
        const z = this.peek(), bare = d && d[0][0] === 'text' && args.length < def.need + def.opt && (STMT_END.has(z.t) || z.v === '->' || (z.t === 'id' && (propOf(W(z), def.svg) || VARIANTS.has(W(z)) || z.v === 'if')))
        if (d && !adj && !bare) { this.open = args.length < def.need + def.opt; try { props.push(this.prop(d, def.svg)) } finally { this.open = false } continue }
        if (!d && !adj && args.length >= def.need + def.opt) { if (z.t === 'num') this.misplaced(props.at(-1), def.svg, k); this.next(); if (own) k.nm = 1; props.push(this.cond({ k: 'Prop', s: k.s, e: k.e, name: k.v, look: true, args: [] })); continue }
      }
      if (def.need === 1 && !def.input && args.length === 1 && args[0].k === 'Id' && propOf(args[0].name, def.svg)) this.fail('P059', { tag: t.raw || t.v }, [args[0].s, args[0].e]) // h1 size 3rem: التنسيق جا قبل النص
      if (args.length >= def.need + def.opt) this.fail('P014', { tag: t.raw || t.v, got: this.show(), max: def.need + def.opt })
      args.push(this.expr()); this.eat(',')
    }
    let act = null, body = null
    if (this.arrow()) act = this.body('act')
    else if (this.hasBlock()) {
      if (def.leaf && def.h !== 'input') this.fail('P015', { tag }, [t.s, t.e])
      body = this.block(() => this.stmt('view'))
    } else this.end()
    if (act && this.isT('in')) body = this.block(() => this.stmt('view'))
    return this.n('El', t, { tag, ts: t.s, te: t.e, args, props, act, body: body || [] })
  }
  cond(p) { if (this.eat('if')) { p.cond = this.expr(1); p.e = p.cond.e } return p }
  props(svg) { const out = []; while (this.isT('id')) { const k = this.k, adj = this.peek().v === '(' && !this.peek().sb; if (VARIANTS.has(W(k)) && adj) { out.push(this.variant(svg)); continue } const own = this.mine.looks.has(k.v), d = own ? null : propOf(W(k), svg); if (!d) { this.next(); if (own) k.nm = 1; out.push(this.cond({ k: 'Prop', s: k.s, e: k.e, name: k.v, look: true, args: [] })) } else out.push(this.prop(d, svg)) } return out }
  variant(svg) { const k = this.next(), name = W(k); this.want('('); let size = null; if (WHEN[name].a) { size = this.expr(5, true); this.want(',') } const props = this.props(svg); this.want(')'); return this.cond({ k: 'Prop', s: k.s, e: this.T[this.p - 1].e, name, group: props, size, args: [] }) }
  // linear(up, brand, clear 80%) وradial(at 50% 0, …) وconic(…) وpicture("/x.jpg", cover)
  paintx() {
    const k = this.next(), fn = W(k), o = { fn, rep: false, dir: null, ang: null, pos: null, rad: null, stops: [], src: null, how: null }; k.nm = 0; this.want('(')
    const word = (...a) => this.isT('id') && a.includes(W(this.k)) && [',', ')'].includes(this.peek().v) ? W(this.next()) : null, spot = () => { if (!(this.isT('id') && W(this.k) === 'at')) return; this.next(); o.pos = [this.expr(5, true), this.expr(5, true)] }
    if (fn === 'picture') { o.src = this.expr(); while (this.eat(',')) { if (this.isT('id') && W(this.k) === 'at') spot(); else { const h = word('cover', 'contain', 'tile'); if (!h) this.fail('P016', { prop: 'picture', options: ['cover', 'contain', 'tile', 'at'], one: 'cover', got: this.show() }); o.how = h } } }
    else {
      const next = () => this.want(',')
      if (word('repeat')) { o.rep = true; next() }
      if (fn === 'linear') { const d = word('up', 'down', 'start', 'end'); if (d) { o.dir = d; next() } else if (this.isT('num')) { o.ang = this.expr(5, true); next() } }
      if (fn === 'conic' && this.isT('num')) { o.ang = this.expr(5, true); next() }
      if (fn !== 'linear') { if (this.isT('id') && W(this.k) === 'at') { spot(); next() } if (fn === 'radial' && this.isT('num')) { o.rad = this.expr(5, true); next() } }
      const place = () => !this.is(',') && !this.is(')') ? this.expr(5, true) : null
      do { const c = this.expr(5, true), a = place(), b = a && place(); o.stops.push({ k: 'Stop$', s: c.s, e: (b || a || c).e, c, a, b }) } while (this.eat(','))
      if (o.stops.length < 2) this.fail('P046', { name: fn }, [k.s, this.k.e])
    }
    this.want(')'); return this.n('Paint', k, o)
  }
  // طبقة ثانية في bg: تدرج أو صورة أو لون صريح. غير كذا يمكن يكون اسم look
  // ولون محسوب: (تعبير) أو صف.حقل، إلا لو العنصر للحين ينتظر محتواه، فهو المحتوى
  layer() { const c = this.k, z = this.peek(), adj = z.v === '(' && !z.sb; if (!this.open && ((this.is('(') && c.sb) || (c.t === 'id' && z.v === '.' && !z.sb))) return true; return c.t === 'color' || (c.t === 'id' && (adj ? PAINTS.has(W(c)) || ['fade', 'mix', 'rgb'].includes(c.v) : COLORS.includes(c.v) && !propOf(c.v, false))) }
  // ترتيب قيم الخاصية كما ينكتب، لرسالة اللي كتبها بترتيب ثاني
  shape(name, def) { return [name, ...def[0].map(q => { const t = q.kw ? q.kw.join('|') : { dur: '300ms', color: 'brand', num: '2', text: '"…"', size: '20px', dim: '20px' }[q.replace('?', '')] || '4'; return q.opt || (!q.kw && q.endsWith('?')) ? `[${t}]` : t })].join(' ') }
  misplaced(p, svg, k) { const def = p && !p.look && propOf(p.name, svg); if (def && def[0].some(q => q.kw?.includes(W(k)))) this.fail('P041', { got: k.raw || k.v, prop: p.name, shape: this.shape(p.name, def) }, [k.s, k.e]) }
  prop(def, svg) {
    const k = this.next(), name = W(k), args = []
    for (const spec of def[0]) {
      if (spec.kw) {
        if (this.isT('id') && spec.kw.includes(W(this.k))) { args.push({ k: 'Kw', s: this.k.s, e: this.k.e, v: W(this.next()) }); continue }
        if (spec.opt) { args.push(null); continue }
        this.fail('P016', { prop: name, options: spec.kw, one: spec.kw[0], got: this.show() })
      }
      const opt = spec.endsWith('?'), kind = spec.replace('?', '')
      if (opt) {
        const c = this.k, durT = c.t === 'num' && ['ms', 's', 'f'].includes(c.u)
        const ok = kind === 'paint' ? this.layer() : kind === 'text' ? c.t === 'str' : kind === 'pct' ? (c.t === 'num' && c.u === '%') || (this.is('(') && c.sb) : kind === 'track' && c.t === 'id' ? ['auto', 'full', 'half', 'fit'].includes(c.v) && !(this.peek().v === '(' && !this.peek().sb) : kind === 'color' && name === 'shadow' && !args[1] ? false : kind === 'color' ? c.t === 'color' || (this.is('(') && c.sb) || (c.t === 'id' && !this.mine.looks.has(c.v) && (this.mine.any.has(c.v) || (!propOf(W(c), svg) && !VARIANTS.has(W(c)))) && c.v !== 'if') : kind === 'dur' ? durT || this.is('(') : (c.t === 'num' && !durT) || (this.is('(')) || (c.t === 'op' && c.v === '-' && c.sb && !this.peek().sb)
        if (!ok) { args.push(null); continue }
      }
      if (STMT_END.has(this.k.t) || this.is(')')) this.fail('P017', { prop: name, kind })
      if (this.isT('id')) this.misplaced({ name }, svg, this.k)
      if (kind === 'link') { args.push(this.isT('path') ? this.pathx() : this.expr(5)); continue }
      if ((kind === 'paint' || kind === 'color') && this.isT('id') && PAINTS.has(W(this.k)) && this.peek().v === '(' && !this.peek().sb) { if (kind === 'color') this.fail('P047', { prop: name }); args.push(this.paintx()); continue }
      if (kind === 'font') { const m = this.ident('font name'); m.nm = 2; args.push({ k: 'Kw', font: true, s: m.s, e: m.e, v: m.v }); continue }
      if (kind === 'motion') { const m = this.ident('motion name'); m.nm = 2; args.push({ k: 'Kw', motion: true, s: m.s, e: m.e, v: m.v }); continue }
      args.push(this.expr(kind === 'text' ? 6 : 5, true))
    }
    return this.cond({ k: 'Prop', s: k.s, e: this.T[this.p - 1].e, name, args })
  }
  viewcall() {
    const id = this.next(); let args = []
    if (this.is('(') && !this.k.sb) args = this.callArgs()
    const props = this.props(false); let act = null
    if (this.arrow()) act = this.body('act')
    let body = null
    if (!act && this.hasBlock()) body = this.block(() => this.stmt('view')); else if (!act) this.end()
    return this.n('Use$', id, { name: id.v, ns: id.s, ne: id.e, args, props, act, body: body || [] })
  }
  callArgs() {
    this.want('('); const args = []
    while (!this.is(')')) { let name = null; if (this.isT('id') && this.peek().v === ':') { name = this.next().v; this.next() } const x = this.expr(); args.push(name ? { ...x, argName: name } : x); if (!this.eat(',')) break }
    if (!this.is(')')) this.fail('P001', { want: '")" or ","', got: this.show() })
    this.next(); return args
  }

  // ─── التعابير ───
  expr(min = 0, tight = false) {
    if (this.isT('id') && (this.peek().v === '=>') && !min) { const a = this.ident(); this.next(); const x = this.expr(); return this.n('Lam', a, { params: [{ name: a.v, s: a.s, e: a.e }], x }) }
    if (min <= 0 && this.is('(')) { const l = this.lamParams(); if (l) return l }
    let l = this.unary(min, tight)
    if (this.T[this.p - 1].t === 'de') return l // match انتهت بكتلتها: السطر اللي بعدها جملة جديدة، حتى لو بدأ بـ -
    for (;;) {
      const k = this.k
      if (k.t !== 'id' && k.t !== 'op') break
      if (min <= 4.5 && k.v === '??') { this.next(); const r = this.expr(4.5); l = this.n('Or$', l, { a: l, b: r }); continue }
      if (min <= 0) {
        if (k.v === 'where' || (k.v === 'by' ) || k.v === 'limit' || k.v === 'skip') { l = this.clauses(l); continue }
        if (k.v === '|>') { this.next(); const r = this.unary(8); // اللي بعدها النداء بس، و«== 6» بعده تقارن الناتج
          l = r.k === 'Call' ? this.n('Call', l, { f: r.f, args: [l, ...r.args] }) : this.n('Call', l, { f: r, args: [l] }); continue }
      }
      let op = k.v, neg = false, q = BIN[op]
      if (op === 'not' && this.peek().v === 'in') { q = 4; neg = true }
      if (op === 'is' && this.peek().v === 'not') neg = true
      if (!q || q < Math.max(1, min)) break
      if (tight && op === '-' && k.sb && !this.peek().sb) break
      this.next(); if (neg) { op = op === 'not' ? 'in' : op; this.next() }
      if (op === 'is') { const pat = this.pattern(); l = this.n('Is', l, { a: l, pat, neg }); continue }
      if (op === '..') { const open = !this.starts() || (tight && this.isT('id') && propOf(W(this.k))); const r = open ? null : this.expr(6, tight); l = this.n('Range', l, { a: l, b: r }); continue }
      const r = this.expr(q + 1, tight); l = this.n('Bin', l, { op, a: l, b: r }); if (neg) l = this.n('Not', l, { x: l })
      if (q === 4 && ['<', '<=', '>', '>='].includes(this.k.v) && this.k.t === 'op') this.fail('P018', {})
    }
    return l
  }
  lamParams() {
    let i = this.p + 1, d = 1
    while (d && this.T[i].t !== 'eof' && this.T[i].t !== 'nl') { if (this.T[i].v === '(' && this.T[i].t === 'op') d++; if (this.T[i].v === ')' && this.T[i].t === 'op') d--; i++ }
    if (this.T[i].v !== '=>') return null
    const s = this.k, params = this.params(); this.want('=>'); const x = this.expr(); return this.n('Lam', s, { params, x })
  }
  clauses(src) {
    const q = { k: 'Query', s: src.s, src, where: null, by: [], limit: null, skip: null }
    for (;;) {
      if (this.eat('where')) { const c = this.expr(1); q.where = q.where ? { k: 'Bin', op: 'and', a: q.where, b: c, s: q.where.s, e: c.e } : c }
      else if (this.eat('by')) do { const x = this.expr(1); q.by.push({ x, desc: !!this.eat('desc') }) } while (this.is(',') && (this.starts(1) || this.peek().v === 'desc') && this.next())
      else if (this.eat('limit')) q.limit = this.expr(5)
      else if (this.eat('skip')) q.skip = this.expr(5)
      else break
    }
    q.e = this.T[this.p - 1].e; return q
  }
  unary(min, tight) {
    const s = this.k
    if (this.is('not')) { this.next(); return this.n('Not', s, { x: this.expr(3) }) }
    if (this.is('-')) { this.next(); const x = this.unary(8, tight); return x.k === 'Num' ? this.n('Num', s, { v: -x.v, u: x.u }) : this.n('Neg', s, { x }) }
    if (this.is('..')) { this.next(); return this.n('Range', s, { a: null, b: this.expr(6, tight) }) }
    if (this.is('if')) { this.next(); const c = this.expr(1); this.want('then'); const a = this.expr(1); this.want('else'); return this.n('Cond', s, { c, a, b: this.expr(1) }) }
    if (this.is('try')) { this.next(); return this.n('Try$', s, { x: this.expr(6) }) }
    if (this.is('match')) { this.next(); const x = this.expr(1); return this.n('Match', s, { x, arms: this.arms(() => { const v = this.exprEnd(); return v }) }) }
    if (this.is('add') && this.peek().t === 'id' && !(this.peek().v === '.')) { this.next(); const id = this.ident('store name'); const rec = this.is('{') ? this.record() : this.fail('P019', { store: id.v }); return this.n('Add', s, { store: id.v, ss: id.s, se: id.e, rec }) }
    if (this.is('visit')) { this.next(); return this.n('Visit', s, { path: this.isT('path') ? this.pathx() : this.expr(5) }) }
    return this.postfix(this.primary())
  }
  postfix(x) {
    for (;;) {
      const k = this.k
      if (k.t !== 'op') return x
      if ((k.v === '.' || k.v === '?.') && (!k.sb || k.v === '?.' || x.e < k.s)) {
        if (k.sb && this.peek().sb) return x
        this.next(); const id = this.ident('field name'); id.nm = 2; x = this.n('Mem', x, { o: x, name: id.v, raw: id.raw, ...(id.kw && { kw: id.kw }), ns: id.s, ne: id.e, safe: k.v === '?.' }); continue
      }
      if (k.v === '(' && !k.sb) { x = this.n('Call', x, { f: x, args: this.callArgs() }); x.e = this.T[this.p - 1].e; continue }
      if (k.v === '[' && !k.sb) { this.next(); const i = this.expr(); this.want(']'); x = this.n('Idx', x, { o: x, i }); continue }
      return x
    }
  }
  record() {
    const s = this.want('{'), items = []
    while (!this.is('}')) {
      if (this.eat('...')) { items.push({ spread: this.expr() }) }
      else if (this.isT('str')) { const q = this.next(), nm = this.plain(this.str(q)); this.want(':'); items.push({ name: nm, s: q.s, e: q.e, x: this.expr() }) }
      else { const id = this.ident('field name'); const x = this.eat(':') ? this.expr() : { k: 'Id', name: id.v, s: id.s, e: id.e }; items.push({ name: id.v, s: id.s, e: id.e, x }) }
      if (!this.eat(',')) break
    }
    this.want('}'); return this.n('Rec', s, { items })
  }
  str(k) {
    return { k: 'Str', s: k.s, e: k.e, lang: k.lang, parts: k.v.map(p => p.text !== undefined ? { text: p.text } : { x: this.sub(p) }) }
  }
  sub(p) { const q = new Parser(p.toks, this.diag, this.src); if (q.isT('eof')) { this.diag.err([p.s - 1, p.e + 1], 'P020', {}); throw new Bail() } const x = q.expr(); if (!q.isT('eof')) q.fail('P002', { got: q.show() }); return x }
  pathx() { const k = this.next(); return { k: 'Path', s: k.s, e: k.e, parts: k.v.map(p => p.text !== undefined ? { text: p.text } : { x: this.sub(p) }) } }
  primary() {
    const k = this.k
    if (k.t === 'num') { this.next(); return this.n('Num', k, { v: k.v, u: k.u || '', ...(k.dec && { dec: 1 }) }) }
    if (k.t === 'color') { this.next(); return this.n('Color', k, { v: k.v }) }
    if (k.t === 'str') {
      this.next(); const a = this.str(k)
      if (!k.lang) return a
      const langs = { [k.lang]: a }; while (this.isT('str') && this.k.lang) { const q = this.next(); langs[q.lang] = this.str(q) }
      return this.n('Lang', k, { langs })
    }
    if (k.t === 'op') {
      if (k.v === '(') { this.next(); const x = this.expr(); this.want(')'); return { ...x, paren: true } }
      if (k.v === '[') { this.next(); const items = []; while (!this.is(']')) { items.push(this.eat('...') ? { spread: this.expr() } : this.expr()); if (!this.eat(',')) break } this.want(']'); return this.n('List', k, { items }) }
      if (k.v === '{') return this.record()
      if (k.v === '.' && this.peek().t === 'id') { this.next(); const id = this.ident(); id.nm = 2; return this.n('Lam', k, { params: [{ name: 'it', s: k.s, e: k.e }], x: this.postfix({ k: 'Mem', s: k.s, e: id.e, o: { k: 'Id', name: 'it', s: k.s, e: k.e }, name: id.v, raw: id.raw, ...(id.kw && { kw: id.kw }), ns: id.s, ne: id.e }) }) }
    }
    if (k.t === 'id') {
      this.next()
      if (k.v === 'yes' || k.v === 'no') return this.n('Flag', k, { v: k.v === 'yes' })
      if (k.v === 'none') return this.n('None', k)
      if (k.v === 'new' && this.is('Date')) this.fail('P021', { word: 'new Date', use: 'now' }, [k.s, this.k.e])
      if ((k.v === 'await' || k.v === 'new') && this.isT('id') && ['(', '.'].includes(this.peek().v) && !this.peek().sb) this.fail('P038', { word: k.v }, [k.s, k.e])
      if (['true', 'false', 'null', 'undefined'].includes(k.v)) { this.diag.err([k.s, k.e], 'P021', { word: k.v, use: { true: 'yes', false: 'no' }[k.v] || 'none' }); return k.v === 'true' || k.v === 'false' ? this.n('Flag', k, { v: k.v === 'true' }) : this.n('None', k) }
      k.nm = 2; return this.n('Id', k, { name: k.v, raw: k.raw, ...(k.kw && { kw: k.kw }) })
    }
    if (k.v === '<' && (this.peek().t === 'id' || this.peek().v === '/' || this.peek().v === '>') && !this.peek().sb) this.fail('P044', {})
    this.fail('P022', { got: this.show() })
  }
}
bare(FOREIGN, HTMLISH, BIN)
