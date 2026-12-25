// المترجم كما يستخدمه الـ Playground والموقع: نص داخل، ونتيجة جاهزة للعرض خارج. ما يعتمد على Node ولا على المتصفح
import { compile, analyze, lineCol, message } from '../compiler/index.js'
import { tree, SKIP } from '../compiler/tree.js'
import { format } from '../compiler/format.js'
import { Service } from '../lsp/service.js'

const norm = p => p.replace(/^\.\//, '')
export const hostOf = files => ({ read: f => files[f], resolve: (p, from, raw) => { const q = norm(p); return files[q] !== undefined ? q : !raw && files[q + '.hariri'] !== undefined ? q + '.hariri' : null } })
const clean = t => t.replace(/\u0002\d+:\d+\u0003/g, '')
export function problems(diags, files, lang) {
  return diags.map(d => { const src = files[d.file] ?? '', a = lineCol(src, d.s), b = lineCol(src, d.e), m = message(d, lang); return { file: d.file, code: d.code, sev: d.sev, s: d.s, e: Math.max(d.e, d.s + 1), line: a.line ?? a[0], col: a.col ?? a[1], end: b.line ?? b[0], text: m.title, fix: m.fix || '' } })
}
// وين يشتغل كل سطر: server أو browser أو both أو style، حسب الناتج الفعلي
export function sides(out, file) {
  const m = out.mods.find(x => x.file === file) || out.mods.at(-1), idx = m.idx ?? out.mods.indexOf(m), n = m.src.split('\n').length, starts = [0]; for (let i = 0; i < m.src.length; i++) if (m.src[i] === '\n') starts.push(i + 1)
  const line = p => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const q = (lo + hi + 1) >> 1; starts[q] <= p ? lo = q : hi = q - 1 } return lo }
  const B = new Set(), S = new Set(), Y = new Set(), from = (t, set) => { for (const x of t.matchAll(/\u0002(\d+):(\d+)\u0003/g)) if (+x[1] === idx) set.add(line(+x[2])) }; from(out.code.client, B); from(out.code.server, S)
  // سطر في الصفحة يطلب من الخادم: استعلام، تعديل بيانات، أو نداء دالة خادم
  const calls = d => { const seen = new Set(), go = n => { if (!n || typeof n !== 'object' || seen.has(n)) return; seen.add(n); if (Array.isArray(n)) return n.forEach(go); if (n instanceof Map || n instanceof Set) return; if (typeof n.s === 'number' && (n.remote || n.qid || ['Add', 'Delete'].includes(n.k) || (n.k === 'Call' && (n.fnc?.place === 'server' || ['login', 'logout', 'signup'].includes(n.std))))) S.add(line(n.s)); for (const k in n) if (!SKIP.has(k) && !['fnc', 'ext', 'shape', 'ccase', 'argv', 'meth', 'd'].includes(k)) go(n[k]) }; go(d.body) }
  const all = (d, set) => { for (let i = line(d.s); i <= line(Math.max(d.s, d.e - 1)); i++) if (m.src.slice(starts[i], starts[i + 1] ?? m.src.length).trim()) set.add(i) }, live = new Map(out.pages.map(p => [p.path, p.live]))
  for (const d of m.ast.decls) { if (['Store', 'Seed', 'Every', 'Api', 'Secret', 'Audit'].includes(d.k)) all(d, S); else if (['Theme', 'Look', 'Motion'].includes(d.k)) all(d, Y); else if (d.k === 'Fn') { if (d.place === 'server') all(d, S); else if (B.has(line(d.s)) || [...B].some(i => i > line(d.s) && i <= line(d.e - 1))) all(d, B) } else if (d.k === 'Page' && live.get(d.pat) === false) { for (let i = line(d.s); i <= line(d.e - 1); i++) B.delete(i) } else if (['Page', 'View', 'Layout'].includes(d.k)) { all(d, B); calls(d) } }
  return Array.from({ length: n }, (_, i) => S.has(i) && B.has(i) ? 'both' : S.has(i) ? 'server' : B.has(i) ? 'browser' : Y.has(i) ? 'style' : '')
}
export function build(files, entry, runtime, { lang = 'en', guard = true } = {}) {
  let out; try { out = compile(entry, hostOf(files), runtime, { dev: true, guard }) } catch (e) { return { ok: false, crash: String(e?.stack || e), problems: [] } }
  const p = problems(out.diags, files, lang); if (!out.ok) return { ok: false, problems: p }
  const js = out.externs.names.length > 0; return { ok: true, problems: p, css: out.css, client: out.ssr, server: out.server, meta: { ...out.meta, css: '', js: '' }, live: out.live, pages: out.pages.map(x => ({ path: x.path, live: x.live, needs: x.needs })), js, sides: sides(out, entry), code: { client: clean(out.code.client), server: clean(out.code.server), css: out.css }, maps: { page: out.ssrMap.mappings, server: out.serverMap.mappings } }
}
// النسخة اللي تنزل للزائر فعلًا: مضغوطة وبدون أدوات التطوير
export function ship(files, entry, runtime) { const o = compile(entry, hostOf(files), runtime, {}); return o.ok ? { js: o.browser || '', css: o.css } : null }
export function ast(files, entry) { const a = analyze(entry, hostOf(files), {}), m = a.mods.find(x => x.file === entry); return m.ast.decls.map(d => tree(d)).join('\n') }
export function neat(src) { const r = format(src); return typeof r === 'string' ? r : r?.text ?? r?.code ?? src }
export class Help {
  constructor(files, entry, lang) { this.files = files; this.entry = entry; this.s = new Service(hostOf(files), { lang }); this.s.open(entry) }
  complete(i) { const r = this.s.complete(this.entry, i, this.files[this.entry]); return Array.isArray(r) ? r : r?.items || [] }
  hover(i) { return this.s.hover(this.entry, i) }
}
