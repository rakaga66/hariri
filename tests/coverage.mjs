// كل سطر في جدول «HTML وCSS وJavaScript في حريري» يترجم، ومقابله من الويب موجود فعلًا في الناتج. واللي نقول ما له كلمة، ما له كلمة
import fs from 'node:fs'
import { compile, single } from '../src/compiler/index.js'
import { render } from '../src/compiler/diag.js'
import { TAGS, propOf } from '../src/compiler/vocab.js'
import { runtime, load } from '../src/cli/project.js'
import { createApp } from '../src/runtime/server.js'
import { nodeHost } from '../src/runtime/node.js'
import { memdb } from '../src/runtime/memdb.js'
import { GROUPS, NOT, page } from '../tools/coverage.mjs'
let n = 0, bad = 0; const fail = m => { bad++; console.log('FAIL ' + m) }, RT = runtime(), HEAD = 'page /\n  title "T"\n  h1 "T"\n  var a = ""\n  var n = 1\n  var x = 0.0\n  var on1 = no\n', USED = '  text "{a}{n}{x}{on1}"\n'
for (const [h, rows] of GROUPS) for (const [web, code, gives, full] of rows) {
  if (!gives) continue; n++; const src = full || HEAD + code.replace(/^(?=.)/gm, '  ') + '\n' + USED, o = compile('main.hariri', single(src), RT, {})
  if (!o.ok) { fail(`${web}\n${o.diags.filter(d => d.sev === 'error').map(d => render(d, src)).join('\n')}`); continue }
  const app = createApp({ ...load(o), meta: { ...o.meta, css: '/a.css' }, db: memdb(), makeDb: memdb, host: nodeHost({ secrets: () => 'k', log() {} }) }), html = app.shell(await app.page(new app.Ctx({}), '/'), {}), all = html + '\n' + o.css + '\n' + o.code.client
  if (!gives.test(all)) fail(`${web}: compiled, but ${gives} is not in the result\n${src}`)
}
// الكلمات اللي في الجدول الأخير ما يصير نكتب عنها «ما لها كلمة» وهي موجودة
for (const w of ['float', 'shapeoutside', 'counter', 'borderimage', 'worker', 'slotted', 'editable']) { n++; if (Object.hasOwn(TAGS, w) || (w !== 'float' && propOf(w, true))) fail(`${w} exists, and the page says it does not`) }
for (const r of NOT) if (r.length !== 3 || r.some(x => !x)) fail('a line without its two languages: ' + r[0])
for (const [i, l] of ['en', 'ar'].entries()) if (fs.readFileSync(`docs/${l}/from-html.md`, 'utf8').replace(/\r/g, '') !== page(i)) fail(`docs/${l}/from-html.md is old: node tools/coverage.mjs`)
console.log(`${bad ? 'FAIL' : 'PASS'} ${n} lines about HTML, CSS and JavaScript, ${bad} wrong`); process.exit(bad ? 1 : 0)
