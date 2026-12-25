// مقيّم وقت الترجمة: يمشي على الشجرة مباشرة، بدون توليد كود، وبحد أقصى للخطوات
import * as std from '../runtime/std.js'
import { r, isNum } from './types.js'
import { showExpr } from './emit.js'

export class NotPure extends Error {}
export class Failed extends Error {}
class Ret { constructor(v) { this.v = v } }
export class Evaluator {
  constructor({ max = 200000, fold = false } = {}) { this.n = max; this.fold = fold; this.depth = 0 }
  no(w) { throw new NotPure(w) }
  step() { if (--this.n < 0) this.no('it takes too many steps') }
  get(env, sym) { for (let e = env; e; e = e.up) if (e.v.has(sym)) return e.v.get(sym); return undefined }
  set(env, sym, v) { for (let e = env; e; e = e.up) if (e.v.has(sym)) { e.v.set(sym, v); return } this.no('it changes outside state') }
  sub(up) { return { up, v: new Map() } }
  callFn(d, args) {
    if (d.place !== 'any' || d.waitOn) this.no(`${d.name} is not a pure function`)
    if (++this.depth > 400) this.no('it recurses too deeply')
    try {
      const e = this.sub(null); d.params.forEach((p, i) => e.v.set(p.sym, args[i] !== undefined ? args[i] : p.init ? this.x(p.init, e) : null))
      if (d.expr) return this.x(d.expr, e)
      const o = this.body(d.body, e); return o instanceof Ret ? o.v : null
    } finally { this.depth-- }
  }
  body(b, up) { const e = this.sub(up); for (const s of b) { const o = this.s(s, e); if (o) return o } return null }
  s(n, e) {
    this.step()
    switch (n.k) {
      case 'Let': case 'Var': { let v = this.x(n.x, e); if (n.orelse && v == null) return this.body(n.orelse.body || [], e); e.v.set(n.sym, v); return null }
      case 'Return': return new Ret(n.x ? this.x(n.x, e) : null)
      case 'Fail': throw new Failed(this.x(n.x, e))
      case 'If': return this.t(this.x(n.cond, e)) ? this.body(n.then, e) : n.els ? this.body(n.els, e) : null
      case 'For': { const l = this.x(n.list, e); let i = 0; for (const it of l) { this.step(); const q = this.sub(e); q.v.set(n.item.sym, it); if (n.idx) q.v.set(n.idx.sym, i); i++; const o = this.body(n.body, q); if (o === 'stop') break; if (o === 'skip') continue; if (o) return o } if (!l.length && n.empty) return this.body(n.empty, e); return null }
      case 'While': while (this.t(this.x(n.cond, e))) { this.step(); const o = this.body(n.body, e); if (o === 'stop') break; if (o === 'skip') continue; if (o) return o } return null
      case 'MatchS': { const a = this.arm(n, e); return a ? this.body(a.a.body, a.e) : null }
      case 'Assign': { let v = this.x(n.x, e); if (n.op !== '=') v = this.arith(n.op[0], this.x(n.target, e), v, n.target.ty, n.x.ty); this.assign(n.target, v, e); return null }
      case 'ExprStmt': this.x(n.x, e); return null
      case 'Try': try { return this.body(n.body, e) } catch (x) { if (!(x instanceof Failed)) throw x; const q = this.sub(e); if (n.name) q.v.set(n.name.sym, { message: x.message }); return this.body(n.handler, q) }
      case 'Stop': return 'stop'; case 'Skip': return 'skip'; case 'Print': case 'Pause': if (this.fold) this.no('it prints'); return null // السطر المطبوع لازم ينطبع
    }
    this.no(`"${n.k.toLowerCase()}" is not a pure step`)
  }
  assign(t, v, e) {
    if (t.k === 'Id') return this.set(e, t.sym, v)
    if (t.lv !== 'path') this.no('it writes to a store')
    const p = []; let o = t; while (o.k !== 'Id') { p.unshift(o.k === 'Mem' ? o.name : this.x(o.i, e)); o = o.o } this.set(e, o.sym, std.$put(this.get(e, o.sym), p, () => v))
  }
  t(v) { return v !== null && v !== undefined && v !== false }
  arm(n, e) { const v = this.x(n.x, e); for (const a of n.arms) { const q = this.sub(e); if (a.pats.some(p => this.pat(p, v, q)) && (!a.guard || this.t(this.x(a.guard, q)))) return { a, e: q } } return null }
  pat(p, v, e) {
    if (p.k === 'PAny') return true
    if (p.k === 'PLit') return std.$eq(v, this.x(p.x, e))
    if (p.k === 'PRange') return v != null && (!p.lo || v >= this.x(p.lo, e)) && (!p.hi || v <= this.x(p.hi, e))
    if (p.case) { if (p.case.fields.length ? v?.$ !== p.case.name : v !== p.case.name) return false; p.binds.forEach((b, i) => e.v.set(b.sym, v[p.case.fields[i].name])); return true }
    if (p.bind) { if (v == null) return false; e.v.set(p.bind, v); return true } return false
  }
  arith(op, a, b, ta, tb) {
    const m = t => r(t || {}).k === 'money'; if ('+-*/'.includes(op) && [ta, tb].some(t => r(t || {}).k === 'size')) return std.$sz(op, a, b)
    switch (op) { case '+': return Array.isArray(a) ? [...a, ...b] : a + b; case '-': return a - b; case '*': { const v = a * b; return m(ta) || m(tb) ? Math.round(v) : v } case '/': case 'mod': if (b === 0) throw new Failed('division by zero'); if (op === 'mod') return std.$mod(a, b); return m(ta) && !m(tb) ? Math.round(a / b) : a / b }
  }
  lam(n, e) { if (n.k !== 'Lam') { const f = this.x(n, e); return f } return (...a) => { this.step(); const q = this.sub(e); n.params.forEach((p, i) => q.v.set(p.sym, a[i])); return this.x(n.x, q) } }
  x(n, e) {
    this.step()
    switch (n.k) {
      case 'Num': if (n.coerce === 'money') return std.$money(n.v); if (n.u) { const u = { ms: 1, s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5 }[n.u]; return u ? n.v * u : std.$num(n.v) + (n.u === 'vh' ? 'dvh' : n.u) } return n.v
      case 'Flag': case 'Color': return n.v; case 'None': return null; case 'Kw': return n.v
      case 'Str': return n.parts.map(p => p.text ?? this.show(this.x(p.x, e), p.x.ty)).join('')
      case 'List': return n.items.flatMap(i => i.spread ? this.x(i.spread, e) : [this.x(i, e)])
      case 'Rec': { const o = {}; for (const q of n.fill || []) o[q.name] = q.init ? this.x(q.init, e) : null; for (const i of n.items) if (i.spread) Object.assign(o, this.x(i.spread, e)); else o[i.name] = this.x(i.x, e); return o }
      case 'Id': {
        if (n.field) { const it = this.get(e, n.itsym); if (it === undefined) throw new NotPure('row'); return it[n.name] }
        if (n.theme) return ({ clear: 'transparent', current: 'currentColor', white: '#fff', black: '#000' })[n.name] || `var(--c-${n.name})`
        const s = n.pick || n.sym; if (!s) this.no('unknown name')
        if (s.kind === 'case') return s.c.name
        if (s.kind === 'fn') return (...a) => this.callFn(s.d, a)
        const v = this.get(e, s); if (v !== undefined) return v
        if (s.top && s.kind === 'let') return this.x(s.d.x, null)
        this.no(`"${n.name}" is only known at run time`)
      }
      case 'Mem': { if (n.kall) return n.kall.cases.filter(c => !c.fields.length).map(c => c.name); if (n.kcase) return n.kcase.c.name; const o = this.x(n.o, e); if (o == null) return null; if (n.meth) return this.meth(n, o, []); return o[n.name] ?? null }
      case 'Idx': { return std.$json_get(this.x(n.o, e), this.x(n.i, e)) ?? null }
      case 'Not': return !this.t(this.x(n.x, e)); case 'Neg': return -this.x(n.x, e)
      case 'Bin': {
        if (n.op === 'and') return this.t(this.x(n.a, e)) && this.t(this.x(n.b, e)); if (n.op === 'or') return this.t(this.x(n.a, e)) || this.t(this.x(n.b, e))
        const a = this.x(n.a, e), b = this.x(n.b, e)
        switch (n.op) { case '==': return std.$eq(a, b); case '!=': return !std.$eq(a, b); case '<': return a < b; case '<=': return a <= b; case '>': return a > b; case '>=': return a >= b; case 'in': return std.$has(b, a) }
        return this.arith(n.op, a, b, n.a.ty, n.b.ty)
      }
      case 'Range': { const a = this.x(n.a, e), b = this.x(n.b, e); if (b - a > 1e5) this.no('the range is too large'); return std.$range(a, b) }
      case 'Cond': return this.t(this.x(n.c, e)) ? this.x(n.a, e) : this.x(n.b, e)
      case 'Match': { const a = this.arm(n, e); return a ? this.x(a.a.body, a.e) : null }
      case 'Is': { const v = this.pat(n.pat, this.x(n.a, e), this.sub(e)); return n.neg ? !v : v }
      case 'Or$': return this.x(n.a, e) ?? this.x(n.b, e)
      case 'Try$': try { return this.x(n.x, e) } catch (q) { if (q instanceof Failed) return null; throw q }
      case 'Lam': return this.lam(n, e)
      case 'Query': { const l = this.x(n.src, e), on = f => x => { const q = this.sub(e); q.v.set(this.itOf(n), x); return f(q) }; return std.$q(l, n.where && on(q => this.t(this.x(n.where, q))), n.by.length ? n.by.map(b => [on(q => this.x(b.x, q)), b.desc]) : null, n.limit && this.x(n.limit, e), n.skip && this.x(n.skip, e)) }
      case 'Call': return this.call(n, e)
      case 'Paint': for (const q of [n.ang, n.rad, n.src, ...(n.pos || []), ...n.stops.flatMap(s => [s.c, s.a, s.b])]) if (q) this.x(q, e); return 'paint' // ثابت كله: css.js يكتبه
    }
    this.no('it is not a pure value')
  }
  itOf(n) { let s = null; const w = q => { if (s || !q || typeof q !== 'object') return; if (q.itsym) { s = q.itsym; return } if (q.k === 'Id' && q.sym?.kind === 'it') { s = q.sym; return } for (const k of ['a', 'b', 'c', 'x', 'o', 'i', 'f', 'args', 'parts', 'items']) { const v = q[k]; Array.isArray(v) ? v.forEach(z => w(z?.x && !z.k ? z.x : z)) : w(v) } }; w(n.where); n.by.forEach(b => w(b.x)); return s || {} }
  meth(n, o, a) { const k = n.meth, f = std[`$${k === 'int' ? 'num' : k}_${n.name}`]; if (k === 'kind') return n.name === 'name' ? (o.$ || o) : this.label(o, n.o.ty); if (!f) this.no(`.${n.name} runs at run time`); if (k === 'list' && n.name === 'join') { let t = r(n.o.ty); while (t.k !== 'list') t = r(t.of); return f(o, a[0], x => this.show(x, t.of)) } if (n.name === 'ago') this.no('it depends on the clock'); if (this.fold && ['format', 'percent', 'date', 'clock', 'monthname', 'year', 'month', 'day', 'weekday', 'hour', 'minute', 'startofday'].includes(n.name)) this.no('it depends on the visitor'); return f(o, ...a) }
  label(v, t) { t = r(t); const d = (t.k === 'opt' ? r(t.of) : t).d, c = d.cases.find(c => c.name === (v?.$ || v)); return c?.label?.k === 'Str' ? this.x(c.label, null) : c?.label ? this.no('the label depends on the language') : std.$text_capital(c.raw || c.name) }
  call(n, e) {
    const A = () => n.args.map(a => a.k === 'Lam' ? this.lam(a, e) : this.x(a, e))
    if (n.shape) return Object.fromEntries(n.shape.fields.map((q, i) => [q.name, n.argv[i] ? this.x(n.argv[i], e) : q.init ? this.x(q.init, e) : null]))
    if (n.ccase) { const o = { $: n.ccase.c.name }; n.ccase.c.fields.forEach((f, i) => { o[f.name] = n.argv[i] ? this.x(n.argv[i], e) : null }); return o }
    if (n.fnc) return this.callFn(n.fnc, n.argv.map(a => a ? (a.k === 'Lam' ? this.lam(a, e) : this.x(a, e)) : undefined))
    if (n.std) { if (['uid', 'random', 'wait', 'hash', 'sign', 'same', 'copy', 'download', 'scrollto', 'focus', 'playback', 'seek', 'fullscreen', 'share', 'tween', 'here', 'confirm', 'reload', 'login', 'logout', 'signup', 'said', 'moment', 'ending'].includes(n.std)) this.no(`${n.std} runs at run time`); return std['$' + n.std](...A()) }
    if (n.http || n.ext || n.get || n.cast) this.no('it needs the outside world')
    if (n.mut) { const v = std[`$mut_${n.mk}_${n.mut}`](this.x(n.f.o, e), ...A()); this.assign(n.f.o, v, e); return null }
    if (n.meth) { const o = this.x(n.f.o, e); if (o == null) return null; return this.meth(n.f, o, A()) }
    if (n.prop) return this.x(n.f, e)
    const f = this.x(n.f, e); return f(...A())
  }
  show(v, t) {
    if (v == null) return ''; t = r(t); if (this.fold && ['money', 'time', 'flag', 'kind'].includes((t.k === 'opt' ? r(t.of) : t).k)) this.no('it depends on the visitor'); while (t.k === 'opt' || t.k === 'secret') t = r(t.of)
    switch (t.k) { case 'list': return std.$list_join(v, ', ', x => this.show(x, t.of)); case 'num': case 'int': return std.$num(v); case 'money': return std.$money_format(v); case 'time': return std.$time_date(v); case 'dur': return std.$dur_text(v); case 'flag': return std.$flag(v); case 'kind': return this.label(v, t) }
    return std.$say(v)
  }
}
// expect داخل الدوال: خطأ ترجمة لو المثال غلط
export function runExamples(ck) {
  for (const { d, q } of ck.exprs) {
    const ev = new Evaluator(), dg = d.mod.diag, sp = [q.x.s, q.x.e]
    try {
      if (ev.t(ev.x(q.x, ev.sub(null)))) continue
      const got = q.x.k === 'Bin' && ['==', '!=', '<', '>', '<=', '>='].includes(q.x.op) ? showExpr(ev.x(q.x.a, ev.sub(null)), q.x.a.ty) : 'no'
      dg.err(sp, 'X001', { got })
    } catch (x) { if (x instanceof NotPure) dg.err(sp, 'X002', { why: x.message }); else if (x instanceof Failed) dg.err(sp, 'X001', { got: `failure "${x.message}"` }); else throw x }
  }
}
export function constant(n) { // قيمة ثابتة أو undefined
  if (!n || n.rx || !n.ty) return undefined
  try { return new Evaluator({ max: 5000, fold: true }).x(n, { up: null, v: new Map() }) } catch (e) { if (e instanceof NotPure || e instanceof Failed) return undefined; throw e }
}
export { isNum }
