// خدمة اللغة: صافية بلا قرص ولا شبكة، فتشتغل في المحرر وفي Playground بنفس الملف
import { verify, message } from '../compiler/index.js'
import { ICONS } from '../compiler/icons.js'
import { format } from '../compiler/format.js'
import { r, show, METHODS, MUTS, FNS, HTTP, fieldsOf } from '../compiler/types.js'
import { TAGS, PROPS, SVGPROPS, VARIANTS, EVENTS, COLORS, MOTION_NAMES } from '../compiler/vocab.js'
import { AR, AR_REV } from '../compiler/arabic.js'
import { TAG_DOC, PROP_DOC, VARIANT_DOC, WORD_DOC, TYPE_DOC, EVENT_DOC, MOTION_DOC, libDoc } from './words.js'

const has = Object.hasOwn, W = /[\p{L}\p{M}\p{N}_]/u, SKIP = new Set(['sym', 'uses', 'fx', 'ctx', 'mod', 'fmap', 'pt', 'rt', 'scope', 'target', 'view', 'ext', 'fnc', 'st', 'kd', 'case', 'ccase', 'kcase', 'kall', 'ty', 'ref', 'd', 'unit', 'vt', 'at', 'want', 'js', 'store$'])
export const word = (src, i) => { let a = i, b = i; while (a > 0 && W.test(src[a - 1])) a--; while (b < src.length && W.test(src[b])) b++; return { s: a, e: b, w: src.slice(a, b) } }
const en = w => has(AR, w) ? AR[w] : w, pick = (d, l) => d ? (typeof d === 'string' ? d : l === 'ar' ? d[1] : d[0]) : ''

export class Service {
  // host: {read, resolve}. نفس اللي يستخدمه المترجم
  constructor(host, { lang = 'en' } = {}) { this.host = host; this.lang = lang }
  open(entry) {
    const a = verify(entry, this.host, { tests: 1 }); this.entry = entry; this.mods = a.mods; this.ck = a.ck; this.diags = a.diags; return this.diags
  }
  mod(file) { return this.mods?.find(m => m.file === file) }
  problems(file) { return this.diags.filter(d => d.file === file).map(d => { const m = message(d, this.lang); return { ...d, message: m.title, fix: m.fix, near: d.x?.near } }) }
  // أصغر عقدة تحت المؤشر
  nodeAt(m, i) {
    let best = null; const seen = new Set(); const go = n => { if (!n || typeof n !== 'object' || seen.has(n) || n instanceof Map || n instanceof Set) return; seen.add(n); if (Array.isArray(n)) return n.forEach(go); if (typeof n.s === 'number' && n.k) { const s = n.ns ?? n.s, e = n.ne ?? n.e; if (i >= s && i <= e && (!best || e - s <= best.e - best.s)) best = { n, s, e } } for (const k in n) if (!SKIP.has(k) && n[k] && typeof n[k] === 'object') go(n[k]) }
    go(m.ast.decls); return best?.n
  }
  // الاسم تحت المؤشر: رمز، حقل، أو كلمة من اللغة
  at(file, i) {
    const m = this.mod(file); if (!m) return null; const w = word(m.src, i); if (!w.w) return null
    const hit = (this.ck.refs || []).find(q => q.file === file && q.s <= i && i <= q.e && this.span(m, q)); if (hit) return { ...w, sym: hit.sym }
    for (const s of this.syms()) if (this.fileOf(s) === file && s.s <= i && i <= s.e && s.e > s.s) return { ...w, sym: s }
    const n = this.nodeAt(m, i); if (n?.k === 'Mem') { const o = r(n.o.ty || {}), t = o.k === 'opt' ? r(o.of) : o; if (t.k === 'row') { const f = t.st.fmap?.[n.name]; if (f) return { ...w, field: f, store: t.st, node: n } } return { ...w, node: n, on: t } } if (n?.k === 'Id' && n.field) { const f = this.fieldNamed(n.name); if (f) return { ...w, field: f[1], store: f[0], node: n } }
    for (const st of this.ck.stores) if ((st.sym?.mod || {}).file === file) for (const f of st.fields) if (f.s <= i && i <= f.s + f.name.length) return { ...w, field: f, store: st }
    return { ...w, node: n }
  }
  fieldNamed(n) { for (const st of this.ck.stores) if (st.fmap?.[n]) return [st, st.fmap[n]]; return null }
  span(m, q) { const t = m.src.slice(q.s, q.e), n = q.sym.name; return t === n || t.startsWith(n) }
  syms() { const o = []; for (const m of this.mods) for (const s of m.scope?.v.values() || []) if (s.mod === m) o.push(s); for (const { s, diag } of this.ck.locals || []) if (s.s || s.e) { s.file = diag.file; o.push(s) } return o }
  fileOf(s) { return s.mod?.file || s.file || (s.kind === 'case' ? s.d?.sym?.mod?.file : null) }
  sigOf(s) {
    const d = s.d, ps = () => '(' + (d.params || []).map((p, i) => { const t = p.ty || d.pt?.[i]; return `${p.var ? 'var ' : ''}${p.name}${t ? ' ' + show(t) : ''}${p.init ? ' = …' : ''}` }).join(', ') + ')'
    switch (s.kind) { case 'fn': return `${d.trusted ? 'trusted ' : ''}${d.server ? 'server ' : ''}fn ${s.name}${ps()}${d.rt && r(d.rt).k !== 'unit' ? ' ' + show(d.rt) : ''}`; case 'extern': return `${d.side && d.side !== 'any' ? d.side + ' ' : ''}fn ${s.name}${ps()}${d.rt && r(d.rt).k !== 'unit' ? ' ' + show(d.rt) : ''}`; case 'view': return `view ${s.name}${ps()}`; case 'store': return `store ${s.name}\n${d.fields.map(f => '  ' + this.fieldSig(f)).join('\n')}`; case 'shape': return `shape ${s.name}\n${d.fields.map(f => '  ' + f.name + (f.ty ? ' ' + show(f.ty) : '')).join('\n')}`; case 'kind': return `kind ${s.name} = ${d.cases.map(c => c.name).join(' | ')}`; case 'case': return `${s.d?.name || 'kind'}.${s.name}`; case 'look': return `look ${s.name}`; case 'motion': return `motion ${s.name}`; case 'secret': return `secret ${s.name}` }
    const t = s.type || d?.sym?.type; return `${s.kind === 'var' ? 'var' : s.kind === 'let' ? 'let' : '(' + ({ vparam: 'parameter', param: 'parameter', item: 'item', idx: 'position', it: 'item' }[s.kind] || s.kind) + ')'} ${s.name}${t ? ' ' + show(t) : ''}`
  }
  fieldSig(f) { return `${f.name}${f.ty ? ' ' + show(f.ty) : ''}${['unique', 'index', 'secret'].filter(k => f.mods?.[k]).map(k => ' ' + k).join('')}` }
  docOf(s) { const m = s.mod || this.mod(this.fileOf(s)); if (!m || !s.top) return ''; const ls = m.src.slice(0, s.d?.s ?? s.s).split('\n'); ls.pop(); const o = []; while (ls.length && /^\s*---/.test(ls.at(-1))) o.unshift(ls.pop().replace(/^\s*---\s?/, '')); return o.join('\n') }
  where(s) { if (s.kind !== 'fn' || !s.d.place) return ''; const L = this.lang === 'ar'; return { server: L ? 'يشتغل على الخادم. المترجم يكتب طلب الشبكة.' : 'Runs on the server. The compiler writes the request.', client: L ? 'يشتغل في المتصفح.' : 'Runs in the browser.', any: '' }[s.d.place] || '' }
  hover(file, i) {
    const m = this.mod(file); if (!m) return null; const h = this.at(file, i); if (!h) return null; const mk = (code, ...t) => ({ s: h.s, e: h.e, code, text: t.filter(Boolean).join('\n\n') })
    if (h.sym) return mk(this.sigOf(h.sym), this.docOf(h.sym), this.where(h.sym))
    if (h.field) { const ru = h.store.rules.filter(q => q.only.includes(h.field.name)); return mk(`${h.store.name}.${this.fieldSig(h.field)}`, ru.length ? ru.map(q => m.src.slice(q.s, q.e).trim()).join('\n') : '') }
    const w = en(h.w), n = h.node
    if (n?.k === 'Mem' && h.on) { const M = METHODS[h.on.k]?.[n.name] ?? MUTS[h.on.k]?.[n.name]; if (M !== undefined) return mk(`${show(h.on)}.${n.name}${M.startsWith('(') ? '' : ' '}${M}`, pick(libDoc(h.on.k, n.name), this.lang)); if (n.ty) return mk(`${n.name} ${show(n.ty)}`) }
    const line = m.src.slice(m.src.lastIndexOf('\n', h.s - 1) + 1, h.s), first = !line.trim(), L = (d, k) => mk(k, pick(d, this.lang), h.w !== w ? `= ${w}` : '')
    if (n?.k === 'El' && first && has(TAG_DOC, w)) return L(TAG_DOC[w], `${w}`); if (/\bon\s+$|(^|\s)عند\s+$/.test(line) && has(EVENT_DOC, w)) return L(EVENT_DOC[w], `on ${w}`)
    if (!first && n && ['El', 'Use$', 'Look', 'Prop', 'Motion'].includes(n.k) || (!first && !n?.ty && has(PROP_DOC, w))) { if (has(VARIANT_DOC, w) && m.src[h.e] === '(') return L(VARIANT_DOC[w], `${w}( … )`); if (has(PROP_DOC, w)) return L(PROP_DOC[w], `${w}${this.propArgs(w)}`); if (has(MOTION_DOC, w)) return mk(w, MOTION_DOC[w]) }
    if (has(FNS, w) && (n?.k === 'Id' || n?.k === 'Call')) return mk(`${w}${FNS[w].sig}`, pick(libDoc('fn', w), this.lang)); if (has(WORD_DOC, w)) return L(WORD_DOC[w], w); if (has(TYPE_DOC, w)) return L(TYPE_DOC[w], w)
    if (n?.ty && n.s <= i) return mk(show(n.ty)); return null
  }
  propArgs(w) { const a = (PROPS[w] || SVGPROPS[w])?.[0]; return a?.length ? ' ' + a.map(x => typeof x === 'object' ? (x.opt ? '[' : '') + x.kw.join('|') + (x.opt ? ']' : '') : x.endsWith('?') ? `[${x.slice(0, -1)}]` : x).join(' ') : '' }
  definition(file, i) { const h = this.at(file, i); if (!h) return null; if (h.sym) { const f = this.fileOf(h.sym); return f && h.sym.e ? { file: f, s: h.sym.s, e: h.sym.e } : null } if (h.field) return { file: h.store.sym.mod.file, s: h.field.s, e: h.field.s + h.field.name.length }; const t = this.importAt(file, i); return t }
  importAt(file, i) { const d = this.mod(file).ast.decls.find(d => d.k === 'Use' && d.s <= i && i <= d.e && d.target); return d ? { file: d.target.file, s: 0, e: 0 } : null }
  references(file, i) {
    const h = this.at(file, i); if (!h?.sym) return h?.field ? this.fieldRefs(h) : []; const s = h.sym, o = new Map(), put = (f, a, b) => { const m = this.mod(f); if (m && m.src.slice(a, b) === s.name) o.set(f + ':' + a, { file: f, s: a, e: b }) }
    put(this.fileOf(s), s.s, s.s + s.name.length); for (const q of this.ck.refs || []) if (q.sym === s) put(q.file, q.s, q.s + s.name.length); return [...o.values()].sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : a.s - b.s)
  }
  fieldRefs(h) { const o = [{ file: h.store.sym.mod.file, s: h.field.s, e: h.field.s + h.field.name.length }]; for (const m of this.mods) { const seen = new Set(), go = n => { if (!n || typeof n !== 'object' || seen.has(n) || n instanceof Map || n instanceof Set) return; seen.add(n); if (Array.isArray(n)) return n.forEach(go); if (n.k === 'Mem' && n.name === h.field.name && n.o.ty) { const t = r(n.o.ty), u = t.k === 'opt' ? r(t.of) : t; if (u.k === 'row' && u.st === h.store) o.push({ file: m.file, s: n.ns, e: n.ne }) } for (const k in n) if (!SKIP.has(k)) go(n[k]) }; go(m.ast.decls) } return o }
  // إعادة التسمية تشمل كل الملفات. الحقول والحالات ما تتغير هنا لأنها تغيّر بيانات محفوظة
  rename(file, i, name) { const h = this.at(file, i); if (!h?.sym || !['var', 'let', 'fn', 'view', 'param', 'vparam', 'item', 'idx', 'look', 'motion', 'shape', 'kind'].includes(h.sym.kind)) return { error: h?.field ? 'Renaming a field would lose the saved data. Add a new field instead.' : 'This cannot be renamed.' }; if (!/^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u.test(name) || has(AR, name) || has(WORD_DOC, name) || has(TAGS, name)) return { error: `"${name}" cannot be used as a name.` }; return { edits: this.references(file, i).map(q => ({ ...q, text: name })) } }
  symbols(file) { const m = this.mod(file), o = []; if (!m) return o; const K = { Store: 'store', Shape: 'shape', Kind: 'kind', Fn: 'fn', View: 'view', Page: 'page', Look: 'look', Motion: 'motion', Test: 'test', Api: 'api', Let: 'let', Var: 'var', App: 'app', Theme: 'theme', Film: 'film', Layout: 'layout', Secret: 'secret', Every: 'every' }; for (const d of m.ast.decls) { const k = K[d.k]; if (!k) continue; o.push({ name: k === 'page' ? d.pat : k === 'api' ? `${d.method || ''} ${d.pat || ''}`.trim() || 'api' : k === 'test' ? m.src.slice(d.s, m.src.indexOf('\n', d.s) < 0 ? undefined : m.src.indexOf('\n', d.s)).replace(/^\S+\s+/, '') : typeof d.name === 'string' ? d.name : k, kind: k, s: d.s, e: d.e, ns: d.ns ?? d.s, ne: d.ne ?? d.s + k.length, kids: (d.fields || []).map(f => ({ name: f.name, kind: 'field', s: f.s, e: f.e, ns: f.s, ne: f.s + f.name.length })) }) } return o }
  format(file) { const m = this.mod(file); return m ? format(m.src) : null }
  colors(file) { const m = this.mod(file); return m ? [...m.src.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\p{L}\p{N}_])/gu)].map(q => { let h = q[1]; if (h.length < 5) h = [...h].map(c => c + c).join(''); const v = [0, 2, 4, 6].map(k => h.slice(k, k + 2)).map(x => x ? parseInt(x, 16) / 255 : 1); return { s: q.index, e: q.index + q[0].length, rgba: v } }) : [] }

  // الإكمال: نحدد السياق من السطر نفسه، ثم ننادي المترجم على نسخة سليمة
  complete(file, i, src) {
    const ls = src.lastIndexOf('\n', i - 1) + 1, w = word(src, i), line = src.slice(ls, w.s), o = [], seen = new Set(), L = this.lang
    const add = (label, kind, detail = '', doc = '', insert) => { if (seen.has(label)) return; seen.add(label); o.push({ label, kind, detail, doc: pick(doc, L), insert }) }, done = () => ({ s: w.s, e: i, items: o })
    const inStr = this.inString(line); if (inStr === 1 || /(^|\s)--/.test(line.replace(/"(\\.|[^"\\])*"/g, ''))) return done()
    if (/\.$/.test(line) && !/\.\.$/.test(line)) { this.members(file, src, w.s, w.e, add); return done() }
    const head = this.head(src, ls), tail = line.trim(), toks = tail ? tail.split(/\s+/) : [], first = en(toks[0] || ''), prev = en((toks.at(-1) || '').replace(/^.*[({,]/, '')), pre = w.s === ls
    if (pre) { for (const [n, s] of SNIPS) add(n, 'keyword', '', WORD_DOC[n], s); return done() }
    const cur = this.fresh(file, src, w), names = () => { this.names(cur, src, i, add) }, kinds = () => { for (const s of cur.scope?.v.values() || []) if (['store', 'shape', 'kind'].includes(s.kind)) add(s.name, 'type', s.kind); for (const t in TYPE_DOC) add(t, 'type', '', TYPE_DOC[t]) }
    if (/(^|\s)(to|go|visit|else|إلى|اذهب|زيارة|وإلا)\s+\/?$/.test(line) || /(^|\s)\/[\p{L}\p{N}_/-]*$/u.test(line)) { for (const d of this.ck.pages) add(d.pat, 'page', '', ''); return done() }
    if (prev === 'icon') { for (const n in ICONS) add(n, 'icon'); return done() } if (prev === 'on') { for (const e in EVENTS) add(e, 'event', '', EVENT_DOC[e]); return done() }
    if (['color', 'bg', 'fill', 'stroke', 'edge', 'border'].includes(prev)) { for (const c of [...COLORS, ...this.ck.colors.keys()]) add(c, 'color'); if (prev !== 'edge') return done() } if (['enter', 'exit', 'reveal', 'loop'].includes(prev) && head !== 'store') { for (const n of MOTION_NAMES) add(n, 'motion', '', MOTION_DOC[n]); for (const s of cur.scope?.v.values() || []) if (s.kind === 'motion') add(s.name, 'motion'); return done() }
    const pk = (PROPS[prev]?.[0] || []).find(a => typeof a === 'object'); if (pk && toks.length > 1) for (const k of pk.kw) add(k, 'value')
    if (head === 'store' || head === 'shape') { if (!tail) { if (head === 'store') for (const k of ['read', 'create', 'change', 'delete']) add(k, 'keyword', '', WORD_DOC[k], `${k} \${1|everyone,nobody,when owner == me|}`); add('login by', 'keyword', '', WORD_DOC.login) } else if (['read', 'create', 'change', 'delete'].includes(first.replace(/,$/, ''))) { for (const k of ['everyone', 'nobody', 'when']) add(k, 'keyword', '', WORD_DOC[k]); names(); const st = this.storeOf(cur, src, ls); for (const f of st?.fields || []) add(f.name, 'field', this.fieldSig(f)) } else if (toks.length === 1) kinds(); else { for (const k of ['unique', 'index', 'secret']) add(k, 'keyword', '', WORD_DOC[k]); names() } return done() }
    if (head === 'theme' || head === 'app') { for (const k of head === 'app' ? ['languages', 'currency', 'theme', 'title', 'description', 'icon', 'url', 'image'] : [...COLORS, 'font', 'radius', 'display', 'mono']) add(k, 'keyword', '', WORD_DOC[k]); return done() }
    const inView = ['page', 'view', 'layout', 'film'].includes(head) && !this.inAction(src, ls)
    if (inView && !tail) { if (head === 'film') for (const k of ['size', 'fps', 'language', 'theme', 'loudness']) add(k, 'keyword', '', WORD_DOC[k] || PROP_DOC[k]); for (const t in TAGS) if (!TAGS[t].film || head === 'film') add(t, 'tag', '', TAG_DOC[t]); for (const s of cur.scope?.v.values() || []) if (s.kind === 'view') add(s.name, 'view', this.sigOf(s), this.docOf(s)); for (const k of ['let', 'var', 'if', 'else', 'for', 'match', 'on', 'every', 'slot']) add(k, 'keyword', '', WORD_DOC[k]); return done() }
    if (!tail) for (const k of ['let', 'var', 'if', 'else', 'for', 'while', 'match', 'return', 'fail', 'try', 'print', 'notice', 'go', 'add', 'delete', 'stop', 'skip', 'together', 'background', 'expect', 'as', 'pause']) add(k, 'keyword', '', WORD_DOC[k])
    if ((inView && toks.length && (has(TAGS, first) || cur.scope?.v.get(first)?.kind === 'view') && !line.includes('->') && inStr !== 2 && !/(^|\s)(if|إذا)\s/.test(line.slice(1))) || head === 'look') { for (const p in PROPS) if (!['film', 'paint', 'fit'].includes(PROPS[p][2]) || head === 'film' || (PROPS[p][2] !== 'film' && head === 'view')) add(p, 'prop', p + this.propArgs(p), PROP_DOC[p]); if (['svg', 'g', 'path', 'circle', 'rect', 'line', 'polyline', 'label'].includes(first)) for (const p in SVGPROPS) add(p, 'prop', p + this.propArgs(p)); for (const v of VARIANTS) add(v, 'prop', '', VARIANT_DOC[v], `${v}($1)`); for (const s of cur.scope?.v.values() || []) if (s.kind === 'look') add(s.name, 'look') }
    if (/\)\s*$|\b(fn|view)\b[^)]*\b\p{L}+\s$/u.test(line) && /^(trusted |server |دالة|fn|view|عرض)/.test(tail)) kinds(); names(); for (const k of ['where', 'by', 'desc', 'limit', 'yes', 'no', 'none', 'and', 'or', 'not', 'in', 'mod', 'if', 'then', 'else', 'try', 'add']) add(k, 'keyword', '', WORD_DOC[k] || ''); return done()
  }
  inString(l) { let q = 0, d = 0; for (let k = 0; k < l.length; k++) { const c = l[k]; if (q && !d) { if (c === '\\') k++; else if (c === '"') q = 0; else if (c === '{') d = 1 } else if (q) { if (c === '}') d = 0 } else if (c === '"') q = 1 } return q ? (d ? 2 : 1) : 0 }
  head(src, ls) { const b = src.slice(0, ls).split('\n'); for (let k = b.length - 1; k >= 0; k--) if (/^\S/.test(b[k]) && !b[k].startsWith('--')) { const t = b[k].split(/[\s(]+/).map(en); return ['trusted', 'server'].includes(t[0]) ? 'fn' : t[0] } return '' }
  // هل السطر داخل كتلة -> أو on ؟
  inAction(src, ls) { const L = src.slice(0, ls).split('\n'), ind = s => /^ */.exec(s)[0].length; let cur = ind(src.slice(ls, (src.indexOf('\n', ls) + 1 || src.length + 1) - 1)); for (let k = L.length - 2; k >= 0; k--) { if (!L[k].trim()) continue; const n = ind(L[k]); if (n >= cur) continue; cur = n; if (/->\s*$/.test(L[k]) || (/^\s*(on|عند)\s/.test(L[k]))) return true; if (!n) return false } return false }
  storeOf(cur, src, ls) { return this.ck.stores.find(d => d.sym?.mod === cur && d.s < ls && ls <= d.e + 1) || this.ck.stores.filter(d => d.s < ls).at(-1) }
  // ملف مؤقت نضع فيه اسمًا مكان المؤشر حتى يبقى قابلًا للفهم
  fresh(file, src, w, mark = null) { const h = this.host, keep = h.read, text = mark ? src.slice(0, w.s) + mark + src.slice(w.e) : src; h.read = f => f === file ? text : keep.call(h, f); try { this.open(this.entry || file) } catch {} finally { h.read = keep } return this.mod(file) || { scope: { v: new Map() }, src: text, ast: { decls: [] } } }
  members(file, src, s, e, add) {
    const M = 'zz9q'; let text = src.slice(0, s) + M + src.slice(e); const cur = this.fresh(file, text, { s: 0, e: 0 }), n = this.nodeAt(cur, s + 1), o = n?.k === 'Mem' && n.name === M ? n.o : null; const obj = /([\p{L}_][\p{L}\p{N}_]*)\.$/u.exec(src.slice(0, s))?.[1]
    if (obj === 'http') { for (const k in HTTP) add(k, 'method', HTTP[k], libDoc('fn', 'http.' + k)); return } if (obj) { const y = cur.scope?.v.get(obj); if (y?.kind === 'kind') { for (const c of y.d.cases) add(c.name, 'case'); add('all', 'method', 'list ' + y.name); return } }
    if (!o?.ty) return; let t = r(o.ty); if (t.k === 'opt') t = r(t.of); if (t.k === 'secret') t = r(t.of)
    if (t.k === 'row') { for (const f of t.st.fields) if (r(f.ty || {}).k !== 'secret') add(f.name, 'field', this.fieldSig(f)); add('id', 'field', 'id text') } else if (t.k === 'rec' || t.k === 'shape') for (const [k, v] of Object.entries(fieldsOf(t))) add(k, 'field', `${k} ${show(v)}`)
    if (t.k === 'page') for (const k of ['sees', 'click', 'fill', 'check', 'pick', 'press', 'submit', 'go', 'count', 'text', 'path', 'title', 'status']) add(k, 'method')
    for (const T of [METHODS[t.k], MUTS[t.k]]) for (const [k, v] of Object.entries(T || {})) add(k, 'method', `${k}${v.startsWith('(') ? '' : ' '}${v}`, libDoc(t.k, k))
  }
  names(cur, src, i, add) {
    const upto = src.slice(0, i).split('\n'), L = upto.length, ind = s => /^ */.exec(s)[0].length, all = src.split('\n')
    const line = p => src.slice(0, p).split('\n').length; for (const { s, diag } of this.ck.locals || []) { if (diag.file !== cur.file || !s.e || s.s >= i) continue; const a = line(s.s); let ok = a <= L, base = ind(all[a - 1] || ''); const param = ['param', 'vparam', 'item', 'idx'].includes(s.kind) || /^\s*(page|صفحة|for|لكل)/.test(all[a - 1] || ''); for (let k = a; ok && k < L; k++) { const q = all[k]; if (q === undefined || (!q.trim() && k !== L - 1)) continue; if (param ? ind(q) <= base : ind(q) < base) ok = false } if (ok) add(s.name, s.kind === 'var' ? 'var' : 'let', this.sigOf(s)) }
    for (const s of cur.scope?.v.values() || []) if (['fn', 'store', 'let', 'var', 'case', 'kind', 'extern', 'secret'].includes(s.kind)) add(s.name, s.kind, this.sigOf(s).split('\n')[0], this.docOf(s)); if (this.ck.user) { add('me', 'let', `me ${this.ck.user.name}?`, WORD_DOC.me); add('signup', 'fn'); } for (const k of ['now', 'today', 'lang', 'dark', 'route', ...(this.head(src, src.lastIndexOf('\n', i - 1) + 1) === 'film' ? ['clock'] : [])]) add(k, 'let', '', WORD_DOC[k]); for (const f in FNS) if (FNS[f].fx !== 'auth' || this.ck.user) add(f, 'fn', f + FNS[f].sig, libDoc('fn', f))
  }
  // توقيع الدالة أثناء كتابة معاملاتها
  signature(file, i, src) { let d = 0, n = 0, k = i - 1; for (; k >= 0 && src[k] !== '\n'; k--) { const c = src[k]; if (c === ')' || c === ']' || c === '}') d++; else if (c === '(' || c === '[' || c === '{') { if (!d) break; d-- } else if (c === ',' && !d) n++ } if (src[k] !== '(') return null; const w = word(src, k); if (!w.w) return null; const mem = src[w.s - 1] === '.'; let label = ''; if (mem) { for (const T of [METHODS, MUTS]) for (const t of Object.values(T)) if (has(t, w.w) && t[w.w].startsWith('(')) label ||= w.w + t[w.w] } else { const s = this.mod(file)?.scope?.v.get(w.w); label = s && ['fn', 'view', 'extern'].includes(s.kind) ? this.sigOf(s).replace(/^(\w+ )*(?=\S+\()/, '') : has(FNS, w.w) ? w.w + FNS[w.w].sig : '' } if (!label) return null; const a = label.indexOf('('), z = label.lastIndexOf(')'), ps = []; let q = 0, st = a + 1; for (let j = a + 1; j <= z; j++) { const c = label[j]; if (c === '(' || c === '{') q++; else if ((c === ')' && j < z) || c === '}') q--; else if ((c === ',' && !q) || j === z) { if (j > st) ps.push([st, j]); st = j + 2 } } return { label, params: ps, active: n } }
  // إصلاحات جاهزة
  fixes(file) { const m = this.mod(file); return this.problems(file).flatMap(d => { const o = [], t = m.src.slice(d.s, d.e); if (d.near && /^[\p{L}_]/u.test(t)) o.push({ d, title: `${this.lang === 'ar' ? 'غيّرها إلى' : 'Change to'} "${d.near}"`, s: d.s, e: d.e, text: d.near }); if (d.code === 'W008') o.push({ d, title: this.lang === 'ar' ? 'ابدأ الاسم بـ _' : 'Start the name with _', s: d.s, e: d.s, text: '_' }); if (d.code === 'T012') { const k = m.src[d.s - 1] === '.' ? d.s - 1 : -1; if (k > 0) o.push({ d, title: this.lang === 'ar' ? 'استخدم ?.' : 'Use ?.', s: k, e: k, text: '?' }) } return o }) }
}
const SNIPS = [['app', 'app "${1:Name}"\n'], ['theme', 'theme\n  brand ${1:#0a6b52}\n'], ['page', 'page /${1:path}\n  title "${2:Title}"\n  $0'], ['view', 'view ${1:Name}(${2:text text})\n  $0'], ['layout', 'layout\n  header\n    $1\n  main\n    slot'], ['store', 'store ${1:Name}\n  ${2:title text 1..80}\n  read, create, change, delete ${3|everyone,nobody,when owner == me|}\n'], ['shape', 'shape ${1:Name}\n  $0'], ['kind', 'kind ${1:Name} = ${2:one} | ${3:two}'], ['fn', 'fn ${1:name}($2)\n  $0'], ['trusted fn', 'trusted fn ${1:name}($2) needs ${3:me}\n  $0'], ['server fn', 'server fn ${1:name}($2)\n  $0'], ['look', 'look ${1:name} = $0'], ['film', 'film ${1:name}\n  size 1080 1920\n  scene ${2:3s}\n    h1 "$0" enter rise\n'], ['motion', 'motion ${1:name}\n  from opacity 0\n  to opacity 1\n'], ['test', 'test "${1:what it does}"\n  let p = visit /\n  expect p.sees("$0")'], ['api', 'api GET /api/${1:path}\n  return $0'], ['every', 'every ${1:1h}\n  $0'], ['seed', 'seed\n  add ${1:Item} {$0}'], ['use', 'use ${1:Name} from "./${2:file}"'], ['secret', 'secret ${1:NAME}'], ['let', 'let ${1:name} = $0'], ['var', 'var ${1:name} = $0']]
