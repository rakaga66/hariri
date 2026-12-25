// الأنواع والعمليات عليها، وتواقيع المكتبة القياسية
import { bare } from './bare.js'
import { Parser } from './parser.js'
import { lex } from './lexer.js'

export const P = k => ({ k })
export const T = { num: P('num'), int: P('int'), text: P('text'), flag: P('flag'), time: P('time'), dur: P('dur'), money: P('money'), color: P('color'), size: P('size'), none: P('none'), file: P('file'), json: P('json'), unit: P('unit'), err: P('err'), page: P('page'), pen: P('pen') }
export const list = of => ({ k: 'list', of })
export const opt = of => of.k === 'opt' || of.k === 'none' || of.k === 'err' ? of : ({ k: 'opt', of })
export const map = of => ({ k: 'map', of })
export const secret = of => of.k === 'secret' || of.k === 'err' ? of : of.k === 'opt' ? opt(secret(of.of)) : ({ k: 'secret', of }) // سر ممكن ما يكون موجود: وجوده معروف، وقيمته لا
export const rec = f => ({ k: 'rec', f: bare(f) })
// هل فيه سر في أي مكان جوا النوع؟ الصف ما ينحسب: حقوله السرية تنشال لحالها عند الخروج
const inside = (t, seen) => {
  if (seen.has(t.d)) return false; seen.add(t.d)
  return (t.k === 'shape' ? Object.values(t.d.ftypes()) : t.d.cases.flatMap(c => c.fields.map(f => f.ty))).some(x => x && holds(x, seen))
}
export function holds(t, seen = new Set()) {
  t = r(t)
  switch (t.k) { case 'secret': return true; case 'rec': return Object.values(t.f).some(x => holds(x, seen)); case 'shape': case 'kind': return (t.args || []).some(x => holds(x, seen)) || inside(t, seen); case 'fn': return holds(t.ret, seen) }
  return !!t.of && holds(t.of, seen)
}
// فيها ملف؟ في أي مكان منها. الصف يوصل برقمه بس، فما نشوف داخله
// فيه نوع ما انعرف: حرف من دالة عامة، أو قيمة ما أحد كتب نوعها
// قيمة ما ممكن يكون فيها صف: نص أو رقم أو وقت
export const flat = t => { t = r(t); return t.k === 'opt' || t.k === 'secret' ? flat(t.of) : ['text', 'int', 'num', 'flag', 'money', 'time', 'dur', 'size', 'color', 'unit'].includes(t.k) }
// فيها دالة ممكن تنادى؟ في أي مكان منها، والنوع اللي ما انعرف ينحسب منها
export function funs(t, seen = new Set()) {
  t = r(t); if (['fn', 'var', 'tp'].includes(t.k)) return true; if (t.k === 'rec') return Object.values(t.f).some(x => funs(x, seen))
  if (t.k === 'shape' || t.k === 'kind') { if ((t.args || []).some(x => funs(x, seen))) return true; if (seen.has(t.d)) return false; seen.add(t.d); return (t.k === 'shape' ? Object.values(t.d.ftypes()) : t.d.cases.flatMap(c => c.fields.map(f => f.ty))).some(x => x && r(x).k !== 'tp' && funs(x, seen)) }
  return !!t.of && funs(t.of, seen)
}
// دوالنا اللي فيها، ممكن JavaScript يعطيها دوال؟ json ما نعرف وش فيه
export function takes(t, seen = new Set()) {
  t = r(t); if (['var', 'tp', 'json'].includes(t.k)) return true; if (t.k === 'fn') return t.params.some(p => funs(p)) || takes(t.ret, seen); if (t.k === 'rec') return Object.values(t.f).some(x => takes(x, seen))
  return t.k === 'shape' || t.k === 'kind' ? funs(t) : !!t.of && takes(t.of, seen)
}
// دالة ترجّع شي انعطت لمكان يبيها ما ترجّع شي: نوعها الجديد، ومكانها داخل القيمة عشان اللي ترجعه ينرمى وقت التشغيل
export function quiet(want, t) {
  want = r(want); t = r(t); if (want.k === 'opt') want = r(want.of); if (t.k === 'opt') { const q = quiet(want, t.of); return q && { t: opt(q.t), d: q.d } }
  if (want.k === 'fn' && t.k === 'fn') return r(want.ret).k === 'unit' && !['unit', 'err'].includes(r(t.ret).k) ? { t: fnT(t.params, T.unit), d: 1 } : null
  if ((want.k === 'list' || want.k === 'map') && t.k === want.k) { const q = quiet(want.of, t.of); return q && { t: { ...t, of: q.t }, d: [q.d] } }
  if (t.k !== 'rec' || !['rec', 'shape', 'map'].includes(want.k)) return null
  const w = want.k === 'map' ? null : fieldsOf(want), f = {}, d = {}; for (const k in t.f) { const x = w ? w[k] : want.of, q = x && quiet(x, t.f[k]); if (q) { f[k] = q.t; d[k] = q.d } } return Object.keys(d).length ? { t: { ...t, f: bare({ ...t.f, ...f }) }, d } : null
}
export function vague(t) { t = r(t); return t.k === 'var' || t.k === 'tp' || (t.of ? vague(t.of) : false) || (t.args || []).some(vague) || (t.k === 'rec' && Object.values(t.f).some(vague)) }
export function files(t, seen = new Set()) {
  t = r(t); if (t.k === 'file') return true; if (t.k === 'row') return false; if (t.k === 'rec') return Object.values(t.f).some(x => files(x, seen))
  if (t.k === 'shape' || t.k === 'kind') { if (seen.has(t.d)) return false; seen.add(t.d); return (t.args || []).some(x => files(x, seen)) || (t.k === 'shape' ? Object.values(fieldsOf(t)) : t.d.cases.flatMap(c => c.fields.map(f => f.ty))).some(x => files(x, seen)) }
  return !!t.of && files(t.of, seen)
}
// قيمة داخلة على مكان ينسى نوعها (نص، json، سجل التشغيل). لو فيها سر يرجّع لا، ولو نوعها ما انعرف للحين ينختم: ما يقبل سر بعدها
export function seal(t) {
  if (holds(t)) return false
  const w = q => { q = r(q); if (q.k === 'var') q.sealed = true; else if (q.of) w(q.of); else if (q.k === 'rec') Object.values(q.f).forEach(w); else if (q.k === 'fn') w(q.ret); else q.args?.forEach(w) }; w(t); return true
}
// يحط السر على العناصر نفسها عشان القائمة تبقى قائمة
export const veil = t => { t = r(t); return t.k === 'list' || t.k === 'map' || t.k === 'opt' ? { ...t, of: veil(t.of) } : t.k === 'rec' ? rec(Object.fromEntries(Object.entries(t.f).map(([n, x]) => [n, veil(x)]))) : ['unit', 'none', 'fn'].includes(t.k) ? t : secret(t) }
export const fnT = (params, ret) => ({ k: 'fn', params, ret })
let vid = 0
export const tvar = (bound = null) => ({ k: 'var', id: ++vid, ref: null, bound })
export const resetIds = () => { vid = 0; oid = 0 }
export const r = t => { while (t.k === 'var' && t.ref) t = t.ref; return t }

// أصل الصف: أي حقول منه توصل للواجهة. الأصول تتصل ببعضها عند الإسناد
let oid = 0
export class Origin {
  constructor() { this.id = ++oid; this.f = new Set(); this.rel = new Map(); this.to = new Set(); this.all = false }
  child(n) { if (!this.rel.has(n)) this.rel.set(n, new Origin()); return this.rel.get(n) }
}
export const flow = (a, b) => { if (a && b && a !== b) a.to.add(b) }
export function usage(o, seen = new Map()) {
  if (seen.has(o)) return seen.get(o)
  const u = { all: o.all, f: new Set(o.f), rel: {} }; seen.set(o, u)
  const reach = new Set([o]); for (const q of reach) for (const n of q.to) reach.add(n)
  for (const q of reach) { if (q.all) u.all = true; q.f.forEach(x => u.f.add(x)) }
  const names = new Set(); for (const q of reach) for (const n of q.rel.keys()) names.add(n)
  for (const n of [...names].sort()) { const merged = new Origin(); for (const q of reach) if (q.rel.has(n)) merged.to.add(q.rel.get(n)); u.rel[n] = usage(merged, seen) }
  return u
}
// الحقل اللي يمثل الصف في القوائم
export const rowLabel = t => { const fs = t.k === 'row' ? t.st.fmap : t.k === 'rec' ? t.f : t.d.ftypes(); return ['name', 'title', 'label', 'email'].find(q => q in fs) || Object.keys(fs)[0] }
export const row = (st, o = new Origin()) => ({ k: 'row', st, o })
export const eachRow = (t, f, seen = new Set()) => { t = r(t); if (seen.has(t)) return; seen.add(t); if (t.k === 'row') f(t); else if (t.of) eachRow(t.of, f, seen); else if (t.k === 'rec') Object.values(t.f).forEach(x => eachRow(x, f, seen)); else if (t.args) t.args.forEach(x => eachRow(x, f, seen)) }

export function show(t) {
  t = r(t)
  switch (t.k) {
    case 'list': return 'list ' + show(t.of)
    case 'map': return 'map ' + show(t.of)
    case 'secret': return 'secret ' + show(t.of)
    case 'opt': return (['list', 'map', 'fn'].includes(r(t.of).k) ? `(${show(t.of)})` : show(t.of)) + '?'
    case 'rec': return '{' + Object.entries(t.f).map(([n, x]) => n + ' ' + show(x)).join(', ') + '}'
    case 'fn': return 'fn(' + t.params.map(show).join(', ') + ')' + (r(t.ret).k === 'unit' ? '' : ' ' + show(t.ret))
    case 'row': return t.st.name
    case 'shape': case 'kind': return t.d.name + (t.args?.length ? '<' + t.args.map(show).join(', ') + '>' : '')
    case 'var': return t.name || (!t.bound ? 'any' : bounds[t.bound].includes('text') ? 'number or text' : 'number')
    case 'unit': return 'nothing'; case 'dur': return 'duration'; case 'err': return 'unknown'
    case 'text': return t.fmt || 'text'
  }
  return t.k
}
export const isNum = t => ['num', 'int', 'money', 'dur'].includes(r(t).k)
const bounds = { add: ['num', 'int', 'money', 'dur', 'text', 'list'], ord: ['num', 'int', 'money', 'dur', 'text', 'time'], sub: ['num', 'int', 'money', 'dur'], mul: ['num', 'int'], say: ['num', 'int', 'text', 'size', 'color', 'json'] }
// شرطان على نوع واحد: يبقى اللي يحقق الاثنين
export const meet = (a, b) => { if (!a || !b || a === b) return a || b; const k = [...new Set([...a.split('&'), ...b.split('&')])].sort().join('&'); bounds[k] ||= bounds[a].filter(t => bounds[b].includes(t)); return k }
export const okBound = (b, t) => !b || t.k === 'err' || t.k === 'var' || bounds[b].includes(t.k)

export function subst(t, m) {
  t = r(t)
  if (t.k === 'var') return m.get(t) || t
  if (t.k === 'tp') return m.get(t.name) || t
  if (t.of) return { ...t, of: subst(t.of, m) }
  if (t.k === 'rec') return { ...t, f: Object.fromEntries(Object.entries(t.f).map(([n, x]) => [n, subst(x, m)])) }
  if (t.k === 'fn') return { ...t, params: t.params.map(x => subst(x, m)), ret: subst(t.ret, m) }
  if (t.args) return { ...t, args: t.args.map(x => subst(x, m)) }
  return t
}
export const occurs = (v, t) => { t = r(t); return t === v || (t.of ? occurs(v, t.of) : t.k === 'rec' ? Object.values(t.f).some(x => occurs(v, x)) : t.k === 'fn' ? t.params.some(x => occurs(v, x)) || occurs(v, t.ret) : t.args ? t.args.some(x => occurs(v, x)) : false) }

// حقل له قاعدة قراءة لحاله ما ينقرأ إلا من الصف نفسه. لو صار الصف «سجل» ضاعت القاعدة، فما يصير
const hides = (st, n) => !st.rec && !!st.rules?.some(q => q.verbs.includes('read') && q.only.includes(n) && !q.all)
export function rowHides(to, from) { // الحقل اللي منع الإسناد، للرسالة
  to = r(to); from = r(from); if (from.k === 'opt') return rowHides(to, from.of); if (to.k === 'opt') return rowHides(to.of, from); if (to.k === 'list' && from.k === 'list') return rowHides(to.of, from.of)
  if (from.k !== 'row' || (to.k !== 'rec' && to.k !== 'shape')) return null; const f = Object.keys(fieldsOf(to)).find(n => hides(from.st, n)); return f ? { f, st: from.st.name } : null
}
// هل from يقبل الإسناد إلى to؟ يربط المتغيرات ويوصل الأصول
export function assign(to, from) {
  to = r(to); from = r(from)
  if (to === from || to.k === 'err' || from.k === 'err') return true
  if (to.k === 'var') { if (occurs(to, from)) return false; if (from.k === 'var') { from.bound = meet(from.bound, to.bound); from.sealed ||= to.sealed; to.ref = from; return true } if (!okBound(to.bound, from) || (to.sealed && !seal(from))) return false; to.ref = from; return true }
  if (from.k === 'var') { if (to.k === 'opt') return assign(to.of, from); if (from.sealed && to.k === 'secret') return assign(to.of, from); if (!okBound(from.bound, to) || (from.sealed && !seal(to))) return false; from.ref = to; return true }
  if (to.k === 'secret') { const v = from.k === 'secret' ? from.of : from; if (r(to.of).k === 'json') { eachRow(v, x => { x.o.all = true }); return r(v).k !== 'fn' } return assign(to.of, v) }
  if (from.k === 'secret') return false
  if (to.k === 'opt') return from.k === 'none' || assign(to.of, from.k === 'opt' ? from.of : from)
  if (to.k === 'num' && from.k === 'int') return true
  if (to.k === 'size' && (from.k === 'int' || from.k === 'num')) return true
  if (to.k === 'json') { eachRow(from, x => { x.o.all = true }); return from.k !== 'fn' && seal(from) }
  if (to.k === 'rec' || to.k === 'shape') {
    const tf = fieldsOf(to)
    if (from.k === 'row') return false // صف كامل مو سجل: fit في check.js يقصه على الحقول المكتوبة، وداخل قائمة أو دالة ما يصير
    if (from.k === 'shape' && to.k === 'shape') return from.d === to.d && to.args.every((a, i) => assign(a, from.args[i]))
    if (from.k === 'rec' || from.k === 'shape') { const ff = fieldsOf(from); return Object.entries(tf).every(([n, t]) => n in ff ? assign(t, ff[n]) : r(t).k === 'opt') && (to.open || Object.keys(ff).every(n => n in tf)) } // حقل زايد يعني قيمة فيها شي ما يعرفه نوعها، ويمكن يكون سر
    return false
  }
  if (to.k === 'map' && from.k === 'rec') return Object.values(from.f).every(x => assign(to.of, x))
  if (to.k !== from.k) return false
  switch (to.k) {
    case 'list': case 'map': return assign(to.of, from.of)
    case 'row': if (to.st !== from.st) return false; flow(from.o, to.o); return true
    case 'kind': return to.d === from.d && to.args.every((a, i) => assign(a, from.args[i]))
    case 'fn': return to.params.length >= from.params.length && from.params.every((p, i) => assign(p, to.params[i])) && assign(to.ret, from.ret) // دالة ترجّع شي مو «ما ترجّع شي»: القيمة كانت تكمل طريقها بدون نوع. شف quiet
  }
  return true
}
export const fieldsOf = t => { t = r(t); if (t.k === 'rec') return t.f; if (t.k === 'shape') { const m = new Map(t.d.tps.map((n, i) => [n, t.args[i]])); return bare(Object.fromEntries(Object.entries(t.d.ftypes()).map(([n, x]) => [n, subst(x, m)]))) } return bare({}) }
// أصغر نوع يجمع الاثنين
export function join(a, b) {
  a = r(a); b = r(b)
  if (a.k === 'none') return b.k === 'none' ? b : opt(b)
  if (b.k === 'none') return opt(a)
  if (a.k === 'secret' || b.k === 'secret') { const j = join(a.k === 'secret' ? a.of : a, b.k === 'secret' ? b.of : b); return j && secret(j) }
  if (a.k === 'opt' || b.k === 'opt') { const j = join(a.k === 'opt' ? a.of : a, b.k === 'opt' ? b.of : b); return j && opt(j) }
  if (a.k === 'row' && b.k === 'row' && a.st === b.st) { const t = row(a.st); flow(a.o, t.o); flow(b.o, t.o); return t }
  if (a.k === 'list' && b.k === 'list') { const j = join(a.of, b.of); return j && list(j) }
  // سجل فيه json ما ينعرف وش فيه، حتى لو الفرع الثاني معروف
  const mix = (t, o) => o.loose && !t.loose && (t.k === 'rec' || t.k === 'shape') ? { ...t, loose: o.loose } : t
  if (assign(a, b)) return a.lo !== undefined || a.hi !== undefined || a.fmt ? { k: a.k } : mix(a, b)
  if (assign(b, a)) return mix(b, a)
  return null
}

const cache = new Map()
export function sig(s) { // "(text, int?) text" ← نوع دالة، والحروف المفردة متغيرات
  if (!cache.has(s)) {
    const p = new Parser(lex(s, null, 0, s.length, true), { err(sp, c) { throw Error('sig ' + s + ' ' + c) } }, s)
    const params = []; if (p.eat('(')) { while (!p.is(')')) { const t = p.type(); const o = !!p.eat('='); params.push({ t, o }); if (!p.eat(',')) break } p.want(')') }
    cache.set(s, { params, ret: p.isT('eof') ? null : p.type() })
  }
  const vars = {}
  const conv = n => { if (!n) return T.unit; switch (n.t) { case 'list': return list(conv(n.of)); case 'map': return map(conv(n.of)); case 'secret': return secret(conv(n.of)); case 'opt': return opt(conv(n.of)); case 'fn': return fnT(n.params.map(conv), conv(n.ret)); case 'rec': return rec(Object.fromEntries(n.fields.map(f => [f.name, conv(f.type)]))) } if (n.name.length === 1) return vars[n.name] ||= tvar(); if (n.name === 'duration') return T.dur; if (!T[n.name]) throw Error('sig type ' + n.name); return T[n.name] }
  const c = cache.get(s); return { params: c.params.map(p => ({ t: conv(p.t), o: p.o })), ret: conv(c.ret), vars }
}
const S = o => o
export const METHODS = {
  text: S({ length: 'int', upper: 'text', lower: 'text', trim: 'text', empty: 'flag', has: '(text) flag', starts: '(text) flag', ends: '(text) flag', split: '(text) list text', replace: '(text, text) text', slice: '(int, int=) text', lines: 'list text', words: 'list text', repeat: '(int) text', pad: '(int, text=) text', number: 'num?', int: 'int?', reverse: 'text', capital: 'text', slug: 'text', index: '(text) int' }),
  num: S({ round: '(int=) num', floor: 'int', ceil: 'int', abs: 'num', clamp: '(num, num) num', format: 'text', text: 'text', percent: 'text', sqrt: 'num', power: '(num) num' }),
  int: S({ round: '(int=) num', floor: 'int', ceil: 'int', abs: 'int', clamp: '(int, int) int', format: 'text', text: 'text', percent: 'text', pad: '(int) text', sqrt: 'num', power: '(num) num', odd: 'flag', even: 'flag' }),
  money: S({ format: 'text', num: 'num', abs: 'money' }),
  time: S({ ago: 'text', date: 'text', clock: 'text', year: 'int', month: 'int', day: 'int', weekday: 'int', hour: 'int', minute: 'int', iso: 'text', startofday: 'time', monthname: 'text' }),
  dur: S({ seconds: 'num', minutes: 'num', hours: 'num', days: 'num', text: 'text' }),
  list: S({ count: 'int', empty: 'flag', first: 'a?', last: 'a?', map: '(fn(a) b) list b', keep: '(fn(a) flag) list a', drop: '(fn(a) flag) list a', find: '(fn(a) flag) a?', any: '(fn(a) flag) flag', all: '(fn(a) flag) flag', sum: '(fn(a) b=) b', avg: '(fn(a) b=) num', min: '(fn(a) b=) b?', max: '(fn(a) b=) b?', sort: '(fn(a) b=) list a', sortdesc: '(fn(a) b=) list a', join: '(text) text', has: '(a) flag', index: '(a) int', take: '(int) list a', skip: '(int) list a', reverse: 'list a', unique: 'list a', group: '(fn(a) b) list {key b, items list a}', plus: '(a) list a', at: '(int) a?', chunks: '(int) list list a', reduce: '(b, fn(b, a) b) b' }),
  map: S({ get: '(text) a?', has: '(text) flag', keys: 'list text', values: 'list a', count: 'int' }),
  kind: S({ label: 'text', name: 'text' }),
  json: S({ get: '(text) json?', text: 'text?', num: 'num?', list: 'list json' }),
  file: S({ url: 'text', name: 'text', size: 'int', type: 'text' }),
  pen: S({ width: 'num', height: 'num', rect: '(num, num, num, num, color, num=)', circle: '(num, num, num, color)', ring: '(num, num, num, color, num=)', line: '(num, num, num, num, color, num=)', text: '(num, num, text, color, num=)', centered: '(num, num, text, color, num=)', path: '(list list num, color, num=)', area: '(list list num, color)', image: '(text, num, num, num, num)' }),
  flag: S({}), color: S({}), size: S({})
}
export const MUTS = { list: { add: '(a)', remove: '(a)', removeat: '(int)', clear: '', insert: '(int, a)', toggle: '(a)' }, map: { set: '(text, a)', remove: '(text)', clear: '' } }
// fx: ui واجهة، net شبكة، srv خادم، wait غير متزامن
export const FNS = {
  uid: { sig: '() text' }, include: { sig: '(text) text' }, here: { sig: '(text) text' }, random: { sig: '(int, int) int' }, noise: { sig: '(num, num=) num' }, said: { sig: '(text=) list {text text, at duration, until duration}' }, moment: { sig: '(text) duration' }, ending: { sig: '(duration=) duration' }, min: { sig: '(a, a) a' }, max: { sig: '(a, a) a' }, percent: { sig: '(num) size' }, rem: { sig: '(num) size' }, px: { sig: '(num) size' },
  mix: { sig: '(color, color, num) color' }, fade: { sig: '(color, num) color' }, json: { sig: '(a) text' }, parse: { sig: '(text) json?' }, money: { sig: '(num) money' }, map: { sig: '() map a' }, rgb: { sig: '(int, int, int) color' },
  wait: { sig: '(duration)', fx: 'wait' }, hash: { sig: '(secret text) text', fx: 'srv' }, sign: { sig: '(text, secret text) text', fx: 'srv' }, same: { sig: '(secret text, secret text) flag', fx: 'srv' },
  copy: { sig: '(text)', fx: 'ui' }, download: { sig: '(text, text)', fx: 'ui' }, scrollto: { sig: '(text)', fx: 'ui' }, focus: { sig: '(text)', fx: 'ui' }, confirm: { sig: '(text) flag', fx: 'ui' }, reload: { sig: '()', fx: 'ui' },
  sin: { sig: '(num) num' }, cos: { sig: '(num) num' }, atan: { sig: '(num, num) num' }, lerp: { sig: '(num, num, num) num' }, tween: { sig: '(num, duration=) num' },
  playback: { sig: '(text, flag)', fx: 'ui' }, seek: { sig: '(text, duration)', fx: 'ui' }, fullscreen: { sig: '(text)', fx: 'ui' }, share: { sig: '(text, text)', fx: 'ui' },
  login: { sig: '(text, text)', fx: 'auth' }, logout: { sig: '()', fx: 'auth' }, time: { sig: '(int, int, int) time' }
}
export const HTTP = { get: '(text, {headers map secret text}=) {status int, ok flag, text text, json json}', post: '(text, secret json, {headers map secret text}=) {status int, ok flag, text text, json json}' }
bare(METHODS, MUTS, FNS, HTTP, ...Object.values(METHODS), ...Object.values(MUTS))
