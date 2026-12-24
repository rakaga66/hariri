// كل برنامج عندنا ينكتب بالكلمات العربية ويرجع: لازم يترجم، ويعطي نفس الناتج حرفًا بحرف
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { render } from '../src/compiler/index.js'
import { format, AR } from '../src/compiler/format.js'
import { AR_REV } from '../src/compiler/arabic.js'
import { build, project, walk } from '../src/cli/project.js'
let n = 0; const ok = (v, m) => { n++; assert.ok(v, m) }, T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-ar-')), seen = new Set(), rd = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
try {
  for (const w of Object.keys(AR)) ok(typeof AR[w] === 'string' && AR[w], w) // ولا كلمة بدون مقابل
  for (const [en, ar] of Object.entries(AR_REV)) ok(AR[ar] === en, `${ar} does not go back to ${en}`)
  const all = [...fs.readdirSync('examples').map(d => 'examples/' + d), 'templates/start', 'templates/film', 'templates/story', 'bench/hariri', 'site']
  fs.cpSync('bench', path.join(T, 'bench'), { recursive: true, filter: f => !/node_modules|\.work/.test(f) }) // الموقع يعرض ملفات المقارنة
  for (const d of all) {
    const to = path.join(T, 'p', path.basename(d), '..', path.basename(d) === 'site' ? '../site' : path.basename(d)); fs.cpSync(d, to, { recursive: true, filter: f => !/[\\/](dist|\.hariri|node_modules|download)$/.test(f) })
    const en = build(project(d)); ok(en.ok, d + ' compiles'); let files = 0
    const dir = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) { if (!['public', 'samples'].includes(e.name)) dir(f); continue } if (!e.name.endsWith('.hariri')) continue; const s = rd(f), a = format(s, { keywords: 'ar' }), back = format(a, { keywords: 'en' }); ok(a, f); ok(back === format(s, { keywords: 'en' }), `${e.name} comes back unchanged`); for (const m of a.matchAll(/[\p{L}\p{M}_][\p{L}\p{M}\p{N}_]*/gu)) if (Object.hasOwn(AR, m[0])) seen.add(m[0]); fs.writeFileSync(f, a); files++ } }
    dir(to); const ar = build(project(to)); ok(ar.ok, `${d} in Arabic: ${ar.ok ? '' : ar.diags.filter(x => x.sev === 'error').slice(0, 3).map(x => x.code + ' ' + x.file).join(', ')}`); ok(files, d)
    for (const k of ['browser', 'server', 'ssr', 'css']) ok(ar[k] === en[k], `${d}: ${k} differs in Arabic`)
  }
  for (const f of ['tests/lang', 'tests/fix'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.hariri')).map(f => path.join(d, f)))) { // برامج الاختبار نفسها. اسم الحالة بدون نص يطلع كما كتبته، فأسطر الأنواع ما تتقارن
    const s = rd(f), a = format(s, { keywords: 'ar' }); if (!a) continue; const at = path.join(T, path.basename(f)), en = build(project(f), { tests: 1 }); if (!en.ok) continue; fs.writeFileSync(at, a); for (const e of fs.readdirSync(path.dirname(f), { withFileTypes: true })) if (!e.name.endsWith('.hariri')) fs.cpSync(path.join(path.dirname(f), e.name), path.join(T, e.name), { recursive: true })
    for (const m of a.matchAll(/[\p{L}\p{M}_][\p{L}\p{M}\p{N}_]*/gu)) if (Object.hasOwn(AR, m[0])) seen.add(m[0]); const ar = build(project(at), { tests: 1 }); ok(ar.ok, f + ' in Arabic ' + (ar.ok ? '' : JSON.stringify(ar.diags.slice(0, 2).map(d => d.code)))); const same = o => o.ssr.replace(/^const (\$a=.*?)?K\$.*$/gm, '') + o.css; ok(same(ar) === same(en), `${f} differs in Arabic`); all.push(f)
  }
  // التحويل يغيّر كلمات اللغة بس: اسم سماه المبرمج يبقى مثل ما كتبه، حتى لو يشبه كلمة من اللغة
  const own = 'store Post\n  title text\n  read everyone\n\nfn area(x int, y int) int = x * y\n\npage /\n  let top = Post by title limit 3\n  title "T"\n  h1 "{area(2, 3)}"\n  for page in top\n    text page.title bold\n    text "{page.title.count}"\n'
  const want = 'مخزن Post\n  title نص\n  اقرأ الجميع\n\nدالة area(x عدد, y عدد) عدد = x * y\n\nصفحة /\n  ثابت top = Post حسب title حد 3\n  عنوان_الصفحة "T"\n  عنوان "{area(2, 3)}"\n  لكل page في top\n    نص page.title عريض\n    نص "{page.title.count}"\n'
  ok(format(own, { keywords: 'ar' }) === want, 'names stay: ' + format(own, { keywords: 'ar' })); ok(format(want, { keywords: 'en' }) === own, 'and come back'); { const s = 'fn f(عنوان text) text = عنوان\n'; ok(format(s, { keywords: 'en' }) === s, 'an Arabic name stays Arabic: ' + format(s, { keywords: 'en' })) }
  const rest = Object.keys(AR).filter(w => !seen.has(w)); if (process.argv.includes('--rest')) console.log(rest.map(w => AR[w]).join(' '))
  console.log(`PASS ${n} checks: ${all.length} programs give the same output in Arabic, using ${seen.size} of ${Object.keys(AR).length} words`)
} catch (e) { console.log('FAIL', String(e.stack).slice(0, 700)); process.exitCode = 1 } finally { fs.rmSync(T, { recursive: true, force: true }) }
