// واجهة المترجم. صافي: ما يقرأ قرص ولا شبكة. القراءة تجي من host.read
import { parse } from './parser.js'
import { Diag } from './diag.js'
import { Checker } from './check.js'
import { resetIds } from './types.js'

export function load(entry, host) {
  const mods = [], seen = new Map()
  const go = file => {
    if (seen.has(file)) return seen.get(file)
    const src = host.read(file).replace(/^\uFEFF/, ''), m = { file, src, diag: new Diag(file, src) }; seen.set(file, m)
    m.ast = parse(src, m.diag)
    for (const d of m.ast.decls) if (d.k === 'Use' || d.k === 'UseJs') {
      const spec = d.from.parts?.map(p => p.text ?? '').join('') ?? '', to = host.resolve(spec, file, d.k === 'UseJs')
      if (!to) m.diag.err([d.from.s, d.from.e], 'M001', { path: spec }); else if (d.k === 'Use') d.target = go(to); else d.js = to
    }
    mods.push(m); return m
  }
  go(entry); return mods
}
// عيب في المترجم نفسه: يطلع كرسالة لها مكان، مو كأنه خطأ من البرنامج
const broke = (e, at, ck, mods) => { const deep = e instanceof RangeError && /call stack/i.test(e.message); (at.diag || at.mod?.diag || mods.at(-1).diag).err([at.at?.s ?? 0, at.at?.e ?? 0], deep ? 'P045' : 'X003', { why: e.message }); ck.broke = e }
export function analyze(entry, host, opts = {}) {
  resetIds(); const mods = load(entry, host), ck = new Checker(mods, { ...opts, host }); try { ck.run() } catch (e) { broke(e, ck, ck, mods) }
  return { mods, ck, diags: mods.flatMap(m => m.diag.list) }
}
export const single = (src, file = 'main.hariri', files = {}) => ({ read: f => f === file ? src : files[f], resolve: (p) => { const q = p.replace(/^\.\//, ''); return files[q] !== undefined ? q : files[q + '.hariri'] !== undefined ? q + '.hariri' : null } })

import * as std from '../runtime/std.js'
import { runExamples } from './eval.js'
import { Gen } from './codegen.js'
import { finish } from './emit.js'
import { shake, minify, hash, localNames } from './bundle.js'
import { ICONS } from './icons.js'
import { allow } from './open.js'
export { render, message, lineCol } from './diag.js'
export { hash, ICONS }

const strOf = s => s && (s.k === 'Lang' ? Object.fromEntries(Object.entries(s.langs).map(([l, x]) => [l, strOf(x)])) : typeof s === 'string' ? s : s.parts?.map(p => p.text ?? '').join(''))
const digits = c => { try { return 10 ** new Intl.NumberFormat('en', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits } catch { return 100 } }
// كل اللي يقدر المترجم يقوله عن البرنامج: التحليل، وأمثلة expect، وأخطاء ما تبان إلا وقت التوليد. المحرر والأوامر يستخدمون نفس الفحص
export function verify(entry, host, opts = {}) {
  std.$env.f = 100; const a = analyze(entry, host, { icons: Object.keys(ICONS), ...opts }), { ck, mods } = a, app = ck.app?.props || {}, cur = app.currency || 'USD', o = { ck, mods, app, cur }, end = () => { o.diags = mods.flatMap(m => m.diag.list); o.ok = !o.diags.some(d => d.sev === 'error'); return o.ok }
  std.$env.f = digits(cur); if (!end()) return o; runExamples(ck); if (!end()) return o
  o.g = new Gen(ck, mods, opts); try { o.capp = o.g.client(); o.sapp = ck.film ? '' : o.g.server() } catch (e) { broke(e, o.g, ck, mods) } end(); return o
}
// فيلم واحد كصفحة لحالها: ما فيها خادم ولا بيانات ولا صفحات ثانية. set: قيم مدخلاته بعد فحص أنواعها
export function compileFilm(entry, host, runtime, opts = {}) {
  const v = verify(entry, host, opts), { ck, mods, cur, g } = v; if (!v.ok || !ck.film) return { ok: false, diags: v.diags, ck, mods }
  const set = `$env.cur=${JSON.stringify(cur)};$env.f=${std.$env.f};\n`, icons = `const $ICONS = ${JSON.stringify(ICONS)}\n`, C = [runtime.std, runtime.core, icons, runtime.client, runtime.film], css = g.css.finish(v.capp) + '\n', capp = v.capp.replace('"@@PAINT@@"', () => JSON.stringify(g.css.paintSvg())), t = capp.replace(/\u0002\d+:\d+\u0003/g, '')
  const ssr = finish(`"use strict";\n${shake(C, '$start $env $film ' + t).text}${set}const $a=$start((()=>{${capp}})());return $a;`, mods, 'film.js'), br = finish(`const E=$host();\n${shake([...C, runtime.browser], '$host $boot $env $film ' + t).text}${set}$boot((()=>{${capp}})());`, mods, 'app.js')
  const langs = ck.langs || [], lang = ck.film.set.language?.v || langs[0] || v.app.lang || 'en'
  return { ok: true, diags: v.diags, ck, mods, css, ssr: ssr.code, ssrMap: ssr.map, browser: br.code, map: br.map, lang, langs: [lang, ...langs.filter(l => l !== lang)], currency: cur, film: ck.film.name }
}
// runtime: نصوص وقت التشغيل {std, core, client, browser}. النتيجة نصوص فقط، ونفس المدخل يعطي نفس الناتج دائمًا
export function compile(entry, host, runtime, opts = {}) {
  const v = verify(entry, host, opts), { ck, mods, app, cur, g, capp, sapp } = v; if (!v.ok) return { ok: false, diags: v.diags, ck, mods }
  const set = `$env.cur=${JSON.stringify(cur)};$env.f=${std.$env.f};\n`, icons = `const $ICONS = ${JSON.stringify(ICONS)}\n`, bare = t => t.replace(/\u0002\d+:\d+\u0003/g, '')
  const base = [runtime.std, runtime.core, icons], C = [...base, runtime.client], css = g.css.finish(capp + (/\$notice|\$on\(|\$mut|\$call/.test(capp) ? '$notice' : '')) + '\n', langs = ck.langs || []
  const ssr = shake(C, '$start $env ' + bare(capp)), ssrText = `"use strict";\n${ssr.text}${set}const $a=$start((()=>{${capp}})());return $a;`
  let browser = null, map = null; const live = g.pageInfo.some(p => p.live)
  const front = (capp, ext) => {
    const b = shake([...C, runtime.browser], '$host $boot $env ' + bare(capp)), froms = [...new Set(ext.map(e => e.from.js))], imps = froms.map((f, i) => `import * as $x${i} from "hariri-ext:${f}";\n`).join('')
    const text = `const E=$host();E.ext={${ext.map(e => `${e.sym.js}:$x${froms.indexOf(e.from.js)}.${e.name}`).join(',')}};\n${b.text}${set}$boot((()=>{${capp}})());`
    const names = new Set([...b.names, ...localNames(bare(capp))]), f = finish(opts.dev ? text : minify(text, names), mods, 'app.js'); if (imps) f.map.mappings = ';'.repeat(froms.length) + f.map.mappings; return { browser: imps + f.code, map: f.map, from: froms }
  }
  if (live) ({ browser, map } = front(capp, [...g.cext])); const V = live && g.visitor, visitor = V && { layout: V.layout, ...(V.live ? front(V.code, V.ext) : { browser: null, from: [] }) }
  const sv = shake(base, bare(sapp) + ' $env $money_format $label $Fail'), srv = finish(`"use strict";const {$db,$b,$as,$bg,$plain,$js,$hush,$open,$spread}=$rt;\n${sv.text}${set}$env.lang=$rt.lang;$env.now=null;\nconst $prog=(()=>{${sapp}})();$prog.$fmt=$money_format;return $prog;`, mods, 'server.js'), cl = finish(ssrText, mods, 'ssr.js')
  return {
    ok: true, diags: v.diags, ck, mods, css, code: { client: capp, server: sapp }, browser, map, visitor, ssr: cl.code, ssrMap: cl.map, server: srv.code, serverMap: srv.map, live, gen: g,
    pages: g.pageInfo.map(p => ({ path: p.path, live: p.live, params: p.d.path.some(x => typeof x === 'object'), each: !!p.d.each, needs: !!p.d.needs })), externs: { client: [...new Set([...g.cext].map(e => e.from.js))], server: [...new Set([...g.sext, ...[...g.cext].filter(e => e.side !== 'client')].map(e => e.from.js))], names: ck.externs.map(e => ({ name: e.name, js: e.sym.js, from: e.from.js, side: e.side })) },
    secrets: (ck.secrets || []).map(d => [d.name, strOf(d.env) || d.name]),
    needsServer: !!(ck.stores.length || g.queries.length || ck.fns.some(f => f.wire && f.place === 'server') || ck.apis.length || ck.jobs.length || ck.user || ck.strict), meta: { ...(ck.strict ? { strict: allow(ck) } : {}), ...(ck.takesFiles ? { files: 1 } : {}), ...(ck.frames ? { frames: [...ck.frames].sort() } : {}), langs, lang: langs[0] || app.lang || 'en', currency: cur, title: strOf(ck.app?.name) || strOf(app.title) || 'Hariri', description: strOf(app.description) || '', icon: strOf(app.icon) || '', url: (strOf(app.url) || '').replace(/\/$/, ''), image: strOf(app.image) || '' }
  }
}
