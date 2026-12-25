// مولّد الكود: يقسم البرنامج بين العميل والخادم حسب ما استنتجه check.js
import { boxOf } from './check.js'
import { r, usage, METHODS, rowLabel, subst, fieldsOf, show, holds, flat, funs, takes } from './types.js'
import { TAGS, EVENTS, GIVES } from './vocab.js'
import { kids } from './tree.js'
import { isMe, needsMe, fnMe, alts, asked, signed } from './who.js'
import { constant } from './eval.js'
import { Styles, colorVar } from './css.js'
import { mark, finish } from './emit.js'
import { ICONS } from './icons.js'
import * as std from '../runtime/std.js'

const J = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
// أسماء تنولد داخل التعبير: معاملات الدوال الصغيرة وقيم الأنماط
const names = (q, own) => { if (q.k === 'Lam') q.params.forEach(p => own.add(p.sym)); for (const p of q.pats || []) for (const b of [p.bind, ...(p.binds || []).map(z => z.sym)]) if (b) own.add(b) }
// عنوان الصفحة أو الـ api كنمط، بنفس ترميز المتصفح
const where = path => '/^' + path.map(q => typeof q === 'string' ? std.$seg(q).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') : '([^/]+)').join('') + '\\/?$/'
const D$ = d => { const s = J(d); return s.includes('["up",') ? `$knot(${s})` : s }
const PENDO = new Set(['rect', 'circle', 'ring', 'line', 'text', 'centered', 'path', 'area', 'image'])
const AGG = new Set(['count', 'empty', 'sum', 'first', 'any'])
const esc = std.$esc
const BARE = new Set(['image', 'video', 'audio', 'progress', 'embed', 'canvas', 'meter']) // معاملها مو نص ينعرض
const isRem = n => n && n.remote

const NOLV = new Set(['sym', 'ty', 'ctx', 'mod', 'fx', 'view', 'ext', 'fnc', 'st', 'kd', 'case', 'ccase', 'kcase', 'kall', 'd', 'uses', 'ref', 'want', 'fmap'])
// مجموعة تقول للمولّد مين اللي أضاف: الصفحة نفسها، أو دالة تستخدمها. منها نعرف وش يحتاج ملف الزائر بالضبط
class Used extends Set { constructor(g) { super(); this.g = g } add(d) { this.g?.taker?.add(d); return super.add(d) } }
export class Gen {
  constructor(ck, mods, opts) { this.ck = ck; this.mods = mods; mods.forEach((m, i) => { m.idx = i }); this.opts = opts; this.css = new Styles(ck); this.queries = []; this.muts = []; this.side = 'client'; this.pre = null; this.lam = 0; this.hoist = 0; this.taker = null; this.own = new Map(); this.kindsUsed = new Used(this); this.used = { fns: new Used(this), views: new Used(this), tops: new Used(this), ext: new Used(this) }; this.srv = { used: { fns: new Set(), views: new Set(), tops: new Set(), ext: new Set() }, kindsUsed: new Set() } } // srv: اللي تحتاجه الاستعلامات. مكتوبة في الواجهة، وتشتغل في الخادم
  m(n) { return n && n.s !== undefined && this.mod ? mark(this.mod, n) : '' }
  err(n, code, x) { this.mod.diag.err([n.s, n.e], code, x) }
  un(t) { t = r(t); if (t.k === 'secret') t = r(t.of); if (t.k === 'opt') t = r(t.of); return t.k === 'secret' ? r(t.of) : t } // secret flag? تنكتب بأي ترتيب
  // صف ناقص ما يساوي صف ناقص، إلا لو الاثنين مكتوبة بـ ?. وحساب ناقص ما يساوي حساب ناقص أبدًا: الزائر ما هو صاحب شي ما له صاحب، ولا شي مستور عنه
  nil(n) { // النوع اللي كتبه صاحب المخزن: حقل له قاعدة قراءة يصير اختياري عند المترجم، وهو في الأصل موجود دايم
    const of = n.field ? this.rowSt(n) : n.k === 'Mem' && !n.meth && !n.safe && this.un(n.o.ty).k === 'row' && !this.isOpt(n.o.ty) ? this.un(n.o.ty).st : null, t = r(of && !of.rec && of.fmap[n.name] ? of.fmap[n.name].ty : n.ty)
    return this.isOpt(t.k === 'secret' ? t.of : t)
  }
  who(q) { const t = q.k === 'Mem' && !q.meth && q.name === 'id' ? this.un(q.o.ty) : this.un(q.ty); return t.k === 'row' && !!t.st && t.st === this.ck.user } // حساب، أو رقمه
  lone(q) { return q.k !== 'None' && (this.who(q) || !this.nil(q)) } // ما يلقى none في قائمة
  // رقم الصف للمقارنة: علاقة لها قاعدة قراءة ما تسمح لهذا الشخص ما تساوي شي، حتى صف ناقص
  idIs(n) { if (this.side === 'server' && (n.k === 'Mem' || n.field) && !n.meth && !this.pmap?.has(n)) { const st = n.field ? this.rowSt(n) : this.un(n.o.ty).st; if (st && !st.rec && this.hid(st, n.name)) return `$db.same(${this.C},${n.field ? 'it' : this.x(n.o)},"${n.name}")` } return this.idOf(n) }
  sure(n) { return this.who(n.a) || this.who(n.b) || ([n.a, n.b].some(q => this.un(q.ty).k === 'row') && (!this.nil(n.a) || !this.nil(n.b))) }
  rowsIn(l) { return l.k === 'List' && l.items.length && l.items.every(q => !q.spread && (q.k === 'None' || this.un(q.ty).k === 'row')) }
  ids(l) { return this.rowsIn(l) ? `[${l.items.map(q => this.idIs(q)).join(',')}]` : this.x(l) } // قائمة مكتوبة في مكانها: بأرقام صفوفها، مثل ==
  idVal(q) { return this.un(q.ty).k === 'row' || q.k === 'None' ? this.idIs(q) : this.x(q) }
  isOpt(t) { t = r(t); return t.k === 'opt' || t.k === 'none' || t.k === 'json' || t.k === 'var' }
  // صاحب الطلب. قيمة أعلى الملف ما لها طلب. usedC: عشان نتأكد إن الدالة اللي تستخدمه يوصلها
  get C() { if (this.top) return 'null'; this.usedC = true; return '$c' }
  with(o, f) { const s = {}; for (const k in o) { s[k] = this[k]; this[k] = o[k] } try { return f() } finally { Object.assign(this, s) } }

  // ─── وصف الأنواع للشبكة ───
  // نوع يحتوي نفسه (شجرة، تعليق عليه ردود) يشير لمكانه بـ ['up', رقم]، و$knot يوصلها وقت التشغيل
  desc(t, proj) {
    t = r(t); if (t.k !== 'kind' && t.k !== 'shape' && t.k !== 'rec') return this.desc_(t, proj)
    const up = this.ups ||= [], i = t.k === 'rec' ? -1 : up.findIndex(q => q && q.d === t.d && q.proj === !!proj && (q.args || []).every((a, j) => show(a) === show(t.args[j]))); if (i >= 0) return ['up', i]
    up.push(t.k === 'rec' ? null : { d: t.d, args: t.args, proj: !!proj }); try { return this.desc_(t, proj) } finally { up.pop() }
  }
  desc_(t, proj) {
    switch (t.k) {
      case 'opt': return ['opt', this.desc(t.of, proj)]; case 'secret': return proj ? ['never'] : this.desc(t.of, proj); case 'list': return ['list', this.desc(t.of, proj), t.lo ?? null, t.hi ?? null]; case 'map': return ['map', this.desc(t.of, proj)]
      case 'rec': return ['rec', Object.fromEntries(Object.entries(t.f).map(([k, x]) => [k, this.desc(x, proj)]))]
      case 'shape': return ['rec', Object.fromEntries(Object.entries(fieldsOf(t)).map(([k, x]) => [k, this.desc(x, proj)]))]
      case 'row': return proj ? ['row', t.st.name, this.proj(t)] : ['row', t.st.name]
      case 'kind': return ['kind', Object.fromEntries(t.d.cases.map(c => [c.name, c.fields.length ? Object.fromEntries(c.fields.map(f => [f.name, this.desc(subst(f.ty, new Map(t.d.tps.map((p, i) => [p, t.args[i]]))), proj)])) : 0]))]
      case 'text': return ['text', t.lo ?? null, t.hi ?? null, t.fmt ?? null]; case 'num': case 'int': case 'money': return [t.k, t.lo !== undefined ? (t.k === 'money' ? std.$money(t.lo) : t.lo) : null, t.hi !== undefined ? (t.k === 'money' ? std.$money(t.hi) : t.hi) : null]
      case 'file': return ['file', t.media || null]; case 'var': case 'tp': case 'err': return ['json']
    }
    return [t.k]
  }
  // الحقول اللي تحتاجها الواجهة فعلًا، والباقي ما يطلع من الخادم
  proj(t) {
    const go = (st, u, d) => { const o = {}; for (const f of st.fields) { if (holds(f.ty)) continue; const b = this.un(f.ty); if (!(u.all || (this.full && !d) || u.f.has(f.name) || u.rel[f.name])) continue; if (b.k === 'row') o[f.name] = [b.st.name, u.rel[f.name] && d < 5 ? go(b.st, { ...u.rel[f.name], all: false }, d + 1) : {}]; else o[f.name] = 1 } return o }
    return go(t.st, usage(t.o), 0)
  }

  // ─── استخراج الاستعلامات ───
  // هل هذا التعبير سلسلة على مخزن؟ يرجّع {st, q, agg}
  // حقل عليه قاعدة قراءة خاصة: ينقرأ عن طريق $db.get1 بس، حتى داخل where و by
  hid(st, name) { return !st.rec && !this.trusted && st.rules.some(q => q.verbs.includes('read') && q.only.includes(name)) }
  // حقل سري: ما هو في الصف أصلًا، ينقرأ من المخزن لحظة ما ينكتب اسمه
  vault(st, name) { return !st.rec && name !== 'id' && !!st.fmap[name] && holds(st.fmap[name].ty) }
  open(st) { return st.rec || this.trusted || st.rules.some(q => q.verbs.includes('read') && !q.only.length && q.all === true) }
  chain(n) {
    if (n.get) return { st: n.get, get: n.args[0] }
    if (n.k === 'Id' && n.sym?.kind === 'store' && !n.field) return { st: n.sym.d }
    if (n.k === 'Query') { const c = this.chain(n.src); if (!c || c.get || c.agg) return null; if (c.q && (c.q.limit || c.q.skip)) return null; return { st: c.st, q: c.q ? { where: c.q.where && n.where ? { k: 'Bin', op: 'and', a: c.q.where, b: n.where, s: n.s, e: n.e, ty: { k: 'flag' } } : c.q.where || n.where, by: n.by.length ? n.by : c.q.by, limit: n.limit, skip: n.skip } : n } }
    const mem = n.k === 'Mem' ? n : n.k === 'Call' && n.meth && n.f.k === 'Mem' ? n.f : null
    if (mem && mem.meth === 'list' && AGG.has(mem.name)) { const c = this.chain(mem.o); if (!c || c.get || c.agg) return null; const a = n.k === 'Call' ? n.args[0] : null; if (mem.name === 'any') { if (!a) return null; return null } if (mem.name === 'sum' && !(a && a.k === 'Lam' && a.x.k === 'Mem' && a.x.o.k === 'Id' && a.x.o.name === a.params[0].name)) return null; return { ...c, agg: mem.name, sel: a?.x?.name } }
    return null
  }
  closed(n) { // ما يعتمد على الصف ولا على الخادم؟
    let ok = true; const own = new Set()
    const w = q => { if (!ok || !q || typeof q !== 'object') return; names(q, own); if (q.field || q.get || (q.k === 'Id' && (['it', 'me', 'store', 'secret'].includes(q.sym?.kind) || (this.lamSyms?.has(q.sym) && !own.has(q.sym)))) || q.std === 'hash') { ok = false; return } kids(q).forEach(w) }
    w(n); return ok
  }
  deps(c, node) { const s = new Set([c.st.name]); const walkP = p => { for (const v of Object.values(p)) if (Array.isArray(v)) { s.add(v[0]); walkP(v[1]) } }; const w = q => { if (q.k === 'Id' && q.sym?.kind === 'store') s.add(q.sym.d.name); if (q.get) s.add(q.get.name); if (q.k === 'Id' && q.sym?.kind === 'me') s.add(this.ck.user.name); const b = q.ty && this.un(q.ty); if (q.k === 'Mem' && b?.k === 'row') s.add(b.st.name); kids(q).forEach(w) }; w(node); const seen = new Set(); const rules = st => { if (seen.has(st)) return; seen.add(st); const z = this.ck.stores.find(x => x.name === st); z.rules.filter(x => x.verbs.includes('read') && x.cond).forEach(x => w(x.cond)) }; for (const x of s) rules(x); return { s, walkP } }
  // استعلام من الواجهة: ينكتب على الخادم، والعميل ياخذ رقمه ومعاملاته
  clientQuery(n) {
    if (n.qid) return n.qid; const c = this.chain(n), params = [], map = new Map()
    const o = this.lamSyms, own = new Set(o), all = q => { names(q, own); kids(q).forEach(all) }; for (const q of [c.get, c.q?.where, ...(c.q?.by || []).map(b => b.x)]) if (q) all(q); this.lamSyms = own // معامل دالة صغيرة أو قيمة نمط داخل الشرط: ما لها وجود برّاه
    const scan = q => { if (!q || typeof q !== 'object') return; if (q.k && q.ty && q.k !== 'Lam' && !['meth', 'fn'].includes(r(q.ty).k) && this.closed(q) && constant(q) === undefined) { map.set(q, params.length); params.push(q); return } kids(q).forEach(scan) }
    if (c.get) scan(c.get); if (c.q) { scan(c.q.where); c.q.by.forEach(b => scan(b.x)); scan(c.q.limit); scan(c.q.skip) } this.lamSyms = o
    const id = 'q' + (this.queries.length + 1), Q = { id, n }; this.queries.push(Q); n.qid = Q
    Q.args = params; const ty = r(n.ty), { s, walkP } = this.deps(c, n); const rowT = c.agg && c.agg !== 'first' ? null : ty.k === 'list' ? r(ty.of) : this.un(ty); Q.proj = rowT?.k === 'row' ? this.proj(rowT) : null; if (Q.proj) walkP(Q.proj)
    Q.code = this.with({ side: 'server', pmap: map, pre: null, mode: 'act', ...this.srv }, () => this.plan(c)); Q.descs = params.map(p => { const d = this.desc(p.ty); return this.soft(p) && d[0] !== 'opt' ? ['opt', d] : d }); Q.stores = [...s].sort(); Q.kind = c.get ? 'get' : c.agg || 'list'; Q.st = c.st.name
    return Q
  }
  small(f) { return this.with({ lam: this.lam + 1 }, f) } // where و by تجاوب فورًا لكل صف، مثل الدالة الصغيرة
  plan(c) {
    if (c.get) return `{st:${J(c.st.name)},get:${this.x(c.get)}}`
    const q = c.q, o = [`st:${J(c.st.name)}`]
    if (q?.where) o.push(...this.small(() => this.pred(q.where)))
    if (q?.by?.length) { o.push(`by:[${q.by.map(b => `[it=>${this.small(() => this.x(b.x))},${b.desc ? 1 : 0}]`).join(',')}]`); const s = q.by.map(b => [this.sql(b.x), b.desc, b.x.k === 'Bin' && this.un(b.x.ty).k === 'flag']); if (s.every(([z]) => z && !z.b.length)) o.push(`so:${J(s.map(([z, d, f]) => (f ? `IFNULL(${z.s},0)` : z.s) + (d ? ' DESC' : '')).join(','))}`) }
    if (q?.limit) o.push(`lim:${this.x(q.limit)}`); if (q?.skip) o.push(`skip:${this.x(q.skip)}`); if (c.agg) o.push(`agg:${J(c.agg)}`); if (c.sel) o.push(`sel:${J(c.sel)}`)
    return `{${o.join(',')}}`
  }
  // الشرط بنسختين: دالة JS، وSQL للأجزاء اللي تنترجم
  pred(w) {
    const parts = [], conj = n => n.k === 'Bin' && n.op === 'and' ? (conj(n.a), conj(n.b)) : parts.push(n); conj(w)
    const s = parts.map(p => [p, this.sqlc(p)]), ok = s.filter(x => x[1]), rest = s.filter(x => !x[1]).map(x => x[0]), o = [`w:it=>${this.cond(w)}`]
    if (ok.length) o.push(`sw:${J(ok.map(x => x[1].s).join(' AND '))}`, `sb:[${ok.flatMap(x => x[1].b).join(',')}]`)
    if (rest.length) o.push(`rw:it=>${rest.map(p => rest.length > 1 ? `(${this.cond(p)})` : this.cond(p)).join('&&')}`); return o // الأقواس: جزء فيه or ما يبلع اللي بعده
  }
  sqlc(n) { const t = this.un(n.ty || { k: 'flag' }); if (n.k !== 'Not' && t.k !== 'flag') { const a = this.sql(n); return a && { s: `(${a.s} IS NOT NULL)`, b: a.b } } const a = this.sql(n); return a && (/^\((?!SELECT)|^NOT/.test(a.s) ? a : { s: `(${a.s} IS 1)`, b: a.b }) } // flag? فيها none: ما هي yes، و not عليها yes
  hasIt(n) { return !!(n.field || (n.k === 'Id' && n.sym?.kind === 'it')) || kids(n).some(q => this.hasIt(q)) }
  sql(n) { const at = (st, s) => s && `"${st.name}".${s}`
    if (!this.hasIt(n)) { const id = this.un(n.ty || {}).k === 'row'; if (['list', 'rec', 'shape', 'map'].includes(this.un(n.ty || {}).k)) return null; return { s: '?', b: [`$b(${id ? this.idIs(n) : this.may(n)})`] } }
    const val = q => { const a = this.sql(q); return a && q.k === 'Bin' && this.un(q.ty).k === 'flag' ? { s: `IFNULL(${a.s},0)`, b: a.b } : a } // نعم أو لا جوا غيرها: لو طلعت NULL يختلف الجواب عن الذاكرة
    const col = (st, name) => name === 'id' ? '"id"' : this.hid(st, name) ? null : ['text', 'num', 'int', 'flag', 'time', 'dur', 'money', 'row'].includes(this.un(st.fmap[name].ty).k) || (this.un(st.fmap[name].ty).k === 'kind' && !this.un(st.fmap[name].ty).d.cases.some(c => c.fields.length)) ? `"${name}"` : null
    if (n.k === 'Id' && n.field) { const s = at(this.rowSt(n), col(this.rowSt(n), n.name)); return s && { s, b: [] } }
    if (n.k === 'Id') return { s: at(this.un(n.ty).st, '"id"'), b: [] }
    if (n.k === 'Mem' && !n.meth) { const ot = this.un(n.o.ty); if (ot.k !== 'row') return null; if (n.o.k === 'Id' && n.o.sym?.kind === 'it') { const s = at(ot.st, col(ot.st, n.name)); return s && { s, b: [] } } const o = this.sql(n.o), s = col(ot.st, n.name); if (!o || !s) return null; if (n.name === 'id') return o; if (!this.open(ot.st)) return null; return { s: `(SELECT _r.${s} FROM "${ot.st.name}" _r WHERE _r."id"=${o.s})`, b: o.b } }
    if (n.k === 'Not') { const a = this.sqlc(n.x); return a && { s: `(NOT IFNULL(${a.s},0))`, b: a.b } }
    if (n.k === 'Call' && n.meth && n.f.meth === 'text' && ['has', 'starts', 'ends'].includes(n.f.name)) { const a = this.sql(n.f.o), b = this.sql(n.args[0]); return a && b && { s: `(h_${n.f.name}(${a.s},${b.s})=1)`, b: [...a.b, ...b.b] } }
    if (n.k === 'Bin') {
      if (n.op === 'and' || n.op === 'or') { const a = this.sqlc(n.a), b = this.sqlc(n.b); return a && b && { s: `(${a.s} ${n.op.toUpperCase()} ${b.s})`, b: [...a.b, ...b.b] } }
      if (n.op === 'in') { const a = val(n.a); if (!a || this.hasIt(n.b) || r(n.b.ty).k !== 'list') return null; const id = this.un(r(n.b.ty).of).k === 'row'; if (id && !this.lone(n.a)) return null; return { s: `(${a.s} IN (SELECT value FROM json_each(?)))`, b: [...a.b, `JSON.stringify(${this.ids(n.b)}${id && !this.rowsIn(n.b) ? '.map(x=>x?.id)' : ''})`] } }
      if (n.b.k === 'None' || n.a.k === 'None') { const a = this.sql(n.b.k === 'None' ? n.a : n.b); return a && { s: `(${a.s} IS ${n.op === '==' ? '' : 'NOT '}NULL)`, b: a.b } }
      const a = val(n.a), b = val(n.b), op = { '==': 'IS', '!=': 'IS NOT', '<': '<', '<=': '<=', '>': '>', '>=': '>=', '+': '+', '-': '-', '*': '*' }[n.op]; if (!a || !b || !op) return null
      if (['+', '*', '/'].includes(n.op) && this.un(n.a.ty).k === 'text') return null
      if (n.op === '!=' && this.sure(n)) return { s: `((${a.s} = ${b.s}) IS NOT 1)`, b: [...a.b, ...b.b] }
      const eq = n.op === '==' && (this.sure(n) || ((n.a.field || n.b.field) && ![n.a, n.b].some(z => this.nil(z)))); return { s: `(${a.s} ${eq ? '=' : op} ${b.s})`, b: [...a.b, ...b.b] }
    }
    return null
  }
  rowSt(n) { return r(n.itsym.type).st }
  idOf(n) { // رقم الصف بدون تحميله
    if (this.side === 'server' && (n.k === 'Mem' || n.field) && !n.meth && !this.pmap?.has(n)) { const ot = n.field ? this.rowSt(n) : this.un(n.o.ty); if (n.field && !ot.rec && !this.hid(ot, n.name) && !this.vault(ot, n.name)) return `it.${n.name}`; if (ot.k === 'row' && !this.hid(ot.st, n.name) && !this.vault(ot.st, n.name)) return `${this.x(n.o)}?.${n.name}` }
    if (this.side === 'server' && (n.k === 'Mem' || n.field) && !n.meth && !this.pmap?.has(n)) { const ot = n.field ? this.rowSt(n) : this.un(n.o.ty).st; if (ot && this.vault(ot, n.name)) return `$db.lock(${this.C},${n.field ? 'it' : this.x(n.o)},"${n.name}")` } // علاقة سرية: رقمها، حتى لو ما يشوف الشخص الصف اللي وراها
    if (n.k === 'None') return 'null'
    return `${this.x(n)}?.id`
  }

  // ─── التعابير ───
  cond(n) { let t = r(n.ty || {}); if (t.k === 'secret') t = r(t.of); if (n.k === 'Bin' && (n.op === 'and' || n.op === 'or')) { const o = n.op === 'and' ? '&&' : '||', s = q => q.k === 'Bin' && ['and', 'or'].includes(q.op) && q.op !== n.op ? `(${this.cond(q)})` : this.cond(q); return `${s(n.a)}${o}${s(n.b)}` } if (n.k === 'Not') return `!(${this.cond(n.x)})`; if (t.k === 'opt' && this.un(t).k === 'flag') return `(${this.x(n)})===true`; return t.k === 'opt' || t.k === 'none' || t.k === 'var' ? `(${this.x(n)})!=null` : this.x(n) }
  show(n) { // نص للعرض
    return this.say(n.ty, this.text(n))
  }
  // شكل القيمة حسب نوعها، نفسه وحدها وداخل قائمة
  say(ty, v) {
    const t = r(ty), q = this.un(t), op = this.isOpt(t)
    switch (q.k) {
      case 'text': case 'size': case 'color': return op ? `$s(${v})` : v; case 'int': case 'num': return /^-?\d+$/.test(v) ? J(v) : `$num(${v})`; case 'money': return `$money_format(${v})`; case 'time': return `$time_date(${v})`; case 'dur': return `$dur_text(${v})`; case 'flag': return `$flag(${v})`
      case 'kind': return `$label(${this.kd(q.d)},${v})`; case 'list': return `$list_join(${v},", "${this.each(q)})`
    }
    return `$say(${v})`
  }
  each(l) { const k = this.un(l.of).k; return ['text', 'int', 'num', 'size', 'color', 'json', 'var'].includes(k) ? '' : `,x=>${this.say(l.of, 'x')}` }
  kd(d) { this.kindsUsed.add(d); return 'K$' + d.sym.js }
  tail(n) { // يحط أقواس لو التعبير مركب
    const s = this.x(n); return /^[\w$.\u0002\u0003:]+$/.test(s) || /^"[^"\\]*"$/.test(s) || ['Call', 'Mem', 'Idx', 'Id', 'List', 'Str'].includes(n.k) && !/^(await|\u0002[\d:]+\u0003await)/.test(s) && !/[?&|]/.test(s.replace(/\?\./g, '').replace(/"[^"]*"|\([^()]*\)/g, '')) ? s : `(${s})`
  }
  x(n) { const s = this.x1(n); return n.hush && this.side === 'server' ? `$hush(${s},${J(n.hush)})` : s }
  // اللي يرجع من JavaScript: الدوال اللي فيه ما تستلم صف كامل
  js(d, s) { return flat(d.rt) ? s : `$js(${this.C},${s},${funs(d.rt) ? 1 : 0})` }
  x1(n) {
    if (n.as) return n.as
    if (this.side === 'server' && this.pmap?.has(n)) return `$p[${this.pmap.get(n)}]`
    if (!n.cvd && !this.opts.late && ['Bin', 'Neg', 'Call', 'Cond', 'Str', 'Num', 'Mem', 'Not'].includes(n.k) && !n.remote) { n.cvd = 1; const v = constant(n); if (v === null || ['number', 'string', 'boolean'].includes(typeof v)) n.cv = { v } }
    if (n.cv) return typeof n.cv.v === 'number' && n.cv.v < 0 ? `(${n.cv.v})` : J(n.cv.v)
    if (this.side === 'client' && ['Id', 'Query', 'Mem', 'Call'].includes(n.k)) { const c = this.chain(n); if (c) return this.remoteQ(n) }
    return this.x_(n)
  }
  // قيمة تعتمد على شرط من داخل where: تنحسب قبل الاستعلام، فلو كانت none ترجع none بدل ما تنكسر
  soft(n) { let f = false; const w = q => { if (f || !q || typeof q !== 'object') return; if (q.nar) { f = true; return } kids(q).forEach(w) }; w(n); return f }
  may(n) { const c = this.x(n); return n.k === 'Id' || !this.soft(n) || c.includes('await ') ? c : `$maybe(()=>${c[0] === '{' ? `(${c})` : c})` }
  remoteQ(n) {
    if (this.lam) { this.err(n, 'Q001', {}); return 'null' }
    const q = this.clientQuery(n), a = `[${q.args.map(p => this.may(p)).join(',')}]`
    if (this.mode === 'act') { this.async = true; return `(await $ask("${q.id}",${a}))` }
    const v = '$q' + ++this.hoist; this.live(); this.pre.push({ v, c: `const ${v}=$live("${q.id}",()=>${a},${{ get: 'null', first: 'null', count: '0', sum: '0', empty: 'true' }[q.kind] || '[]'},${J(q.st)});` }); return v + '()'
  }
  live() { if (this.unit) this.unit.live = true }
  mine(d, f) { let s = this.own.get(d); if (!s) this.own.set(d, s = new Set()); return this.with({ taker: s }, f) }
  // هل القيمة تتغير فعلًا بعد وصول الصفحة؟ معامل view لوحده ما يكفي: يعتمد على اللي انرسل له
  lv(n) {
    if (!n || typeof n !== 'object') return false; if (Array.isArray(n)) return n.some(x => this.lv(x))
    if (n.k === 'Id') { const s = n.sym; if (!s) return !!n.rx; if (s.kind === 'vparam') return !!s.bind; if (s.kind === 'builtin') return s.js !== 'route' && s.js !== 'lang'; if (['me', 'var', 'store'].includes(s.kind)) return true; if (s.lx !== undefined) return s.lx; if (s.top && s.d?.x) { s.lx = false; return s.lx = this.lv(s.d.x) } return !!(s.reactive || s.rxv) }
    if (n.k === 'Lam') return false; if (n.remote || n.get || (n.fnc && (n.fnc.usesMe || n.fnc.place !== 'any'))) return true
    for (const k in n) if (!NOLV.has(k) && n[k] && typeof n[k] === 'object' && this.lv(n[k])) return true
    return false
  }
  x_(n) {
    const S = this.side === 'server'
    switch (n.k) {
      case 'Num': case 'Flag': case 'Color': { const v = constant(n); return J(v) } case 'None': return 'null'; case 'Kw': return J(n.v)
      case 'Str': { if (!n.parts.length) return '""'; const p = n.parts.map(q => q.x ? `\${${this.show(q.x)}}` : q.text.replace(/[`\\]|\$\{/g, '\\$&')); return n.parts.length === 1 && n.parts[0].x ? this.show(n.parts[0].x) : '`' + p.join('') + '`' }
      case 'Path': { return n.parts.every(p => !p.x) ? J(n.parts.map(p => p.text).join('')) : '`' + n.parts.map(q => q.x ? `\${$enc(${this.un(q.x.ty).k === 'row' ? this.idOf(q.x) : this.x(q.x)})}` : q.text.replace(/[`\\]|\$\{/g, '\\$&')).join('') + '`' }
      case 'Lang': return `$tr({${Object.entries(n.langs).map(([l, s]) => `${l}:${s.parts.some(p => p.x) ? '()=>' : ''}${this.x(s)}`).join(',')}})`
      case 'List': return `[${n.items.map(i => i.spread ? '...' + this.x(i.spread) : this.x(i)).join(',')}]`
      case 'Rec': return `({${(n.fill || []).map(q => `${J(q.name)}:${q.init ? this.x(q.init) : 'null'},`).join('')}${n.items.map(i => i.spread ? '...' + this.spread(i) : `${J(i.name)}:${this.x(i.x)}`).join(',')}})`
      case 'Id': return this.id(n)
      case 'Mem': return this.mem(n)
      case 'Idx': { const k = this.un(n.o.ty).k; if (k !== 'list') { const o = this.x(n.o); return `$json_get(${k !== 'map' && this.side === 'server' ? `$open(${this.C},${o})` : o},${this.x(n.i)})` } // map وjson: مفتاح موجود فعلًا، مو شي ورثه الكائن من JavaScript
        return `(${this.tail(n.o)}${this.isOpt(n.o.ty) ? '?.' : ''}[${this.x(n.i)}]??null)` }
      case 'Not': return '!' + (['Id', 'Mem', 'Call'].includes(n.x.k) && r(n.x.ty).k === 'flag' ? this.tail(n.x) : `(${this.cond(n.x)})`)
      case 'Neg': return `-${this.tail(n.x)}`
      case 'Bin': return this.bin(n)
      case 'Range': return `$range(${this.x(n.a)},${this.x(n.b)})`
      case 'Cond': return `(${this.cond(n.c)}?${this.x(n.a)}:${this.x(n.b)})`
      case 'Match': { const v = '$m' + ++this.hoist; this.lam++; const s = `((${v})=>{${n.arms.map(a => this.armx(a, v, () => `return ${this.x(a.body)}`)).join('')}return null})(`; this.lam--; return s + `${this.x(n.x)})` }
      case 'Is': { const v = '$m' + ++this.hoist; return `(${n.neg ? '!' : ''}((${v})=>${this.pat(n.pat, v).c})(${this.x(n.a)}))` }
      case 'Or$': return n.b.k === 'Lam' ? `(${this.x(n.a)}??(${this.x(n.b)}))` : `(${this.x(n.a)}??${this.x(n.b)})`
      case 'Try$': { const s = this.x(n.x); if (S && !this.waits(n.x) && !this.top) return `$db.try(${this.C},()=>${s[0] === '{' ? `(${s})` : s})`; return this.waits(n.x) || /await /.test(s) ? `(await (async()=>{try{return ${s}}catch{return null}})())` : `$try(()=>${s})` }
      case 'Lam': return this.lamb(n)
      case 'Cut': { const f = v => S ? `$spread(${this.C},${v},${J(n.fs)})` : `$of(${v},${J(n.fs)})`; return n.o ? `($v=>$v==null?null:${f('$v')})(${this.x(n.x)})` : f(this.x(n.x)) }
      case 'Query': {
        if (S) { const c = this.chain(n); if (c) return `$db.find(${this.C},${this.plan(c)})` }
        const w = n.where, on = s => `it=>${s}`; this.lam++; const o = `$q(${this.x(n.src)},${w ? on(this.cond(w)) : 'null'}${n.by.length || n.limit || n.skip ? ',' + (n.by.length ? `[${n.by.map(b => `[${on(this.x(b.x))},${b.desc ? 1 : 0}]`).join(',')}]` : 'null') : ''}`; this.lam--; return o + `${n.limit || n.skip ? ',' + (n.limit ? this.x(n.limit) : 'null') : ''}${n.skip ? ',' + this.x(n.skip) : ''})`
      }
      case 'Add': return this.addx(n)
      case 'Call': return this.call(n)
      case 'Visit': return `(await $t.visit(${this.C},${this.x(n.path)}))`
    }
    throw Error('gen ' + n.k)
  }
  // صف ينفرد داخل سجل: حقوله المعروفة بس، بدون كلمة السر وبدون اللي ما يحق للشخص يقراه
  spread(i) { const x = this.x(i.spread); return !i.pick ? x : this.side === 'server' && this.un(i.spread.ty).k === 'row' ? `$spread(${this.C},${x},${J(i.pick)})` : `$of(${x},${J(i.pick)})` }
  // قيمة تطلع كاملة كنص
  text(n, js) { const x = this.x(n); return this.side === 'server' && n.whole ? `$plain(${this.C},${x}${js ? takes(js) || takes(n.ty) ? ',3' : ',2' : ''})` : x }
  lamb(n) {
    if (n.given && !n.given.sym?.drawn && !n.given.sym?.sync) return this.with({ mode: 'act', lam: 0, pre: [], async: false }, () => `async(${n.params.map(p => p.sym?.js || p.name).join(',')})=>(${this.x(n.x)})`)
    this.lam++; const o = this.lamSyms; this.lamSyms = new Set([...(o || []), ...n.params.map(p => p.sym)]); const s = `(${n.params.map(p => p.sym?.js || p.name).join(',')})=>${n.truthy ? this.cond(n.x) : this.x(n.x).replace(/^\{/, '({')}`; this.lamSyms = o; this.lam--; return s }
  id(n) {
    const S = this.side === 'server', k = this.m(n)
    if (n.field) return k + (n.itsym && this.un(n.ty).k === 'row' && S && !this.rowSt(n).rec ? `$db.rel(${this.C},it,"${n.name}")` : S && this.vault(this.rowSt(n), n.name) ? `$db.lock(${this.C},it,"${n.name}")` : S && this.hid(this.rowSt(n), n.name) ? `$db.get1(${this.C},it,"${n.name}")` : `it.${n.name}`)
    if (n.theme) return J(colorVar(n.name))
    const s = n.pick || n.sym; if (!s) return 'null'
    switch (s.kind) {
      case 'me': return S ? this.C + '.me' : '$me()'; case 'case': return J(s.c.name)
      case 'builtin': if (S && (s.js === 'dark' || s.js === 'route')) { this.err(n, 'S002', {}); return 'null' } return s.js === 'lang' ? (S ? '$env.lang' : '$lang()') : s.js === 'dark' ? '$dark()' : s.js === 'now' ? '$now()' : s.js === 'today' ? '$time_startofday($now())' : s.js === 'route' ? '$route()' : this.C + '.request'
      case 'store': return `$db.find(${this.C},${this.plan({ st: s.d })})`
      case 'fn': { // دالة كقيمة. اللي تنتظر الخادم تنفع بس لو انعطت لعرض يناديها من حدث
        const d = s.d; if (this.away(n, d)) return 'null'; this.useFn(d); if (S ? d.asyncS : d.place === 'server' || d.asyncC) { if (S || !n.given || n.given.sym?.drawn || n.given.sym?.sync) { this.err(n, 'Q002', { name: d.name }); return 'null' } if (d.place === 'server') return `((...a)=>$call(${J(s.js)},a))` } }
        return this.needC(s.d) && S ? `((...a)=>${s.js}(${this.C},...a))` : s.js
      // دالة JavaScript كقيمة: اللي يدخلها ينقص مثل ما ينقص لو ناديناها مباشرة
      case 'extern': { this.used.ext.add(s.d); if (!S) return s.js; const a = s.d.params.map((_, i) => 'a' + i); return `((${a.join(',')})=>${this.js(s.d, `${s.js}(${a.map((x, i) => flat(s.d.pt[i]) ? x : `$plain(${this.C},${x},${takes(s.d.pt[i]) ? 3 : 2})`).join(',')})`)})` }
      case 'secret': return `${this.C}.secret(${J(s.d.name)})`
    }
    if (s.top) { this.used.tops.add(s.d); return k + s.js + (s.reactive && !S ? '()' : '') }
    return k + s.js + (s.reactive && !S ? '()' : '')
  }
  useFn(d) { this.used.fns.add(d) }
  needC(d) { return d.place === 'server' || d.usesMe || d.auth || d.opens }
  // دالة تعتمد على المتصفح، والمكان خادم: api أو قاعدة أو اختبار أو شرط ينحسب هناك
  away(n, d) { if (this.side !== 'server' || d.place !== 'client') return false; this.err(n, 'S002', {}); return true }
  mem(n) {
    if (n.kall) return J(n.kall.cases.filter(c => !c.fields.length).map(c => c.name)); if (n.kcase) return J(n.kcase.c.name)
    if (n.o.k === 'Id' && n.o.sym?.kind === 'kind') return 'null'
    if (r(n.o.ty).k === 'page') return `$t.${n.name}(${this.x(n.o)})`
    const S = this.side === 'server', o = this.isOpt(n.o.ty)
    if (n.meth) { if (S) { const c = this.chain(n); if (c) return `$db.find(${this.C},${this.plan(c)})` } return this.meth(n, n.name, this.x(n.o), [], o) }
    const ot = this.un(n.o.ty); if (S && ot.k === 'row' && !ot.st.rec && n.name !== 'id' && this.un(ot.st.fmap[n.name].ty).k === 'row') return `$db.rel(${this.C},${this.x(n.o)},"${n.name}")`
    if (S && ot.k === 'row' && this.vault(ot.st, n.name)) return `$db.lock(${this.C},${this.x(n.o)},"${n.name}")`
    if (S && ot.k === 'row' && this.hid(ot.st, n.name)) return `$db.get1(${this.C},${this.x(n.o)},"${n.name}")`
    return `${this.tail(n.o)}${o || n.safe ? '?.' : '.'}${this.m(n)}${n.name}`
  }
  meth(n, name, o, a, safe, args = []) {
    const k = n.meth, q = this.un(n.o.ty); if (k === 'kind') return name === 'name' ? `$kn(${o})` : `$label(${this.kd(q.d)},${o})`
    if (k === 'list' && (name === 'has' || name === 'index') && this.un(q.of).k === 'row') { if (!safe) o = this.ids(n.o); a = a.map((x, i) => !args[i] || args[i].k === 'None' ? x : this.lone(args[i]) ? `(${this.idIs(args[i])})??$no` : this.idIs(args[i])) }
    else if (k === 'list' && (name === 'has' || name === 'index')) a = a.map((x, i) => args[i] && this.who(args[i]) ? `(${x})??$no` : x) // رقم حساب
    if (k === 'list' && name === 'count' && !safe) return `${this.tail(n.o)}.length`
    if (k === 'pen') return a.length || PENDO.has(name) ? `${this.tail(n.o)}.${name}(${a.join(',')})` : `${this.tail(n.o)}.${name}`
    if (k === 'file') return `${this.tail(n.o)}${safe ? '?.' : '.'}${name}`
    if (k === 'list' && name === 'join') { if (this.side === 'server' && n.o.whole) o = `$plain(${this.C},${o})`; a = [...a, this.each(q).slice(1)].filter(Boolean) }
    if (k === 'json' && this.side === 'server') o = `$open(${this.C},${o})`
    const f = `$${k === 'int' ? 'num' : k}_${name}`; if (!std[f]) throw Error('no std ' + f); return safe && k !== 'json' ? `$opt(${o},v=>${f}(${['v', ...a].join(',')}))` : `${f}(${[o, ...a].join(',')})`
  }
  bin(n) {
    const { op } = n, ta = this.un(n.a.ty), tb = this.un(n.b.ty)
    if (op === 'and' || op === 'or') return `(${this.cond(n)})`
    if (op === 'in') return ta.k === 'row' ? `${this.lone(n.a) ? '$holds' : '$has'}(${this.ids(n.b)},${this.idIs(n.a)})` : `${this.who(n.a) ? '$holds' : '$has'}(${this.x(n.b)},${this.x(n.a)})`
    if (op === '==' || op === '!=') {
      const no = op === '!=' ? '!' : ''
      if (n.b.k === 'None' || n.a.k === 'None') return `(${this.x(n.b.k === 'None' ? n.a : n.b)}${no || '='}=null)`
      if (this.sure(n)) return `${no}$own(${this.idVal(n.a)},${this.idVal(n.b)})`
      if (ta.k === 'row' || tb.k === 'row') return `(($s(${this.idIs(n.a)})${no || '='}==$s(${this.idIs(n.b)})))`
      if (['rec', 'list', 'shape', 'map', 'json', 'var'].includes(ta.k) || (ta.k === 'kind' && ta.d.cases.some(c => c.fields.length)) || this.isOpt(n.a.ty) || this.isOpt(n.b.ty)) return `${no}$eq(${this.x(n.a)},${this.x(n.b)})`
      return `(${this.tail(n.a)}${no || '='}==${this.tail(n.b)})`
    }
    const a = this.tail(n.a), b = this.tail(n.b)
    if (op === 'mod') return `$mod(${a},${b})`
    if (op === '+' && ta.k === 'list') return `[...${a},...${b}]`
    if (ta.k === 'size' || tb.k === 'size') return `$sz(${J(op)},${a},${b})`
    const q = op !== '/' ? `${a}${op}${b}` : n.b.k === 'Num' && n.b.v ? `${a}/${b}` : `$div(${a},${b})`
    if ((ta.k === 'money' || tb.k === 'money') && (op === '*' || (op === '/' && tb.k !== 'money'))) return `Math.round(${q})`
    if (op === '/') return q[0] === '$' ? q : `(${q})`
    return `(${a}${op}${b})`
  }
  armx(a, v, f) { const ps = a.pats.map(p => this.pat(p, v)), b = ps.flatMap(p => p.b), test = ps.map(p => p.c).join('||'); return `if(${test}){${b.map(([q, e]) => `const ${q}=${e};`).join('')}${a.guard ? `if(${this.cond(a.guard)}){${f()}}` : f()}}` }
  pat(p, v) {
    if (p.k === 'PAny') return { c: 'true', b: [] }
    if (p.k === 'PLit') return p.x.k === 'None' ? { c: `${v}==null`, b: [] } : { c: `${v}===${this.x(p.x)}`, b: [] }
    if (p.k === 'PRange') return { c: `(${[`${v}!=null`, p.lo && `${v}>=${this.x(p.lo)}`, p.hi && `${v}<=${this.x(p.hi)}`].filter(Boolean).join('&&')})`, b: [] }
    if (p.case) return { c: `$kn(${v})===${J(p.case.name)}`, b: p.binds.map((b, i) => b.sym && [b.sym.js, `${v}.${p.case.fields[i].name}`]).filter(Boolean) }
    if (p.bind) return { c: `${v}!=null`, b: [[p.bind.js, v]] }
    return { c: 'false', b: [] }
  }
  args(n, params, d) { const L = d ? this.lazy(d) : []; return params.map((p, i) => { const a = n.argv?.[i]; return a ? this.x(a) : L.includes(p) ? 'undefined' : p.init ? this.x(p.init) : 'null' }) }
  // دالة خادم لها needs، وقيمتها الافتراضية تسوي شي: تنحسب جوّاها بعد الشرط، مو عند اللي ينادي قبله
  lazy(d) { return this.side === 'server' && d.needs ? d.params.filter(p => p.init && (p.calls?.size || p.fx?.size)) : [] }
  call(n) {
    const S = this.side === 'server', k = this.m(n), A = () => n.args.map(a => this.x(a))
    if (n.get) return `$db.find(${this.C},${this.plan({ st: n.get, get: n.args[0] })})`
    if (n.shape) return `({${n.shape.fields.map((q, i) => `${J(q.name)}:${n.argv[i] ? this.x(n.argv[i]) : q.init ? this.x(q.init) : 'null'}`).join(',')}})`
    if (n.ccase) return `({$:${J(n.ccase.c.name)}${n.ccase.c.fields.map((f, i) => `,${f.name}:${n.argv[i] ? this.x(n.argv[i]) : 'null'}`).join('')}})`
    if (n.fnc) {
      const d = n.fnc; if (this.away(n, d)) return 'null'; const a = this.args(n, d.params, d); this.useFn(d)
      if (!S && d.place === 'server') return this.remote(n, `$call(${J(d.sym.js)},[${a.join(',')}])`)
      if (!S && d.asyncC) return this.remote(n, `${d.sym.js}(${a.join(',')})`)
      if (S && this.inA && d.writes && !d.asyncS) return `$db.all(${d.sym.js},[${[this.C, ...a].join(',')}])`
      const s = `${k}${d.sym.js}(${(S && this.needC(d) ? [this.C, ...a] : a).join(',')})`; if (S && d.asyncS) { if (this.lam) this.err(n, 'Q002', { name: d.name }); return `(await ${s})` } return s
    }
    if (n.ext) { this.used.ext.add(n.ext); let s = `${k}${n.ext.sym.js}(${n.ext.params.map((p, i) => { const a = n.argv?.[i]; return a ? this.text(a, n.ext.pt[i]) : p.init ? this.text(p.init, n.ext.pt[i]) : 'null' }).join(',')})`; if (S) s = this.js(n.ext, s); return S || this.mode === 'act' ? (this.async = !S || this.async, this.lam ? `$sync(${s},${J(n.ext.sym.name)})` : `(await ${s})`) : s }
    if (n.http) { if (this.lam) this.err(n, 'Q002', { name: 'http' }); return `(await ${this.C}.http(${J(n.http)},${A().join(',')}))` }
    if (!S && ['signup', 'login', 'logout'].includes(n.std)) (this.auths ||= new Set()).add(n.std)
    if (S && this.lam && ['signup', 'login', 'logout', 'wait'].includes(n.std)) { this.err(n, 'Q002', { name: n.std }); return 'null' }
    if (n.std === 'signup') { const a = `{${n.args[0].items.map(i => `${i.name}:${this.x(i.x)}`).join(',')}}`; if (S) return `(await ${this.C}.signup(${a}))`; this.needSign = true; (this.signF ||= new Set()); n.signF.forEach(f => this.signF.add(f)); return this.remote(n, `$auth("signup",${a})`) }
    if (n.std === 'login' || n.std === 'logout') return S ? `(await ${this.C}.${n.std}(${A().join(',')}))` : this.remote(n, `$auth("${n.std}",[${A().join(',')}])`)
    if (n.std === 'wait') { if (!S) this.async = true; return `(await $wait(${A()}))` }
    if (n.std === 'said' || n.std === 'moment' || n.std === 'ending') return J(n.heard ?? null)
    if (n.std === 'hash' || n.std === 'sign' || n.std === 'same') return `${this.C}.${n.std}(${A().join(',')})`
    if (n.std === 'json') return `$json(${this.text(n.args[0])})`
    if (n.std) { return `$${n.std}(${A().join(',')})` }
    if (n.pagem) return `(await $t.${n.pagem}(${[this.x(n.f.o), ...A()].join(',')}))`
    if (n.cast) return `$as(${this.side === 'server' ? `$plain(${this.C},${this.x(n.f.o)})` : this.x(n.f.o)},${D$(this.desc(n.cast))})`
    if (n.mut) return this.setTo(n.f.o, v => `$mut_${n.mk}_${n.mut}(${[v, ...A()].join(',')})`)
    if (n.meth) { if (S) { const c = this.chain(n); if (c) return `$db.find(${this.C},${this.plan(c)})` } return k + this.meth(n.f, n.f.name, this.x(n.f.o), A(), this.isOpt(n.f.o.ty), n.args) }
    if (n.prop) return this.x(n.f)
    if (n.val && !S && this.mode === 'act' && !this.lam && n.f.sym?.kind === 'vparam') { // دالة انعطت لعرض ممكن تكون دالة خادم. غيرها ما ينتظر
      this.async = true; return `(await ${k}${this.tail(n.f)}(${A().join(',')}))` }
    return `${k}${this.tail(n.f)}(${A().join(',')})`
  }
  remote(n, code) {
    if (this.lam) { this.err(n, 'Q002', { name: this.mod.src.slice(n.f?.s ?? n.s, n.f?.e ?? n.e) }); return 'null' }
    if (this.mode === 'act') { this.async = true; return `(await ${this.m(n)}${code})` }
    const v = '$r' + ++this.hoist; this.live(); this.pre.push({ v, c: `const ${v}=$res(()=>${code});` }); return v + '()'
  }
  site(v, st, fields, proj) { const id = 'm' + (this.muts.length + 1); this.muts.push({ id, v, st: st.name, fields, proj }); return id }
  addx(n) {
    if (this.side === 'server') return `$db.add(${this.C},${J(n.st.name)},${this.x(n.rec)})`
    if (this.lam) { this.err(n, 'Q002', { name: 'add' }); return 'null' } this.async = true
    const f = n.rec.items.flatMap(i => i.spread ? n.spreadF : [i.name]); return `(await $mut("${this.site('create', n.st, f, this.proj(r(n.ty)))}",${this.x(n.rec)}))`
  }
  // إسناد: خلية، مسار داخل قيمة، أو صف مخزن
  setTo(t, f) {
    const S = this.side === 'server'
    if (t.k === 'Id') { if (t.lv === 'sys') return `$set${t.sym.js}(${f(this.x(t))})`; const s = t.sym; if (s.top) this.used.tops.add(s.d); return s.reactive && !S ? `${s.js}.set(${f(s.js + '()')})` : `${s.js}=${f(s.js)}` }
    const p = []; let o = t
    while (o.k !== 'Id' && o.lv === 'path') { p.unshift(o.k === 'Mem' ? J(o.name) : this.x(o.i)); o = o.o }
    if (o.lv === 'row') { // t.field = v
      const row = this.x(o.o), was = S && this.vault(o.st, o.name) ? `$db.lock(${this.C}.trust(),${row},"${o.name}")` : `${row}.${o.name}`, v = p.length ? `$put(${was},[${p.join(',')}],v=>${f('v')})` : f(was)
      if (S) return `$db.set(${this.C},${J(o.st.name)},${row},{${o.name}:${v}})`; if (this.lam) { this.err(t, 'Q002', { name: 'change' }); return 'null' } this.async = true; return `(await $change("${this.site('change', o.st, [o.name])}",${J(o.st.name)},${row},{${o.name}:${v}}))`
    }
    const s = o.sym; if (s.top) this.used.tops.add(s.d); const b = `$put(${s.reactive && !S ? s.js + '()' : s.js},[${p.join(',')}],v=>${f('v')})`; return s.reactive && !S ? `${s.js}.set(${b})` : `${s.js}=${b}`
  }

  // ─── جمل الأوامر ───
  act(body) { return body.map(s => (this.inTest ? `$t.at=${s.s};` : '') + this.m(s) + this.st(s)).join('\n') }
  block(body) { return `{${this.act(body)}}` }
  handler(body, param = '') { return this.with({ mode: 'act', async: false, pre: null, lam: 0 }, () => { this.live(); const c = this.act(body); return `${this.async ? 'async ' : ''}(${param})=>{${c}}` }) }
  // كل طرف ينحسب مرة وحدة، ونفس القيمة تنقارن وتنعرض لو فشل
  expect(b) {
    const q = b.x, two = q.k === 'Bin' && !['and', 'or', 'in'].includes(q.op) && constant(q) === undefined; let c, pre = '', more = ''
    if (two) { pre = `const $x=${this.x(q.a)},$y=${this.x(q.b)};`; q.a.as = '$x'; q.b.as = '$y'; c = this.cond(q); delete q.a.as; delete q.b.as; more = ',$x,$y' } else c = this.cond(q)
    const f = `{${pre}return[${c}${more}]}`; return `$t.ok(${/await /.test(f) ? `await(async()=>${f})()` : `()=>${f}`},${J(this.mod.src.slice(q.s, q.e))},${J([this.mod.file, b.s])});`
  }
  // هل الكود ينتظر شي؟ اللي داخل background ما ينتظره أحد
  waits(n) {
    if (!n || typeof n !== 'object') return false; if (Array.isArray(n)) return n.some(x => this.waits(x)); if (n.k === 'Background') return false
    if (n.k === 'Together' || n.k === 'Visit' || n.fails || n.fnc?.asyncS || n.ext || n.http || n.pagem || ['signup', 'login', 'logout', 'wait'].includes(n.std)) return true
    for (const k in n) if (!NOLV.has(k) && n[k] && typeof n[k] === 'object' && this.waits(n[k])) return true
    return false
  }
  st(b) {
    this.at = b
    switch (b.k) {
      case 'Let': case 'Var': { const v = this.x(b.x), s = b.sym.js; return `${b.k === 'Var' ? 'let' : 'const'} ${s}=${v};${b.orelse ? `if(${s}==null)${b.orelse.skip ? 'continue;' : this.block(b.orelse.body)}` : ''}` }
      case 'Assign': { const mny = r(b.target.ty || {}).k === 'money'; if (b.op !== '=') { if (r(b.target.ty).k === 'list') return this.setTo(b.target, v => `[...${v},...${this.x(b.x)}]`) + ';'; return this.setTo(b.target, v => mny && b.op === '*=' ? `Math.round(${v}*${this.tail(b.x)})` : `${v}${b.op[0]}${this.tail(b.x)}`) + ';' } const v = this.x(b.x); return this.setTo(b.target, () => v) + ';' }
      case 'ExprStmt': return this.x(b.x) + ';'
      case 'If': return `if(${this.cond(b.cond)})${this.block(b.then)}${b.els ? 'else' + (b.els.length === 1 && b.els[0].k === 'If' ? ' ' + this.st(b.els[0]) : this.block(b.els)) : ''}`
      case 'For': { const l = '$l' + ++this.hoist, i = b.idx?.sym?.js, it = b.item.sym?.js || '_'; return `const ${l}=${this.x(b.list)};for(${i ? `const [${i},${it}] of ${l}.entries()` : `const ${it} of ${l}`})${this.block(b.body)}${b.empty ? `if(!${l}.length)${this.block(b.empty)}` : ''}` }
      case 'While': return `while(${this.opts.guard ? '$spin()&&' : ''}${this.cond(b.cond)})${this.block(b.body)}` // $spin يوقف الحلقات اللي ما تنتهي في الـ Playground
      case 'MatchS': { const v = '$m' + ++this.hoist, d = '$d' + this.hoist; return `const ${v}=${this.x(b.x)};${d}:{${b.arms.map(a => this.armx(a, v, () => `${this.act(a.body)};break ${d}`)).join('')}}` }
      case 'Return': return b.x ? `return ${this.x(b.x)};` : 'return;'
      case 'Fail': return `throw new $Fail(${this.x(b.x)});`; case 'Print': { const big = t => ['rec', 'row', 'shape', 'map'].includes(t.k), t = this.un(b.x.ty); return `console.log(${big(t) || (t.k === 'list' && (big(this.un(t.of)) || this.un(t.of).k === 'list')) ? `$json(${this.text(b.x)})` : this.show(b.x)});` }; case 'Pause': return 'debugger;'
      case 'Notice': return `$notice(${this.show(b.x)}${b.tone ? ',' + J(b.tone) : ''});`; case 'Go': return `$go(${this.x(b.x)});return;`
      case 'Delete': { const l = r(b.x.ty).k === 'list'; if (this.side === 'server') return `$db.del(${this.C},${J(b.store.name)},${this.x(b.x)});`; if (this.lam) this.err(b, 'Q002', { name: 'delete' }); this.async = true; return `await $del("${this.site('delete', b.store, [])}",${J(b.store.name)},${this.x(b.x)});` }
      case 'Try': { const undo = this.side === 'server' && !this.waits(b.body), k = '$k' + ++this.hoist, body = undo ? `{const ${k}=$db.mark(${this.C});try${this.block(b.body)}catch($e){$db.back(${k});throw $e}finally{$db.keep(${k})}}` : this.block(b.body); return `try${body}catch($e){${b.name?.sym ? `const ${b.name.sym.js}={message:$msg($e)};` : ''}${this.act(b.handler)}}` }
      case 'Together': { const parts = b.body.map(s => { const o = this.async; const v = this.x(s.x); return { s, v } }); this.async = true; return `const [${parts.map(p => p.s.k === 'Let' ? p.s.sym.js : '').join(',')}]=await Promise.all([${parts.map(p => `(async()=>${p.v.replace(/^\{/, '({')})()`).join(',')}]);` }
      case 'Background': if (this.side === 'server' && !this.waits(b.body)) return `$bg(async()=>$db.tx(()=>${this.with({ async: false, inA: false }, () => this.block(b.body))},${this.C}));`; return `$bg(${this.with({ async: true, inA: true }, () => `async()=>${this.block(b.body)}`)});`
      case 'Expect': return b.fails ? `await $t.fails(async()=>${b.act ? `{${this.st(b.act)}}` : this.x(b.x).replace(/^\{/, '({')},${b.fails === true ? 'null' : this.x(b.fails)},${J(this.mod.src.slice((b.act || b.x).s, (b.act || b.x).e))},${J([this.mod.file, b.s])});` : this.expect(b)
      case 'As': return `{const $o=$c;$c=$t.as(${this.x(b.x)});try${this.block(b.body)}finally{$c=$o}}`
      case 'Stop': return 'break;'; case 'Skip': return 'continue;'
    }
    throw Error('act ' + b.k)
  }

  // ─── كتل الواجهة ───
  view(body) { // جمل الواجهة: ترجع كود يستخدم p
    let o = ''
    for (let i = 0; i < body.length; i++) {
      const b = body[i], pre = this.pre = []
      let c
      if (b.k === 'Let' || b.k === 'Var') {
        const s = b.sym?.js || '_', x = this.x(b.x), rx = b.sym?.reactive, direct = pre.length === 1 && x === pre[0].v + '()'
        let d = pre.map(q => q.c).join(''); const gates = pre.map(q => q.v)
        if (b.sym) b.sym.lx = b.k === 'Var' || !!pre.length || this.lv(b.x); if (b.k === 'Var') { this.live(); d += `const ${s}=$cell(${gates.length ? 'null' : x}${this.opts.dev || this.ck.langs?.length > 1 ? `,${J((this.unit?.id || '') + ':' + b.name)}` : ''});` } else if (direct) d = d.replace(`const ${pre[0].v}=`, `const ${s}=`), gates[0] = s; else if (b.x.std === 'tween') { this.live(); d += `const ${s}=$tween(()=>${this.x(b.x.args[0])}${b.x.args[1] ? ',' + this.x(b.x.args[1]) : ''});` } else if (rx) d += `const ${s}=$memo(()=>${x});`; else d += `const ${s}=${x};`
        d = this.m(b) + d
        if (gates.length || b.orelse) {
          const rest = this.view(body.slice(i + 1)), init = b.k === 'Var' && gates.length ? `${s}.set(${x});` : ''
          const inner = b.orelse ? `$if(p,()=>${s}()!=null?0:1,[p=>{${rest}},p=>{${b.orelse.missing ? '$missing(p);' : b.orelse.go ? `$away(()=>${this.x(b.orelse.go)});` : this.view(b.orelse.body)}}]);` : rest
          return o + d + (gates.length ? `$ready(p,[${gates.join(',')}],p=>{${init}${inner}});` : inner)
        }
        o += d; continue
      }
      c = this.vs(b); const pr = pre
      if (pr.length) o += this.m(b) + pr.map(q => q.c).join('') + `$ready(p,[${pr.map(q => q.v).join(',')}],p=>{${c}});`; else o += this.m(b) + c
      o += '\n'
    }
    return o
  }
  sub(body) { return this.with({ pre: null }, () => this.view(body)) }
  dyn(n, f = 'x') { return (n.rx || n.remote || this.reads(n)) && constant(n) === undefined ? `()=>${this[f](n)}` : this[f](n) }
  reads(n) { return n.k === 'Call' && n.fnc && (n.fnc.usesMe || n.fnc.place === 'server') }
  single(body) { return body.length === 1 && body[0].k === 'El' && !TAGS[body[0].tag].meta && !TAGS[body[0].tag].input }
  vs(b) {
    this.at = b
    switch (b.k) {
      case 'El': return this.el(b)
      case 'If': { this.markDyn(b.cond); const arms = [], cs = []; let q = b; for (;;) { cs.push(this.cond(q.cond)); arms.push(`p=>{${this.sub(q.then)}}`); if (q.els?.length === 1 && q.els[0].k === 'If') { q = q.els[0]; continue } if (q.els) arms.push(`p=>{${this.sub(q.els)}}`); break } const sel = cs.map((c, i) => `${c}?${i}:`).join('') + (arms.length > cs.length ? cs.length : -1); if (!this.isRx(b)) return `$pick(p,${sel},[${arms.join(',')}]);`; for (let q = b; q; q = q.els?.length === 1 && q.els[0].k === 'If' ? q.els[0] : null) if (this.lv(q.cond)) this.live(); return `$if(p,()=>${sel},[${arms.join(',')}]);` }
      case 'For': {
        const it = b.item.sym?.js || '_', ix = b.idx?.sym?.js, one = this.single(b.body), mv = one && b.body[0].props.some(p => p.name === 'move'), of = this.un(r(b.list.ty).of || {}), key = of.k === 'row' || (of.k === 'rec' && 'id' in of.f) || (of.k === 'shape' && 'id' in of.d.ftypes()) ? 1 : 0, rx = b.list.rx || this.reads(b.list), l = this.x(b.list), lx = this.lv(b.list); if (lx) this.live(); if (b.item.sym) b.item.sym.lx = lx; if (b.idx?.sym) b.idx.sym.lx = lx
        return `$each(p,${rx ? '()=>' + l : l},${key},${mv ? '$move(' : ''}(p,${it}${ix ? ',' + ix : ''})=>{${this.sub(b.body)}}${mv ? ')' : ''},${b.empty ? `p=>{${this.sub(b.empty)}}` : 0});`
      }
      case 'MatchS': { const v = '$m' + ++this.hoist, rx = b.x.rx || this.reads(b.x), x = this.x(b.x), lx = this.lv(b.x); if (lx) this.live(); for (const a of b.arms) for (const p of a.pats) for (const y of [p.bind, ...(p.binds || []).map(q => q.sym)]) if (y) y.lx = lx; const arms = b.arms.map(a => { const ps = a.pats.map(p => this.pat(p, `${v}()`)); return { t: `(${ps.map(p => p.c).join('||')})${a.guard ? `&&(${ps.flatMap(p => p.b).length ? `(()=>{${ps.flatMap(p => p.b).map(([q, e]) => `const ${q}=${e};`).join('')}return ${this.cond(a.guard)}})()` : this.cond(a.guard)})` : ''}`, f: `p=>{${ps.flatMap(p => p.b).map(([q, e]) => { a.pats.flatMap(z => [...(z.binds || []).map(y => y.sym), z.bind]).filter(Boolean).forEach(s => { s.reactive = true }); return `const ${q}=$memo(()=>${e});` }).join('')}${this.sub(a.body)}}` } }); return `const ${v}=$memo(()=>${x});$if(p,()=>${arms.map((a, i) => `${a.t}?${i}:`).join('')}-1,[${arms.map(a => a.f).join(',')}]);` }
      case 'Use$': return this.useView(b)
      case 'Slot': return this.unit?.layout ? '$out(p);' : '$slot&&$slot(p);'
      case 'On': if (b.name || GIVES[b.ev] === 'pen' || /^(@(drag|release|scroll|seen|unseen|resize)|wheel|contextmenu)$/.test(EVENTS[b.ev])) return `${b.ev === 'draw' ? '$draw(p' : `$ev(p,${J(EVENTS[b.ev])}`},${this.handler(b.body, b.name?.sym?.js || '')});`; return b.ev === 'start' ? `$mount(${this.handler(b.body)});` : b.ev === 'stop' ? `$clean(${this.handler(b.body)});` : `$on(p,${J(EVENTS[b.ev])},${this.handler(b.body, 'event')}${b.ev === 'enter' ? ',"Enter"' : b.arg ? ',' + this.x(b.arg) : ''});`
      case 'Watch': this.live(); return `$watch(()=>${this.x(b.x)},${this.handler(b.body)});`
      case 'Frame': return `$frame(${this.handler(b.body, b.name?.sym?.js || '')});`
      case 'Tick': return `$tick(${this.x(b.dur)},${this.handler(b.body)});`
    }
    throw Error('view ' + b.k)
  }
  isRx(b) { return b.cond.rx || this.reads(b.cond) || (b.els?.length === 1 && b.els[0].k === 'If' && this.isRx(b.els[0])) }
  markDyn() { }
  useView(b) {
    const d = b.view; if (!d) return ''; this.used.views.add(d); (this.unit.views ||= new Set()).add(d)
    const a = d.params.map((p, i) => { const v = b.argv[i]; if (p.var) { return v ? `${p.sym.js}:$bind(()=>${this.x(v)},v=>${this.setTo(v, () => 'v')})` : `${p.sym.js}:$cell(${p.init ? this.x(p.init) : 'null'})` } const e = v || p.init; if (this.lv(e)) this.live(); return `${p.sym.js}:()=>${e ? this.x(e) : 'null'}` })
    const slot = b.act ? `,p=>{}` : b.body.length ? `,p=>{${this.sub(b.body)}}` : ''
    const call = `${d.sym.js}(p,{${a.join(',')}}${slot});`
    if (!b.props.length && !b.act) return call
    const R = this.css.resolve(b.props, null), n = '$n' + ++this.hoist
    return `{const ${n}=$el(p,"div",${J(['_c', ...R.cls].join(' '))});${this.deco(n, R, b)}${b.act ? `$on(${n},"click",${this.handler(b.act, 'event')});` : ''}{const p=${n};${call}}}`
  }
  deco(n, R, b) {
    let o = ''; for (const c of R.cond) o += this.dynDeco(c.cond, v => `$cl(${n},${J(c.cls)},${v});`, 'cond')
    for (const v of R.vars) { const fm = { step: '$size', dim: '$size', size: '$size', em: '$em', dur: '$ms', quote: '$quote', name: '$ident', url: '$pic', dash: '$dash' }[v.kind]; o += this.dynDeco(v.a, s => { const w = s.startsWith('()=>'); const e = w ? s.slice(4) : s; return `$sv(${n},"${v.n}",${w ? '()=>' : ''}${fm ? `${fm}(${e})` : e});` }) }
    if (R.fit) o += this.dynDeco(R.fit, s => { const w = s.startsWith('()=>'); return `$fit(${n},${w ? '()=>' : ''}$size(${w ? s.slice(4) : s}));` })
    if (b.tag === 'canvas') { this.live(); o += this.dynDeco(b.args[0], w => `$canvas(${n},${w},${this.dyn(b.args[1])});`) }
    if (R.exit) o += `$exit(${n},${J(R.exit.m)},${R.exit.d});`; if (R.flags.follow) { this.live(); o += `$follow(${n});` } return o
  }
  dynDeco(e, f, k = 'x') { const d = this.dyn(e, k); if (d.startsWith('()=>') && this.lv(e)) this.live(); return f(d) }

  // ─── عنصر ───
  // يبحث داخل القطع (view) والشروط والحلقات بعد، لأن main ممكن يكون داخل قطعة
  hasTag(b, t, seen = new Set()) { const go = x => Array.isArray(x) && this.hasTag(x, t, seen); return b.some(n => (n.k === 'El' && n.tag === t) || go(n.body) || go(n.then) || go(n.els) || (n.cases || []).some(c => go(c.body)) || (n.view && !seen.has(n.view) && (seen.add(n.view), go(n.view.body)))) }
  based(u) { const b = this.opts.base; return b && u[0] === '/' && u[1] !== '/' ? b + u : u }
  outer(body, seen = new Set()) { return body.flatMap(b => b.view && !seen.has(b.view) ? (seen.add(b.view), this.outer(b.view.body, seen)) : [b]) }
  stat(b) { // HTML ثابت بالكامل؟
    if (b.k !== 'El' || b.act || b.tag === 'native') return null; const d = TAGS[b.tag]; if (d.meta || d.film || d.input || b.tag === 'dialog' || b.tag === 'menu' || b.tag === 'canvas' || b.tag === 'form' || (b.tag === 'link' && (this.inNav || (this.ck.langs?.length > 1)))) return null
    if (b.args.some(a => constant(a) === undefined || a.k === 'Lang' || ['time', 'dur', 'money', 'flag', 'kind', 'list'].includes(this.un(a.ty || {}).k))) return null; const cap = this.inTable, tbl = b.tag === 'table' && this.parts(b.body); this.inTable = b.tag === 'table'
    const nav0 = this.inNav; if (b.tag === 'nav') this.inNav = true; const kids = b.body.map(k => this.stat(k)); this.inNav = nav0; this.inTable = cap; if (kids.some(k => k === null)) return null
    if (b.props.some(p => p.cond || p.name === 'exit' || p.name === 'follow' || p.args.some(a => a && a.k !== 'Kw' && a.k !== 'Range' && constant(a) === undefined))) return null
    const n0 = this.css.v; const R = this.css.resolve(b.props, d); if (R.vars.length || R.cond.length || R.fit) { this.css.v = n0; return null }
    const at = this.attrs(b, R), vals = []; for (const [k, a, raw] of at) { const v = raw !== undefined ? raw : constant(a); if (v === undefined) return null; vals.push([k, a?.iso ? std.$time_iso(v) : v]) }
    const cls = [this.base(b), ...R.cls].filter(Boolean).join(' '), A = (cls ? ` class="${cls}"` : '') + vals.map(([k, v]) => v === true ? ` ${k}` : v === false || v === null ? '' : ` ${k}="${esc(k === 'href' || k === 'src' || k === 'poster' ? this.based(std.$url(v)) : v)}"`).join('')
    this.ck.uses.add(b.tag)
    if (b.tag === 'icon') return this.icon(constant(b.args[0]), cls, vals)
    if (b.tag === 'markdown' && (this.ck.langs?.length > 1 || this.opts.base) && /\]\(\//.test(constant(b.args[0]))) return null // روابط داخلية تتبع اللغة والمجلد
    if (b.tag === 'markdown') return `<div${A}>${std.$markdown(constant(b.args[0]))}</div>`
    const text = b.args.length && !BARE.has(b.tag) ? R.words ? this.words(this.txt(b.args[0])) : esc(this.txt(b.args[0])) : ''
    if (['img', 'hr'].includes(d.h)) return `<${d.h}${A}>`
    if (b.tag === 'fields') return `<fieldset${A}><legend>${text}</legend>${kids.join('')}</fieldset>`; if (cap && b.tag === 'caption') return `<caption${A}>${text}${kids.join('')}</caption>`
    if (b.tag === 'fold') return `<details${A}><summary>${text}</summary>${kids.join('')}</details>`; if (b.tag === 'table') return `<table${A}>${kids.slice(0, tbl.a).join('')}<tbody>${kids.slice(tbl.a, tbl.z).join('')}</tbody>${kids.slice(tbl.z).join('')}</table>`
    const st = R.words ? ` style="--n:${this.txt(b.args[0]).split(/\s+/).filter(Boolean).length}"` : ''; return `<${d.h}${A}${st}>${text}${kids.join('')}</${d.h}>`
  }
  words(t) { return t.split(/\s+/).filter(Boolean).map((w, i) => `<span class="_wd" style="--i:${i}">${esc(w)}</span>`).join(' ') }
  // رأس الجدول وعنوانه أول شي، وذيله آخر شي، والباقي في tbody
  parts(l) { let a = 0, z = l.length; while (a < z && l[a].k === 'El' && ['caption', 'thead'].includes(l[a].tag)) a++; while (z > a && l[z - 1].k === 'El' && l[z - 1].tag === 'tfoot') z--; return { a, z } }
  txt(a) { const v = constant(a); return v === null ? '' : typeof v === 'number' ? std.$num(v) : String(v) }
  icon(name, cls, vals = []) { const p = ICONS[name] || ''; return `<svg class="${cls}" viewBox="0 0 24 24"${vals.map(([k, v]) => ` ${k}="${esc(v)}"`).join('')}>${p}</svg>` }
  base(b) {
    const t = b.tag, f = this.flags(b)
    if (t === 'button' || (t === 'link' && (f.primary || f.danger || f.quiet))) return '_b'
    if (t === 'icon') return '_i' + (/arrow|send|chevron|back/.test(b.args[0]?.parts?.[0]?.text || '') ? ' _if' : '')
    return { column: '_c', row: '_r', nav: '_r', grid: '_g', stack: '_k', center: '_c _x', box: '_c', card: '_c _cd', header: '_c', footer: '_c', main: '_c _m', section: '_c', aside: '_c', article: '_c', form: '_c', list: '_c', spacer: '_sp', badge: '_bg', markdown: '_md', figure: '_c', terms: '_dl', numbered: '_ol', fields: '_fs', embed: '_em', menu: '_mn' }[t] || ''
  }
  flags(b) { const o = {}; const g = ps => ps.forEach(p => { if (p.look && p.sym) g(p.sym.d.props); else o[p.name] = true }); g(b.props); return o }
  // خصائص HTML: [اسم، تعبير، قيمة جاهزة]
  attrs(b, R) {
    const o = [], t = b.tag
    for (const p of R.attrs) {
      const a = p.args[0], push = (k, e, raw) => o.push([k, e, raw, p.cond])
      switch (p.name) {
        case 'to': push('href', a); if (a.k === 'Str' && /^https?:/.test(a.parts[0]?.text || '')) push('rel', null, 'noopener'); break
        case 'newtab': push('target', null, '_blank'); push('rel', null, 'noopener'); break
        case 'alt': push('alt', a); break; case 'decorative': if (t === 'image') push('alt', null, ''); else if (t !== 'svg' && t !== 'icon') push('aria-hidden', null, 'true'); break
        case 'spoken': push(t === 'embed' ? 'title' : 'aria-label', a); break; case 'tip': push('data-tip', a); push('aria-description', a); break; case 'hint': case 'from': case 'within': case 'hidelabel': case 'accept': break
        case 'disabled': case 'required': case 'autofocus': case 'controls': push(p.name, null, true); break; case 'autoplay': push('autoplay', null, true); push('muted', null, true); push('loop', null, true); push('playsinline', null, true); break
        case 'live': push('aria-live', null, 'polite'); break; case 'ltr': case 'rtl': push('dir', null, p.name); break; case 'eager': break; case 'turn': push('transform', { ...a, wrapTurn: 1 }); break
        default: push(p.attr, a)
      }
    }
    if (t === 'image') { o.push(['src', b.args[0]]); if (!this.ck.film && !R.attrs.some(p => p.name === 'eager')) o.push(['loading', null, 'lazy']); o.push(['decoding', null, 'async']); const s = b.args[0].k === 'Str' && this.opts.sizes?.[constant(b.args[0])]; if (s) o.push(['width', null, String(s[0])], ['height', null, String(s[1])]) }
    if (t === 'video' || t === 'audio') { o.push(['src', b.args[0]]); if (!R.attrs.some(p => p.name === 'autoplay')) o.push(['controls', null, true]); o.push(['preload', null, 'metadata']) }
    if (t === 'icon' && !R.attrs.some(p => p.name === 'spoken')) o.push(['aria-hidden', null, 'true']); if (t === 'svg' && !R.attrs.some(p => p.name === 'spoken')) o.push(['aria-hidden', null, 'true']); if ((t === 'svg' || t === 'icon') && R.attrs.some(p => p.name === 'spoken')) o.push(['role', null, 'img'])
    if (t === 'button') o.push(['type', null, this.inForm && !b.act ? 'submit' : 'button']); if (t === 'progress') { o.push(['value', b.args[0]]); if (b.args[1]) o.push(['max', b.args[1]]) }
    if (t === 'embed') o.push(['src', b.args[0]], ['loading', null, 'lazy'], ['referrerpolicy', null, 'strict-origin-when-cross-origin'], ['sandbox', null, 'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation'], ['allow', null, 'fullscreen; picture-in-picture'])
    if (t === 'meter') { o.push(['value', b.args[0]]); const w = R.attrs.find(p => p.name === 'within')?.args[0]; if (w?.k === 'Range') { if (w.a) o.push(['min', w.a]); if (w.b) o.push(['max', w.b]) } }
    if (t === 'canvas' && R.attrs.some(p => p.name === 'spoken')) o.push(['role', null, 'img']); if (t === 'datetime') o.push(['datetime', { ...b.args[0], iso: 1 }])
    if (t === 'pre' || t === 'code') o.push(['dir', null, 'ltr'])
    return o
  }
  // ليش المشهد لازم ينرسم مع لقطته في المتصفح بدل ما ffmpeg يركبها تحته: أول سبب، أو null
  fxOf(b, over) {
    const own = ['width', 'height', 'place', 'pin', 'radius', 'round', 'from', 'to', 'speed', 'volume', 'zoom', 'aim', 'mute', 'words'], still = ['bg', 'pad', 'gap', 'push', 'items', 'middle', 'color', 'size', 'weight', 'font', 'dissolve', 'via', 'says', 'early'], seen = new Set()
    const flat = ps => ps.flatMap(p => p.look ? (p.sym ? flat(p.sym.d.props) : []) : p.group ? flat(p.group) : [p]), touch = ps => flat(ps).find(p => p.name === 'backdrop' || p.name === 'blend')?.name
    const walk = (l, top) => { let under = false; for (const x of l || []) { if (x.k === 'El' && x.tag === 'footage') { const p = flat(x.props).find(p => !own.includes(p.name)); if (p) return `${p.name} on the footage`; if (!top) return 'footage inside another part'; if (under) return 'something under the footage'; continue } under ||= !['Let', 'Var', 'Set'].includes(x.k); const h = x.props && touch(x.props); if (h) return h; const v = x.view && !seen.has(x.view) && (seen.add(x.view), walk(x.view.body, false)); if (v) return v; for (const q of [x.body, x.then, x.els, x.empty, ...(x.arms || []).map(a => a.body), ...(x.cases || []).map(a => a.body)]) { const r = q && walk(q, false); if (r) return r } } return null }
    if (over) return walk(b.body, false); if (!this.ck.feet$(b.body).length) return null; const p = flat(b.props).find(p => !still.includes(p.name)); return p ? `${p.name} on the scene` : walk(b.body, true)
  }
  // مشهد أو لقطة أو كابشن أو صوت
  filmEl(b) {
    const t = b.tag, A = b.args, R = this.css.resolve(b.props, null), F = R.film || {}, v = (k, n) => F[n] ? `${k}:${n === 'zoom' ? `[${this.x(F.zoom[0])},${this.x(F.zoom[1] || F.zoom[0])}]` : n === 'aim' ? `[${this.x(F.aim[0])},${this.x(F.aim[1])}]` : this.x(F[n][0])}` : '', put = l => `{${l.filter(Boolean).join(',')}}`, n = '$n' + ++this.hoist, words = b.words ? 'w:' + J(b.words) : ''
    // from وto هنا أوقات، مو قائمة خيارات مثل حقول النموذج
    const at = Object.fromEntries(b.props.filter(p => !p.look && !p.group).map(p => [p.name, p.args])); for (const k of ['from', 'to']) if (at[k] && t !== 'scene' && t !== 'over') F[k] = at[k]
    if (t === 'voice' || t === 'sound') return `$sound(${put([`kind:${J(t)}`, `s:${this.x(A[0])}`, v('at', 'at'), v('a', 'from'), v('b', 'to'), v('v', 'volume'), v('dk', 'duck'), words])});`
    const cls = x => J([x, ...R.cls].join(' ')), end = this.deco(n, R, b), late = (k, n) => at[n]?.[0] ? `${k}:${this.x(at[n][0])}` : ''
    if (t === 'footage') return `{const ${n}=$foot(p,${cls('_ft' + (at.place || at.pin ? '' : ' _fu'))},${put([`s:${this.x(A[0])}`, v('a', 'from'), v('to', 'to'), v('sp', 'speed'), v('v', 'volume'), F.mute ? 'm:1' : '', v('z', 'zoom'), v('c', 'aim'), late('o', 'after'), late('u', 'until'), words, b.painted ? `k:${JSON.stringify(b.painted)}` : ''])});${end}}`
    if (t === 'captions') return `{const ${n}=$caps(p,${cls('_cp' + (this.lit ? ' _cf' : ''))},${A[0] ? this.x(A[0]) : 4});${end}}`
    const over = t === 'over', lit = over || this.ck.feet$(b.body).length > 0, fx = this.fxOf(b, over), body = this.with({ lit }, () => this.sub(b.body))
    return `{const ${n}=$stage(p,${cls('_sc' + (over ? ' _ov' : ''))},(p,${b.clock?.sym?.js || b.clock?.js || 'clock'})=>{${body}},${put([b.ms ? `d:${+b.ms.toFixed(4)}` : A[0] ? `d:${this.x(A[0])}` : '', v('dis', 'dissolve'), F.via ? `dis:${this.x(F.via[1])},via:${J([F.via[0].v, F.via[2]?.v || 'up'])}` : '', fx ? `fx:${J(fx)}` : ''])}${over ? ',1' : ''});${end}}`
  }
  el(b) {
    if (TAGS[b.tag].film) return this.filmEl(b)
    const d = TAGS[b.tag], t = b.tag
    if (d.meta) { const x = this.dyn(b.args[0], 'show'); return `$head(${J(t)},${x});` }
    const s = this.stat(b); if (s !== null) return `$html(p,${J(s)});`
    if (d.input) return this.input(b)
    const R = this.css.resolve(b.props, d), n = '$n' + ++this.hoist, cls = [this.base(b), ...R.cls].filter(Boolean).join(' ')
    if (t === 'menu') return this.menu(b, R, n)
    if (t === 'native') { this.live(); return `$native(p,${J(cls)},$el=>${this.with({ mode: 'expr' }, () => { const c = b.args[0], e = c.ext; if (!e) return 'null'; this.used.ext.add(e); return `${e.sym.js}($el,${this.args(c, e.params).map((a, i) => { const v = c.argv[i]; if (v?.k === 'Lam' || (v?.ty && r(v.ty).k === 'fn')) return a; return v && (v.k === 'Id' && v.sym?.kind === 'var' && v.sym.reactive) ? `$bind(()=>${a},v=>${v.sym.js}.set(v))` : `()=>${a}` }).join(',')})` })});` }
    const ic = t === 'icon' && constant(b.args[0]), dx = t === 'icon' && ic === undefined && this.dyn(b.args[0]); let o = t === 'icon' ? `const ${n}=$icon(p,${ic !== undefined ? J(ICONS[ic] || '') : dx.startsWith('()=>') ? `()=>$ICONS[${dx.slice(4)}]` : `$ICONS[${dx}]`},${J(cls)});` : t === 'markdown' ? `const ${n}=$md(p,${this.dyn(b.args[0])},${J(cls)});` : `const ${n}=$el(p,${J(t === 'caption' && this.inTable ? 'caption' : d.h)}${cls || d.svg ? ',' + J(cls) : ''}${d.svg ? ',1' : ''});`
    if (t === 'link' && this.inNav) o += `${n}.$nav=1;`
    for (const [k, a, raw, c] of this.attrs(b, R)) {
      if (raw !== undefined) { if (c) o += this.dynDeco(c, v => `$at(${n},${J(k)},${v.startsWith('()=>') ? `()=>${v.slice(4)}?${J(raw)}:null` : `${v}?${J(raw)}:null`});`, 'cond'); else o += `$at(${n},${J(k)},${J(raw)});` } else { const ty = this.un(a.ty || {}).k, v = this.dynDeco(a, z => z, a.iso || a.wrapTurn || ['num', 'int', 'text', 'color', 'size', 'file'].includes(ty) ? 'x' : 'show'), w = s => a.iso ? `$time_iso(${s})` : a.wrapTurn ? `\`rotate(\${${s}})\`` : k === 'src' && ty === 'file' ? `$src(${s})` : s; o += `$at(${n},${J(k)},${v.startsWith('()=>') ? '()=>' + w(v.slice(4)) : w(v)});` }
    }
    o += this.deco(n, R, b)
    if (t === 'dialog') { this.live(); const a = b.args[0]; o += `$dialog(${n},()=>${this.x(a)},v=>${this.setTo(a, () => 'v')});`; if (b.args[1]) o += `{const p=${n};const h=$el(p,"h2");$tx(h,${this.dyn(b.args[1], 'show')});}` }
    else if (t === 'fields') o += `{const h=$el(${n},"legend");$tx(h,${this.dynDeco(b.args[0], z => z, 'show')});}`
    else if (t === 'fold') o += `{const h=$el(${n},"summary");$tx(h,${this.dyn(b.args[0], 'show')});}`
    else if (b.args.length && !BARE.has(t) && t !== 'icon' && t !== 'markdown') { const x = this.dyn(b.args[0], 'show'); if (x.startsWith('()=>') && this.lv(b.args[0])) this.live(); o += `${R.words ? '$words' : '$tx'}(${n},${x});` }
    if (b.act) o += `$on(${n},"click",${this.handler(b.act, 'event')});`
    if (b.body.length) { const f = this.inForm, nv = this.inNav; if (t === 'form') this.inForm = true; if (t === 'nav') this.inNav = true; const tb = this.inTable; this.inTable = t === 'table'; const cut = t === 'table' && this.parts(b.body), inner = cut ? '' : this.sub(b.body), grab = l => l.length ? `{const p=${n};${this.sub(l)}}` : ''; if (cut) o += grab(b.body.slice(0, cut.a)) + `{const p=$el(${n},"tbody");${this.sub(b.body.slice(cut.a, cut.z))}}` + grab(b.body.slice(cut.z)); this.inTable = tb; this.inForm = f; this.inNav = nv; o += cut ? '' : `{const p=${n};${inner}}` }
    if (t === 'form') { this.live(); o += `$form(${n});` }
    return `{${o}}`
  }
  // قائمة تنفتح من زر. الفتح والإغلاق من المتصفح نفسه، فتشتغل حتى بدون JavaScript
  menu(b, R, n) {
    const own = ['_primary', '_quiet', '_danger', '_big', '_little'], on = R.cls.filter(c => own.includes(c)), g = this.attrs(b, R).filter(([k]) => k !== 'aria-label'), lab = R.attrs.find(p => p.name === 'spoken')
    let o = `const ${n}=$menu(p,${this.dynDeco(b.args[0], z => z, 'show')},${J(['_mn', ...R.cls.filter(c => !own.includes(c))].join(' '))},${J(['_b', ...on].join(' '))}${lab ? ',' + this.dyn(lab.args[0], 'show') : ''});`
    for (const [k, a, raw] of g) o += `$at(${n},${J(k)},${raw !== undefined ? J(raw) : this.dynDeco(a, z => z, 'show')});`
    return `{${o}${this.deco(n, R, b)}{const p=${n}.lastChild;${this.sub(b.body)}}}`
  }
  input(b) {
    this.live(); const t = b.tag, a = b.args[0], ty = this.un(b.vt), R = this.css.resolve(b.props, TAGS[t]), g = n => R.attrs.find(p => p.name === n), f = t === 'field' ? { text: { email: 'email', url: 'url', password: 'password' }[ty.fmt] || (a.k === 'Id' && boxOf(a.sym)) || 'text', num: 'num', int: 'int', money: 'money', time: 'time' }[ty.k] || 'text' : t
    const o = [`t:${J(f)}`, `g:()=>${this.x(a)}`, `s:${this.with({ mode: 'act', async: false, pre: null }, () => { const c = this.setTo(a, () => 'v'); return `${this.async ? 'async ' : ''}v=>{${c}}` })}`], cls = ['_f', ...R.cls, ...(t === 'check' || t === 'toggle' ? ['_fk'] : []), ...(t === 'toggle' ? ['_ft'] : [])].join(' ')
    if (b.args[1]) o.push(`l:${this.dyn(b.args[1], 'show')}`); if (g('spoken')) o.push(`al:${this.dyn(g('spoken').args[0], 'show')}`); if (g('hidelabel')) o.push('hl:1'); if (a.lv === 'row') o.push('lazy:1'); if (this.isOpt(b.vt)) o.push('opt:1'); else if (g('required') || (ty.k === 'text' && ty.lo > 0) || ty.fmt) o.push('req:1')
    if (ty.lo !== undefined) o.push(`lo:${ty.lo}`); if (ty.hi !== undefined) o.push(`hi:${ty.hi}`); for (const p of ['hint', 'placeholder']) if (g(p)) o.push(`${p}:${this.dyn(g(p).args[0], 'show')}`); for (const p of ['id', 'name']) if (g(p)) o.push(`${p}:${this.x(g(p).args[0])}`)
    if (g('suggest')) o.push(`sg:()=>${this.x(g('suggest').args[0])}`); if (g('dateonly')) o.push('day:1')
    if (g('rows')) o.push(`rows:${this.x(g('rows').args[0])}`); if (g('autofocus')) o.push('af:1'); if (g('disabled')) o.push(`dis:${g('disabled').cond ? '()=>' + this.cond(g('disabled').cond) : '1'}`); if (ty.media || g('accept')) o.push(`acc:${J(g('accept')?.args[0]?.v || ty.media)}`); if (g('within')) { const w = g('within').args[0]; if (w.k === 'Range') o.push(`lo:${this.x(w.a)}`, `hi:${this.x(w.b)}`) }
    if (ty.lo === undefined && ty.hi === undefined && t === 'slider' && !g('within')) o.push('lo:0', 'hi:100'); if (t === 'slider' && ty.k === 'num') o.push('fine:1')
    const radio = t === 'pick' && ty.k !== 'file'; if (t === 'choice' || radio) { const fr = g('from')?.args[0]; if (fr) { const of = this.un(r(fr.ty).of), nm = of.k === 'row' || of.k === 'rec' || of.k === 'shape' ? null : 1; o.push(`o:()=>${this.x(fr)}${r(r(fr.ty).of).k === 'opt' ? '.filter(v=>v!=null)' : ''}`); if (!nm) { const lab = rowLabel(of); o.push(`ol:v=>v==null?"":v.${lab}`) } else if (of.k === 'kind') o.push(`ol:v=>$label(${this.kd(of.d)},v)`) } else o.push(`o:()=>${J(ty.d.cases.filter(c => !c.fields.length).map(c => c.name))}`, `ol:v=>$label(${this.kd(ty.d)},v)`) }
    const n = '$n' + ++this.hoist; let s = `const ${n}=${radio ? '$radios' : '$input'}(p,{${o.join(',')}},${J(radio ? cls + ' _fr' : cls)});` + this.deco(n, R, b)
    const on = b.body.filter(q => q.k === 'On'); if (b.act) s += `$on(${n},"change",${this.handler(b.act, 'event')});`; if (on.length) s += `{const p=${n};${this.sub(on)}}`
    return `{${s}}`
  }

  // ─── التجميع ───
  fnCode(d) {
    return this.with({ mod: d.mod, mode: 'act', lam: 0, pre: null, async: false, trusted: d.trusted, inA: this.side === 'server' && d.asyncS, top: false, usedC: false }, () => {
      const S = this.side === 'server', ps = d.params.map(p => p.sym.js), body = d.expr ? `return ${this.x(d.expr)};` : this.act(d.body), as = S ? d.asyncS : d.asyncC || this.async
      const L = this.lazy(d), needs = S && d.needs ? (L.length && d.trusted ? 'const $u=$c,$t=$c.trust();$c=$t;' : '') + this.gate(d, L) : ''; if (S && this.usedC && !this.needC(d)) throw Error(`${d.name} uses the request without receiving it`)
      return `${mark(d.mod, d)}${as ? 'async ' : ''}function ${d.sym.js}(${(S && this.needC(d) ? ['$c', ...ps] : ps).join(',')}){${S && d.trusted && !L.length ? '$c=$c.trust();' : ''}${needs}${body}}`
    })
  }
  // الشرط قبل القيم الافتراضية، لأن القيمة ممكن تكون نداء دالة. واللي يسأل عنها الشرط تنحسب قبله، والفاحص تأكد إنها ما تلمس شي (S035)
  gate(d, inits = d.params.filter(p => p.init)) {
    const first = asked(d.needs, inits), put = l => { const t = this.with({ trusted: false }, () => l.map(p => `if(${p.sym.js}===undefined)${p.sym.js}=${this.x(p.init)};`).join('')); return t && d.trusted ? `$c=$u;${t}$c=$t;` : t } // القيمة الافتراضية بصلاحية اللي ينادي، حتى لو الدالة trusted
    return put(inits.filter(p => first.has(p))) + (d.needs ? `if(!(${this.needs(d.needs)}))$c.deny();` : '') + put(inits.filter(p => !first.has(p)))
  }
  kindCode(has = () => true) { return [...this.kindsUsed].filter(has).map(d => { const p = this.with({ mod: d.mod || this.mods[0], mode: 'act' }, () => d.cases.map(c => `${J(c.name)}:${c.label ? '()=>' + this.x(c.label) : J(std.$text_capital((c.raw || c.name).replace(/_/g, ' ')))}`).join(',')); return `const K$${d.sym.js}={${p}};` }).join('\n') }
  flush(emit) { // يولّد كل دالة مستخدمة، ومعها اللي تستخدمه
    const done = new Set(), out = []; let more = true
    while (more) { more = false; for (const d of this.used.fns) if (!done.has(d)) { done.add(d); more = true; if (emit(d)) out.push({ fn: d, code: this.mine(d, () => this.fnCode(d)) }) } for (const d of this.used.tops) if (!done.has(d)) { done.add(d); more = true; out.push({ top: d, code: this.mine(d, () => this.topCode(d)) }) } }
    return out
  }
  // قيم أعلى الملف: كل وحدة تنكتب بعد اللي تحتاجها، حتى لو احتاجتها من داخل دالة
  tops(list) {
    const code = new Map(list.filter(f => f.top).map(f => [f.top, f])), out = [], seen = new Set(), go = d => { if (seen.has(d)) return; seen.add(d); look(d.x); if (code.has(d)) out.push(code.get(d)) }, look = q => {
      const s = q.k === 'Id' && q.sym; if (s?.top && (s.kind === 'let' || s.kind === 'var')) go(s.d); const f = q.fnc || (s?.kind === 'fn' && s.d); if (f && !seen.has(f)) { seen.add(f); for (const z of f.expr ? [f.expr] : f.body) look(z); for (const p of f.params) if (p.init) look(p.init) }
      const sh = q.shape || q.cast?.d; if (sh?.fields && !seen.has(sh)) { seen.add(sh); for (const p of sh.fields) if (p.init) look(p.init) } kids(q).forEach(look)
    }; this.ck.tops.forEach(d => code.has(d) && go(d)); return out
  }
  needs(q) { if (!needsMe(q) || isMe(q)) return this.cond(q); const me = this.side === 'server' ? this.C + '.me' : '$me()'; return alts(q).map(z => !isMe(z) && needsMe(z) ? `(${me}!=null&&(${this.cond(z)}))` : `(${this.cond(z)})`).join('||') }
  topCode(d) { return this.with({ top: true, mod: d.mod, mode: 'expr', lam: 0, pre: [] }, () => { const s = d.sym, x = this.x(d.x), pre = this.pre.map(q => q.c).join(''); if (this.side === 'server') return `const ${s.js}=${x};`; return pre + (d.k === 'Var' ? d.saved ? `const ${s.js}=$saved($cell(${x},${J('app:' + d.name)}),${J(d.name)},${D$(this.desc(d.sym.type))});` : `const ${s.js}=$cell(${x},${J('app:' + d.name)});` : s.reactive ? `const ${s.js}=$memo(()=>${x});` : `const ${s.js}=${x};`) }) }
  // حاوية وحدة تتوسّط بنفسها ولها حشوتها: هي إطار الصفحة، فما نحط لها إطار ثاني
  sized(body) { const els = body.filter(b => !TAGS[b.tag]?.meta && !['Var', 'Let', 'On', 'Tick', 'Frame', 'Watch', 'Fn'].includes(b.k)), has = n => els[0].props?.some(p => p.name === n); return els.length === 1 && els[0].k === 'El' && has('hcenter') && has('pad') }
  client() {
    this.side = 'client'; const ck = this.ck, pages = [], views = []
    const unit = (d, f) => { const u = { id: d.k + (d.name || d.pat || ''), layout: d.k === 'Layout' }; d.unit = u; return this.mine(d, () => this.with({ mod: d.mod, unit: u, mode: 'view', pre: null, lam: 0 }, f)) }
    const lay = ck.layout && !ck.film ? unit(ck.layout, () => this.view(ck.layout.body)) : null
    // فيلم: هو الصفحة الوحيدة، ومدخلاته تنكتب داخله
    // over فوق المشاهد حتى لو انكتب قبلها، فنرسمه آخر شي
    if (ck.film) { const d = ck.film, s = d.set, [w, h] = s.size?.v || [1080, 1920]; d.pat = '/'; d.path = ['/']; unit(d, () => { this.live(); const at = d.params.map(p => `const ${p.sym.js}=${this.opts.set && Object.hasOwn(this.opts.set, p.name) ? J(this.opts.set[p.name]) : p.init ? this.x(p.init) : 'null'};`).join(''); pages.push({ d, code: `{path:"/",re:/^\\/?$/,w:["div","_fl"],run(p,$a){${at}$film(p,{name:${J(d.name)},w:${w},h:${h},fps:${s.fps?.v || 30}${s.loudness ? `,loud:${s.loudness.v}` : ''},defs:"@@PAINT@@"});${this.view([...d.body.filter(b => b.tag !== 'over'), ...d.body.filter(b => b.tag === 'over')])}}}` }) }) }
    for (const d of ck.film ? [] : ck.pages) unit(d, () => {
      const ps = d.path.filter(p => typeof p === 'object'), full = this.outer(d.body).some(b => b.k === 'El' && ['main', 'section', 'header', 'footer', 'nav', 'stack', 'aside'].includes(b.tag)) || this.hasTag(d.body, 'main') || this.sized(this.outer(d.body)) // المؤلف رتّب الصفحة بنفسه
      const inner = this.hasTag(d.body, 'main') || (!d.bare && ck.layout && this.hasTag(ck.layout.body, 'main')), w = [inner ? 'div' : 'main', full ? '_w' : '_c _p']; if (!full) ck.uses.add('page$'); const body = this.view(d.body)
      const at = ps.length ? `({${ps.map(p => `${p.name}:${p.sym.js}`).join(',')}})` : '()', guard = d.needs ? `needs:${at}=>${this.needs(d.needs)},${d.redirect ? `to:${at}=>${this.x(d.redirect)},` : ''}` : ''
      pages.push({ d, code: `{path:${J(d.pat)},re:${where(d.path)},${ps.length ? `ps:[${ps.map(p => `[${J(p.name)},${D$(this.desc(p.ty))}]`).join(',')}],` : ''}${guard}${d.bare ? 'bare:1,' : ''}w:${J(w)},run(p,$a){${ps.map(p => `const ${p.sym.js}=$a.${p.name};`).join('')}${body}}}` })
    })
    const seen = new Set(); let more = true
    while (more) { more = false; for (const d of [...this.used.views]) if (!seen.has(d)) { seen.add(d); more = true; views.push({ view: d, code: unit(d, () => `${mark(d.mod, d)}function ${d.sym.js}(p,{${d.params.map(p => p.sym.js).join(',')}},$slot){${this.view(d.body)}}`) }) } }
    const fns = this.flush(d => d.place !== 'server'), tops = this.tops(fns)
    this.cext = new Set(this.used.ext)
    const liveOf = u => { const s = new Set(); const w = q => { if (!q || s.has(q)) return false; s.add(q); return q.live || [...(q.views || [])].some(v => w(v.unit)) }; return w(u) }
    const layLive = lay !== null && liveOf(ck.layout.unit); this.pageInfo = pages.map(p => ({ d: p.d, path: p.d.pat, live: liveOf(p.d.unit) || (layLive && !p.d.bare) || !!p.d.needs })); this.pageInfo.forEach((q, i) => { if (!q.live) pages[i].code = '{live:0,' + pages[i].code.slice(1) }); const rank = p => p.d.path.map(q => typeof q === 'string' ? '0' : '1').join('') + String(1e6 - p.d.pat.length); pages.sort((a, b) => a.d.path.filter(q => typeof q === 'object').length - b.d.path.filter(q => typeof q === 'object').length || (rank(a) < rank(b) ? -1 : 1))
    const write = (pages, lay, has) => { const xs = [...this.cext].filter(has).map(e => e.sym.js), t = (l, k) => l.filter(q => q[k] && has(q[k])).map(q => q.code).join('\n'); return `${xs.length ? `const {${xs.join(',')}}=E.ext||{};\n` : ''}${this.kindCode(has)}\n${t(tops, 'top')}\n${t(fns, 'fn')}\n${t(views, 'view')}\nreturn{pages:[${pages.map(p => p.code).join(',\n')}]${lay !== null ? `,layout(p,$out){${lay}}` : ''}${ck.theme.some(i => i.type === 'travel') ? ',travel:1' : ''}};` }
    // الصارم: الزائر ياخذ ملف فيه الصفحات المفتوحة بس وما تستخدمه. نص الصفحات المقفولة ما يوصله
    this.visitor = null; const open = ck.strict ? pages.filter(p => !(p.d.needs && signed(p.d.needs))) : pages
    if (open.length < pages.length) { const l = lay !== null && open.some(p => !p.d.bare), has = new Set(), go = d => { if (has.has(d)) return; has.add(d); for (const q of this.own.get(d) || []) go(q) }; open.forEach(p => go(p.d)); if (l) go(ck.layout); this.visitor = { code: write(open, l ? lay : null, d => has.has(d)), ext: [...this.cext].filter(d => has.has(d)), layout: l, live: this.pageInfo.some(q => q.live && open.some(p => p.d === q.d)) } }
    return write(pages, lay, () => true)
  }
  server() {
    const ck = this.ck; this.side = 'server'; this.used = this.srv.used; this.kindsUsed = this.srv.kindsUsed
    const S = (d, f) => this.with({ mod: d.mod, mode: 'act', lam: 0, pre: null, pmap: null, async: false, trusted: true, inA: !!d.waits || d.k === 'Test' || d.k === 'Page' }, f)
    const stores = ck.stores.map(st => S(st, () => {
      // كل طرف من or يصير قاعدة لحاله، واللي يقرا me يطبَّق على المسجلين فقط
      const rule = q => q.all !== null && q.all !== undefined ? `{all:${q.all}}` : alts(q.cond).map(z => `{${!isMe(z) && needsMe(z) ? 'me:1,' : ''}f:($c)=>({${this.small(() => this.pred(z)).join(',')}})}`).join(',')
      const by = v => { const a = st.rules.filter(x => x.verbs.includes(v)); return `${v}:[${a.filter(x => !x.only.length).map(rule).join(',')}]` }
      const fr = {}; for (const q of st.rules) for (const f of q.only) for (const v of q.verbs) ((fr[v] ||= {})[f] ||= []).push(rule(q))
      return `${st.name}:{f:{${st.fields.map(f => `${f.name}:{d:${D$(this.desc(f.ty))}${f.init ? `,init:($c)=>${this.x(f.init)}` : ''}${f.mods.unique ? ',u:1' : ''}${f.mods.index ? ',ix:1' : ''}${holds(f.ty) ? ',sec:1' : ''}}`).join(',')}},r:{${['read', 'create', 'change', 'delete'].map(by).join(',')}},fr:{${Object.entries(fr).map(([v, m]) => `${v}:{${Object.entries(m).map(([f, l]) => `${f}:[${l.join(',')}]`).join(',')}}`).join(',')}}${st.login ? `,login:${J(st.login.field)},pw:${J(st.fields.find(f => r(f.ty).of?.fmt === 'password')?.name)}` : ''}${st.built ? ',built:1' : ''}}`
    }))
    const wired = ck.fns.filter(d => d.wire && d.place === 'server'); wired.forEach(d => this.useFn(d))
    const apis = ck.apis.map(d => S(d, () => { const ps = d.path.filter(p => typeof p === 'object'); this.trusted = false; return `{method:${J(d.method)},path:${J(d.path.map(p => typeof p === 'object' ? '{' + p.name + '}' : p).join(''))},re:${where(d.path)},ps:[${ps.map(p => D$(this.desc(p.ty))).join(',')}],bs:[${d.params.map(p => `[${J(p.name)},${D$(this.desc(p.ty))},${p.init ? 1 : 0}]`).join(',')}],out:${D$(d.ctx.ret ? this.with({ full: true }, () => this.desc(d.ctx.ret, true)) : ['json'])},${d.waits ? 'async ' : ''}run($c${[...ps, ...d.params].map(p => ',' + p.sym.js).join('')}){${this.gate(d)}${this.act(d.body)}}}` }))
    const jobs = ck.jobs.map(d => S(d, () => `{every:${this.x(d.dur)},${d.waits ? 'async ' : ''}run($c){${this.act(d.body)}}}`))
    // تعبئة أول تشغيل: لو ما فيها انتظار تصير دالة عادية وتدخل في معاملة وحدة
    const seed = ck.seed ? S(ck.seed, () => { const b = this.act(ck.seed.body); return `${ck.seed.waits ? 'async ' : ''}($c)=>{${b}}` }) : ''
    const tests = this.opts.tests ? ck.tests.map(d => S(d, () => this.with({ trusted: false, inTest: true }, () => `{name:${J(d.name)},file:${J(d.mod.file)},async run($c,$t){${this.act(d.body)}}}`))) : []
    const each = ck.pages.filter(p => p.each).map(p => S(p, () => `${J(p.pat)}:async($c)=>${this.x(p.each)}`))
    const fns = this.flush(d => d.place !== 'client'), tops = this.tops(fns)
    const qs = this.queries.map(q => `${q.id}:{a:[${q.descs.map(D$).join(',')}],k:${J(q.kind)},s:${J(q.stores)},p:${J(q.proj)},f:($c,$p)=>(${q.code})}`)
    const acts = wired.map(d => `${d.sym.js}:{a:[${d.pt.map(t => D$(this.desc(t))).join(',')}],o:${D$(this.desc(d.rt, true))},${d.writes ? 'w:1,' : ''}f:${d.sym.js}}`)
    const muts = this.muts.map(m => `${m.id}:${J({ v: m.v, st: m.st, f: m.fields, p: m.proj })}`)
    const xs = [...this.used.ext].map(e => e.sym.js); this.sext = new Set(this.used.ext); return `${xs.length ? `const {${xs.join(',')}}=$rt.ext;\n` : ''}${this.kindCode()}\n${tops.map(q => q.code).join('\n')}\n${fns.filter(f => f.fn).map(f => f.code).join('\n')}\nreturn{stores:{${stores.join(',\n')}},queries:{${qs.join(',\n')}},actions:{${acts.join(',\n')}},muts:{${muts.join(',\n')}},apis:[${apis.join(',\n')}],jobs:[${jobs.join(',\n')}],${seed ? `seed:${seed},` : ''}tests:[${tests.join(',\n')}],each:{${each.join(',')}},signup:${J([...(this.signF || [])])},auth:${J([...(this.auths || [])].sort())},secrets:${J((ck.secrets || []).map(s => [s.name, s.env]))}${ck.user ? `,user:${J(ck.user.name)},me:${J(this.proj({ st: ck.user, o: ck.meO }))}` : ''}${ck.audit ? `,audit:${J({ skip: ck.audit.skip.map(q => q.store + (q.field ? '.' + q.field : '')), show: ck.audit.show.map(q => q.store + '.' + q.field) })}` : ''}};`
  }
}
export { finish, isRem, METHODS }
