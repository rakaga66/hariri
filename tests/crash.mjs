// كل نوع جملة داخل كل سياق، ثم أسطر برامج سليمة مخلوطة ببعض. المترجم لازم يرد برسالة أو يطلع كود سليم، وما ينهار أبدًا
// node tests/crash.mjs [بذرة]    HARIRI_TREE=مجلد يجرب نسخة ثانية من المشروع
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
const H = process.env.HARIRI_TREE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), u = f => pathToFileURL(path.join(H, f)).href
const { single, compile, compileFilm } = await import(u('src/compiler/index.js')), { render } = await import(u('src/compiler/diag.js')), { runtime } = await import(u('src/cli/project.js')), RT = runtime()
const ind = (s, n) => s.split('\n').map(l => ' '.repeat(n) + l).join('\n')
const HEAD = `app "X"

secret KEY

store User
  email email unique
  password password
  name text
  phone text?
  login by email
  read everyone
  read phone when it == me

store Note
  body text
  n int = 0
  tag text?
  tags list text = []
  owner User?
  read, create, change, delete everyone

shape Point
  x int
  y int = 0

kind Size
  small
  big(n int)

fn pure(a int) int = a + 1

server fn far(a int) int needs everyone
  return Note.count + a

server fn slow() int needs everyone
  let r = http.get("https://example.com")
  return r.status

view Card(name text)
  text name
  slot

`
const S = { // الأوامر
  scene: 'scene 1s\n  text "a"', sceneNone: 'scene', sceneClock: 'scene 1s dissolve 200ms\n  text "{clock}"', over: 'over\n  text "a"', footage: 'footage "a.mp4" from 1s to 2s speed 2 zoom 1 1.2 aim .5 .5 mute', footageNone: 'footage', footageExpr: 'footage "{zz}.mp4" to 1s radius 2', captions: 'captions 3 mark brand', captionsNone: 'captions', voice: 'voice "a.wav" at 1s', sound: 'sound "a.wav" volume .5', soundNone: 'sound', play: 'text "a" play Push 1s ease soft after 100ms until 900ms', playNone: 'text "a" play', placed: 'box place 10px 20px width 5px bg brand enter Push 200ms exit fade', placeNone: 'box place', clockIf: 'if clock > 1\n  text "a"', film: 'film g\n  scene 1s\n    text "a"',
  let: 'let a = 1', letq: 'let a = Note.first', letElse: 'let a = Note.first else missing', letElseBody: 'let a = Note.first else\n  fail "x"', letFar: 'let a = far(1)', letSlow: 'let a = slow()', varq: 'var a = 1', varNone: 'var a = none', letFn: 'let a = x => x + 1', letQuery: 'let a = Note where n > 0 by n',
  assign: 'zz = 2', assignPlus: 'zz += 2', assignField: 'nn.body = "a"', print: 'print "a"', printRow: 'print Note.first', printRec: 'print {a: 1}', notice: 'notice "a"', noticeTone: 'notice "a" good', go: 'go /', goExpr: 'go "/"', fail: 'fail "x"', ret: 'return', retV: 'return 1', stop: 'stop', skip: 'skip',
  del: 'delete Note.first', delAll: 'delete Note', add: 'add Note {body: "a"}', addSpread: 'add Note {...{body: "a"}}', if: 'if yes\n  print "a"', ifEl: 'if yes\n  text "a"', ifElse: 'if zz == 1\n  text "a"\nelse if zz == 2\n  text "b"\nelse\n  text "c"', ifEmptyish: 'if Note.count > 0\n  text "a"', for: 'for i in [1, 2]\n  print "{i}"', forEl: 'for i in [1, 2]\n  text "{i}"\nelse\n  text "none"', forIdx: 'for i, k in Note\n  text "{k} {i.body}"', while: 'while no\n  print "a"',
  match: 'match zz\n  1 -> print "a"\n  _ -> print "b"', matchEl: 'match zz\n  1\n    text "a"\n  _\n    text "b"', matchOpt: 'match Note.first\n  none\n    text "a"\n  n\n    text n.body', try: 'try\n  add Note {body: "a"}\ncatch e\n  print e.message', tryEl: 'try\n  text "a"\ncatch e\n  text e.message', together: 'together\n  let a = far(1)\n  let b = far(2)', background: 'background\n  print "a"', expect: 'expect 1 == 1', expectFails: 'expect far(1) fails', expectFailsM: 'expect far(1) fails "x"', as: 'as User.first\n  print "a"', pause: 'debug',
  call: 'pure(1)', callFar: 'far(1)', callView: 'Card("a")', callViewBody: 'Card("a")\n  text "in"', callNone: 'nope(1)', exprNum: '1 + 2', exprMem: 'nn.body', text: 'text "a"', textSlot: 'text "a"\n  text "b"', title: 'title "a"', titleNone: 'title', description: 'description', h1None: 'h1', textNone: 'text', button: 'button "a" -> zz = 1', buttonNone: 'button', buttonBody: 'button "a"\n  on click\n    zz = 1', field: 'field zz "A"', fieldNone: 'field', fieldLit: 'field "a" "A"', choice: 'choice zz "A" from [1, 2]', choiceNone: 'choice zz "A"', pick: 'pick zz "A" from [1, 2]', check: 'check zz "A"', form: 'form nn\n  submit "ok"', formAdd: 'form add Note\n  field body "B"\n  submit "ok"', formNone: 'form', submit: 'submit "a"', link: 'link "a" to /', linkNone: 'link', image: 'image "/a.png" "alt"', imageNone: 'image', icon: 'icon "check" "ok"', iconNone: 'icon', table: 'table Note\n  column "B" -> text it.body', list: 'list\n  item\n    text "a"', dialog: 'dialog zz "A"\n  text "a"', slot: 'slot', on: 'on start\n  zz = 1', onKey: 'on key "a"\n  zz = 1', onNope: 'on banana\n  zz = 1', watch: 'when zz changes\n  print "a"', every: 'every 2s\n  zz = 1', native: 'native 5', raw: 'markdown "a"', move: 'text "a" enter fade', code: 'code "a"', divider: 'divider', video: 'video "/a.mp4" "a"', signup: 'signup({email: "a@b.co", password: "12345678", name: "a"})', login: 'login("a", "b")', logout: 'logout()', secretUse: 'print KEY', hash: 'print hash("a")', jsonRow: 'print json(User.first)', http: 'let r = http.get("https://a.co")', tryExpr: 'let a = try far(1)', cond: 'let a = zz == 1 ? 1 : 2', me: 'print me?.name', wait: 'wait(1s)', idx: 'print [1][9]', matchX: 'let a = match zz\n  1 => "a"\n  _ => "b"', lang: 'print lang', kind: 'let a = Size.big(2)', shape: 'let a = Point(1)', shapeBad: 'let a = Point', getRow: 'let a = Note["x"]', setRow: 'Note.first.n = 2', nestedFn: 'fn q() int = 1', nestedStore: 'store Q', nestedPage: 'page /q'
}
const M = 'motion Push\n  from shift 0 9px\n  to shift 0\n\n', C = { // السياقات
  filmTop: s => `${M}film f(zz int = 1)\n  scene 1s\n    text "a"\n${ind(s, 2)}\n`, filmScene: s => `${M}film f(zz int = 1)\n  scene 2s\n${ind(s, 4)}\n`, filmOver: s => `${M}film f(zz int = 1)\n  scene 1s\n    text "a"\n  over\n${ind(s, 4)}\n`, filmBox: s => `${M}film f(zz int = 1)\n  fps 25\n  scene 2s\n    footage "b.mp4"\n    box\n${ind(s, 6)}\n`, filmIf: s => `${M}film f(zz int = 1)\n  scene 2s\n    if clock > 1\n${ind(s, 6)}\n`, filmFor: s => `${M}film f(zz list int = [1, 2])\n  for nn in zz\n${ind(s, 4)}\n  scene 1s\n    text "a"\n`,
  page: s => `page /\n  var zz = 1\n  let nn = Note.first else missing\n${ind(s, 2)}\n`, pageOnly: s => `page /\n${ind(s, 2)}\n`, inBox: s => `page /\n  title "T"\n  h1 "T"\n  var zz = 1\n  let nn = Note.first else missing\n  box\n${ind(s, 4)}\n`, inIf: s => `page /\n  title "T"\n  h1 "T"\n  var zz = 1\n  let nn = Note.first else missing\n  if zz == 1\n${ind(s, 4)}\n`,
  inFor: s => `page /\n  title "T"\n  h1 "T"\n  var zz = 1\n  for nn in Note\n${ind(s, 4)}\n`, inForm: s => `page /\n  title "T"\n  h1 "T"\n  var zz = 1\n  let nn = Note.first else missing\n  form nn\n${ind(s, 4)}\n`, view: s => `view V(nn Note)\n  var zz = 1\n${ind(s, 2)}\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    V(n)\n`, layout: s => `layout\n  var zz = 1\n  let nn = Note.first else missing\n${ind(s, 2)}\n  slot\n\npage /\n  title "T"\n  h1 "T"\n`,
  click: s => `page /\n  title "T"\n  h1 "T"\n  var zz = 1\n  let nn = Note.first else missing\n  text "{zz}"\n  button "a"\n    on click\n${ind(s, 6)}\n`, start: s => `page /\n  title "T"\n  h1 "T"\n  var zz = 1\n  let nn = Note.first else missing\n  text "{zz}"\n  on start\n${ind(s, 4)}\n`,
  fn: s => `fn f(nn Note)\n  var zz = 1\n${ind(s, 2)}\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    button "a" -> f(n)\n`, fnInt: s => `fn f(nn Note) int\n  var zz = 1\n${ind(s, 2)}\n  return 1\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    text "{f(n)}"\n`, server: s => `server fn f(nn Note) int needs everyone\n  var zz = 1\n${ind(s, 2)}\n  return 1\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    text "{f(n)}"\n`, trusted: s => `trusted fn f(nn Note) needs me\n  var zz = 1\n${ind(s, 2)}\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    button "a" -> f(n)\n`, loop: s => `server fn f(nn Note) needs everyone\n  var zz = 1\n  while zz < 3\n    zz += 1\n${ind(s, 4)}\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    button "a" -> f(n)\n`, after: s => `server fn f(nn Note) int needs everyone\n  var zz = 1\n  return zz\n${ind(s, 2)}\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    text "{f(n)}"\n`, inTry: s => `server fn f(nn Note) needs everyone\n  var zz = 1\n  try\n${ind(s, 4)}\n  catch e\n    print e.message\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    button "a" -> f(n)\n`, inBg: s => `server fn f(nn Note) needs everyone\n  var zz = 1\n  background\n${ind(s, 4)}\n\npage /\n  title "T"\n  h1 "T"\n  for n in Note\n    button "a" -> f(n)\n`,
  api: s => `api GET /api/a\n  var zz = 1\n  let nn = Note.first else\n    fail "x"\n${ind(s, 2)}\n  return 1\n`, apiPost: s => `api POST /api/a {a text} needs me\n  var zz = 1\n  let nn = Note.first else\n    fail "x"\n${ind(s, 2)}\n  return 1\n`, test: s => `test "t"\n  var zz = 1\n  let nn = add Note {body: "a"}\n${ind(s, 2)}\n`, seed: s => `seed\n  var zz = 1\n  let nn = add Note {body: "a"}\n${ind(s, 2)}\n`, every: s => `every 1h\n  var zz = 1\n  let nn = Note.first else\n    fail "x"\n${ind(s, 2)}\n`, top: s => s + '\n', topVal: s => s.replace(/^(let|var) a = /, 'let top = ') + '\n\npage /\n  title "T"\n  h1 "T"\n  text "{top}"\n'
}
let n = 0, ok = 0, checked = 0; const bad = new Map(), hit = (k, where, src) => { const o = bad.get(k) || { n: 0, where, src }; o.n++; bad.set(k, o) }, seen = new Set(), t0 = Date.now()
const AsyncFn = (async () => {}).constructor, js = (a, code) => { try { new Function(a, code) } catch (e) { return e.message } }
// كل اسم ينادى أو يبدأ بـ $ لازم يكون له تعريف في نفس الكود: دالة نسيها المترجم في أحد الطرفين تطلع هنا، مو عند الزائر
const JSN = new Set('if for while switch return function catch typeof await async of in new super constructor void delete throw else do case yield String Number Object Array JSON Math Date Map Set WeakMap Symbol Promise Proxy RegExp Error TypeError RangeError URL URLSearchParams Headers fetch BigInt Boolean setTimeout clearTimeout setInterval clearInterval queueMicrotask requestAnimationFrame encodeURIComponent decodeURIComponent encodeURI decodeURI isNaN isFinite parseInt parseFloat matchMedia structuredClone getComputedStyle scrollTo addEventListener removeEventListener confirm alert Uint8Array Uint8ClampedArray ImageData IntersectionObserver MutationObserver EventSource FormData Blob Image ResizeObserver cancelAnimationFrame E $rt'.split(' '))
// النص الثابت داخل علامتي ` مو كود، واللي داخل ${} كود
const tpl = s => { let o = '', i = 0; const st = []; while (i < s.length) { const ch = s[i]; if (st.at(-1) === '`') { if (ch === '\\') { i += 2; continue } if (ch === '`') { st.pop(); o += '""'; i++; continue } if (ch === '$' && s[i + 1] === '{') { st.push('{'); o += ' ('; i += 2; continue } i++; continue }
  if (ch === '"' || ch === "'") { let j = i + 1; while (j < s.length && s[j] !== ch && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1; o += s.slice(i, j + 1); i = j + 1; continue } if (ch === '`') { st.push('`'); i++; continue } if (st.length) { if (ch === '{') st.push('b'); else if (ch === '}') { const k = st.pop(); if (k === '{') { o += ') '; i++; continue } } } o += ch; i++ } return o }
const lost = code => {
  const c = tpl(code).replace(/([;{}\n]\s*)\$d\d+:\{/g, '$1{').replace(/\bbreak \$d\d+/g, 'break').replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|(?<=[(,=:[!&|?{};\n]\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[gimsuy]*|\/\/[^\n]*|\/\*[^]*?\*\//g, m => m[0] === '/' && (m[1] === '/' || m[1] === '*') ? ' ' : '""'), def = new Set(), ids = t => { for (const m of t.matchAll(/[A-Za-z_$\u0600-\u06ff][\w$\u0600-\u06ff]*/g)) def.add(m[0]) }
  for (const m of c.matchAll(/\b(?:function\*?|class)\s+([\w$\u0600-\u06ff]+)/g)) def.add(m[1]); for (const m of c.matchAll(/\b(?:const|let|var|import)\s+([^=;]+?)\s*(?:=|;|\bof\b|\bin\b|\bfrom\b)/g)) ids(m[1]); for (const m of c.matchAll(/,\s*([\w$\u0600-\u06ff]+)\s*=(?!=)/g)) def.add(m[1]); for (const m of c.matchAll(/,\s*[{[]([^={}[\]]+)[}\]]\s*=/g)) ids(m[1]); for (const m of c.matchAll(/\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*(?:=>|\{)/g)) ids(m[1]); for (const m of c.matchAll(/([\w$\u0600-\u06ff]+)\s*=>/g)) def.add(m[1]); for (const m of c.matchAll(/\bcatch\s*\(([\w$]+)\)/g)) def.add(m[1]); for (const m of c.matchAll(/(?:^|[;,{}\n])\s*(?:async\s+|get\s+|set\s+)?([\w$\u0600-\u06ff]+)\s*\([^()]*\)\s*\{/g)) def.add(m[1])
  const out = new Set(); for (const m of c.matchAll(/(?<![\w$.\u0600-\u06ff])(\$[\w$]+|[A-Za-z_\u0600-\u06ff][\w$\u0600-\u06ff]*(?=\())/g)) if (!def.has(m[1]) && !JSN.has(m[1]) && !(/[{,]\s*$/.test(c.slice(Math.max(0, m.index - 20), m.index)) && /^\s*:/.test(c.slice(m.index + m[1].length, m.index + m[1].length + 9)))) out.add(m[1]); return [...out]
}
const run = (where, src) => {
  n++; let r; try { r = compile('main.hariri', single(src), RT, { tests: 1 }) } catch (e) { return hit(e.stack.split('\n').slice(0, 3).map(l => l.trim().replace(/\(file:.*\/(\w+\.js:\d+).*\)/, '$1')).join(' < '), where, src) }
  for (const d of r.diags) { seen.add(d.code); if (d.code === 'X003') hit('X003 ' + (r.ck.broke?.stack || d.x.why).split('\n').slice(0, 4).map(l => l.trim().replace(/\(?file:.*\/(\w+\.js:\d+).*/, '$1')).join(' < '), where, src); if (d.s > src.length || /undefined|\[object/.test(render(d, src))) hit('bad place or text in ' + d.code, where, src) }
  for (const f of (r.ck?.films || []).slice(0, 2)) { // الفيلم يترجم لحاله
    let q; try { q = compileFilm('main.hariri', single(src), RT, { film: f.name }) } catch (e) { hit('film: ' + e.stack.split('\n').slice(0, 3).map(l => l.trim().replace(/\(file:.*\/(\w+\.js:\d+).*\)/, '$1')).join(' < '), where, src); continue }
    for (const d of q.diags) { seen.add(d.code); if (d.code === 'X003') hit('film X003 ' + (q.ck.broke?.stack || d.x.why).split('\n').slice(0, 4).map(l => l.trim().replace(/\(?file:.*\/(\w+\.js:\d+).*/, '$1')).join(' < '), where, src); if (d.s > src.length || /undefined|\[object/.test(render(d, src))) hit('bad place or text in ' + d.code, where, src) }
    if (!q.ok) { if (!q.diags.some(d => d.sev === 'error')) hit('film failed without an error', where, src); continue } if (/NaN|undefined/.test(q.css)) hit('film css has a hole', where, src)
    for (const [k, c] of [['film ssr', q.ssr], ['film browser', q.browser]]) { const e = js('x', c); if (e) hit(`${k} code does not parse: ${e}`, where, src); else if (++checked % 3 === 0 || where.includes(' in ')) for (const x of lost(c)) hit(`${k} code uses ${x.replace(/\d+/g, '#')}, which is not there`, where, src) }
  }
  if (!r.ok) { if (!r.diags.some(d => d.sev === 'error')) hit('failed without an error', where, src); return } ok++
  for (const [k, a, c] of [['server', '$rt', r.server], ['ssr', 'E', r.ssr], ['browser', 'x', r.browser?.replace(/^import .*$/gm, '').replace(/^export /gm, '') || '']]) { const e = js(a, c); if (e) hit(`${k} code does not parse: ${e}`, where, src); else if (++checked % 3 === 0 || where.includes(' in ')) for (const x of lost(c)) hit(`${k} code uses ${x.replace(/\d+/g, '#')}, which is not there`, where, src) }
}
// ثلاث عمليات مع بعض: كل وحدة تاخذ ثلث الأزواج وبذرة خلط مختلفة
const PART = process.env.PART; if (PART === undefined) {
  const { spawn } = await import('node:child_process'), seed = +(process.argv[2] || 11), out = await Promise.all([0, 1, 2].map(i => new Promise(done => { let t = ''; const c = spawn(process.execPath, [fileURLToPath(import.meta.url), String(seed + i * 101)], { env: { ...process.env, PART: String(i) }, windowsHide: true }); c.stdout.on('data', d => t += d); c.stderr.on('data', d => t += d); c.on('close', code => done({ t, code })) })))
  for (const o of out) console.log(o.t.trim()); const bad = out.filter(o => o.code !== 0).length; console.log(bad ? `FAIL in ${bad} of 3 parts` : `PASS ${out.reduce((a, o) => a + +(/PASS (\d+) programs/.exec(o.t)?.[1] || 0), 0)} programs, no crash`); process.exit(bad ? 1 : 0)
}
let pair = 0; for (const [c, f] of Object.entries(C)) for (const [s, x] of Object.entries(S)) if (pair++ % 3 === +PART) run(`${s} in ${c}`, HEAD + f(x))
console.log(`${n} statement and place pairs, ${ok} compile, the rest give a message, ${Date.now() - t0} ms`)
// أسطر من برامج سليمة: تنحذف، تتكرر، تتبدل، وتنتقل. تبقى مرتبة في الغالب، فتوصل لمرحلة توليد الكود
let s = +(process.argv[2] || 11); const rnd = k => ((s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) >>> 12) % k, src = fs.readdirSync(path.join(H, 'examples')).map(d => path.join(H, 'examples', d, 'main.hariri')).concat(...Array(3).fill([path.join(H, 'templates/film/main.hariri'), path.join(H, 'tests/lang/film.hariri')])).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).filter(x => !/^use /m.test(x)); let m = 0, k0 = ok; const t1 = Date.now()
while (Date.now() - t1 < +(process.env.FUZZ || 20) * 1000) {
  const L = src[rnd(src.length)].split('\n'); for (let k = 1 + rnd(3); k--;) { const i = rnd(L.length), j = rnd(L.length), w = rnd(5), pad = q => /^ */.exec(q)[0]; if (w === 0) L.splice(i, 1); else if (w === 1) L.splice(j, 0, L[i]); else if (w === 2) [L[i], L[j]] = [L[j], L[i]]; else if (w === 3) L.splice(j, 0, pad(L[j]) + L[i].trim()); else L[i] = pad(L[i]) + L[j].trim() }
  m++; run('mixed lines', L.join('\n')); if (bad.size > 40) break
}
console.log(`${m} programs with mixed lines, ${ok - k0} compile`)
for (const [k, o] of bad) console.log(`FAIL ${o.n}x ${k}\n     first: ${o.where}${process.env.SHOW ? '\n' + o.src : ''}`)
console.log(bad.size ? `FAIL ${bad.size} kinds of crash` : `PASS ${n} programs, no crash`); process.exitCode = bad.size ? 1 : 0
