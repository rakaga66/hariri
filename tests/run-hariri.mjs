import { project, build, load, externs } from '../src/cli/project.js'
import { runTests } from '../src/runtime/testing.js'
import { nodeHost } from '../src/runtime/node.js'
import { sqlite } from '../src/runtime/sqlite.js'
import { memdb } from '../src/runtime/memdb.js'
import { render } from '../src/compiler/diag.js'
if (process.argv.length < 3) { console.log('FAIL give the .hariri files to run'); process.exit(1) }
// late: كل حساب يصير وقت التشغيل. بدونه المترجم يحسب القيم الثابتة بنفسه، وما ينجرب الكود الناتج
let bad = 0; for (const f of process.argv.slice(2)) for (const late of [0, 1]) { const P = project(f), o = build(P, { tests: 1, late }); for (const d of o.diags) console.log(render(d, o.mods.find(m => m.file === d.file).src)); if (!o.ok) { bad++; continue }
  for (const [n, mk] of [['sqlite', () => sqlite(':memory:')], ['memory', memdb]]) for (const r of await runTests({ ...load(o, P), meta: o.meta, makeDb: mk, host: nodeHost({ secrets: n => n === 'TOKEN' ? 'abcdefghi' : undefined, ext: await externs(o, P.root) }) })) { console.log(r.ok ? 'ok  ' : 'FAIL', n + (late ? ' late' : ''), r.name, r.ms.toFixed(0) + 'ms', r.ok ? '' : '\n' + r.error.message + (r.error.stack ? '\n' + r.error.stack.split('\n').slice(0, 6).join('\n') : '') + ' ' + JSON.stringify(r.error.at || '')); if (!r.ok) bad++ } }
process.exit(bad ? 1 : 0)
