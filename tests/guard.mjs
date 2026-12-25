// كل عيب أمان لقاه الفاحص المستقل له فحص هنا، على خادم وقاعدة فعليين. HARIRI_TREE=مجلد يجرب نسخة ثانية
import assert from 'node:assert/strict'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
const H = process.env.HARIRI_TREE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), u = f => pathToFileURL(path.join(H, f)).href
const { project, build, load, externs } = await import(u('src/cli/project.js')), { serve } = await import(u('src/runtime/node.js')), { sqlite } = await import(u('src/runtime/sqlite.js'))
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-guard-')), only = process.argv[2]; let n = 0, bad = 0, seq = 0
const KEY = 'SENTINEL-secret-4417', HID = 'SENTINEL-hidden-5523'
const make = (src, files = {}) => { const dir = path.join(T, 'p' + ++seq); fs.mkdirSync(dir); for (const [f, b] of Object.entries({ 'main.hariri': src, ...files })) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), b) } const P = project(dir); return { P, dir, o: build(P, {}) } }
const run = async (src, x = {}) => {
  const { P, dir, o } = make(src, x.files); assert.ok(o.ok, JSON.stringify(o.diags?.filter(d => d.sev === 'error').map(d => [d.code, d.x, src.slice(d.s, d.e)]))); const log = [], db = sqlite(':memory:'), L0 = console.log; console.log = (...a) => log.push(a.join(' '))
  const s = await serve({ local: true, ...load(o, P), meta: o.meta, assets: o.assets, db, port: 0, publicDir: path.join(dir, 'public'), uploadDir: path.join(dir, 'up'), secrets: () => KEY, ext: await externs(o, P.root), log: e => log.push(String(e?.stack || e)), ...x.serve }); console.log = L0
  const post = async (p, b, h = {}) => { console.log = (...a) => log.push(a.join(' ')); const r = await fetch(s.url + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hariri': '1', ...h }, body: typeof b === 'string' || Buffer.isBuffer(b) ? b : JSON.stringify(b) }); console.log = L0; const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, t, j, c: r.headers.get('set-cookie')?.split(';')[0] } }
  const get = async (p, h = {}) => { console.log = (...a) => log.push(a.join(' ')); const r = await fetch(s.url + p, { headers: h, redirect: 'manual' }); console.log = L0; return { s: r.status, t: await r.text(), h: r.headers } }
  return { ...s, o, db, dir, log, post, get, muts: (v, st) => Object.entries(s.app.prog('en').muts).filter(([, m]) => m.v === v && m.st === st).map(([k]) => k), all: () => log.join('\n') }
}
// الهاش المحفوظ: ما هو في الصف، ينسأل عنه المخزن. والنسخ القديمة كان فيه
const stored = s => { const u = s.db.all('User')[0]; return s.db.secret ? s.db.secret('User', u.id, 'password') : u.password }
const LOG = console.log.bind(console), refused = (src, code, files) => { const { o } = make(src, files); assert.ok(!o.ok, 'it compiled'); assert.ok(o.diags.some(d => d.code === code), `wanted ${code}, got ${o.diags.map(d => d.code)}`); n++ }
const test = async (name, f) => { if (only && !name.includes(only)) return; const t = Date.now(); try { await Promise.race([f(), new Promise((_, no) => setTimeout(() => no(Error('took more than 15 s')), 15000).unref())]); LOG(`ok   ${name}  ${Date.now() - t} ms`) } catch (e) { bad++; LOG(`FAIL ${name}: ${String(e.message).slice(0, 500)}`) } }, is = (a, b, m) => { n++; assert.deepEqual(a, b, m) }, ok = (v, m) => { n++; assert.ok(v, m) }
const JOIN = '  button "join" -> signup({email: "a@x.co", password: "password-1", name: "x"})\n', PAGE = '\npage /\n  title "T"\n  h1 "T"\n', USER = `store User\n  email email unique\n  password password\n  name text 1..40\n  phone text = ""\n  salary int = 0\n  login by email\n  read, create everyone\n  read phone, salary when it == me\n  change name, phone, password when it == me\n`, ANN = `\nseed\n  add User {email: "a@x.co", password: "password-1", name: "Ann", phone: "${HID}", salary: 4821377791}\n\npage /sign-in\n  title "S"\n  h1 "S"\n  button "in" -> login("a@x.co", "password-1")\n`

const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.alloc(60)])
// ─── الأسرار ما توصل مكان ينسى نوعها ───
const S = 'secret KEY\n\n'
await test('a secret cannot hide inside a list, a record, a kind or a helper', () => {
  for (const [code, body] of [['S001', 'server fn f() text = [KEY].join("")'], ['S001', 'server fn f() text = [KEY].map(k => "{k}").join("")'], ['S001', 'server fn f() text = json({k: KEY})'], ['S001', 'server fn f() text = json([KEY])'], ['S001', 'server fn f() text = KEY.reverse'], ['S001', 'server fn f() text = KEY.slice(0, 5)'], ['S001', 'server fn f() text = [KEY, "a"].sort.first ?? ""'], ['S001', 'server fn f() text\n  fail [KEY].join("")'], ['S001', 'server fn f() list text = KEY.split("")'],
    ['S013', 'fn show(x) = "is {x}"\nserver fn f() text = show(KEY)'], ['S013', 'fn show<A>(x A) text = json(x)\nserver fn f() text = show(KEY)'], ['S013', 'fn pass(x json) text = json(x)\nserver fn f() text = pass({a: KEY})'], ['S013', 'kind A\n  got(v text)\n  empty\n\nfn f2(a A) text = match a\n  got(v) => v\n  empty => ""\n\nserver fn f() text = f2(A.got(KEY))']]) refused(S + body + '\n\npage /\n  title "T"\n  h1 "T"\n  text f()\n', code)
  for (const [code, body] of [['S001', 'api GET /api/a\n  return {k: KEY}'], ['S001', 'api GET /api/a\n  return [KEY]'], ['S001', 'api GET /api/a\n  return parse(json({k: KEY}))'], ['S001', 'let a = KEY'], ['S001', 'let a = [KEY]'], ['S001', 'api GET /api/a\n  print {k: KEY}\n  return 1'], ['S001', 'store L\n  data json\n  read everyone\n\napi GET /api/a\n  add L {data: {k: KEY}}\n  return 1']]) refused(S + body + '\n' + PAGE, code)
})
await test('include cannot copy a hidden file, or one from outside the project, into the app', () => {
  const p = f => `page /\n  title "T"\n  h1 "T"\n  text include("${f}")\n`; for (const f of ['.env', 'Prod.ENV', 'server.key', 'a/cert.pem', '.git/config', 'a/.ssh/id']) refused(p('./' + f), 'S015', { [f]: 'KEY=' + KEY })
  const out = path.join(T, 'outside'); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'n.md'), KEY); refused(p('../outside/n.md'), 'M003'); refused(p('../outside/n.md'), 'M003', { 'hariri.json': '{}' }); refused(p('../outside/n.md'), 'M003', { 'hariri.json': '{"include":["../out"]}' })
  ok(make(p('../outside/n.md'), { 'hariri.json': '{"include":["../outside"]}' }).o.ok, 'a folder that hariri.json names'); ok(make(p('./a/n.md'), { 'a/n.md': 'x' }).o.ok, 'a file of the project')
  const kit = f => ({ 'n.md': KEY, 'hariri_modules/kit/n.md': 'x', 'hariri_modules/kit/main.hariri': `fn note() = include("${f}")\n` }), use = 'use note from "kit"\n\npage /\n  title "T"\n  h1 "T"\n  text note()\n'; refused(use, 'M003', kit('../../n.md')); ok(make(use, kit('./n.md')).o.ok, 'a package reads its own file')
  const { dir } = make(p('./n.md'), { 'n.md': 'x' }); if (dir) { try { fs.symlinkSync(out, path.join(dir, 'link'), 'junction'); const o = build(project(path.join(dir, 'main.hariri')), { over: { [path.join(dir, 'main.hariri')]: p('./link/n.md') } }); ok(o.diags.some(d => d.code === 'M003'), 'a link to a folder outside') } catch (e) { if (e.code !== 'EPERM') throw e } }
})
await test('a secret still works where it is meant to', async () => {
  const s = await run(`${S}use js "./e.js"\n  server fn cut(k secret text) text\n\nfn same2(a secret text, b text) flag = same(a, b)\n\nserver fn f() text needs everyone = "{sign("m", KEY).length} {same2(KEY, "x")} {KEY.length} {KEY.starts("SENT")} {cut(KEY)}"\n\npage /\n  title "T"\n  h1 "T"\n  text f()\n`, { files: { 'e.js': 'export const cut = k => String(k.length)\n' } })
  const r = await s.get('/'); is(r.s, 200, s.all()); ok(r.t.includes(`64 no ${KEY.length} yes ${KEY.length}`), r.t.slice(-400)); ok(!r.t.includes(KEY)); await s.close()
})
// ─── الصفوف الكاملة ───
await test('a whole row written as text drops the password and the hidden fields', async () => {
  const s = await run(`${USER}\nstore Log\n  data json\n  read, create everyone\n${ANN}\nuse js "./e.js"\n  server fn dump(x json) text\n\nfn pass(x json) text = json(x)\nserver fn a() text needs everyone = json(User.first)\nserver fn b() text needs everyone = json(User)\nserver fn c() text needs everyone = json(User.map(u => {...u, extra: 1}))\nserver fn d() text needs everyone = dump(User.first)\nserver fn e() text needs everyone = pass(User.first)\nserver fn f() text needs everyone = json(\\{rows: User, one: User.first})\nserver fn g() text needs everyone\n  print User.first\n  return json(Log.first?.data)\nserver fn h() text needs everyone = (User.first?.phone ?? "none")\n\napi POST /api/keep\n  add Log {data: User.first}\n  return json(Log.first?.data)\n\napi GET /api/raw\n  return User\n\napi GET /api/spread\n  return User.map(u => {...u})\n\napi GET /api/one\n  return pass(User.first)\n\npage /\n  title "T"\n  h1 "T"\n  for t in [a(), b(), c(), d(), e(), f(), g(), h()]\n    text t\n`.replace('\\{rows', '{rows'), { files: { 'e.js': 'export const dump = x => JSON.stringify(x)\n' } })
  const L = await s.post('/_h/do', { l: 'en', auth: 'login', a: ['a@x.co', 'password-1'] }); is(L.s, 200, L.t); const hash = stored(s)
  { const k = await s.post('/api/keep', {}); is(k.s, 200, k.t); ok(k.t.includes('Ann') && !k.t.includes(HID) && !/s\$32768/.test(k.t), 'a stored copy: ' + k.t) }
  for (const p of ['/', '/api/raw', '/api/spread', '/api/one']) { const r = await s.get(p); is(r.s, 200, p + ' ' + r.t.slice(0, 300) + s.all()); ok(r.t.includes('Ann'), p + ' has the open fields'); ok(!r.t.includes(HID) && !r.t.includes('4821377791'), p + ' shows a hidden field to a stranger'); ok(!r.t.includes(hash) && !/s\$32768/.test(r.t), p + ' shows a password hash') }
  const own = await s.get('/api/raw', { cookie: L.c }); ok(own.t.includes(HID), 'the owner sees their own'); ok(!/s\$32768/.test(own.t)); ok(!s.all().includes(HID) && !/s\$32768/.test(s.all()), 'the log'); await s.close()
})
await test('a function that is taken for one that gives nothing back really gives nothing back', async () => {
  const JS = { 'n.js': 'export const run = f => JSON.stringify(f()) + "", obj = o => JSON.stringify(o.go(1)) + ""\nexport const best = l => l[0], id = f => f, same = f => f, noisy = () => "x", fake = () => ({ email: "z@z.z" }), late = async l => l\nexport const open = () => ({ rows: [1, 2], count() { return this.rows.length } }), size = db => db.count()\n' }
  const HEAD = `${USER.replace('store User', 'secret KEY\n\nstore User')}${ANN}\n\nuse js "./n.js"\n  server fn run(f fn()) text\n  server fn obj(o {go fn(int)}) text\n  server fn best(l list User) User\n  server fn late(l list User) list User\n  server fn id(f fn(User) text) fn(User) text\n  server fn same(f fn(User) User) fn(User) User\n  server fn noisy()\n  server fn fake(l list User) User\n  server fn open() json\n  server fn size(db json) int\n\nshape Job\n  go fn(int)\n\nfn attempt(job fn()) = job()\n\nfn hash(u User) secret text = u.password\n\nfn first() User? = User.first\n\nfn safely(job fn()) text = run(job)\n\nfn dflt(job fn() = () => KEY) text = run(job)\n\n`
  const W = ['attempt(() => hash(User.first ?? fail "no"))', 'attempt(() => KEY)', 'attempt(first)', 'attempt(if User.count > 0 then first else (() => KEY))', 'safely(() => KEY)', 'safely(first)', 'run(() => User.map(u => u.password))', 'dflt()', 'obj({go: i => KEY})', 'obj({go: Job(i => User.first).go})', 'json(jobs().map(j => j()))', 'json(attempt(first))', 'kept()', 'json(held())', 'named()', 'noisy()'].map(x => x.replace('hash(User.first ?? fail "no")', 'User.map(hash)'))
  const s = await run(`${HEAD}fn jobs() list fn() = [first, () => KEY]\n\n${W.map((b, i) => `fn f${i}() needs everyone\n  return ${b}\n\n`).join('')}fn kept() text\n  let a list fn() User? = [first]\n  let b list fn() = a\n  return json(b.map(f => f()))\n\nfn held()\n  let o = {go: first, n: 1}\n  let p {go fn(), n int} = o\n  return p.go()\n\nfn named() text\n  let j = {go: i => User.first}\n  return obj(j)\n\nfn hers() text needs everyone\n  let u = best(User)\n  return "{u.email} [{u.phone}]"\n\nfn whose() User needs everyone = best(User)\n\nfn back() User needs everyone\n  let f = same(u => u)\n  return f(User.first ?? best(User))\n\nfn odd() text needs everyone\n  let u = fake(User)\n  return "{json(u.phone)} {u.email}"\n\nfn two() int needs everyone = late(User).count + size(open())\n\nfn ours() text needs everyone\n  let f = id(u => "{u.email} [{u.phone}]")\n  return f(User.first ?? best(User))\n${PAGE}${W.map((_, i) => `  button "a" -> f${i}()\n`).join('')}  button "a" -> print hers()\n  button "a" -> print two()\n  button "a" -> print odd()\n  button "a" -> print whose().email\n  button "a" -> print back().email\n  button "a" -> print ours()\n`, { files: JS }), hash = stored(s); ok(hash.startsWith('s$32768$')); const act = async f => { const r = await s.post('/_h/do', { l: 'en', f, a: [] }); is(r.s, 200, f + r.t + s.all()); return r }
  for (const i of W.keys()) { const r = await act('f' + i); ok(!r.t.includes(KEY) && !/s\$32768|Ann/.test(r.t), W[i] + ': ' + r.t); ok([undefined, null, 'null', '[null]', '[null,null]'].includes(r.j.r), W[i] + ' gives nothing: ' + r.t) }
  const h = (await act('hers')).j.r; ok(/^\S+@\S+ \[\]$/.test(h), 'a row that JavaScript gives back is the row of the store, by the same rules: ' + h); for (const f of ['whose', 'back']) is((await act(f)).j.r, { id: s.db.all('User')[0].id, email: s.db.all('User')[0].email }, f + ' gives the page a row like any other'); is((await act('odd')).j.r, 'null z@z.z', 'a row without an id is not the list of all rows'); is((await act('two')).j.r, 3, 'a function in an object keeps its object'); is((await act('ours')).j.r, h, 'our own function comes back as it was'); await s.close()
  refused(`${HEAD}shape Box<a>\n  v a\n\nfn x() text needs everyone\n  let a = Box(first)\n  let b Box<fn()> = a\n  return json(b.v())\n${PAGE}  button "a" -> print x()\n`, 'T006', JS)
})
await test('JavaScript gets its own things back as they were, and what it changes in a row stays changed', async () => {
  const JS = { 'o.js': 'const S = new Set(); class Box { #n = 4; get() { return this.#n } }\nexport const day = () => new Date(0), isday = d => d instanceof Date, box = () => new Box(), open = b => b.get(), tools = () => ({ at: new Date(0), isday: d => d instanceof Date }), hear = f => { S.add(f) }, hearrow = hear, droprow = f => S.delete(f), drop = f => S.delete(f), len = f => f.length, lazy = () => ({ a: 1, get b() { throw Error("lazy") } })\nexport const deep = () => { let o = {}; for (let i = 0; i < 20000; i++) o = { o }; return o }\nexport const mask = l => l.map(u => ({ ...u, email: "***" }))\n' }
  const W = [['isday(day())', 'flag', true], ['open(box())', 'int', 4], ['same()', 'flag', true], ['twice(i => i + 1)', 'flag', true], ['twice(i => User.first)', 'flag', true], ['kept()', 'flag', true], ['rows()', 'flag', true], ['len((a, b) => User.first)', 'int', 2], ['lazy() != none', 'flag', true], ['deep() != none', 'flag', true], ['json(mask(User).map(u => u.email))', 'text', '["***"]'], ['json(mask(User))', 'text', /^\[\{"id":"\w+","email":"\*\*\*",(?!.*(password|SENTINEL)).*\}\]$/]]
  const s = await run(`${USER}${ANN}\n\nuse js "./o.js"\n  server fn day() json\n  server fn isday(d json) flag\n  server fn box() json\n  server fn open(b json) int\n  server fn tools() {at json, isday fn(json) flag}\n  server fn hear(f fn(int))\n  server fn hearrow(f fn(int) json)\n  server fn droprow(f fn(int) json) flag\n  server fn drop(f fn(int)) flag\n  server fn len(f fn(int, int)) int\n  server fn lazy() json\n  server fn deep() json\n  server fn mask(l list User) list User\n\nfn same() flag\n  let t = tools()\n  return t.isday(t.at) and isday(t.at)\n\nfn twice(f fn(int)) flag\n  hear(f)\n  return drop(f)\n\nfn kept() flag\n  let f = i => User.first\n  hear(f)\n  return drop(f)\n\nfn rows() flag\n  let f = i => User.first\n  hearrow(f)\n  return droprow(f)\n\nfn page() list User needs everyone = mask(User)\n\n${W.map(([b, t], i) => `fn f${i}() ${t} needs everyone = ${b}\n\n`).join('')}${PAGE}${W.map((_, i) => `  button "a" -> print json(f${i}())\n`).join('')}  button "a" -> print json(page().map(u => u.email))\n`, { files: JS })
  for (const [i, [b, , want]] of W.entries()) { const r = await s.post('/_h/do', { l: 'en', f: 'f' + i, a: [] }); is(r.s, 200, b + r.t + s.all()); want instanceof RegExp ? ok(want.test(r.j.r), b + ': ' + r.t) : is(r.j.r, want, b) }
  is((await s.post('/_h/do', { l: 'en', f: 'page', a: [] })).j.r.map(u => u.email), ['***'], 'a masked row goes to the page masked'); await s.close()
})
await test('a secret written on a row that JavaScript made does not land in its hands, nor in the answer', async () => {
  const JS = { 'r.js': 'const s = x => JSON.stringify(x) + ""\nexport const pick = l => l[0], text = s, each = (l, f) => { l.forEach(x => f(x)); return s(l) }, all = (l, f) => { l.forEach(x => f(x)); return s(l) }\n' }
  const W = ['let b = pick(User)\n  b.password = "newlongpassword"\n  b.name = "Zed"\n  return json(b)', 'let b = pick(User)\n  b.password = "newlongpassword"\n  return text(b)', 'let b = pick(User)\n  b.pin = KEY\n  return json(b)', 'return each(User, reset)', 'return all(User, x => reset(x))', 'let b = pick(User)\n  b.phone = "SENTINEL-hidden-5523"\n  return json(b)']
  const s = await run(`${USER.replace('store User', 'secret KEY\n\nstore User').replace('  name text', '  pin secret text = "none"\n  name text').replace(/  change [^\n]*\n/, '  change everyone\n')}${ANN}\n\nuse js "./r.js"\n  server fn pick(l list User) User\n  server fn text(o json) text\n  server fn each(l list User, f fn(User) text) text\n  server fn all(l list User, f fn(User)) text\n\nfn reset(x User) text\n  x.password = "temporary-pass-1"\n  x.pin = KEY\n  return "ok"\n\n${W.map((b, i) => `fn f${i}() text needs everyone\n  ${b}\n\ntrusted fn t${i}() text needs everyone\n  ${b}\n\n`).join('')}${PAGE}${W.map((_, i) => `  button "a" -> print f${i}()\n  button "a" -> print t${i}()\n`).join('')}`, { files: JS })
  let was = stored(s); for (const i of W.keys()) for (const k of ['f', 't']) { const r = await s.post('/_h/do', { l: 'en', f: k + i, a: [] }); is(r.s, 200, k + i + r.t + s.all()); ok(r.t.includes('email') && !r.t.includes(KEY) && !/s\$32768/.test(r.t) && (k === 't' || !r.t.includes(HID)), k + ' ' + W[i] + ': ' + r.t); if (!i) ok(r.t.includes('Zed'), 'an open field shows its new value'); if (W[i].includes('password') || W[i].includes('reset')) { const h = stored(s); ok(h !== was && /^s\$32768/.test(h), 'and the change is kept'); was = h } } await s.close()
})
await test('whatever way a row goes into JavaScript on the server, the password and the hidden fields stay behind', async () => {
  const JS = { 'e.js': 'const s = x => JSON.stringify(x)\nexport const dump = s, one = s, all = s, box = s, row = s, any = s\nexport const each = f => s(f(1))\nexport const wait = async f => s(await f({ id: 1, name: "Ann" }))\nexport const later = async o => s(o), same = async o => o\nclass Eng { #pre = "E"; render(o) { return this.#pre + s(o) } }\nexport const tpl = pre => o => pre + s(o), engine = () => new Eng(), froze = () => Object.freeze({ in: Object.freeze({ render: s }) }), many = () => [s], curry = a => b => c => s([a, b, c]), amaker = async () => s, emit = f => f(s), emits = f => f({ render: s, all: [s] }), opts = o => o.setup(s), own = () => function () { return s(this ?? { name: "Ann" }) }, plainOwn = function (x) { return s(this ?? { name: "Ann" }) }, once = f => f, shy = () => Object.defineProperty({}, "render", { value: s }), bare = () => Object.create(Object.assign(Object.create(null), { render: s })), getter = () => ({ get render() { return s } }), rpc = () => new Proxy({}, { get: (_, k) => k === "then" ? undefined : s }), rpcs = () => [rpc()], lent = f => f(rpc()), withRun = () => Object.assign([], { render: s }), Sub = class extends Array { render(o) { return s(o) } }, sub = () => new Sub(), tree = () => ({ run: s, kids: [{ run: s, kids: [] }] })\nexport const up = n => n * 2\n' }
  const U = 'use js "./e.js"\n  server fn dump(x json) text\n  server fn one(x json = User.first) text\n  server fn all(x json = User) text\n  server fn box(x json = {all: User, n: 1}) text\n  server fn row(x User? = User.first) text\n  server fn each(f fn(int) json) text\n  server fn wait(f fn(json) json) text\n  server fn same(x json) json\n  server fn tpl(pre text) fn(json) text\n  server fn engine() {render fn(json) text}\n  server fn froze() {in {render fn(json) text}}\n  server fn many() list fn(json) text\n  server fn curry(a json) fn(json) fn(json) text\n  server fn amaker() fn(json) text\n  server fn emit(f fn(fn(json) text) text) text\n  server fn emits(f fn({render fn(json) text, all list fn(json) text}) text) text\n  server fn opts(o json) text\n  server fn tree() Node\n  server fn own() fn(json) text\n  server fn plainOwn(x text) text\n  server fn once(f fn(int) json) fn(int) {name text, phone text?, password text?}\n  server fn shy() {render fn(json) text}\n  server fn bare() {render fn(json) text}\n  server fn getter() {render fn(json) text}\n  server fn rpc() {send fn(json) text}\n  server fn rpcs() list {send fn(json) text}\n  server fn lent(f fn({send fn(json) text}) text) text\n  server fn withRun() {render fn(json) text}\n  server fn sub() {render fn(json) text}\n  server fn later(x json) text\n  fn any(x json) text\n  fn up(n int) int\n\nkind K = a | b(u User)\n\nshape Q\n  u User\n\nshape Card\n  who User?\n  draw fn(json) text\n\nshape Tag\n  who User?\n  draw fn(text) text\n\nshape Node\n  run fn(json) text\n  kids list Node\n\nfn gen<t>(x t) text = dump(x)\n\nfn loose(x) text = dump(x)\n\nfn ap<t>(f fn(t) text, x t) text = f(x)\n\nfn give(x int) User? = User.first\n\nfn mk(u User) K = b(u)\n\n'
  const W = { arg: 'dump(User.first)', 'a default': 'one()', 'a default, all rows': 'all()', 'a default, inside a record': 'box()', 'a default with a store type': 'row()', 'map(f)': 'User.map(dump).join(" ")', 'map(f), either side': 'User.map(any).join(" ")', 'where and map(f)': '(User where name != "zz").map(dump).join(" ")', 'a lambda': 'User.map(u => dump(u)).join(" ")', 'a function handed over': 'each(x => User.first)', 'its rows': 'each(x => User.map(u => u))', 'a record of it': 'each(x => {a: 1, u: User.first})', 'a named function': 'each(give)', generic: 'gen(User.first)', untyped: 'loose(User.first)', 'handed on': 'ap(dump, User.first)', 'in a kind': 'User.map(u => dump(mk(u))).join(" ")', 'in a shape': 'User.map(u => dump(Q(u))).join(" ")', 'a promise': 'later(User.first)', 'JavaScript in JavaScript': 'wait(later)', 'and an answer that comes later': 'wait(same)', 'a function that JavaScript made': 'User.map(tpl("a")).join(" ")', 'its object': 'engine().render(User.first)', 'its frozen object': 'froze().in.render(User.first)', 'its list': 'many().map(f => f(User.first)).join("")', 'a function from its function': 'curry(User.first)(User.first)(User.first)', 'a function that comes later': 'amaker()(User.first)', 'a function it hands us': 'emit(f => f(User.first))', 'an object it hands us': 'emits(o => o.render(User.first) + o.all.map(f => f(User.first)).join(""))', 'a function it hands a function inside json': 'opts({setup: f => f(User.first)})', 'its shape': 'tree().run(User.first) + tree().kids.map(k => k.run(User.first)).join("")', 'its own object, kept in ours': 'Card(User.first, own()).draw("x")', 'a plain function, kept in ours': 'Tag(User.first, plainOwn).draw("x")', 'our function under a type that lies': 'json(once(i => User.first)(1))', 'and its answer handed on': 'dump(once(i => User.first)(1))', 'an object with a key that does not show': 'shy().render(User.first)', 'an object of another kind': 'bare().render(User.first)', 'a getter': 'getter().render(User.first)', 'a client that is a Proxy': 'rpc().send(User.first)', 'a list of them': 'rpcs().map(c => c.send(User.first)).join("")', 'one that it lends us': 'lent(c => c.send(User.first))', 'a list with a function on it': 'withRun().render(User.first)', 'a kind of list': 'sub().render(User.first)', 'or a function of ours': '(many().first ?? (x => "n"))(User.first)' }
  const D = Object.entries(W), s = await run(`${USER}${ANN}\n${U}${D.map(([, b], i) => `fn f${i}() text needs everyone\n  return ${b}\n\ntrusted fn t${i}() text needs everyone\n  return ${b}\n\n`).join('')}fn viaLet() text needs everyone\n  let f = if User.count > 0 then dump else (x => "n")\n  return f(User.first)\n\nfn nums() list int needs everyone\n  return [1, 2, 3].map(up)\n${PAGE}${D.map((_, i) => `  button "a" -> print f${i}()\n  button "a" -> print t${i}()\n`).join('')}  button "a" -> print viaLet()\n  button "a" -> print nums()\n`, { files: JS }), hash = stored(s); ok(hash.startsWith('s$32768$')); const act = async f => { const r = await s.post('/_h/do', { l: 'en', f, a: [] }); is(r.s, 200, f + r.t + s.all()); return r }
  for (const [i, [name]] of [...D, ['a name for it']].entries()) { const r = await act(i < D.length ? 'f' + i : 'viaLet'); ok(r.t.includes('Ann'), name + ' has the open fields: ' + r.t); ok(!r.t.includes(HID) && !/s\$32768/.test(r.t), name + ': ' + r.t); if (i < D.length) { const q = await act('t' + i); ok(q.t.includes('Ann') && !/s\$32768/.test(q.t), name + ', trusted: ' + q.t) } }
  is((await act('nums')).j.r, [2, 4, 6], 'plain values go through as they are'); await s.close()
})
await test('a password change that is undone leaves every device signed in, in both databases', async () => {
  const { createApp } = await import(u('src/runtime/server.js')), { nodeHost } = await import(u('src/runtime/node.js')), { memdb } = await import(u('src/runtime/memdb.js'))
  const { P, o } = make(`${USER}${ANN}server fn enter() needs everyone\n  login("a@x.co", "password-1")\n\nfn setpw(u User)\n  u.password = "password-2"\n  fail "x"\n\nserver fn undone() text needs me\n  let u = me else fail "none"\n  try\n    setpw(u)\n  catch\n    print "caught"\n  return "kept"\n\nserver fn kept() needs me\n  me.password = "password-3"\n${PAGE}  button "1" -> enter()\n  button "2" -> print undone()\n  button "3" -> kept()\n`); assert.ok(o.ok, JSON.stringify(o.diags.map(d => [d.code, d.vars])))
  for (const db of [sqlite(':memory:'), memdb()]) {
    const app = createApp({ ...load(o, P), meta: o.meta, db, host: nodeHost({ ext: {}, secrets: () => 'S', log: () => {} }) }), L0 = console.log; console.log = () => {}; await app.seed()
    const enter = async () => { const c = new app.Ctx({}); await app.act(c, 'enter', []); return c.out.cookies.at(-1)[0] }, as = t => { const s = app.session(t); return new app.Ctx({ sid: s.id, me: app.user(s.user) }) }, x = await enter(), y = await enter()
    const r = await app.act(as(x), 'undone', []); console.log = L0; is(r, 'kept'); ok(app.session(y), 'the other device stays'); ok(app.session(x), 'and this one'); await app.act(as(x), 'kept', []); ok(!app.session(y), 'a real change signs the other out'); ok(app.session(x), 'and keeps this one')
  }
})
await test('an optional secret is as closed as any other', async () => {
  for (const ty of ['text? secret', 'secret text?']) {
    const st = `${USER.replace('  phone text', `  pin ${ty}\n  phone text`)}\nseed\n  add User {email: "a@x.co", password: "password-1", name: "Ann", pin: "${KEY}"}\n  add User {email: "b@x.co", password: "password-1", name: "Bob"}\n\nserver fn one() User needs everyone\n  let u = User.first else fail "none"\n  return u\n\n`, f = (b, c) => `${st}server fn f() needs everyone\n  return ${b}\n${PAGE}  ${c}\n`
    for (const [b, c] of [['one().pin', 'text json(f())'], ['one().pin ?? "x"', 'text f()'], ['one().pin?.upper', 'text json(f())'], ['"{one().pin}"', 'text f()'], ['{a: one().pin}', 'text json(f())'], ['[one().pin]', 'text json(f())'], ['User.map(u => u.pin)', 'text json(f())'], ['one()', 'text json(f().pin)'], ['json(one().pin)', 'text f()']]) refused(f(b, c), c === 'text json(f().pin)' ? 'S005' : 'S001')
    const s = await run(f('{...one()}', 'text json(f())').replace('  h1 "T"\n', '  h1 "T"\n  for u in User\n    text u.name\n  text json(one())\n')), r = await s.get('/'); ok(/Ann/.test(r.t) && /Bob/.test(r.t), r.t.slice(0, 300)); ok(!r.t.includes(KEY), 'the page holds the pin'); await s.close()
  }
})
await test('a value nested ten thousand times is refused, and the server goes on', async () => {
  const s = await run(`shape Node\n  name text\n  kids list Node\n\nstore Tree\n  root Node\n  read, create everyone\n\nserver fn count(n Node) int needs everyone = 1 + n.kids.map(k => count(k)).sum()\n${PAGE}  var c = 0\n  button "a" -> c = count({name: "a", kids: []})\n  button "b" -> add Tree {root: {name: "a", kids: []}}\n  text "{c}"\n`)
  const deep = n => '{"name":"a","kids":['.repeat(n) + ']}'.repeat(n); let r = await s.post('/_h/do', `{"l":"en","f":"count","a":[${deep(3)}]}`); is(r.s, 200, r.t); ok(/3/.test(r.t), r.t)
  for (const n of [240, 10000, 40000]) { r = await s.post('/_h/do', `{"l":"en","f":"count","a":[${deep(n)}]}`); ok(r.s === 400 || (n === 240 && r.s === 200), n + ' gave ' + r.s + ' ' + r.t.slice(0, 200)); const f = s.muts('add', 'Tree')[0]; if (f) { r = await s.post('/_h/do', `{"l":"en","f":"${f}","a":[{"root":${deep(n)}}]}`); ok(r.s < 500, n + ' stored gave ' + r.s + ' ' + r.t.slice(0, 200)) } }
  is((await s.get('/')).s, 200, 'still up'); await s.close()
})
await test('a header that cannot be sent does not write the key in the log', async () => {
  const s = await run(`${S}server fn f() text needs everyone\n  let r = http.get("http://127.0.0.1:9/x", {headers: {"Authorization": "Bearer {KEY}\\n{KEY}"}})\n  return "{r.status}"\n${PAGE}\npage /p\n  title "p"\n  h1 "p"\n  text f()\n`), r = await s.post('/_h/do', { l: 'en', f: 'f', a: [] }); is(r.s, 500, r.t + s.all().slice(0, 300)); ok(!(r.t + s.all()).includes(KEY), s.all().slice(0, 300)); ok(/Authorization/.test(s.all()), 'and the log says which header'); await s.close()
})
await test('drawing never changes data, whatever the way in', () => {
  const A = 'app "T"\n\nstore A\n  k text = ""\n  read, create, delete everyone\n\nfn w() text\n  add A {k: "1"}\n  return "x"\n\nfn deep() text = w()\n\n', H = '\npage /\n  title "T"\n  h1 "T"\n', bad = (t, c) => refused(A + t, c)
  bad('let z = w()\n' + H + '  text z\n', 'S014'); bad('let z = deep()\n' + H + '  text z\n', 'S014'); bad('fn z() = A.count\n\nlet n = z()\n' + H + '  text "{n}"\n', 'S014')
  for (const x of ['uid()', 'random(1, 9)', 'now', 'today', '"a {uid()}"']) bad(`let z = ${x}\n` + H + '  text "{z}"\n', 'S014')
  bad('view V(t text = w())\n  text t\n' + H + '  V\n', 'S016'); bad('view V(t text = deep())\n  text t\n' + H + '  V\n', 'S016')
  bad('shape S\n  a text = w()\n  b text = ""\n' + H + '  text S(b: "1").a\n', 'S018'); bad('shape S\n  a int = A.count\n' + H + '  text "{S().a}"\n', 'S018')
  bad('store B\n  k text = ""\n  read when w() == "x"\n' + H, 'S020'); bad('store B\n  k text = ""\n  read when deep() == "x"\n' + H, 'S020')
  const R = 'fn rm(a A)\n  delete a\n\n'
  bad(R + 'view Row(a A, gone fn(A))\n  row\n    text a.k\n    text "{gone(a)}"\n' + H + '  for a in A\n    Row(a, rm)\n', 'S016')
  bad(R + 'view In(a A, gone fn(A))\n  text "{gone(a)}"\n\nview Out(a A, gone fn(A))\n  In(a, gone)\n' + H + '  for a in A\n    Out(a, rm)\n', 'S016')
  bad(R + 'view In(a A, gone fn(A))\n  text "{gone(a)}"\n' + H + '  for a in A\n    In(a, x => rm(x))\n', 'S016')
  for (const t of [R + 'view Row(a A, gone fn(A))\n  row\n    text a.k\n    button "x" -> gone(a)\n' + H + '  for a in A\n    Row(a, rm)\n', R + 'view In(a A, gone fn(A))\n  button "x" -> gone(a)\n\nview Out(a A, gone fn(A))\n  In(a, gone)\n' + H + '  for a in A\n    Out(a, x => rm(x))\n', 'var z = uid()\n' + H + '  text z\n', 'let z = 2 * 3\n' + H + '  text "{z}"\n', 'shape S\n  id text = uid()\n' + H + '  text S().id\n', 'fn n() = A.count\n\nview V(t int = n())\n  text "{t}"\n' + H + '  V\n']) { const { o } = make(A + t); ok(o.ok, t + JSON.stringify(o.diags.map(e => [e.code, e.vars]))) }
})
await test('a rule that has to wait is refused, it can never say yes by accident', async () => {
  const ASK = 'fn ask() flag\n  let r = http.get("http://127.0.0.1:1/x")\n  return r.ok\n\nfn far() flag = ask()\n\n', H = '\npage /\n  title "T"\n  h1 "T"\n'
  for (const v of ['read', 'create', 'change', 'delete']) for (const f of ['ask', 'far']) refused(`${ASK}store B\n  k text = ""\n  ${v} when ${f}()\n${H}`, 'S019')
  refused(`${ASK}store B\n  k flag = ask()\n  read everyone\n${H}`, 'S019')
  const s = await run(ASK + 'server fn f1() text needs far() = "LEAK-1"\n\napi GET /api/x needs far()\n  return "LEAK-2"\n' + H + '  text "a"\n\npage /p\n  title "p"\n  h1 "p"\n  text f1()\n'); refused(`${ASK}page /p needs far()\n  title "p"\n  h1 "p"\n`, 'S021')
  for (const r of [await s.post('/_h/do', { l: 'en', f: 'f1', a: [] }), await s.get('/api/x'), await s.get('/p')]) ok(!/LEAK-/.test(r.t.replace(/<script[\s\S]*?<\/script>/g, '')), r.s + r.t.slice(0, 300)); await s.close()
})
await test('a default never reads another parameter', () => refused('fn f(x int = 2, y int = x) int = y\n\npage /\n  title "T"\n  h1 "T"\n  text "{f()}"\n', 'N016'))
await test('a text written in two languages keeps its secret', () => {
  const L = 'app "T"\n  languages en ar\n', bad = (body, code) => refused(L + S + USER + body + PAGE + '  text "x"\n', code)
  bad('server fn f() text = en"{KEY}" ar"-"\n', 'S001'); bad('server fn f() text = en"-" ar"{KEY}"\n', 'S001'); bad('server fn f() text\n  print en"{KEY}" ar"-"\n  return ""\n', 'S001'); bad('server fn f() text\n  fail en"{KEY}" ar"-"\n', 'S001'); bad('server fn f() text = User.map(u => en"{u.password}" ar"-").join("")\n', 'S001'); bad('server fn f() text\n  let x = en"{KEY}" ar"-"\n  return x\n', 'S001'); bad('api GET /api/x\n  return en"{KEY}" ar"-"\n', 'S001')
})
await test('a row held as json, or inside a kind of any type, still hides its fields', async () => {
  const s = await run(`${USER}${ANN}
kind Box<t> = got(v t) | nope
kind Bag<t> = many(v list t) | none2
kind Deep = d(a Box<User>) | e
shape Pair<t>
  v t
  w list t
shape Held
  j json
shape Want
  phone text?
  password text?
shape Safe
  name text
fn show(j json) text = "{j["name"]} {j["phone"]} {j["password"]}"
fn same2(x json) json = x
fn first(x Safe) text = x.name
server fn j1() text needs everyone
  let r json = User.first
  return "{r["name"]} {r["phone"]} {r["password"]} {r["salary"]}"
server fn j2() text needs everyone = show(User.first)
server fn j3() text needs everyone
  let l list json = User.map(x => x)
  return l.map(j => json([j["phone"], j["password"], j["name"]])).join(",")
server fn j4() text needs everyone
  let h = Held(j: User.first)
  return "{h.j["phone"]} {h.j["password"]} {h.j["name"]}"
server fn j5() Want? needs everyone = same2(User.first).as(Want)
server fn j6() text needs everyone
  let r json = User.first
  match r["password"]
    none => print "nothing"
    x => print x
  print r
  print r["phone"]
  return "Ann"
server fn j7() text needs everyone = User.map(show).join(" ")
server fn j8() text needs everyone
  let r json = User.map(x => x)
  return r.list.map(show).join(" ")
server fn j9() text needs everyone
  let r json = {a: {b: [User.first]}}
  let b json = r["a"] ?? none
  let c json = b["b"] ?? none
  return c.list.map(show).join(" ")
server fn k1() needs everyone = User.map(u => Box.got(u))
server fn k2() needs everyone = Bag.many(User.map(u => u))
server fn k3() needs everyone = User.map(u => Deep.d(Box.got(u)))
server fn k4() needs everyone = User.map(u => Pair(v: Pair(v: u, w: [u]), w: [Pair(v: u, w: [u])]))
server fn k5() text needs everyone = User.map(first).join(" ")

api GET /api/j
  let r json = User.first
  return [r["phone"], r["password"], r["name"]]

api GET /api/k = User.map(u => Box.got(u))

page /
  title "T"
  h1 "T"
  for t in [j1(), j2(), j3(), j4(), j6(), j7(), j8(), j9(), k5()]
    text t
  text json(j5())
  for x in k1()
    match x
      got(v) => text "{v.name} {v.phone ?? "-"}"
      nope => text "no"
  match k2()
    many(v) => text "{v.count}"
    none2 => text "no"
  text json(k3())
  text json(k4())
`), L = await s.post('/_h/do', { l: 'en', auth: 'login', a: ['a@x.co', 'password-1'] }); is(L.s, 200, L.t)
  const leak = (r, what) => { is(r.s, 200, what + ' ' + r.t.slice(0, 200) + s.all().slice(-400)); ok(r.t.includes('Ann'), what + ' has the open fields'); ok(!r.t.includes(HID), what + ' shows a hidden phone: ' + r.t.slice(Math.max(0, r.t.indexOf(HID) - 260), r.t.indexOf(HID) + 60)); ok(!/\b4821377791\b/.test(r.t), what + ' shows a hidden salary'); ok(!/s\$32768/.test(r.t), what + ' shows a password hash') }
  leak(await s.get('/'), 'the page'); leak(await s.get('/api/j'), 'json api'); leak(await s.get('/api/k'), 'kind api'); for (const f of Object.keys(s.app.prog('en').actions)) { const r = await s.post('/_h/do', { l: 'en', f, a: [] }); is(r.s, 200, f + r.t); ok(!r.t.includes(HID) && !/s\$32768/.test(r.t), f + ' ' + r.t.slice(0, 200)) }
  ok(!s.all().includes(HID) && !/s\$32768/.test(s.all()), 'the log'); const own = await s.get('/api/j', { cookie: L.c }); ok(own.t.includes(HID) && !/s\$32768/.test(own.t), 'the owner sees their own, and never the hash: ' + own.t); await s.close()
  for (const b of ['fn g(x Want) text = x.phone ?? ""\nserver fn f() text needs everyone\n  let u = User.first else fail "none"\n  return g(u)\n', 'server fn f() list {phone text} needs everyone = User.map(x => x)\n', 'server fn f() text needs everyone\n  let w Want? = User.first\n  return w?.phone ?? ""\n']) refused(USER + 'shape Want\n  phone text\n' + b + PAGE, 'S017')
})
await test('a hidden field cannot be guessed by filtering or sorting', async () => {
  const s = await run(`${USER}${ANN}\napi GET /api/find(q text)\n  return (User where (phone ?? "").has(q)).map(u => u.name)\n\napi GET /api/sum\n  return User.map(u => u.salary ?? 0).sum\n${PAGE}`)
  const r = await s.get('/api/find?q=SENTINEL'); is([r.s, r.t], [200, '[]'], 'a stranger filters by a hidden phone'); is((await s.get('/api/sum')).t, '0'); const L = await s.post('/_h/do', { l: 'en', auth: 'login', a: ['a@x.co', 'password-1'] }); is((await s.get('/api/find?q=SENTINEL', { cookie: L.c })).t, '["Ann"]'); await s.close()
})
// ─── الخادم ───
await test('a very long email answers at once', async () => {
  const s = await run(USER + PAGE + JOIN), t = Date.now(), r = await s.post('/_h/do', { l: 'en', auth: 'signup', a: { email: 'a@' + '.'.repeat(1900000) + '@', password: 'password-1', name: 'x' } }); is(r.s, 400); ok(Date.now() - t < 1500, `took ${Date.now() - t} ms`); await s.close()
})
await test('changing a password signs out every other device', async () => {
  const s = await run(`${USER}\nserver fn change(p text) needs me\n  me.password = p\n\nserver fn who() text needs me = me.name\n${PAGE}  if me\n    text who()\n    button "x" -> change("password-2")\n${JOIN}  button "in" -> login("a@x.co", "password-1")\n`), a = await s.post('/_h/do', { l: 'en', auth: 'signup', a: { email: 'a@x.co', password: 'password-1', name: 'Ann' } }), b = await s.post('/_h/do', { l: 'en', auth: 'login', a: ['a@x.co', 'password-1'] }); is(b.s, 200, b.t)
  const f = c => s.post('/_h/do', { l: 'en', f: 'who', a: [] }, { cookie: c }), name = Object.keys(s.app.prog('en').actions).find(k => /change/.test(k)), w = Object.keys(s.app.prog('en').actions).find(k => /who/.test(k)); const who = c => s.post('/_h/do', { l: 'en', f: w, a: [] }, { cookie: c })
  is((await who(b.c)).j?.r, 'Ann'); const r = await s.post('/_h/do', { l: 'en', f: name, a: ['password-2'] }, { cookie: a.c }); is(r.s, 200, r.t); is((await who(b.c)).s, 401, 'the other device is out'); is((await who(a.c)).j?.r, 'Ann', 'this device stays'); await s.close()
})
await test('reads have a limit, even many in one request, and false turns limits off', async () => {
  const src = `store Note\n  body text\n  read, create everyone\n${PAGE}  for n in Note\n    text n.body\n`
  const s = await run(src, { serve: { limits: { read: 50 } } }), q = Object.keys(s.app.prog('en').queries)[0], r = await s.post('/_h/q', { l: 'en', q: Array(120).fill([q, []]) }); is(r.j.q.filter(Array.isArray).length, 50); await s.close()
  const f = await run(`store Note\n  body text\n  read everyone\n\napi GET /api/a\n  return 1\n${PAGE}`, { serve: { limits: { api: 3 } } }); let c = []; for (let i = 0; i < 5; i++) c.push((await f.get('/api/a')).s); is(c, [200, 200, 200, 429, 429]); await f.close()
  const g = await run(`api GET /api/a\n  return 1\n\nstore Note\n  body text\n  read everyone\n${PAGE}`, { serve: { limits: false } }); c = new Set(); for (let i = 0; i < 1300; i += 50) for (const x of await Promise.all(Array.from({ length: 50 }, () => g.get('/api/a')))) c.add(x.s); is([...c], [200]); await g.close()
})
await test('a function that changes data cannot run as a read, or stay behind as a subscription', async () => {
  const s = await run(`store Note\n  body text\n  read, create everyone\n\nserver fn put(b text) needs everyone\n  add Note {body: b}\n\nserver fn total() int needs everyone = Note.count\n${PAGE}  text "{total()}"\n  button "x" -> put("a")\n`, { serve: { limits: { read: 60 } } }), A = Object.keys(s.app.prog('en').actions), w = 'f:' + A.find(k => /put/.test(k)), t = 'f:' + A.find(k => /total/.test(k)), count = () => s.db.all('Note').length
  const q = await s.post('/_h/q', { l: 'en', q: [...Array(20).fill([w, ['x']]), [t, []]] }); is(count(), 0, 'written through a read'); ok(q.j.q.slice(0, 20).every(x => x.e)); is(q.j.q[20][0], 0, 'a function that only reads still answers')
  const live = await fetch(s.url + '/_h/live?l=en'), rd = live.body.getReader(); let got = ''; while (!/data: (\S+)/.test(got)) got += new TextDecoder().decode((await rd.read()).value); const c = got.match(/data: (\S+)/)[1]
  const sub = await s.post('/_h/sub', { l: 'en', c, q: [[w, ['x'], 0], [t, [], 0]] }); is(sub.s, 200, sub.t); for (let i = 0; i < 3; i++) await s.post('/_h/sub', { l: 'en', c, q: [] }); is(count(), 0, 'written through a subscription')
  const many = []; for (let i = 0; i < 40; i++) many.push((await s.post('/_h/sub', { l: 'en', c, q: [] })).s); is(many.at(-1), 429, 'subscriptions count as reads'); is((await s.post('/_h/do', { l: 'en', f: w.slice(2), a: ['ok'] })).s, 200); is(count(), 1); await rd.cancel(); await s.close()
})
await test('a file goes away with the last row that uses it, and never before', async () => {
  const s = await run(`store Pic\n  file image\n  note text = ""\n  extra json = none\n  read, create, change, delete everyone\n\nserver fn broken(f image) needs everyone\n  add Pic {file: f}\n  fail "no"\n${PAGE}  for p in Pic\n    image p.file alt "x"\n    button "x" -> delete p\n    button "y" -> p.note = "z"\n    button "z" -> broken(p.file)\n`), up = async () => { const r = await s.post('/_h/up', PNG, { 'x-name': 'a.png', 'content-type': 'image/png' }); is(r.s, 200, r.t); return r.j }, there = async f => (await s.get(f.url)).s, sweep = () => s.tidy(-5000)
  const C = new s.app.Ctx({ trusted: true }), $ = s.app.$db, a = await up(), b = await up(), c = await up(), d = await up(), e = await up()
  const one = $.add(C, 'Pic', { file: a }), two = $.add(C, 'Pic', { file: a }), tre = $.add(C, 'Pic', { file: b, note: 'see ' + c.url, extra: { list: [{ deep: d.url }] } }); await s.tidy(); is(await there(e), 200, 'a new upload waits an hour')
  await sweep(); is([await there(a), await there(b), await there(c), await there(d), await there(e)], [200, 200, 200, 200, 404], 'only the unused one goes')
  $.del(C, 'Pic', one); await sweep(); is(await there(a), 200, 'another row still uses it'); $.del(C, 'Pic', two); await s.tidy(); is(await there(a), 200, 'an hour to change your mind'); await sweep(); is(await there(a), 404, 'its last row is gone')
  const f = await up(); $.set(C, 'Pic', tre, { file: f, note: '' }); await sweep(); is([await there(b), await there(c), await there(d), await there(f)], [404, 404, 200, 200], 'replaced files go')
  try { $.tx(() => { $.del(C, 'Pic', tre); throw Error('undo') }, C) } catch {} await sweep(); is([await there(d), await there(f)], [200, 200], 'an undone delete keeps its files')
  const g = await up(), F = Object.keys(s.app.prog('en').actions).find(k => /broken/.test(k)); is((await s.post('/_h/do', { l: 'en', f: F, a: [g] })).s, 400); await sweep(); is(await there(g), 404, 'a function that failed keeps nothing'); await s.close()
})
await test('a page that only shows things cannot be used to change data', () => { refused(`store Hit\n  n int = 1\n  read, create everyone\n\nserver fn count() int needs everyone\n  add Hit {}\n  return Hit.count\n${PAGE}  text "{count()}"\n`, 'S016') })
await test('sign-up has one limit, also through a function of the app', async () => {
  const s = await run(`${USER}\ntrusted fn join(e text) needs everyone\n  signup({email: e, password: "password-1", name: "x"})\n${PAGE}  button "x" -> join("a")\n`), f = Object.keys(s.app.prog('en').actions).find(k => /join/.test(k)), c = []; for (let i = 0; i < 23; i++) c.push((await s.post('/_h/do', { l: 'en', f, a: [`u${i}@x.co`] })).s); is(c.filter(x => x === 200).length, 20); is(c.at(-1), 429); await s.close()
})
await test('files are taken only by an app that stores files', async () => {
  const a = await run('store Note\n  body text\n  read, create everyone\n' + PAGE); is((await a.post('/_h/up', PNG, { 'x-name': 'a.png' })).s, 404); await a.close()
})
await test('a related row that a visitor may not see is none, and its id is not sent', async () => {
  const s = await run(`${USER.replace('read, create everyone', 'read when it == me\n  create everyone')}\nstore Say\n  body text\n  by User = me\n  read everyone\n  create when me\n\napi GET /api/says\n  return Say.map(c => {b: c.body, known: c.by != none, n: c.by?.name ?? "hidden"})\n${PAGE}  for c in Say\n    if c.by\n      text "{c.body} by {c.by.name.upper}"\n    else\n      text "{c.body} by someone"\n${JOIN}  button "say" -> add Say {body: "hello"}\n`)
  const j = await s.post('/_h/do', { l: 'en', auth: 'signup', a: { email: 'ann@x.co', password: 'password-1', name: 'Ann' } }), ck = { cookie: j.c }; is((await s.post('/_h/do', { l: 'en', m: s.muts('create', 'Say')[0], v: { body: 'hello' } }, ck)).s, 200, JSON.stringify([j.s, j.t]))
  const id = s.db.all('User')[0].id, mine = await s.get('/', ck), other = await s.get('/'), data = await s.get('/_h/page?p=%2F&l=en'), api = await s.get('/api/says'); ok(mine.t.includes('hello by ANN'), 'the owner sees the name'); is([other.s, other.t.includes('hello by someone'), other.t.includes(id), data.t.includes(id), data.t.includes('Ann')], [200, true, false, false, false]); is(api.j ?? JSON.parse(api.t), [{ b: 'hello', known: false, n: 'hidden' }]); is(s.log.filter(x => /Error/.test(x)), []); await s.close()
})
await test('the name, type and size of a file come from the upload, not from the request', async () => {
  const s = await run(`store Pic\n  file image\n  read, create everyone\n${PAGE}  var f image? = none\n  pick f "Photo"\n  button "Save"\n    on click\n      if f\n        add Pic {file: f}\n  for p in Pic\n    image p.file alt "a"\n`), up = await s.post('/_h/up', PNG, { 'x-name': '%' }); is(up.s, 200, up.t); const m = s.muts('create', 'Pic')[0], add = file => s.post('/_h/do', { l: 'en', m, v: { file } })
  is((await add({ url: '/_f/nothing-here.png', type: 'image/png', name: 'x', size: 1 })).s, 400, 'a file that was never uploaded'); is((await add({ url: 'https://evil.example/x.png', type: 'image/png' })).s, 400); is((await add({ ...up.j, name: '<b>', size: 9e15, type: 'image/svg+xml' })).s, 200); const f = s.db.all('Pic')[0].file; is([f.size, f.type, f.name], [PNG.length, 'image/png', '%']); const got = await s.get(up.j.url); is([got.s, /^private/.test(got.h.get('cache-control'))], [200, true], 'no shared cache keeps a visitor\'s file'); await s.close()
})
await test('strange requests get a clear answer, never a server error', async () => {
  const s = await run(`store Note\n  body text\n  pic image?\n  read, create everyone\n\napi GET /api/tag/{t text}\n  return t\n\napi POST /api/n(a text)\n  return a\n${PAGE}  for n in Note\n    text n.body\n`)
  const code = async (p, b, h) => (await s.post(p, b, h)).s; is(await code('/_h/q', { q: [] }, { origin: 'null' }), 403); is(await code('/api/n', { a: 'x' }, { origin: 'null' }), 401); for (const q of [[null], [1], [[]], [[{}]], [['nope', 5]], 'x', null]) ok([200, 400].includes(await code('/_h/q', { q })), JSON.stringify(q)); for (const b of [{ m: null }, { m: [] }, { f: {} }, { f: '__proto__', a: [] }, { auth: 'constructor' }, [], 5, { un: [null], q: [] }]) ok([400, 200].includes(await code('/_h/do', b)), JSON.stringify(b)); is(await code('/_h/sub', { q: [null] }), 200); is(await code('/_h/up', PNG, { 'x-name': '%E0%A4%A' }), 200)
  const t = await s.get('/api/tag/100%25'); is([t.s, t.t], [200, '"100%"']); const raw = p => new Promise((yes, no) => { const c = net.connect(s.port, '127.0.0.1', () => c.write(`GET ${p} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`)); let o = ''; c.on('data', d => o += d); c.on('end', () => yes(+o.slice(9, 12))); c.on('error', no) }); for (const p of ['//', '///evil.example', '/%', '/a%00b', '/\\', '/_h/q', '/_f/..%2f..%2fx']) ok((await raw(p)) < 500, p)
  const big = await s.post('/_h/do', JSON.stringify({ a: 'x'.repeat(2.5e6) })); is(big.s, 413); ok(/larger than 2 MB/.test(big.t), big.t); is((await s.post('/_h/up', Buffer.concat([PNG, Buffer.alloc(26e6)]))).s, 413); is(s.log.filter(x => !/^\s*$/.test(x)), [], 'nothing was logged as a server error'); await s.close()
})
await test('a page address may end in a dot and a word', async () => {
  const s = await run('store A\n  t text\n  read everyone\n\npage /docs/{name text}\n  title "T"\n  h1 name\n', { files: { 'public/x.txt': 'hi' } }); is((await s.get('/docs/setup.guide')).s, 200); is((await s.get('/x.txt')).t, 'hi'); is((await s.get('/nothing.png')).s, 404); await s.close()
})
// ─── الفحص الثالث ───
const OWN = `store Cat\n  name text\n  owner User? = me\n`, CATS = `\nseed\n  add Cat {name: "stray", owner: none}\n`
await test('a rule that asks for me through a function is closed to a visitor', async () => {
  for (const [fn, rule] of [['fn mine(c Cat) flag = c.owner == me', 'mine(it)'], ['fn mine(c Cat) flag\n  let u = me\n  return c.owner == u', 'mine(it)'], ['fn who() User? = me\nfn mine(c Cat) flag = c.owner == who()', 'mine(it)'], ['fn mine(u User?) flag = u == me', 'mine(owner)'], ['fn mine(u User?) flag = u == me', '[owner].any(mine)'], ['fn ok2() flag = me?.name != "Bob"', 'ok2()'], ['fn mine(c Cat) flag = match 1\n  _ if c.owner == me => yes\n  _ => no', 'mine(it)']]) {
    const s = await run(`${USER}\n${fn}\n\n${OWN}  read, change, delete when ${rule}\n  create everyone\n${CATS}${PAGE}  for c in Cat\n    text c.name\n    button "x" -> delete c\n    button "y" -> c.name = "z"\n`), id = s.db.all('Cat')[0].id
    ok(!(await s.get('/')).t.includes('stray'), 'read: ' + fn); is((await s.post('/_h/do', { l: 'en', m: s.muts('change', 'Cat')[0], id, v: { name: 'z' } })).s >= 400, true, 'change: ' + fn); is((await s.post('/_h/do', { l: 'en', m: s.muts('delete', 'Cat')[0], id })).s >= 400, true, 'delete: ' + fn); is(s.db.all('Cat').length, 1); await s.close()
  }
  const g = await run(`${USER}\nfn guest() flag = not me\n\n${OWN}  read when guest()\n  create everyone\n${CATS}${PAGE}  for c in Cat\n    text c.name\n`); ok((await g.get('/')).t.includes('stray'), 'a rule about visitors themselves still works'); await g.close()
})
await test('needs with me in it is closed to a visitor, on a page, a function and an api', async () => {
  const s = await run(`${USER}\nfn mine(c Cat) flag = c.owner == me\n\n${OWN}  read, change, create everyone\n${CATS}\nserver fn a(c Cat) text needs c.owner == me = "OPEN-a"\nserver fn b(c Cat) text needs mine(c) = "OPEN-b"\n\napi GET /api/c needs (Cat.first)?.owner == me\n  return "OPEN-c"\n\npage /p needs me?.name != "Bob" else /\n  title "P"\n  h1 "OPEN-p"\n\npage /q needs not me else /\n  title "Q"\n  h1 "GUEST"\n${PAGE}  for c in Cat\n    button "a" -> print a(c)\n    button "b" -> print b(c)\n`), A = Object.keys(s.app.prog('en').actions), id = s.db.all('Cat')[0].id
  for (const f of A) { const r = await s.post('/_h/do', { l: 'en', f, a: [id] }); is(r.s, 401, r.t) } is((await s.get('/api/c')).s, 401); is((await s.get('/p')).s, 302); ok((await s.get('/q')).t.includes('GUEST')); await s.close()
})
await test('a row given as a plain record carries only the fields the record names', async () => {
  const s = await run(`${USER}${ANN}\nshape Card\n  name text\n\nfn txt(x {name text}) text = json(x)\nfn card(x Card) text = json(x)\n\nserver fn a() text needs everyone\n  let u = User.first else fail "no"\n  return txt(u)\nserver fn b() text needs everyone\n  let u = User.first else fail "no"\n  return card(u)\nserver fn c() {name text}? needs everyone = User.first\nserver fn d() text needs everyone = User.map(card).join(",")\n${PAGE}  text a()\n  text b()\n  text c()?.name ?? ""\n  text d()\n`), r = await s.get('/')
  is(r.s, 200, s.all()); ok(r.t.includes('Ann')); ok(!r.t.includes(HID) && !r.t.includes('4821377791') && !/s\$32768/.test(r.t), r.t.slice(-900)); await s.close()
  refused(`secret KEY\n\nshape Box\n  v text\n\nserver fn f() Box needs everyone\n  let r = {v: "a", k: KEY}\n  return r\n${PAGE}  text f().v\n`, 'S001')
})
await test('a function that calls itself through a value needs a declared type', () => {
  refused(`secret KEY\n\nserver fn a(n int) needs everyone\n  let g = a\n  if n > 0\n    return g(0)\n  return KEY\n${PAGE}  text "{a(1)}"\n`, 'T036')
})
await test('what is known about a field stays with its own row', () => {
  const V = `store Pub\n  note text?\n  read, create everyone\n\nstore Vault\n  note text?\n  read, create everyone\n  read note when me\n\n`
  refused(`${USER}\n${V}fn tell(t text) flag\n  print t\n  return yes\n\napi GET /api/a\n  return (Pub where note and (Vault where tell(note)).count > 0).count\n${PAGE}`, 'T022'); refused(`fn first(l list {t text?}, m list {t text?}) int = l.keep(a => a.t != none and m.keep(b => b.t.length > 0).count > 0).count\n${PAGE}`, 'T012')
})
await test('what is known about a value ends when the value changes', () => {
  const f = b => `shape B\n  t text?\n\nfn len(p text?) int\n  var a = p\n  var b B = {t: p}\n${b.split('\n').map(l => '  ' + l).join('\n')}\n  return 0\n${PAGE}  text "{len("x")}"\n`
  for (const b of ['if a\n  a = none\n  print a.length', 'if b.t\n  b.t = none\n  print b.t.length', 'if b.t\n  b = {t: none}\n  print b.t.length', 'if a\n  for i in 1..2\n    print a.length\n    a = none', 'while a\n  a = none\n  print a.length', 'if a\n  if yes\n    a = none\n  print a.length']) refused(f(b), 'T012')
  for (const b of ['a = "x"\nprint a.length', 'if a\n  a = "y"\n  print a.length', 'if a\n  for i in 1..2\n    print a.length', 'if not a\n  return 0\nprint a.length']) { const o = make(f(b)).o; ok(o.ok, b + JSON.stringify(o.diags?.map(d => d.code))) }
})
await test('a secret kind is compared by its real value, and what it holds stays secret', async () => {
  const s = await run(`${USER}\nkind Role = member | admin\n\nstore Staff\n  role secret Role = member\n  read, create everyone\n\nserver fn a() text needs everyone\n  let s = Staff.first else fail "no"\n  return match s.role\n    admin => "is admin"\n    member => "is member"\n\nseed\n  add Staff {}\n${PAGE}  text a()\n`); const r = await s.get('/'); is(r.s, 200, s.all()); ok(r.t.includes('is member') && !r.t.includes('is admin')); await s.close()
  refused(`secret KEY\n\nkind A = got(v text) | empty\n\nserver fn a() text needs everyone\n  let s secret A = got("x")\n  return match s\n    got(v) => v\n    empty => ""\n${PAGE}  text a()\n`, 'S001')
})
await test('a page guard given as a value is asked, not skipped, and a failing one does not stop the server', async () => {
  const s = await run(`fn shut(q text) flag = q == "open"\n\nfn boom(q text) flag\n  fail "bad {q}"\n\nfn pickf(f fn(text) flag, q text) flag = f(q)\n\npage /g/{q text} needs pickf(shut, q) else /\n  title "G"\n  h1 "INSIDE"\n\npage /x/{q text}\n  let f = boom\n  title "X"\n  h1 if f(q) then "a" else "b"\n${PAGE}`)
  is((await s.get('/g/shut')).s, 302); ok((await s.get('/g/open')).t.includes('INSIDE')); ok((await s.get('/x/1')).s >= 400); is((await s.get('/')).s, 200, 'still running'); await s.close()
})
await test('a field of me follows its read rule in the page too', async () => {
  const s = await run(`${USER.replace('  read phone, salary when it == me\n', '  read phone when it == me\n  read salary when name == "Boss"\n')}${ANN}${PAGE}  if me\n    text "{me.name} {me.phone ?? "-"} {me.salary ?? 0}"\n`), L = await s.post('/_h/do', { l: 'en', auth: 'login', a: ['a@x.co', 'password-1'] }); is(L.s, 200, L.t); ok(!L.t.includes('4821377791'), L.t)
  const r = await s.get('/', { cookie: L.c }); ok(r.t.includes(HID), 'their own phone'); ok(!r.t.includes('4821377791'), 'a field hidden from its own row'); await s.close()
})
await test('the browser can sign in only where a page signs in', async () => {
  const s = await run(`${USER}${ANN.split('\npage')[0]}\n\nserver fn door(p text) needs me?.name == "Ann"\n  login("a@x.co", p)\n${PAGE}  button "x" -> door("a")\n`)
  for (const [auth, a] of [['login', ['a@x.co', 'password-1']], ['logout', []], ['signup', { email: 'z@x.co', password: 'password-1', name: 'z' }], ['constructor', []]]) { const r = await s.post('/_h/do', { l: 'en', auth, a }); is([r.s, r.c || null], [400, null], auth + r.t) } await s.close()
})
await test('an error thrown by JavaScript never reaches the visitor, whatever it carries', async () => {
  const s = await run(`${S}use js "./e.js"\n  server fn call(k secret text) text\n\nserver fn a() text needs everyone = call(KEY)\n\napi GET /api/a\n  return call(KEY)\n${PAGE}  button "x" -> print a()\n`, { files: { 'e.js': 'export const call = k => { throw Object.assign(Error("401 bad key " + k), { status: 401, mb: 1, expose: true }) }\n' } }), f = Object.keys(s.app.prog('en').actions)[0]
  for (const r of [await s.get('/api/a'), await s.post('/_h/do', { l: 'en', f, a: [] })]) { is(r.s, 500, r.t); ok(!r.t.includes(KEY) && !/401|bad key/.test(r.t), r.t) } await s.close()
})
await test('a row sent to an api is looked up, and one that is not there answers 404', async () => {
  const s = await run(`${USER}\nstore Note\n  body text\n  open flag = yes\n  read when open\n  create everyone\n\nkind Pick = none2 | one(n Note)\n\napi POST /api/a(n Note)\n  return n.body\n\napi POST /api/m(m map Note)\n  return m.values.map(n => n.body)\n\napi POST /api/k(k Pick)\n  return match k\n    one(n) => n.body\n    none2 => "-"\n\nseed\n  add Note {body: "OPEN"}\n  add Note {body: "SHUT-${HID}", open: no}\n${PAGE}`), [a, b] = s.db.all('Note').map(n => n.id)
  for (const [u, w] of [['a', id => ({ n: { id } })], ['m', id => ({ m: { x: { id } } })], ['k', id => ({ k: { $: 'one', n: { id } } })]]) {
    const r = await s.post('/api/' + u, w(a)); is(r.s, 200, u + r.t + s.all()); ok(r.t.includes('OPEN'), u + r.t); for (const id of [b, 'nothing1234567890']) { const q = await s.post('/api/' + u, w(id)); is(q.s, 404, u + q.t); ok(!q.t.includes(HID)) }
  } is((await s.post('/api/a', { n: null })).s, 400); is((await s.post('/api/a', {})).s, 400); await s.close()
})
await test('a GET address cannot change anything', async () => {
  for (const b of ['add Note {body: "a"}', 'let n = Note.first else fail "x"\n  n.body = "b"', 'bump()', 'logout()']) refused(`${USER}\nstore Note\n  body text\n  read, create, change everyone\n\nserver fn bump() needs everyone\n  add Note {body: "c"}\n\napi GET /api/a\n  ${b}\n  return 1\n${PAGE}`, 'S023')
  ok(make(`store Note\n  body text\n  read, create everyone\n\napi POST /api/a\n  add Note {body: "a"}\n  return 1\n${PAGE}`).o.ok)
})
await test('a number from a visitor cannot hold the server', async () => {
  const s = await run(`server fn a(n int) int needs everyone = (0..n).count\nserver fn b(n int) int needs everyone = "ab".repeat(n).length\nserver fn c(n int) int needs everyone = "ab".pad(n).length\nserver fn d(t text) text needs everyone = json(parse(t))\n${PAGE}  button "a" -> print a(1)\n  button "b" -> print b(1)\n  button "c" -> print c(1)\n  button "d" -> print d("1")\n`), F = n => s.post('/_h/do', { l: 'en', f: Object.keys(s.app.prog('en').actions).find(k => k.startsWith(n)), a: [n === 'd' ? '['.repeat(1e5) + ']'.repeat(1e5) : 1e9] })
  for (const n of 'abcd') { const t = Date.now(), r = await F(n); ok(Date.now() - t < 600, `${n} took ${Date.now() - t} ms`); ok(r.s < 600, r.t) } is((await s.get('/')).s, 200); await s.close()
})
await test('markdown from a visitor is drawn in time that follows its length', async () => {
  const { $markdown } = await import(u('src/runtime/std.js')); for (const p of ['[', '![', '[a](', '[a]([', '**a', '*a ', '`', '`a', '|', '- ', '> ', '# ', '\u0060\u0060\u0060\n', '| a\n', '](', ' *']) { const x = p.repeat(200000 / p.length), t = performance.now(); $markdown(x); ok(performance.now() - t < 1500, `${JSON.stringify(p)} took ${(performance.now() - t).toFixed(0)} ms`) }
  is($markdown('[a](https://x.co/b)'), '<p><a href="https://x.co/b">a</a></p>')
})
await test('refusing to delete does not tell about rows the visitor cannot read', async () => {
  const f = r => `store Cat\n  name text\n  read, create, delete everyone\n\nstore Report\n  cat Cat\n  read ${r}\n\nseed\n  let c = add Cat {name: "a"}\n  add Report {cat: c}\n  add Report {cat: c}\n${PAGE}  for c in Cat\n    button "x" -> delete c\n`
  for (const [r, seen] of [['everyone', true], ['nobody', false]]) { const s = await run(f(r)), q = await s.post('/_h/do', { l: 'en', m: s.muts('delete', 'Cat')[0], id: s.db.all('Cat')[0].id }); is(q.s, 409, q.t); is(/2|Report/.test(JSON.parse(q.t).e), seen, q.t); await s.close() }
})
await test('a secret flag that may be missing is asked like any other', async () => {
  const s = await run(`store P\n  on secret flag? = no\n  read, create everyone\n\nserver fn a() text needs everyone\n  let p = P.first else fail "no"\n  return if p.on then "WRONG" else "right"\n\nseed\n  add P {}\n${PAGE}  text a()\n`); const r = await s.get('/'); ok(r.t.includes('right') && !r.t.includes('WRONG'), r.t.slice(-400)); await s.close()
})
await test('shared styles and tests use only what they have', () => {
  refused(`server fn vip() flag needs everyone = yes\n\nlook card = bg (if vip() then #f00 else #00f)\n${PAGE}  box card\n    text "a"\n`, 'S022'); for (const b of ['notice "x"', 'go /', 'copy("a")']) refused(`${PAGE}\ntest "a"\n  ${b}\n`, 'S002')
  for (const n of ['constructor', '__proto__', 'toString']) { refused(`store P\n  ${n} text = "a"\n  read everyone\n${PAGE}`, 'N021'); refused(`shape P\n  ${n} text\n${PAGE}`, 'N021'); refused(`kind P = a | b(${n} text)\n${PAGE}`, 'N021') }
})
await test('a function kept for later does not trust what an if found out', () => {
  refused(`fn f() text\n  var a text? = "x"\n  if a\n    let h = () => a.length\n    a = none\n    return "{h()}"\n  return "z"\n${PAGE}  text f()\n`, 'T012')
  ok(make(`fn f(a text?) text\n  if a\n    let h = () => a.length\n    return "{h()}"\n  return "z"\n${PAGE}  text f("x")\n`).o.ok, 'a value that never changes stays known')
})
await test('include leaves keys and databases alone', () => {
  for (const f of ['id_rsa', 'keys/id_ed25519', 'credentials.json', 'secrets.yml', 'data.db', 'a.sqlite', 'a.ppk']) refused(`${PAGE}  text include("./${f}")\n`, 'S015', { [f]: 'x' }); ok(make(`${PAGE}  text include("./secrets.md")\n`, { 'secrets.md': 'x' }).o.ok, 'a page about secrets')
})
// ─── الفحص الرابع ───
const CAT = r => `${USER}\nstore Cat\n  name text\n  owner User?\n  read when ${r}\n  create everyone\n  change when ${r}\n  delete when ${r}\n\nfn mine(c Cat, u User? = me) flag = c.owner == u\n\nseed\n  add Cat {name: "OWNERLESS-${HID}"}\n\napi GET /api/n\n  return Cat\n${PAGE}  for c in Cat\n    text c.name\n    button "x" -> delete c\n    button "y" -> c.name = "HACKED"\n`, LIB = (js, more = '') => ({ 'lib.js': js, 'package.json': '{"type":"module"}' })
await test('a helper that reads a restricted field answers for the person who asks', async () => {
  const s = await run(`${USER}
store Post
  title text
  author User
  read, create everyone

fn rich(u User) flag = (u.salary ?? 0) > 30
fn tel(u User) text = u.phone ?? "-"
fn writer(p Post) text = p.author.name
fn deep(p Post) text = tel(p.author)

seed
  let a = add User {email: "a@x.co", password: "password-1", name: "Ann", phone: "111", salary: 50}
  add User {email: "b@x.co", password: "password-2", name: "Bob", phone: "222", salary: 60}
  add Post {title: "one", author: a}

server fn f() text needs everyone = "{(User where rich(it)).count} {(User by tel(it) desc, name).map(x => x.name).join(",")} {(Post where writer(it) == "Ann").count} {(User by name).map(tel).join(",")} {Post.map(deep).join(",")} {(User by name).map(x => rich(x)).join(",")}"

page /
  title "T"
  h1 "T"
  text "<{(User where rich(it)).count} {(User by name).map(tel).join(",")}>"
  text f()
  button "in" -> login("a@x.co", "password-1")
`)
  const f = h => s.post('/_h/do', { l: 'en', f: 'f', a: [] }, h), a = await f(); is(a.j.r, '0 Ann,Bob 1 -,- - no,no'); const L = await s.post('/_h/do', { l: 'en', auth: 'login', a: ['a@x.co', 'password-1'] }), h = { cookie: L.c.split(';')[0] }; ok(L.s === 200, L.t)
  is((await f(h)).j.r, '1 Ann,Bob 1 111,- 111 yes,no'); ok((await s.get('/')).t.includes('&lt;0 -,-&gt;')); ok((await s.get('/', h)).t.includes('&lt;1 111,-&gt;')); ok(!/\$c is not/.test(s.all()), s.all())
})
await test('a helper that tries, works later or prints runs on the server too', async () => {
  const s = await run(`fn risky(n int) int
  if n > 3
    fail "big"
  return n

fn safe(n int) int = (try risky(n)) ?? 0
fn later(n int) int
  background
    print "later {n}"
  return n
fn caught(n int) int
  var x = n
  try
    x = risky(n)
  catch
    x = -1
  return x
fn told(j json) int
  print j
  return 1

server fn far(n int) text needs everyone = "{safe(n)} {later(n)} {caught(n)} {told({a: n})}"

page /
  title "T"
  h1 "T"
  text far(9)
`)
  is((await s.post('/_h/do', { l: 'en', f: 'far', a: [9] })).j.r, '0 9 -1 1'); is((await s.post('/_h/do', { l: 'en', f: 'far', a: [2] })).j.r, '2 2 2 1'); await new Promise(r => setTimeout(r, 50)); ok(/later 9/.test(s.all()) && !/not defined/.test(s.all()), s.all())
})
await test('a whole-number type never receives a fraction through a general function', () => {
  const p = c => `fn half(n int) int = n\nfn ap<A>(f fn(A) A, x A) A = f(x)\nfn ap2<A>(x A, f fn(A) A, y A) A = f(y)\nfn put<A>(l list A, x A) list A = l + [x]\nfn ints(l list int) int = l.count\n\npage /\n  title "T"\n  h1 "T"\n  let a list int = [1]\n  text "{a} {${c}}"\n`; for (const c of ['ap(half, 1.5)', 'ap2(1, half, 1.5)', 'ints(put(a, 1.5))']) refused(p(c), 'T006')
})
await test('a general helper does not show a value it cannot name', () => {
  const h = 'fn tag(x) = "[{x}]"\nfn less(a, b) = a - b\n\n'; for (const e of ['tag(now)', 'tag(yes)', 'tag({a: 1})', 'tag([1, 2])', 'less("a", "b")']) refused(h + `page /\n  title "T"\n  h1 "T"\n  text "{${e}}"\n`, 'T006'); refused('page /\n  title "T"\n  h1 "T"\n  text [{a: 1}].join(",")\n', 'T019')
})
await test('a rule that asks for me is closed to a visitor however it asks', async () => {
  for (const r of ['mine(it)', '{...{a: me}}.a == owner', 'owner in [...[me]]', '[me].any(x => x == owner)', '(if me then me else none) == owner']) {
    const s = await run(CAT(r)); for (const p of ['/api/n', '/']) { const q = await s.get(p); is(q.s, 200); ok(!q.t.includes(HID), r + ' ' + p) }
    const id = s.db.all('Cat')[0].id; for (const v of ['delete', 'change']) { const q = await s.post('/_h/do', { l: 'en', m: s.muts(v, 'Cat')[0], id, v: { name: 'HACKED' }, ...(v === 'change' ? { f: 'name' } : {}) }); ok(q.s >= 400, `${r} ${v} ${q.s} ${q.t}`) } is(s.db.all('Cat').length, 1, r); ok(s.db.all('Cat')[0].name.startsWith('OWNERLESS')); await s.close()
  }
  const N = `${USER}\nfn open(u User? = me) flag = u?.salary != 5\n\nfn told() text needs open()\n  return "${HID} {User.count}"\n\napi GET /api/n\n  return told()\n\npage /x needs open()\n  title "X"\n  h1 "${HID}"\n${PAGE}`, s = await run(N)
  is((await s.get('/api/n')).s, 401); const x = await s.get('/x'); is(x.s, 403); ok(!x.t.replace(/<script[^]*?<\/script>/g, '').includes(HID)); await s.close()
})
await test('a flag that may be missing opens a row only when it is yes', async () => {
  for (const w of ['done', 'done and title != "z"', 'not (not done)', 'it.done']) { const s = await run(`store Note\n  title text\n  done flag?\n  read when ${w}\n  create nobody\n\nseed\n  add Note {title: "SHUT-${HID}", done: no}\n  add Note {title: "SHUT-${HID}"}\n  add Note {title: "OPENROW", done: yes}\n\napi GET /api/n\n  return Note\n${PAGE}  for n in Note\n    text n.title\n`); for (const p of ['/api/n', '/']) { const r = await s.get(p); ok(r.t.includes('OPENROW') && !r.t.includes(HID), w + ' ' + r.t.slice(-300)) } await s.close() }
})
await test('needs on a function is asked even when the function touches no data', async () => {
  const s = await run(`${USER}\nfn price(n int) text needs me?.salary == 5 = "cost ${HID} {n * 3}"\n\napi GET /api/x\n  return price(4)\n${PAGE}  text price(4)\n`); is((await s.get('/api/x')).s, 401); const p = await s.get('/'); ok(!p.t.includes(HID)); for (const [k, a] of s.o.assets || []) ok(!String(a.body).includes(HID), 'the text stays out of ' + k); await s.close()
  refused(`${USER}\nfn f() needs me\n  notice "x"\n${PAGE}  button "a" -> f()\n`, 'S002')
})
await test('an error of a library stays inside, whatever it carries', async () => {
  for (const [n, js] of [['fail', `throw Object.assign(Error("${KEY}"), { fail: true, field: "${KEY}", code: 409 })`], ['null', 'throw null'], ['undefined', 'return Promise.reject()'], ['text', `throw "${KEY}"`], ['frozen', `throw Object.freeze({ message: "${KEY}", fail: 1 })`]]) {
    const s = await run(`use js "./lib.js"\n  server fn far() text\n\nfn f() text\n  return far()\n\nfn t() text\n  return try far() else "no"\n\napi GET /api/a\n  return far()\n${PAGE}  button "a" -> print f()\n`.replace('\nfn t() text\n  return try far() else "no"\n', ''), { files: LIB(`export async function far() { ${js} }\n`) }), f = Object.keys(s.app.prog('en').actions)[0]
    for (const r of [await s.get('/api/a'), await s.post('/_h/do', { l: 'en', f, a: [] }), await s.post('/_h/q', { l: 'en', q: [['f:' + f, []]] })]) ok(!r.t.includes(KEY), n + r.t); is((await s.get('/api/a')).s, 500, n); is((await s.get('/')).s, 200, n + ': the server still answers'); await s.close()
  }
})
await test('a page sends a visitor only to an address inside the site', async () => {
  const s = await run(`${USER}\npage /x/{u text} needs me else "/{u}"\n  title "X"\n  h1 "X"\n\npage /y needs me else /دخول\n  title "Y"\n  h1 "Y"\n\npage /دخول\n  title "L"\n  h1 "LOGIN"\n${PAGE}`)
  for (const p of ['%2Fevil.com', '%5Cevil.com', '%09%2Fevil.com', '%0A%5C%5Cevil.com', '%2F%5Cevil.com', '%2F%2F%2Fevil.com', '..%2F%2Fevil.com']) { const r = await s.get('/x/' + p), to = r.h.get('location'); if (r.s === 404) continue; is(r.s, 302, p + r.t); is(new URL(to, 'http://site.test').host, 'site.test', p + ' ' + to); const q = JSON.parse((await s.get('/_h/page?p=' + encodeURIComponent('/x/' + p))).t).to; is(new URL(q, 'http://site.test').host, 'site.test', p + ' ' + q) }
  const r = await s.get('/y'); is(r.s, 302, r.t); const l = await s.get(r.h.get('location')); is(l.s, 200); ok(l.t.includes('LOGIN')); await s.close()
})
await test('refusing to delete does not tell about a hidden relation', async () => {
  const s = await run(`store Cat\n  name text\n  read, create, delete everyone\n\nstore Pet\n  cat Cat\n  read, create everyone\n  read cat nobody\n\nseed\n  let c = add Cat {name: "a"}\n  add Pet {cat: c}\n  add Pet {cat: c}\n${PAGE}  for c in Cat\n    button "x" -> delete c\n`), q = await s.post('/_h/do', { l: 'en', m: s.muts('delete', 'Cat')[0], id: s.db.all('Cat')[0].id }); is(q.s, 409); ok(!/2|Pet/.test(JSON.parse(q.t).e), q.t); await s.close()
})
await test('what needs a browser does not compile where a server runs it', () => {
  const V = 'var n = 7\n\nfn f() int = n\n\nfn g() flag = dark\n\nfn h() int\n  notice "x"\n  return 1\n\n', C = 'store Cnt\n  n int\n  read, create everyone\n\n'
  for (const b of ['f()', 'g()', 'h()', 'dark', 'route']) refused(`${V}api GET /api/a\n  return ${b}\n${PAGE}`, 'S002'); refused(`${V}${C}fn big(x int) flag = x > n\n${PAGE}  for c in Cnt where big(n)\n    text "{c.n}"\n`, 'S002'); refused(`${V}store P\n  n int = f()\n  read, create everyone\n${PAGE}`, 'S002'); refused(`${V}${PAGE}\ntest "a"\n  expect f() == 7\n`, 'S002'); refused(`${V}store P\n  n int\n  read when f() == 7\n${PAGE}`, 'S002')
})
await test('a library function that answers later is refused inside a condition, and one that answers at once works', async () => {
  const src = `use js "./lib.js"\n  fn up(int) int\n\nstore Cnt\n  n int\n  read, create everyone\n\nseed\n  add Cnt {n: 9}\n  add Cnt {n: 1}\n\napi GET /api/w\n  return (Cnt where up(n) > 3).count\n\napi GET /api/l\n  return [1, 2].map(x => up(x))\n${PAGE}`
  const s = await run(src, { files: LIB('export function up(n) { return n + 1 }\n') }); is((await s.get('/api/w')).t, '1'); is((await s.get('/api/l')).t, '[2,3]'); await s.close(); const q = await run(src, { files: LIB('export async function up(n) { return n + 1 }\n') }), r = await q.get('/api/l'); is(r.s, 500, r.t); ok(q.all().includes('answers later'), q.all()); await q.close()
})
await test('signing in and out works from a function that takes no data', async () => {
  const s = await run(`${USER}\nseed\n  add User {email: "a@x.co", password: "password-1", name: "Ann"}\n\nfn out()\n  logout()\n\nfn enter()\n  login("a@x.co", "password-1")\n\napi POST /api/out\n  out()\n  return 1\n\napi POST /api/in\n  enter()\n  return me?.name\n${PAGE}`); is((await s.post('/api/out', {})).s, 200, s.all()); const r = await s.post('/api/in', {}); is(r.t, '"Ann"', r.t + s.all()); await s.close()
})
await test('what if found out is forgotten when something may have changed it', () => {
  const R = 'store Row\n  t text?\n  o Row?\n  read, create, change, delete everyone\n\nfn clear(r Row)\n  r.t = none\n\nfn far(r Row)\n  clear(r)\n\nvar v text? = "abc"\n\nfn wipe()\n  v = none\n\n', A = b => `${USER}\n${R}api POST /api/a\n${b}\n${PAGE}`, X = '  let r = Row.first else fail "x"\n'
  for (const b of [X + '  if r.t\n    clear(r)\n    return r.t.upper\n  return "n"', X + '  if r.t\n    far(r)\n    return r.t.upper\n  return "n"', '  if me\n    logout()\n    return me.name\n  return "n"', '  var w text? = "a"\n  var l list fn() text = []\n  if w\n    l.add(() => w.upper)\n  w = none\n  return l.map(f => f())', '  let r = Row.last else fail "x"\n  let q = Row.first else fail "x"\n  if r.o\n    delete q\n    return "{r.o.t}"\n  return "n"', X + '  if r.t\n    background\n      wait(10ms)\n      print r.t.upper\n    r.t = none\n  return "n"', X + '  if r.t\n    for i in 0..2\n      print r.t.upper\n      clear(r)\n  return "n"']) refused(A(b), 'T012')
  refused(`${R}fn go2() text\n  if v\n    wipe()\n    return v.upper\n  return "n"\n${PAGE}  var o = "-"\n  button "a" -> o = go2()\n  text o\n`, 'T012'); refused(`view V(var x text?)\n  var f fn() text = () => "z"\n  if x\n    button "k" -> f = () => x.upper\n  button "r" -> print f()\n${PAGE}  var a text? = "x"\n  V(var a)\n`, 'T012')
  for (const b of [X + '  if r.t\n    clear(Row.last ?? r)\n  return "n"', '  if me\n    login("a", "b")\n    return me.name\n  return "n"', '  login("a", "b")\n  return me.name', X + '  if r.t\n    print r.t.upper\n    return r.t.lower\n  return "n"']) { const { o } = make(A(b)); ok(o.ok, b + JSON.stringify(o.diags.map(d => d.code))) }
})
await test('an api takes defaults, and kinds that hold themselves', async () => {
  const s = await run(`kind Tree\n  leaf(n int)\n  node(l Tree, r Tree)\n\nfn sum(t Tree) int = match t\n  leaf(n) => n\n  node(l, r) => sum(l) + sum(r)\n\napi GET /api/a(n int = 10)\n  return n\n\napi POST /api/b(n int = 10, t text = "d")\n  return "{n}{t}"\n\napi POST /api/t(t Tree)\n  return sum(t)\n\napi POST /api/e(t Tree)\n  return t\n${PAGE}`), L = n => ({ $: 'leaf', n }), D = { $: 'node', l: L(1), r: { $: 'node', l: L(2), r: L(3) } }
  is((await s.get('/api/a')).t, '10'); is((await s.get('/api/a?n=3')).t, '3'); is((await s.post('/api/b', {})).t, '"10d"'); is((await s.post('/api/b', { t: 'x' })).t, '"10x"'); is((await s.post('/api/t', { t: D })).t, '6'); is(JSON.parse((await s.post('/api/e', { t: D })).t), D); is((await s.post('/api/t', { t: { $: 'node', l: L(1), r: { $: 'other' } } })).s, 400); await s.close()
})
await test('an api gives a row the same way inside a named shape', async () => {
  const s = await run(`${USER}\nseed\n  add User {email: "a@x.co", password: "password-1", name: "Ann", phone: "${HID}"}\n\nshape Box\n  u User\n  n int\n\napi GET /api/a\n  let u = User.first else fail "x"\n  return Box(u, 1)\n\napi GET /api/b\n  let u = User.first else fail "x"\n  return {u: u, n: 1}\n${PAGE}`), a = (await s.get('/api/a')), b = (await s.get('/api/b')); ok(a.t.includes('Ann') && !a.t.includes(HID) && !/password/.test(a.t), a.t); is(JSON.parse(a.t), JSON.parse(b.t)); await s.close()
})
await test('a small request cannot make a huge answer', async () => {
  const s = await run(`api POST /api/r(s text, a text, b text)\n  return s.replace(a, b).length\n\napi POST /api/j(l list text, s text)\n  return l.join(s).length\n\napi GET /api/p(n int)\n  return 7.pad(n)\n\napi POST /api/d(l list time)\n  return l.map(x => x.date).count\n\napi POST /api/l(s text)\n  return s.length\n${PAGE}`), big = 'a'.repeat(20000)
  for (const [p, b] of [['r', { s: big, a: 'a', b: big }], ['j', { l: Array(9999).fill('a'), s: 'b'.repeat(40000) }]]) { const t = Date.now(), r = await s.post('/api/' + p, b); ok(r.s >= 400 && r.s < 600, r.t); ok(Date.now() - t < 800, p) } const t = Date.now(), p = await s.get('/api/p?n=500000000'); ok(p.t.length < 1000); ok(Date.now() - t < 500)
  const q = Date.now(), d = await s.post('/api/d', { l: Array.from({ length: 9900 }, (_, i) => 1e12 + i) }); is(d.t, '9900'); ok(Date.now() - q < 700, `dates took ${Date.now() - q} ms`); is((await s.post('/api/l', { s: 'a😀é' })).t, '3'); is((await s.get('/')).s, 200); await s.close()
})
await test('what a visitor writes never becomes a style', async () => {
  const s = await run(`store Item\n  t text\n  read, create everyone\n\nseed\n  add Item {t: "4 2"}\n  add Item {t: "1;position:fixed;background:url(https://evil.test/x)"}\n  add Item {t: "3 1%, 2"}\n  add Item {t: "1}body\\{display:none"}\n${PAGE}  for i in Item by t\n    svg viewbox "0 0 9 9" spoken "x" stroke brand dash i.t\n      circle cx 4 cy 4 r 3\n    text i.t shared i.t\n      on click -> print "x"\n`), h = (await s.get('/')).t, st = [...h.matchAll(/<svg[^>]*style="([^"]*)"/g)].map(m => m[1].split(':').slice(1).join(':'))
  is(st.sort(), ['3 1%, 2', '4 2', 'none', 'none']); ok(!/style="[^"]*(url\(|:fixed|\{)/.test(h), h.match(/style="[^"]*evil[^"]*"/)?.[0]); await s.close()
  const { Doc } = await import(u('src/runtime/dom.js')), d = new Doc(), e = d.createElement('p'); e.style.setProperty('--a', '1;color:red'); e.style.setProperty('--b', '"a;b}"'); e.style.setProperty('--c', 'x"y'); e.style.setProperty('--d', 'a/*'); e.style.setProperty('--e', 'var(--c-brand)'); is(e.getAttribute('style'), '--b:"a;b}";--e:var(--c-brand)')
})
await test('a page never asks about a secret field, not even in a condition or a search', async () => {
  const top = `store Note\n  title text\n  pin text secret\n  n int secret = 3\n  read, create, change everyone\n\nseed\n  add Note {title: "x", pin: "1294"}\n\n`, page = b => `${top}view V(a secret text)\n  text "v" bold if a.has("9")\n${PAGE}  var q = ""\n  field q "Q"\n  ${b}\n`
  for (const b of ['text u.pin', 'box bg (if u.pin.has("9") then brand else ink)\n      text "a"', 'text "a" bold if u.pin.has("9")', 'if u.pin == "1294"\n      text "a"', 'box width (u.n * 1px)..9rem\n      text "a"', 'text "a" hover(size (u.n * 1rem))', 'V(u.pin)', 'text "a" shared u.pin', 'button "a" -> print u.pin', 'button "a" -> u.n += 1']) refused(page(`for u in Note\n    ${b}`), 'S005')
  for (const b of ['for u in Note where pin == q', 'for u in Note where pin.has(q)', 'for u in Note by pin', 'for u in Note.keep(x => x.pin == q)', 'for u in Note where n > 2 and title == q']) refused(page(`${b}\n    text u.title`), 'S005')
  // دالة الخادم تسأل عنه وترجع الجواب، والسر نفسه ما يطلع. والصفحة تقدر تكتبه
  const s = await run(`${top}fn nine(u Note) flag needs everyone = u.pin.has("9")\n${PAGE}  for u in Note\n    text if nine(u) then "has nine" else "no nine"\n    button "set" -> u.pin = "7"\n`), r = await s.get('/'); ok(/has nine/.test(r.t), r.t.slice(0, 400)); ok(!r.t.includes('1294')); await s.close()
  const p = await run(`${top}fn nine(u Note) flag = u.pin.has("9")\n${PAGE}  for u in Note\n    text if nine(u) then "has nine" else "no nine"\n`), z = await p.get('/'); is(z.s, 200); ok(/has nine/.test(z.t) && !z.t.includes('1294'), 'a function that reads a secret runs on the server without being told'); await p.close()
  const w = await run(`${top}${PAGE}  for u in Note\n    field u.pin "Pin"\n    text u.title\n`), v = await w.get('/'); is(v.s, 200); ok(/<input/.test(v.t) && !v.t.includes('1294'), 'a field that writes a secret does not show it'); await w.close()
})
await test('a secret flag is asked without being shown', async () => {
  const s = await run(`store U\n  sg secret flag = yes\n  read, create everyone\n\nseed\n  add U {}\n  add U {sg: no}\n\napi GET /api/a\n  return U.map(u => if u.sg then "Y" else "N")\n${PAGE}`); is(JSON.parse((await s.get('/api/a')).t).sort(), ['N', 'Y']); await s.close(); refused(`${S}server fn f() text needs everyone = if KEY then "a" else "b"\n${PAGE}  text f()\n`, 'T021')
})
await test('an address with hidden characters in its name is still refused', async () => {
  const { $url } = await import(u('src/runtime/std.js')); for (const x of ['java\tscript:alert(1)', '\u0001javascript:alert(1)', 'java\nscript:alert(1)', '\u00a0 javascript:alert(1)', 'JaVa\r\nScRiPt:alert(1)', 'data:text/html,x', 'da\tta:text/html,x', 'vb\u0000script:x']) is($url(x), '#', JSON.stringify(x)); for (const x of ['/a b', 'https://x.co/a?b=javascript:1', 'data:image/png;base64,AA', 'mailto:a@x.co', '#a']) is($url(x), x)
})
await test('unique is refused where one value has many spellings, and print is never lost', () => {
  for (const t of ['json', 'map int', 'list json']) refused(`store P\n  d ${t} unique\n  read everyone\n${PAGE}`, 'T040'); const { o } = make(`fn f(a int) int\n  print "SEEN"\n  return a\n\nlet top = f(4)\n${PAGE}  text "{top}"\n`); ok(o.ok); ok(o.ssr.includes("SEEN") && /top=f\(4\)/.test(o.ssr), "the printed line runs")
})
await test('a message in Arabic names the field in Arabic', async () => {
  const { as } = await import('../src/runtime/server.js'); const why = (lang, d, v, f) => { try { as({ lang }, v, d, f) } catch (e) { return e.message } return 'accepted' }
  ok(why('ar', ['text', 2, 40], '', 'email') === 'البريد: لا تتركها فاضية'); ok(why('ar', ['text', 8, 40], 'abc', 'password') === 'كلمة السر: أقل طول هو 8'); ok(why('en', ['text', 8, 40], 'abc', 'password') === 'Password must be at least 8 characters'); ok(why('ar', ['text', 2, 40], 'a', 'shoe_size') === 'Shoe size: أقل طول هو 2'); ok(!/undefined|function/.test(why('ar', ['text', 2, 40], 'a', 'constructor')))
})
await test('json never disappears into a store without a word, a shape with a type inside is read by that type, and a label is plain text', () => {
  const fine = src => { const { o } = make(src); ok(o.ok, src + JSON.stringify(o.diags?.map(d => [d.code, d.x]))) }, D = 'store P\n  t text = "x"\n  n int = 0\n  read, create everyone\n\n'; for (const b of ['add P {...j}', 'add P {...j, n: 1}', 'let m map text = {a: "b"}\n  add P {...m}']) refused(D + `server fn f(j json) needs everyone\n  ${b}\n${PAGE}`, 'T041'); refused('shape S\n  t text = "x"\n\nserver fn f(j json) S needs everyone\n  return {...j}\n' + PAGE, 'T041')
  refused(D + `shape S\n  t text\n\nserver fn f(j json) needs everyone\n  add P {...j.as(S)}\n${PAGE}`, 'T022'); for (const [h, b] of [['fn save<t>(x t)\n  add P {...x}\n\n', 'save(j)'], ['fn save(x)\n  add P {...x}\n\n', 'save(j)'], ['', 'let q = {...j}\n  add P {...q}'], ['', 'let q = {...j, n: 1}\n  let r = {...q}\n  add P {...r}'], ['', 'let r = if j == none then {n: 2} else {...j, n: 1}\n  add P {...r}'], ['', 'let r = if j == none then {...j, n: 1} else {n: 2}\n  add P {...r}'], ['', 'let l = [{n: 1}, {...j, n: 2}]\n  add P {...(l.first ?? {n: 3})}']]) refused(D + `${h}server fn f(j json) needs everyone\n  ${b}\n${PAGE}`, 'T041'); fine(D + `server fn f(j json) json needs everyone\n  let x json = {...j, a: 1}\n  return x\n${PAGE}`); fine(D + `shape S\n  t text\n\nserver fn f(j json) needs everyone\n  let s = j.as(S)\n  if s != none\n    add P {...s}\n${PAGE}`); fine(`server fn f(j json) json needs everyone\n  return json({...j, a: 1})\n${PAGE}`)
  const { o } = make(`shape Box<t>\n  v t\n\nserver fn f(j json) flag needs everyone\n  let b Box<int>? = j.as(Box)\n  return b != none\n${PAGE}  button "x" -> print f(json(1))\n`); ok(o.ok && /"v":\["int"/.test(o.server), 'the type it was given'); refused(`let NAME = "x"\n\nkind F\n  a "is {NAME}"\n${PAGE}`, 'P001'); fine(`kind F\n  a ar"أ" en"A"\n${PAGE}`)
})
await test('what only a browser can do is not asked for while a page is drawn', () => {
  const J = { 'o.js': 'export const plus = a => "p" + a' }, U = 'use js "./o.js"\n  client fn plus(a int) text\n\n', q = (b, x = '') => U + x + PAGE + b; const no = (b, x) => { const { o } = make(q(b, x), J); ok(!o.ok && o.diags.some(d => d.code === 'S033'), q(b, x)) }
  // فعل محفوظ في اسم: ينادى من زر، فما هو وقت الرسم
  for (const b of ['  let doit = () => copy("x")\n  button "a" -> doit()', '  let sure = () => confirm("x")\n  button "a"\n    on click\n      if sure()\n        print "y"', '  let acts = {a: () => copy("x")}\n  button "a" -> acts.a()', '  var f fn() = () => copy("x")\n  button "a" -> f()', '  let l = [() => copy("x")]\n  for f in l\n    button "a" -> f()', '  let doit = () => twice("x")\n  button "a" -> doit()', '  V("x")']) { const { o } = make(`fn twice(t text)\n  copy(t)\n\nview V(t text, z fn() = () => copy("z"))\n  let doit = () => copy(t)\n  button "a" -> doit()\n  button "z" -> z()\n${PAGE}${b}\n`); ok(o.ok, b + JSON.stringify(o.diags?.map(d => [d.code, d.x]))) }
  no('  text "{plus(2)}"\n'); no('  text show(2)\n', 'fn show(a int) text = plus(a)\n\n'); no('  if confirm("a")\n    text "b"\n'); no('  text [1, 2].map(x => plus(x)).join(",")\n'); no('  V\n', 'view V(a text = plus(2))\n  text a\n\n'); for (const b of ['  var q = ""\n  on start\n    q = plus(2)\n  text q\n', '  var q = ""\n  button "x" -> q = plus(2)\n  text q\n', '  native plus(2)\n']) { const { o } = make(q(b), J); ok(o.ok, b) }
})
await test('a box whose text goes to a password hides what is typed, wherever it goes first', () => {
  const src = `store User\n  email email unique\n  password password\n  login by email\n  read, change when it == me\n\ntrusted fn renew(old text, fresh password) needs me\n  login(me.email, old)\n  me.password = fresh\n\npage /\n  title "X"\n  var mail = ""\n  var pass = ""\n  var again = ""\n  var was = ""\n  var next = ""\n  var plain = ""\n  form\n    field mail "Email"\n    field pass "Password"\n    field again "Again"\n    field was "Old"\n    field next "Next"\n    field plain "Name"\n    button "Go"\n    on submit\n      if pass != again\n        fail "Not the same"\n      signup({email: mail, password: pass})\n      renew(was, next)\n      print plain\n`
  const { o } = make(src), kinds = [...o.ssr.matchAll(/t:"(\w+)"/g)].map(m => m[1]).join(' '); ok(o.ok); ok(kinds === 'email password password password password text', kinds)
  let seen = 0; for (const d of fs.readdirSync(path.join(H, 'examples'))) { const f = path.join(H, 'examples', d); if (!fs.existsSync(path.join(f, 'main.hariri'))) continue; const e = build(project(f), {}), want = (fs.readFileSync(path.join(f, 'main.hariri'), 'utf8').match(/field password|field \w+ "[^"]*password/gi) || []).length, has = [...e.ssr.matchAll(/t:"password"/g)].length; seen += want; ok(want === has, `${d}: ${has} hidden boxes of ${want}`) }
  ok(seen >= 7, seen + ' in the examples')
})
fs.rmSync(T, { recursive: true, force: true }); LOG(bad ? `FAIL ${bad} of the guard tests` : `PASS ${n} guard checks`); process.exit(bad ? 1 : 0)
