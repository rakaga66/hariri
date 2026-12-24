// يطبع الكود المولّد لبرنامج: node tests/gen-probe.mjs file.hariri
import fs from 'fs'
import { analyze, single } from '../src/compiler/index.js'
import { render } from '../src/compiler/diag.js'
import { Gen } from '../src/compiler/codegen.js'
import { runExamples } from '../src/compiler/eval.js'
const s = fs.readFileSync(process.argv[2], 'utf8'), a = analyze('main.hariri', single(s)); runExamples(a.ck)
const strip = t => t.replace(/\u0002\d+:\d+\u0003/g, '')
if (!a.mods.flatMap(m => m.diag.list).some(d => d.sev === 'error')) { const g = new Gen(a.ck, a.mods, {}); console.log(strip(g.client())); console.log('=== SERVER'); console.log(strip(g.server())); console.log('=== CSS', g.css.out.join('\n')) }
for (const d of a.mods.flatMap(m => m.diag.list)) console.log(render(d, s))
