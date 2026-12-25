// قراءة المشروع من القرص، والبناء في الذاكرة، والكتابة إلى dist
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { compile, hash } from '../compiler/index.js'
import { near } from '../compiler/diag.js'
import { mime, tame } from '../runtime/node.js'

export const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const RT = path.join(HOME, 'src', 'runtime'), rd = f => fs.readFileSync(f, 'utf8'); let rt = null
export const runtime = () => rt ||= Object.fromEntries(['std', 'core', 'client', 'browser', 'film'].map(n => [n, rd(path.join(RT, n + '.js'))]))
const sl = p => p.split(path.sep).join('/'), isF = f => { try { return fs.statSync(f).isFile() } catch { return false } }
export class Oops extends Error {} // خطأ مفهوم للمستخدم
// ملف محفوظ بترميز ثاني لو انقرا كأنه UTF-8 تخرب حروفه، والترتيب يحفظها خربانة. فنوقف قبل
export const source = f => { try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(f)) } catch (e) { if (e.code !== 'ERR_ENCODING_INVALID_ENCODED_DATA') throw e; throw new Oops(`${sl(path.relative(process.cwd(), f))} is not saved as UTF-8, so its letters cannot be read. Open it in your editor and save it again with the encoding UTF-8.`) } }
export function project(at = '.') {
  let p = path.resolve(at), entry = null; if (/\.hariri$/.test(p)) { if (!isF(p)) throw new Oops(`No file ${at}`); entry = p; p = path.dirname(p) }
  let root = p; for (let q = p; ; q = path.dirname(q)) { if (isF(path.join(q, 'hariri.json'))) { root = q; break } if (path.dirname(q) === q) break }
  let conf = {}; const cf = path.join(root, 'hariri.json'); if (isF(cf)) try { conf = JSON.parse(rd(cf)) } catch (e) { throw new Oops(`hariri.json is not valid JSON: ${e.message}`) }
  // التاريخ والساعة في الخادم على توقيت المحل، وين ما كان الجهاز. متغير البيئة TZ يغلبه
  if (conf.timezone !== undefined) { try { new Intl.DateTimeFormat('en', { timeZone: String(conf.timezone) }) } catch { throw new Oops(`"timezone" in hariri.json is not a known zone: ${conf.timezone}. Write one such as Asia/Riyadh`) } process.env.TZ ||= conf.timezone }
  if (conf.film !== undefined) filmRules(conf.film)
  entry ||= path.resolve(root, conf.entry || 'main.hariri'); if (!isF(entry)) throw new Oops(`No Hariri app here. Expected ${sl(path.relative(process.cwd(), entry)) || 'main.hariri'}. Start one with: hariri new my-app`)
  if (!isF(cf)) root = path.dirname(entry); return { root, entry, conf, public: path.join(root, 'public'), rel: f => sl(path.relative(root, f)) }
}
// قواعد الأفلام: اسم غلط أو قيمة غلط ينقال، لأن القاعدة اللي ما تشتغل بصمت أخطر من عدمها
const FLAG = [x => typeof x === 'boolean', 'true or false'], MORE = [x => Number.isFinite(x) && x > 0, 'a number above 0'], RULES = { safeArea: [x => Array.isArray(x) && x.length === 4 && x.every(Number.isFinite), 'four numbers: how much to keep free at the left, top, right and bottom'], readFrames: MORE, noBlack: FLAG, noFlashing: FLAG, longestStill: MORE, wholeWords: FLAG, quietCuts: FLAG, longestSound: MORE, keepLook: [x => [x].flat().every(f => typeof f === 'string' && f), 'file names, for example ["footage/me.mp4"]'] }
function filmRules(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Oops('"film" in hariri.json has to be an object of rules, for example: { "noBlack": true }')
  for (const [k, v] of Object.entries(r)) { if (!Object.hasOwn(RULES, k)) { const q = near(k, Object.keys(RULES)); throw new Oops(`"${k}" in hariri.json is not a rule for films.${q ? ` Did you mean "${q}"?` : ''} There are: ${Object.keys(RULES).join(', ')}`) } if (!RULES[k][0](v)) throw new Oops(`"${k}" in hariri.json has to be ${RULES[k][1]}`) }
}
export function npmEntry(spec, root) { // ملف ESM لحزمة npm
  const m = /^((?:@[^/]+\/)?[^/]+)(\/.*)?$/.exec(spec); for (let d = root; ; d = path.dirname(d)) { const b = path.join(d, 'node_modules', m[1]); if (fs.existsSync(b)) { if (m[2]) { for (const x of ['', '.js', '.mjs', '/index.js']) if (isF(b + m[2] + x)) return b + m[2] + x } const j = JSON.parse(rd(path.join(b, 'package.json'))), pick = e => typeof e === 'string' ? e : e && typeof e === 'object' ? pick(e.browser) || pick(e.import) || pick(e.module) || pick(e.default) : null, e = pick(j.exports?.['.'] ?? (j.exports && !Object.keys(j.exports)[0]?.startsWith('.') ? j.exports : null)) || j.module || j.main || 'index.js'; return path.join(b, e) } if (path.dirname(d) === d) return null }
}
export function hostFor(P, over = {}) {
  const reads = new Set(), abs = f => path.isAbsolute(f) ? f : path.join(P.root, f)
  // include ينسخ الملف داخل التطبيق، فما ياخذ إلا من مجلد المشروع والمجلدات المكتوبة في hariri.json. والحزمة ما تاخذ إلا من ملفاتها
  const seen = new Map(), real = f => { let r = seen.get(f); if (r === undefined) { try { r = fs.realpathSync.native(f) } catch { r = path.resolve(f) } seen.set(f, r) } return r }, under = (d, f) => { const q = path.relative(real(d), real(f)); return q !== '' && !q.startsWith('..') && !path.isAbsolute(q) }
  const outside = (f, from) => { const m = /^hariri_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(P.rel(abs(from))); return !(m ? [path.join(P.root, 'hariri_modules', m[1])] : [P.root, ...[P.conf.include || []].flat().map(d => path.resolve(P.root, String(d)))]).some(d => under(d, abs(f))) }
  // ملفات الفيلم: فيديو أو صوت أو توقيت كلمات، من مجلد المشروع. المسار من مجلد المشروع نفسه
  const media = (f, from) => { const a = path.resolve(P.root, f); if (!/\.(mp4|mov|m4v|mkv|webm|avi|wav|mp3|m4a|aac|ogg|opus|flac|json)$/i.test(f) ) return null; if (outside(a, from || P.entry)) return 'outside'; return isF(a) ? P.rel(a) : null }
  return { reads, outside, media, read(f) { const a = abs(f); reads.add(a); return over[a] ?? source(a) }, resolve(spec, from, js) {
    const base = path.dirname(abs(from)), hit = f => { const a = path.resolve(f); return isF(a) ? P.rel(a) : null }
    if (/^\.\.?\//.test(spec)) return js ? hit(path.join(base, spec)) : hit(path.join(base, spec)) || hit(path.join(base, spec + '.hariri'))
    if (js) { const e = npmEntry(spec, P.root); return e && P.rel(e) } const [n, ...r] = spec.split('/'); return hit(path.join(P.root, 'hariri_modules', n, (r.join('/') || 'main') + '.hariri'))
  } }
}
const walk = (d, o = [], b = d) => { if (fs.existsSync(d)) for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { const f = path.join(d, e.name); e.isDirectory() ? walk(f, o, b) : o.push(sl(path.relative(b, f))) } return o }
// أبعاد الصور من رأس الملف، عشان الصفحة ما تنط وقت التحميل
export function imageSize(f) { let b; try { const h = fs.openSync(f, 'r'); b = Buffer.alloc(65536); const n = fs.readSync(h, b, 0, 65536, 0); fs.closeSync(h); b = b.subarray(0, n) } catch { return null } if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)]; if (b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)]; if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i + 9 < b.length) { if (b[i] !== 0xff) { i++; continue } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2) } } if (b.toString('latin1', 8, 12) === 'WEBP') { const t = b.toString('latin1', 12, 16); if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1] } } return null }
// مكتبات JS للمتصفح: كل ملف يبقى موديول لحاله، واسمه من بصمته. كلها في مجلد واحد، فالعنوان بينها نسبي
function jsGraph(P, entries, assets) {
  const done = new Map(), go = f => {
    if (done.has(f)) return done.get(f); done.set(f, ''); let s = rd(f); if (!/\bexport\b/.test(s) && /\bmodule\.exports\b|\bexports\./.test(s)) throw new Oops(`${P.rel(f)} is a CommonJS file. Browsers need ES modules (export …).`)
    s = s.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(["'])([^"'\n]+)\2/g, (m, a, q, sp) => { if (/^(https?:|\/)/.test(sp)) return m; const t = /^\./.test(sp) ? [sp, sp + '.js', sp + '.mjs', sp + '/index.js'].map(x => path.resolve(path.dirname(f), x)).find(isF) : npmEntry(sp, path.dirname(f)); if (!t) throw new Oops(`${P.rel(f)} imports "${sp}", which was not found`); return a + q + '.' + go(t).slice(3) + q })
    const u = `/_a/${path.basename(f).replace(/\.m?js$/, '').replace(/[^\w-]/g, '')}-${hash(s).slice(0, 8)}.js`; assets.set(u, { body: Buffer.from(s), type: mime('x.js') }); done.set(f, u); return u
  }; const o = {}; for (const e of entries) o[e] = go(path.resolve(P.root, e)); return o
}
export function build(P, opts = {}) {
  const host = hostFor(P, opts.over), files = walk(P.public).map(f => '/' + f), sizes = {}; for (const f of files) if (/\.(png|jpe?g|gif|webp)$/i.test(f)) { const s = imageSize(path.join(P.public, f)); if (s) sizes[f] = s }
  const out = compile(P.rel(P.entry), host, runtime(), { files: new Set(files), sizes, dev: opts.dev, tests: opts.tests, late: opts.late, base: opts.base }); out.reads = host.reads; if (!out.ok) return out; if (out.meta.strict) try { tame(P.conf) } catch (e) { throw new Oops(e.message) }
  const assets = new Map(), put = (n, x, t) => { const b = Buffer.from(t), u = `/_a/${n}-${hash(t).slice(0, 8)}.${x}`; assets.set(u, { body: b, type: mime('.' + x) }); return u }
  if (opts.base) out.css = out.css.replace(/url\("\/(?!\/)/g, () => `url("${opts.base}/`)
  out.meta.css = put('app', 'css', out.css)
  const js = (o, from) => { const g = jsGraph(P, from, assets); let js = o.browser; for (const e in g) js = js.replace(`"hariri-ext:${e}"`, JSON.stringify('.' + g[e].slice(3))); if (opts.dev || opts.maps) { const u = put('app', 'js.map', JSON.stringify(o.map)); js += `\n//# sourceMappingURL=${u}` } return put('app', 'js', js) }
  // ملف الزائر أول. وكل ملف JavaScript ينضاف بعده ما ينعطى إلا لمسجّل دخوله
  if (out.visitor) out.meta.visitor = { js: out.visitor.browser ? js(out.visitor, out.visitor.from) : '', layout: out.visitor.layout }; const free = new Set(assets.keys())
  if (out.browser) out.meta.js = js(out, out.externs.client); if (out.visitor) out.meta.shut = [...assets.keys()].filter(u => !free.has(u))
  out.assets = assets; out.files = files; return out
}
// ينفذ كود الخادم والرسم مع خرائط المصدر، فالأخطاء تأشر على ملف hariri
export function load(out, P) {
  process.setSourceMapsEnabled?.(true); const inl = m => '\n//# sourceMappingURL=data:application/json;base64,' + Buffer.from(JSON.stringify({ ...m, sources: m.sources.map(s => P ? pathToFileURL(path.resolve(P.root, s)).href : s) })).toString('base64')
  const fn = (arg, code, m, f) => vm.runInThisContext(`((${arg})=>{${code}\n})${m ? inl(m) : ''}`, { filename: f }); return { client: fn('E', out.ssr, out.ssrMap, 'hariri-ssr.js'), server: fn('$rt', out.server, out.serverMap, 'hariri-server.js') }
}
export async function externs(out, root) { const ext = {}, m = new Map(); for (const e of out.externs.names) { if (e.side === 'client' || !out.externs.server.includes(e.from)) continue; if (!m.has(e.from)) { const f = path.resolve(root, e.from); m.set(e.from, await import(pathToFileURL(f).href + '?t=' + fs.statSync(f).mtimeMs)) } const v = m.get(e.from)[e.name]; if (typeof v !== 'function') throw new Oops(`${e.from} does not export a function called ${e.name}`); ext[e.js] = v } return ext }
export function secretsFor(root) { const env = { ...process.env }, f = path.join(root, '.env'); if (isF(f)) for (const l of rd(f).split(/\r?\n/)) { const m = /^\s*([\w.]+)\s*=\s*(.*?)\s*$/.exec(l); if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2') } return list => n => env[(list.find(s => s[0] === n) || [n, n])[1]] }
export { walk, isF, sl }
