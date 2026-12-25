// كلمة جديدة ما تكسر برنامج قديم: كل كلمة انضافت بعد 0.1 نسمّي فيها متغير وحقل وlook ودالة ومكوّن ولون، والناتج لازم يطلع نفسه لو كان الاسم عادي
import fs from 'node:fs'
import * as V from '../src/compiler/vocab.js'
import { FNS } from '../src/compiler/types.js'
import { AR } from '../src/compiler/arabic.js'
import { compile, single } from '../src/compiler/index.js'
import { runtime } from '../src/cli/project.js'
const old = JSON.parse(fs.readFileSync(new URL('./words-0.1.json', import.meta.url), 'utf8')), had = new Set(old.words), hadAr = new Set(old.arabic), RT = runtime()
const keys = x => x instanceof Set ? [...x] : Array.isArray(x) ? x : Object.keys(x), words = [...new Set(['PROPS', 'TAGS', 'VARIANTS', 'EVENTS', 'SVGPROPS', 'PAINTS', 'MOTION_NAMES', 'COLORS'].flatMap(t => keys(V[t])).concat(keys(FNS)))].filter(w => !had.has(w) && !['not', 'print'].includes(w)), arabic = Object.keys(AR).filter(w => !hadAr.has(w))
// not وprint كانت كلمات محجوزة من أول
const page = (body, top = '') => `${top}page /\n  title "T"\n  h1 "T"\n${body}`
const KINDS = {
  'loop variable in a cell': w => page(`  table\n    for ${w} in ["Hi", "Yo"]\n      tr\n        td ${w}\n        td ${w} bold\n        th ${w}\n`), 'loop variable in a list': w => page(`  list\n    for ${w}, i in ["Hi", "Yo"]\n      item ${w}\n      item "{i}"\n`),
  'name in a link': w => page(`  let ${w} = "Hi"\n  link ${w} to /\n  link ${w} bold to /\n`), 'name on a button': w => page(`  var n = 1\n  let ${w} = "Hi"\n  button ${w} -> n += 1\n  button ${w} primary -> n += 1\n  text "{n}"\n`),
  'name as text': w => page(`  let ${w} = "Hi"\n  text ${w}\n  text ${w} bold\n  strong ${w}\n  box pad 2 if ${w} == "Hi"\n    small ${w}\n`), 'value that changes': w => page(`  var ${w} = 1\n  button "Up"\n    on click\n      ${w} += 1\n      if ${w} > 3\n        ${w} = 0\n  text "{${w}}"\n`),
  'number in a style': w => page(`  let ${w} = 3\n  box width ${w}\n    text "Hi" size (${w} * 1rem)\n  box pad ${w} gap 2\n    text "Hi"\n`), 'view parameter': w => page(`  Card("Hi")\n`, `view Card(${w} text)\n  box pad 2\n    h2 ${w}\n    list\n      item ${w}\n\n`),
  'view': w => page(`  ${w}("Hi")\n  ${w}("Yo")\n`, `view ${w}(a text)\n  box pad 2\n    text a\n\n`), 'view without values': w => page(`  ${w}\n`, `view ${w}()\n  box pad 2\n    text "Hi"\n\n`), 'look': w => page(`  box ${w}\n    text "Hi"\n  box ${w} gap 2\n    text "Hi"\n  text "Hi" ${w}\n  text "Hi" ${w} bold\n  box gap 2 ${w} hover(${w} pad 3)\n    text "Hi"\n  box bold ${w} if 1 == 1\n    text "Hi"\n`, `look ${w} = pad 13\nlook other = ${w} bold\n\n`),
  'function': w => page(`  text ${w}("Hi")\n  list\n    item ${w}("Yo")\n  link ${w}("Yo") to /\n`, `fn ${w}(a text) text = a + "!"\n\n`), 'field': w => page(`  for t in Thing\n    text t.${w}\n  let b = Box(${w}: "Hi")\n  text b.${w}\n  var d = ""\n  form\n    field d "Name"\n    on submit -> add Thing {${w}: d}\n`, `store Thing\n  ${w} text\n  read, create everyone\n\nshape Box\n  ${w} text\n\n`),
  'motion': w => page(`  box enter ${w}\n    text "Hi"\n`, `motion ${w}\n  from opacity 0\n  to opacity 1\n\n`), 'color': w => page(`  box bg ${w} color white\n    text "Hi"\n  box border 1 ${w}\n    text "Hi"\n`, `theme\n  ${w} #112233\n\n`), 'form field': w => page(`  var ${w} = ""\n  field ${w} "Name"\n  text "{${w}}"\n`),
  'choice': w => page(`  var c = "a"\n  let ${w} = ["a", "b"]\n  choice c "Pick" from ${w}\n  text c\n`), 'arrow function': w => page(`  let l = ["a", "b"].map(${w} => ${w} + "!")\n  text l.join(" ")\n`)
}
let n = 0, bad = 0; const run = s => { const o = compile('main.hariri', single(s), RT, {}); return { diags: o.diags.map(d => d.code).join(' '), out: o.ok ? [o.browser, o.server, o.ssr, o.css].join('\n') : '' } }
const as = (s, w) => s.replaceAll(w, 'zqname')
for (const [kind, f] of Object.entries(KINDS)) {
  const [en, ar] = ['zqname', 'زقنام'].map(w => run(f(w))); n++; if (!en.out || !ar.out) { bad++; console.log(`FAIL ${kind}: the program itself is wrong: ${en.diags} ${ar.diags}`); continue }
  const miss = []; for (const w of [...words, ...arabic]) { n++; const r = run(f(w)), isAr = !/^[a-z]/i.test(w), plain = isAr ? ar : en, own = isAr ? 'زقنام' : 'zqname'; if (r.diags !== plain.diags || as(r.out, w) !== as(plain.out.replaceAll(own, w), w)) { if (process.argv.includes('--show') && !r.diags) { const a = as(r.out, w).split('\n'), b = as(plain.out.replaceAll(own, w), w).split('\n'), i = a.findIndex((x, j) => x !== b[j]); console.log(w, '|', a[i]?.slice(0, 300), '|', b[i]?.slice(0, 300)) } miss.push(w + (r.diags ? ':' + r.diags.replaceAll(' ', ',') : '')) } }
  if (miss.length) { bad += miss.length; console.log(`FAIL ${kind}: ${miss.length} new words break it: ${miss.slice(0, 40).join(' ')}`) }
}
// كلام مكتوب بعد bg يبقى كلام، ما يصير طبقة ثانية
for (const [l, t] of [['table\n    tr\n      td bg surface w.name', 1], ['table\n    tr\n      td bg brand (w.name)', 1], ['item bg surface w.name', 1], ['button bold bg surface w.name -> print "a"', 1], ['link bg surface (w.name) to /', 1], ['box bg linear(down, clear, clear) w.tone\n    text "a"', 0]]) {
  n++; const o = compile('main.hariri', single(`page /\n  title "T"\n  h1 "T"\n  for w in [{name: "Ann", tone: brand}]\n    ${l.replace(/\n/g, '\n  ')}\n`), RT, {}); if (!o.ok || /w\(\)\.name/.test(o.code.client.replace(/\u0002\d+:\d+\u0003/g, '')) !== !!t) { bad++; console.log(`FAIL ${l.split('\n').at(-1).trim()}: ${o.ok ? 'its words were lost' : o.diags.map(d => d.code)}`) }
}
console.log(`${bad ? 'FAIL' : 'PASS'} ${n - bad} of ${n} old programs mean the same: ${words.length} new words and ${arabic.length} new Arabic words as names, in ${Object.keys(KINDS).length} places`); process.exit(bad ? 1 : 0)
