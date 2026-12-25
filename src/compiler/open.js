// الوضع الصارم: وش يوصل له زائر ما سجّل دخوله، ووين يطلع التطبيق برا نفسه
// القائمة المكتوبة تحت strict تساوي الحقيقة بالضبط: الناقص خطأ، والزائد خطأ. فاللي يراجع أمان التطبيق يقرا القائمة بس
import { signed } from './who.js'
import { kids } from './tree.js'
import { constant } from './eval.js'

const flat = d => d.path.map(p => typeof p === 'string' ? p : '{}').join(''), named = d => d.path.map(p => typeof p === 'string' ? p : `{${p.name}}`).join('')
const shut = q => !!q && signed(q)
// الموقع اللي يروح له العنوان. '' يعني داخل التطبيق نفسه، وnull يعني يتركب وقت التشغيل وما نعرفه من الحين
export function siteOf(n) {
  const v = constant(n), all = typeof v === 'string', t = all ? v : n?.k === 'Str' ? n.parts[0]?.text : undefined; if (v !== undefined && !all) return ''; if (t === undefined) return null
  const m = /^[\s\x00-\x1f]*(?:(https?):[\/\\]*|[\/\\]{2,})([^\/\\?#]*)([\/\\?#])?/i.exec(t); if (!m) return all || /^\s*\/[^\/\\]/.test(t) ? '' : null
  if (!all && !m[3]) return null; try { return new URL(`${(m[1] || 'https').toLowerCase()}://${m[2]}`).origin } catch { return null }
}
// ملف كما ينكتب من الملف الرئيسي
const rel = (ck, f) => { const a = ck.app.mod.file.split('/').slice(0, -1), b = f.split('/'); while (a.length && a[0] === b[0]) { a.shift(); b.shift() } return (a.length ? '../'.repeat(a.length) : './') + b.join('/') }
export const jsName = (ck, d) => { const spec = d.from.parts?.map(p => p.text ?? '').join('') ?? ''; return !/^\.\.?\//.test(spec) || !d.js ? spec : rel(ck, d.js) }
const modName = (ck, m) => { const f = m.file.replace(/\.hariri$/, ''), p = /^hariri_modules\/(.+?)(\/main)?$/.exec(f); return p ? p[1] : rel(ck, f) }
// اسم الدالة في القائمة. لو فيه ثنتين بنفس الاسم، الاسم لحاله هو اللي في الملف الرئيسي، والثانية معها ملفها. فسطر واحد ما يفتح دالتين
const fnName = (ck, d) => d.name === 'signup' || (d.mod !== ck.app.mod && ck.fns.some(q => q !== d && q.name === d.name)) ? `${d.name} from ${JSON.stringify(modName(ck, d.mod))}` : d.name
export const fnFrom = (ck, i) => ck.fns.find(d => d.name === i.fn && modName(ck, d.mod) === i.from.replace(/\.hariri$/, ''))
export function reach(ck) {
  const open = new Map(), sites = [], js = new Map(), put = (key, text, n, diag) => { if (!open.has(key)) open.set(key, { text, s: n.s, e: n.e, diag }) }
  for (const d of ck.pages) if (!shut(d.needs)) put('page ' + flat(d), 'page ' + named(d), { s: d.ps, e: d.pe }, d.mod.diag)
  for (const d of ck.stores) if (!d.built) for (const q of d.rules) if (q.all === true || (q.cond && !signed(q.cond))) for (const v of q.verbs) for (const f of q.only.length ? q.only : ['']) { const t = `${v} ${d.name}${f && '.' + f}`; put(t, t, q, d.mod.diag) }
  for (const d of ck.fns) if (d.wire && d.place === 'server' && !shut(d.needs)) { const t = fnName(ck, d); put(t, t, { s: d.ns, e: d.ne }, d.mod.diag) }
  for (const d of ck.apis) if (!shut(d.needs)) put(`${d.method} ${flat(d)}`, `${d.method} ${named(d)}`, d, d.mod.diag)
  const site = (kind, n, diag) => { const at = n && siteOf(n); if (n && at !== '') sites.push({ kind, at, s: n.s, e: n.e, diag }) }
  const walk = (n, diag, client) => {
    if (n.k === 'Call') { if (n.http) site('http', n.args[0], diag); if (n.std === 'signup' && client) put('signup', 'signup', n.f, diag) }
    else if (n.k === 'El' && ['image', 'video', 'audio', 'embed'].includes(n.tag)) site(n.tag, n.args[0], diag)
    else if (n.k === 'Prop' && n.name === 'poster') site('image', n.args[0], diag)
    if (n.fn === 'picture' && n.src) site('image', n.src, diag)
    for (const q of kids(n)) walk(q, diag, client)
  }
  for (const m of ck.mods) for (const d of m.ast.decls) {
    if (d.k === 'UseJs') { if (!js.has(d.js)) js.set(d.js, { text: jsName(ck, d), s: d.from.s, e: d.from.e, diag: m.diag }) } else if (d.k === 'Theme') { for (const i of d.items) for (const f of i.from || []) site('font', f, m.diag); walk({ items: d.items.map(i => ({ ...i, from: null })) }, m.diag) }
    else if (d.k === 'App') site('image', d.props.icon, m.diag); else if (!['Use', 'Test', 'Audit', 'Film'].includes(d.k)) walk(d, m.diag, ['Page', 'View', 'Layout'].includes(d.k) || (d.k === 'Fn' && d.place !== 'server'))
  }
  return { open, sites, js }
}
export function strict(ck) {
  const L = ck.strict.items, at = ck.app.mod.diag, { open, sites, js } = reach(ck), say = (d, n, code, x) => d.err([n.s, n.e], code, x), seen = new Set(), used = new Set()
  for (const i of L) if (i.from !== undefined) { const d = fnFrom(ck, i); if (d) i.key = fnName(ck, d) }
  for (const d of ck.apis) if (ck.apis.some(q => q !== d && q.method === d.method && flat(q) === flat(d))) say(d.mod.diag, d, 'N005', { path: `${d.method} ${named(d)}` })
  for (const i of L) { const k = i.kind + ' ' + i.key; if (seen.has(k)) say(at, i, 'N002', { what: i.text }); seen.add(k) }
  // قاعدة وحدة تفتح أكثر من شي (read, create everyone): رسالة وحدة فيها كلها
  const miss = new Map(); for (const [k, o] of open) if (!seen.has('everyone ' + k)) { const at = o.diag.file + ':' + o.s, m = miss.get(at); m ? m.what += ', ' + o.text : miss.set(at, { ...o, what: o.text }) }
  for (const o of miss.values()) say(o.diag, o, 'S025', { what: o.what })
  const file = i => ck.opts.host?.resolve?.(i.key, ck.app.mod.file, true) ?? null, files = new Map(L.filter(i => i.kind === 'js').map(i => [file(i) ?? i.key, i])); for (const [f, o] of js) if (!files.has(f)) say(o.diag, o, 'S027', { what: o.text })
  for (const q of sites) { if (q.at === null) { if (L.some(i => i.kind === q.kind)) for (const i of L) { if (i.kind === q.kind) used.add(i) } else if (q.kind === 'http') say(q.diag, q, 'S031', {}); continue } const i = L.find(i => i.kind === q.kind && i.key === q.at); if (i) used.add(i); else say(q.diag, q, 'S028', { kind: q.kind, at: q.at }) }
  for (const i of L) if (i.kind === 'everyone' ? !open.has(i.key) : i.kind === 'js' ? !js.has(file(i) ?? i.key) : !used.has(i)) say(at, i, 'S030', { what: i.text })
}
// اللي يوصل للخادم من القائمة: وين يطلع http، ووش يقبل المتصفح
export const allow = ck => { const of = (...k) => [...new Set(ck.strict.items.filter(i => k.includes(i.kind)).map(i => i.key))].sort(); return { http: of('http'), image: of('image'), media: of('video', 'audio'), font: of('font') } }
