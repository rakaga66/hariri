// كل مثال في ملفات التوثيق ينترجم فعلًا، والاختبارات اللي داخله تنجح
import fs from 'node:fs'
import path from 'node:path'
import { compile, render } from '../src/compiler/index.js'
import { single } from '../src/compiler/index.js'
import { runtime, load } from '../src/cli/project.js'
import { runTests } from '../src/runtime/testing.js'
import { nodeHost } from '../src/runtime/node.js'
import { memdb } from '../src/runtime/memdb.js'
const EXTRA = ['README.md', 'GUIDE_AR.md'].filter(f => fs.existsSync(f))
const PRE = `store User\n  email email unique\n  password password\n  name text\n  role member | editor | admin = member\n  login by email\n  read, create everyone\n\nstore Post\n  title text\n  open flag = no\n  price money = 0\n  at time = now\n  tags list text = []\n  read, create, change, delete everyone\n\n`
let n = 0, bad = 0; const files = process.argv.slice(2).length ? process.argv.slice(2) : ['LANGUAGE_SPEC.md', ...EXTRA, ...['docs', 'skills'].flatMap(d => fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).filter(f => /\.md$/.test(f)).map(f => path.join(d, f)) : [])]
for (const f of files) { const s = fs.readFileSync(f, 'utf8').replace(/\r/g, ''); for (const m of s.matchAll(/^```hariri ?(\w*)\n(.*?)^```/gms)) {
  const [, mode, code] = m, line = s.slice(0, m.index).split('\n').length; if (mode === 'part' || mode === 'wrong') { if (mode === 'wrong') { n++; const o = compile('main.hariri', single(code), runtime(), {}); if (o.ok) { bad++; console.log(`${f}:${line} should not compile`) } } continue } const ind = code.replace(/^(?=.)/gm, '  '); n++
  let src = mode === 'view' ? `page /doc\n  title "Doc"\n${ind}` : mode === 'act' ? `${PRE}test "doc"\n${ind}` : code; if (!mode && /\bPost\b/.test(src) && !/store Post/.test(src)) src = PRE + src; if (!/^(app|تطبيق) /m.test(src)) src = 'app "Doc"\n\n' + src; if (!/^(page|صفحة) /m.test(src)) src += '\npage /\n  title "Doc"\n  text "ok"\n'
  const o = compile('main.hariri', single(src), runtime(), { tests: 1 }), errs = o.diags.filter(d => d.sev === 'error'); if (errs.length) { bad++; console.log(`${f}:${line}`); for (const d of errs) console.log(render(d, src)); continue }
  try { const log = console.log; const R = await runTests({ ...load(o), meta: { ...o.meta, css: '/a.css' }, makeDb: memdb, host: nodeHost({ secrets: () => 'k', log() {} }) }); console.log = log; for (const r of R) if (!r.ok) { bad++; console.log(`${f}:${line} test "${r.name}": ${r.error.message}\n${r.error.stack || ''}`) } } catch (e) { bad++; console.log(`${f}:${line} ${e.stack}`) }
} }
// رقم نسخة قديم مكتوب باليد في الموقع أو الدليل
if (!process.argv.slice(2).length) { const now = JSON.parse(fs.readFileSync('package.json', 'utf8')).version.split('.').slice(0, 2).join('.'), read = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => /\.(md|hariri)$/.test(f)).map(f => path.join(d, f)) : []
  for (const f of ['README.md', 'README.en.md', 'GUIDE_AR.md', ...read('docs/ar'), ...read('docs/en'), ...read('site')].filter(f => fs.existsSync(f))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:hariri-|[Vv]ersion |نسخة |Hariri |حريري )(\d+\.\d+)/g)) { n++; if (m[1] !== now) { bad++; console.log(`${f}: says ${m[1]}, this is ${now}`) } } }
console.log(`${bad ? 'FAIL' : 'PASS'} ${n} documentation examples, ${bad} bad`); process.exit(bad ? 1 : 0)
