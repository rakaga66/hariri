// الوضع الصارم: نصفه برامج لازم المترجم يرفضها، ونصفه خادم فعلي نجرب عليه الدخول من كل باب
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import http from 'node:http'
import path from 'node:path'
import { spawnSync, spawn } from 'node:child_process'
import { pathToFileURL, fileURLToPath } from 'node:url'
const H = process.env.HARIRI_TREE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), u = f => pathToFileURL(path.join(H, f)).href, CLI = path.join(H, 'bin', 'hariri.js')
const { project, build, load, externs } = await import(u('src/cli/project.js')), { serve, nodeHost, unsafe, near } = await import(u('src/runtime/node.js')), { sqlite } = await import(u('src/runtime/sqlite.js')), { memdb } = await import(u('src/runtime/memdb.js')), { createApp } = await import(u('src/runtime/server.js'))
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-strict-')), only = process.argv[2], LOG = console.log.bind(console), KEY = 'k'.repeat(20) + 'strict-key-for-tests-0123456789'; let n = 0, bad = 0, seq = 0
const is = (a, b, m) => { n++; assert.deepEqual(a, b, m) }, ok = (v, m) => { n++; assert.ok(v, m) }
const test = async (name, f) => { if (only && !name.includes(only)) return; const t = Date.now(); try { await Promise.race([f(), new Promise((_, no) => setTimeout(() => no(Error('took more than 60 s')), 60000).unref())]); LOG(`ok   ${name}  ${Date.now() - t} ms`) } catch (e) { bad++; LOG(`FAIL ${name}: ${String(e.stack).slice(0, 1200)}`) } }
const make = (src, files = {}, dir = path.join(T, 'p' + ++seq)) => { fs.mkdirSync(dir, { recursive: true }); for (const [f, b] of Object.entries({ 'main.hariri': src, ...files })) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), b) } const P = project(dir); return { P, dir, o: build(P, {}) } }
const errs = o => (o.diags || []).filter(d => d.sev === 'error'), told = (o, src) => JSON.stringify(errs(o).map(d => [d.code, d.x, src.slice(d.s, d.e)]))
const refused = (src, code, what, files) => { const { o } = make(src, files); assert.ok(!o.ok, `it compiled, wanted ${code}:\n${src}`); const L = errs(o); assert.ok(L.some(d => d.code === code && (!what || JSON.stringify(d.x).includes(JSON.stringify(what).slice(1, -1)))), `wanted ${code} ${what || ''}, got ${told(o, src)}:\n${src}`); assert.ok(L.every(d => d.code === code), `only ${code}, got ${told(o, src)}`); n++ }
const fine = (src, files) => { const { o } = make(src, files); assert.ok(o.ok, `${told(o, src)}\n${src}`); n++; return o }
const run = async (src, x = {}) => {
  const { P, dir, o } = make(src, x.files, x.dir); assert.ok(o.ok, told(o, src)); const log = [], file = path.join(dir, 'app.db'), db = sqlite(file), quiet = async f => { const L = console.log; console.log = (...a) => log.push(a.join(' ')); try { return await f() } finally { console.log = L } }
  const s = await quiet(async () => serve({ local: true, ...load(o, P), meta: o.meta, assets: o.assets, db, port: 0, uploadDir: path.join(dir, 'up'), publicDir: P.public, secrets: () => 'S', ext: await externs(o, P.root), auditKey: KEY, log: e => log.push(String(e?.stack || e)), ...x.serve }))
  const post = (p, b, h = {}) => quiet(async () => { const r = await fetch(s.url + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hariri': '1', ...h }, body: Buffer.isBuffer(b) ? b : JSON.stringify(b) }), t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, t, j, set: r.headers.get('set-cookie') || '', c: r.headers.get('set-cookie')?.split(';')[0], tag: /hariri_st=[^;]+/.exec(r.headers.get('set-cookie') || '')?.[0] } })
  const get = (p, h = {}) => quiet(async () => { const r = await fetch(s.url + p, { headers: h, redirect: 'manual' }); return { s: r.status, t: await r.text(), h: r.headers } }), acts = s.app.prog('en').actions
  return { ...s, o, db, dir, log, post, get, act: (f, a = [], c = '', h = {}) => { ok(acts[f], 'no action ' + f); return post('/_h/do', { l: 'en', f, a }, { ...(c ? { cookie: c } : {}), ...h }) }, login: (e, p, h = {}) => post('/_h/do', { l: 'en', auth: 'login', a: [e, p] }, h), mut: (v, st, y, c = '') => { const m = Object.entries(s.app.prog('en').muts).find(([, m]) => m.v === v && m.st === st && Object.keys(y.v || {}).every(k => m.f.includes(k)))?.[0]; ok(m, `no ${v} ${st} on a page`); return post('/_h/do', { l: 'en', m, ...y }, c ? { cookie: c } : {}) } }
}

// ─── برنامج شركة، وكل قطعة مفتوحة فيه مكتوبة ───
const APP = (list = '    everyone page /login', x = '', app = '') => `app "Firm"\n  strict${list ? '\n' + list : ''}\n${app}
store User
  email email unique
  password password
  name text = ""
  role member | admin = member
  login by email
  read when me

store Slip
  owner User = me
  amount money = 0
  open flag = no
  read when owner == me
  create, change, delete when me.role == admin
${x}
page /login
  title "Sign in"
  h1 "Sign in"
  button "in" -> login("a", "b")

page / needs me else /login
  title "Home"
  h1 "Home"
  for s in Slip
    text "{s.amount}"
`
const E = (...l) => '    everyone ' + ['page /login', ...l].join(', ')
await test('a closed program compiles, and strict alone is enough to say it', () => {
  fine(APP()); fine(`app "A"\n  strict\n\npage / needs everyone and no\n  title "T"\n  h1 "T"\n`.replace('needs everyone and no', 'needs me else /').replace('page /', 'store User\n  email email unique\n  password password\n  login by email\n\npage /')); const o = fine(APP()); ok(o.meta.strict, 'the server is told'); ok(o.ck.audit, 'the audit log comes with it')
})
await test('everything a visitor can reach has to be listed, by name', () => {
  refused(APP(''), 'S025', 'page /login')
  const N = `\nstore Notice\n  title text\n  hidden flag = no\n  read when not hidden\n  create, change, delete when me.role == admin\n`
  refused(APP(undefined, N), 'S025', 'read Notice'); fine(APP(E('read Notice'), N))
  refused(APP(E('read Notice'), N.replace('create, change, delete', 'create everyone\n  change, delete')), 'S025', 'create Notice'); fine(APP(E('read Notice', 'create Notice'), N.replace('create, change, delete', 'create everyone\n  change, delete')))
  const F = N.replace('  read when not hidden', '  read when me\n  read title everyone'); refused(APP(undefined, F), 'S025', 'read Notice.title'); fine(APP(E('read Notice.title'), F))
  const G = '\nserver fn hits() int = 3\n', use = s => s.replace('  h1 "Sign in"', '  h1 "{hits()}"'); refused(use(APP(undefined, G)), 'S025', 'hits'); fine(use(APP(E('hits'), G))); fine(use(APP(undefined, G.replace(' = 3', ' needs me = 3')).replace('page /login\n  title', 'page /login\n  title')))
  const A = '\napi GET /api/health = "ok"\n'; refused(APP(undefined, A), 'S025', 'GET /api/health'); fine(APP(E('GET /api/health'), A)); fine(APP(undefined, A.replace(' = ', ' needs me = '))); const B = '\napi GET /api/slip/{id text} = id\n'; refused(APP(undefined, B), 'S025', 'GET /api/slip/{id}'); fine(APP(E('GET /api/slip/{id}'), B))
  const S = '\npage /join\n  title "Join"\n  h1 "Join"\n  button "go" -> signup({email: "a@x.co", password: "password-long-1"})\n'; refused(APP(E('page /join'), S), 'S025', 'signup'); fine(APP(E('page /join', 'signup'), S)); refused(APP(undefined, S.replace('page /join', 'page /join needs me else /login')), 'S025', 'signup') // الصفحة مقفلة، والتسجيل نفسه يوصل له أي أحد
})
await test('a list that says more than the truth is refused too', () => {
  for (const x of ['read Slip', 'create User', 'signup', 'page /', 'GET /api/none', 'nofn', 'page /none', 'read Nope']) refused(APP(E(x)), 'S030', x.replace(/^.* /, '')); refused(APP('    everyone page /login\n    js "./x.js"'), 'S030', './x.js'); refused(APP('    everyone page /login\n    http "https://a.example"'), 'S030', 'https://a.example'); refused(APP('    everyone page /login\n    image "https://a.example"'), 'S030', 'https://a.example')
})
await test('a rule counts as closed only when it cannot hold without an account', () => {
  const st = r => `\nstore Doc\n  owner User?\n  open flag = no\n  tag text = ""\n  read when ${r}\n`, FN = '\nfn vip() = me?.role == admin\nfn free() = yes\n'
  for (const r of ['me', 'owner == me', 'me and open', 'open and me', 'me.role == admin', 'me.role == admin or owner == me', 'me != none', 'vip()', 'open and owner == me', '(me and open) or owner == me']) fine(APP(undefined, FN.replace('fn free() = yes\n', '') + st(r)))
  for (const r of ['open', 'not me', 'me == none', 'open or me', 'owner == none', 'free()', 'tag == "x"', 'owner == me or open', 'not open', '(me and open) or tag == ""']) refused(APP(undefined, (r === 'free()' ? '\nfn free() = yes\n' : '') + st(r)), 'S025', 'read Doc')
})
await test('the checker and the server agree on what a visitor can read', async () => {
  const R = ['me', 'owner == me', 'me and open', 'me.role == admin', 'open', 'not me', 'me == none', 'me != none', 'open or me', 'owner == none', 'tag == "x"', 'owner != me', 'not (owner == me)', 'me.role != admin', 'not (me.role == admin)', 'owner?.role == admin', 'owner?.name == me.name', 'not (me and open)', 'me.name == ""', '(me.role == admin) == no', 'owner == me or tag == "x"', 'tag == me.name', 'if me then yes else no', 'if me then no else yes', 'me?.name == none', '(me?.name ?? "") == ""']
  let open = 0, shut = 0; for (const r of R) {
    const src = l => APP(l, `\nstore Doc\n  owner User?\n  open flag = no\n  tag text = ""\n  read when ${r}\n`), a = make(src()), facts = errs(a.o), listed = facts.some(d => d.code === 'S025'); if (!listed && !a.o.ok) { n++; continue } // برنامج ما يترجم أصلًا لسبب ثاني
    const { P, o } = listed ? make(src(E('read Doc'))) : a; assert.ok(o.ok, r + ' ' + told(o, src())); const app = createApp({ ...load(o, P), meta: o.meta, db: memdb(), host: nodeHost({ secrets: () => 'S', log() {} }) }); const c = new app.Ctx({ trusted: true }), me = app.$db.add(c, 'User', { email: 'a@x.co', password: 'password-long-1' }), adm = app.$db.add(c, 'User', { email: 'b@x.co', password: 'password-long-1', role: 'admin' }); for (const owner of [null, me, adm]) for (const op of [true, false]) for (const tag of ['', 'x']) app.$db.add(c, 'Doc', { owner, open: op, tag })
    const seen = app.$db.find(new app.Ctx({}), { st: 'Doc' }).length; if (!listed) { is(seen, 0, `"${r}" was called closed, and a visitor read ${seen} rows`); shut++ } else open++
  } ok(open > 8 && shut > 6, `${open} open, ${shut} closed`)
})
await test('an outside address has to be listed: requests, pictures, sound, frames and fonts', () => {
  const J = (u, l = '') => APP('    everyone page /login' + l, `\ntrusted fn pull(q text) text needs me\n  let r = http.get(${u})\n  return r.text\n`).replace('    text "{s.amount}"', '    text "{s.amount}"\n  button "p" -> print pull("x")'), L = '\n    http "https://api.bank.example"'
  refused(J('"https://api.bank.example/v1"'), 'S028', 'https://api.bank.example'); fine(J('"https://api.bank.example/v1"', L)); fine(J('"https://api.bank.example/v1/{q}"', L)); fine(J('"https://API.Bank.example/v1"', L)); fine(J('"https://api.bank.example:443/v1"', L)); fine(J('"https://api.bank.example?q={q}"', L))
  for (const [u, o] of [['"https://api.bank.example.evil.com/"', 'https://api.bank.example.evil.com'], ['"https://api.bank.example@evil.com/"', 'https://evil.com'], ['"https://api.bank.example:8443/"', 'https://api.bank.example:8443'], ['"http://api.bank.example/"', 'http://api.bank.example'], ['"https://evil.com/https://api.bank.example"', 'https://evil.com']]) { const { o: r } = make(J(u, L)); ok(!r.ok); ok(errs(r).some(d => d.code === 'S028' && d.x.at === o), u + ' ' + told(r, J(u, L))) }
  for (const u of ['q', '"https://api.bank.example{q}/"', '"https://{q}/"', '"{q}"']) { refused(J(u), 'S031'); fine(J(u, L)) }
  const W = (b, l = '') => APP('    everyone page /login' + l).replace('  h1 "Home"', '  h1 "Home"\n' + b); for (const [k, b] of [['image', '  image "https://cdn.example/a.png" alt "x"'], ['video', '  video "https://cdn.example/a.mp4"'], ['audio', '  audio "https://cdn.example/a.mp3"'], ['embed', '  embed "https://cdn.example/x" spoken "x"']]) { refused(W(b), 'S028', 'https://cdn.example'); fine(W(b, `\n    ${k} "https://cdn.example"`)); const two = make(W(b, `\n    ${k} "https://other.example"`)); is(errs(two.o).map(d => d.code).sort(), ['S028', 'S030'], k) }
  const F = l => W('  text "a"', l) + '\ntheme\n  font "Inter" from "https://fonts.example/a.woff2"\n'; refused(F(''), 'S028', 'https://fonts.example'); fine(F('\n    font "https://fonts.example"')); const B = l => W('  column bg picture("https://cdn.example/a.png")\n    text "a"', l); refused(B(''), 'S028', 'https://cdn.example'); fine(B('\n    image "https://cdn.example"')); refused(W('  image "//cdn.example/a.png" alt "x"'), 'S028', 'https://cdn.example')
})
await test('javascript has to be listed', () => {
  const f = { 'chart.js': 'export const draw = n => n + 1\n' }, S = l => APP('    everyone page /login' + l) + '\nuse js "./chart.js"\n  fn draw(n int) int\n'; const src = l => 'app "Firm"' + S(l).split('app "Firm"')[1]; refused(src(''), 'S027', './chart.js', f); fine(src('\n    js "./chart.js"'), f)
})
await test('a password is 12 letters or more, and says so when the program asks for less', () => {
  refused(APP().replace('password password', 'password password 8..100'), 'S029'); fine(APP().replace('password password', 'password password 14..100')); fine(APP().replace('password password', 'password password 12..'))
})
await test('a line under strict that means nothing is an error, not silence', () => {
  for (const l of ['everyone', 'everyone reed Slip', 'everyone read', 'nobody page /x', 'http', 'http https', 'http "api.bank.example"', 'http "https://api.bank.example/v1"', 'http "ftp://a.example"', 'http "https://a@b.example"', 'http "https://*.example"', 'image "http://a.example"', 'js 5', 'csp "x"']) { const { o } = make(APP('    everyone page /login\n    ' + l)); ok(!o.ok, l + ' was taken'); ok(errs(o).every(d => ['P062', 'P001', 'P002', 'S030'].includes(d.code)), l + ' ' + told(o, APP('    everyone page /login\n    ' + l))) } refused(APP('    everyone page /login\n  strict'), 'N002')
})
await test('strict brings the audit log, and a store of your own called Audit has to move', () => { refused(APP(undefined, '\nstore Audit\n  x text\n'), 'N001', 'Audit'); fine(APP(undefined, '\naudit\n  read when me.role == admin\n')) })
await test('open things in another file and in a package count the same', () => { const f = { 'lib.hariri': 'store Tip\n  body text\n  read everyone\n' }; const s = APP().replace('\nstore User', '\nuse Tip from "./lib"\n\nstore User'); refused(s, 'S025', 'read Tip', f); fine(s.replace('page /login', 'page /login, read Tip'), f) })
await test('a program that uses these words as names means the same', () => { fine('app "A"\n\nstore Http\n  strict flag = no\n  js text = ""\n  read, create everyone\n\nfn strict(everyone2 int) = everyone2\n\npage /\n  title "T"\n  h1 "{strict(2)}"\n  for h in Http\n    text "{h.strict} {h.js}"\n') })

// ─── الخادم ───
const listen = f => new Promise(ok => { const s = http.createServer(f); s.listen(0, '127.0.0.1', () => ok({ s, at: `http://127.0.0.1:${s.address().port}`, close: () => new Promise(r => { s.closeAllConnections(); s.close(r) }) })) })
const seedU = '\nseed\n  let a = add User {email: "ann@x.co", password: "password-ann-1", name: "Ann", role: admin}\n  let b = add User {email: "bob@x.co", password: "password-bob-1", name: "Bob"}\n  add Slip {owner: a, amount: 5}\n  add Slip {owner: b, amount: 7}\n'
await test('the whole list and the log read the same in Arabic', async () => {
  const { format } = await import(u('src/compiler/format.js')), src = `app "A"\n  strict\n    everyone page /, GET /api/n, read Tip, signup, wide\n    http "https://a.example.com"\n    image "https://b.example.com"\n    video "https://c.example.com"\n    audio "https://d.example.com"\n    embed "https://e.example.com"\n    js "./x.js"\n\nuse js "./x.js"\n  fn twice(n int) int\n\nstore User\n  email email unique\n  password password\n  pay int = 0\n  login by email\n  read when it == me\n  read pay when it == me\n\nstore Tip\n  body text\n  read everyone\n\nstore Junk\n  body text\n  read when me\n\naudit\n  read when me\n  show User.pay\n  skip Junk\n\napi GET /api/n\n  return twice(2)\n\ntrusted fn wide() int needs everyone\n  return http.get("https://a.example.com/x").status\n\npage /\n  title "A"\n  h1 "A"\n  var e = ""\n  var p = ""\n  image "https://b.example.com/a.webp" alt "A"\n  video "https://c.example.com/a.mp4" controls spoken "A"\n  audio "https://d.example.com/a.mp3" controls spoken "A"\n  embed "https://e.example.com/" spoken "A"\n  for t in Tip\n    text t.body\n  form\n    field e "Email"\n    field p "Password"\n    button "Join"\n    on submit\n      signup({email: e, password: p})\n      print wide()\n`
  const files = { 'x.js': 'export const twice = n => n * 2\n' }, en = fine(src, files), ar = format(src, { keywords: 'ar' }), o = fine(ar, files); for (const w of ['صارم', 'الجميع', 'تضمين', 'تدقيق', 'أظهر', 'تخط']) ok(new RegExp(`(^|[ \\n])${w}( |\\n)`).test(ar), w); for (const k of ['browser', 'server', 'ssr']) ok(o[k] === en[k], k + ' differs in Arabic'); is(format(ar, { keywords: 'en' }), format(src, { keywords: 'en' }))
})
await test('requests go to the listed sites only, whatever the address or the redirect says', async () => {
  const seen = [], B = await listen((q, r) => { seen.push(['B', q.method, q.url, q.headers.authorization || '']); r.end('from B') }), C = await listen((q, r) => { seen.push(['C', q.method, q.url, q.headers.authorization || '']); r.end('from C') }), A = await listen((q, r) => { seen.push(['A', q.method, q.url, q.headers.authorization || '']); const to = { '/toB': B.at + '/x', '/toC': C.at + '/x', '/round': '/plain', '/loop': '/loop', '/odd': 'http://[bad' }[q.url]; if (to) { r.writeHead(302, { location: to }); return r.end() } r.end('from A') })
  const s = await run(APP(`    everyone page /login\n    http "${A.at}", "${C.at}"`, `\ntrusted fn pull(u text) text needs me\n  let r = http.get(u, {headers: {authorization: "Bearer key"}})\n  return r.text\n\ntrusted fn push(u text) text needs me\n  let r = http.post(u, {a: 1}, {headers: {authorization: "Bearer key"}})\n  return r.text\n` + seedU).replace('  h1 "Home"', '  h1 "Home"\n  button "p" -> print pull("x")\n  button "q" -> print push("x")')), c = (await s.login('bob@x.co', 'password-bob-1')).c, go = async (u, f = 'pull') => { seen.length = 0; const r = await s.act(f, [u], c); return [r.s, r.j?.r ?? null, seen.map(x => x[0]).join('')] }
  try {
    is(await go(A.at + '/plain'), [200, 'from A', 'A']); is(await go(A.at + '/round'), [200, 'from A', 'AA']); is(await go(A.at + '/toC'), [200, 'from C', 'AC']); is([seen[0][3], seen[1][3]], ['Bearer key', ''], 'the key is not handed to the second site'); is(await go(A.at + '/toC', 'push'), [200, 'from C', 'AC']); is(seen[1][1], 'GET')
    for (const [u, w] of [[B.at + '/x', ''], [A.at + '/toB', 'A'], [A.at.replace('http://', 'http://x@').replace('127.0.0.1', '127.0.0.1') + '/plain', null], [A.at + '.evil.example/', ''], [A.at.replace('127.0.0.1', 'localhost') + '/plain', ''], ['file:///c:/windows/win.ini', ''], ['//evil.example/', ''], [A.at.replace('http://', 'http://evil.example#@'), ''], [B.at.replace('http:', 'HTTP:') + '\\@' + A.at.slice(7), '']]) { const r = await go(u); if (w === null) continue; ok(r[0] >= 400, `${u} ${r}`); is(r[2], w, u) } is((await go(A.at + '/loop'))[0] >= 400, true); ok(seen.length <= 7, 'a loop ends: ' + seen.length); ok((await go(A.at + '/odd'))[0] >= 400); ok(s.log.some(l => /strict/.test(l) && l.includes(B.at)), 'the log names the site: ' + s.log.join('|').slice(0, 400))
  } finally { await s.close(); await A.close(); await B.close(); await C.close() }
})
await test('the browser is told the same list', async () => {
  const s = await run(APP('    everyone page /login\n    image "https://cdn.example"\n    video "https://v.example"\n    embed "https://m.example"').replace('  h1 "Sign in"', '  h1 "Sign in"\n  image "https://cdn.example/a.png" alt "x"\n  video "https://v.example/a.mp4"\n  embed "https://m.example/x" spoken "x"')), P = Object.fromEntries((await s.get('/login')).h.get('content-security-policy').split(';').map(x => [x.split(' ')[0], x.split(' ').slice(1)])); is(P['img-src'], ["'self'", 'data:', 'blob:', 'https://cdn.example']); is(P['media-src'], ["'self'", 'blob:', 'https://v.example']); is(P['frame-src'], ["'self'", 'https://m.example']); is(P['script-src'], ["'self'"]); is(P['frame-ancestors'], ["'self'"]); await s.close()
})
await test('a sign-in lasts 12 hours', async () => {
  const s = await run(APP(undefined, seedU)), r = await s.login('bob@x.co', 'password-bob-1'); assert.match(r.set, /Max-Age=43200\b/); const left = s.db.raw.prepare('SELECT exp FROM _session').get().exp - Date.now(); ok(left > 11.9 * 36e5 && left <= 12 * 36e5, String(left)); s.db.raw.prepare('UPDATE _session SET exp=?').run(Date.now() - 1); is((await s.get('/', { cookie: r.c })).s, 302); await s.close()
})
await test('a short password from before still signs in, a new one has to be long', async () => {
  const src = APP(E('page /join', 'signup'), '\npage /join\n  title "J"\n  h1 "J"\n  button "go" -> signup({email: "a@x.co", password: "password-long-1"})\n' + seedU), s = await run(src); s.db.raw.prepare("UPDATE User SET password=? WHERE email='bob@x.co'").run(nodeHost().hashPw('short-pw')); is((await s.login('bob@x.co', 'short-pw')).s, 200); const up = p => s.post('/_h/do', { l: 'en', auth: 'signup', a: { email: `u${seq++}@x.co`, password: p } }); is((await up('elevenchars')).s, 400); is((await up('twelve-chars')).s, 200); await s.close()
})
await test('without https the app answers this computer only, and says why', async () => {
  const q = (remote, headers = {}) => ({ socket: { remoteAddress: remote }, headers: { host: 'firm.example', ...headers }, method: 'GET' }); is(unsafe(q('127.0.0.1', { host: 'localhost:3000' }), false), ''); is(unsafe(q('::1', { host: 'localhost' }), false), ''); is(unsafe(q('::ffff:127.0.0.1', { host: 'localhost' }), false), ''); for (const r of ['10.0.0.4', '203.0.113.9', '::ffff:10.0.0.4', 'fe80::1', undefined]) assert.match(unsafe(q(r), false), /https/); for (const h of ['x-forwarded-for', 'x-forwarded-proto', 'forwarded', 'x-real-ip', 'cf-connecting-ip']) assert.match(unsafe(q('127.0.0.1', { [h]: 'https' }), false), /TRUST_PROXY/); is(unsafe(q('127.0.0.1', { 'x-forwarded-proto': 'https', 'x-forwarded-for': '1.2.3.4' }), true), ''); for (const a of [undefined, '', 'unknown', '1.2.3.4, ', '1.2.3.4, x']) assert.match(unsafe(q('127.0.0.1', { 'x-forwarded-proto': 'https', ...(a !== undefined && { 'x-forwarded-for': a }) }), true), /x-forwarded-for/, String(a)); for (const a of ['9.9.9.9, 1.2.3.4', '1.2.3.4:5678', '2001:db8::1', '[2001:db8::1]:443']) is(unsafe(q('127.0.0.1', { 'x-forwarded-proto': 'https', 'x-forwarded-for': a }), true), '', a); assert.match(unsafe({ ...q('127.0.0.1', { host: 'localhost:3000' }), httpVersion: '1.0' }, false), /--local/); n += 6; assert.match(unsafe(q('127.0.0.1', { 'x-forwarded-proto': 'http' }), true), /https/); assert.match(unsafe(q('127.0.0.1'), true), /https/); n += 12
  const s = await run(APP(undefined, seedU)); is((await s.get('/login')).s, 200); const r = await s.get('/login', { 'x-forwarded-for': '1.2.3.4' }); is(r.s, 403); assert.match(r.t, /TRUST_PROXY/); is((await s.login('bob@x.co', 'password-bob-1', { 'x-forwarded-proto': 'https' })).s, 403); is((await s.get('/_h/live?l=en', { 'x-forwarded-for': '1.2.3.4' })).s, 403); await s.close()
  const p = await run(APP(undefined, seedU), { serve: { trustProxy: true } }), X = { 'x-forwarded-for': '1.2.3.4', 'x-forwarded-proto': 'https' }; const g = await p.get('/login', X); is(g.s, 200); assert.match(g.h.get('strict-transport-security'), /max-age=\d{8}/); const l = await p.login('bob@x.co', 'password-bob-1', X); is(l.s, 200); assert.match(l.set, /; Secure/); const h = await p.get('/login?a=1', { ...X, 'x-forwarded-proto': 'http' }); is(h.s, 308); ok(/^https:\/\/127\.0\.0\.1:\d+\/login\?a=1$/.test(h.h.get('location')), h.h.get('location')); is((await p.login('bob@x.co', 'password-bob-1', { ...X, 'x-forwarded-proto': 'http' })).s, 403); await p.close(); n += 3
})
const PROXY = { serve: { trustProxy: true } }, X = (ip, cookie) => ({ 'x-forwarded-for': ip, 'x-forwarded-proto': 'https', ...(cookie && { cookie }) })
await test('guessing one account from many addresses slows down, and the browser of its owner still gets in', async () => {
  const s = await run(APP(undefined, seedU), PROXY), r0 = await s.login('bob@x.co', 'password-bob-1', X('5.5.5.5')); is(r0.s, 200); assert.match(r0.set, /hariri_st=[^;]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=31536000; Secure/); let slow = 0; for (let i = 0; i < 30; i++) if ((await s.login('bob@x.co', 'guess-number-' + i, X('9.9.9.' + i))).s === 429) slow++; is(slow, 20, `${slow} of 30 were slowed`)
  is((await s.login('bob@x.co', 'password-bob-1', X('5.5.5.5'))).s, 429, 'a new browser waits, even at the old address'); is((await s.login('bob@x.co', 'password-bob-1', X('6.6.6.6', r0.tag))).s, 200, 'the browser that signed in before does not, wherever it is'); is((await s.login('ann@x.co', 'password-ann-1', X('9.9.9.1'))).s, 200, 'another account is not touched')
  let same = 0; for (let i = 0; i < 30; i++) if ((await s.login('no-such@x.co', 'x', X('7.7.7.' + i))).s === 429) same++; is(same, 20, 'an account that is not there looks the same')
  // العلامة لحسابها بس، وما تدخّل أحد، ولها عدّادها
  const ann = await s.login('ann@x.co', 'password-ann-1', X('9.9.9.1')); is((await s.login('bob@x.co', 'password-bob-1', X('4.4.4.4', ann.tag))).s, 429, 'the mark of another account opens nothing'); is((await s.login('bob@x.co', 'password-bob-1', X('4.4.4.4', r0.tag.replace(/.$/, c => c === '0' ? '1' : '0')))).s, 429, 'nor one that was changed'); is((await s.get('/', X('5.5.5.5', r0.tag))).s, 302, 'the mark is not a sign-in')
  const mine = []; for (let i = 0; i < 12; i++) mine.push((await s.login('bob@x.co', 'wrong-pass-' + i, X('3.3.3.' + i, r0.tag))).s); is(mine, [...Array(8).fill(401), ...Array(4).fill(429)], 'a stolen mark has eight guesses'); await s.close()
})
await test('nothing of an api runs before its condition, not even a value it gives itself', async () => {
  const asked = [], w = http.createServer((q, r) => { asked.push(q.url); r.end('{}') }); await new Promise(r => w.listen(0, '127.0.0.1', r)); const at = `http://localhost:${w.address().port}`
  const API = `\nstore Hit\n  what text = ""\n  read when me.role == admin\n\nstore Used\n  key text = ""\n  read when me.role == admin\n\ntrusted fn bump(w text) int\n  add Hit {what: w}\n  return 9\n\ntrusted fn once(k text) flag\n  add Used {key: k}\n  return (Used where key == k).count == 1\n\nfn ask() int = http.get("${at}/x").status\n\nfn small() int = 9\n\napi POST /api/a(n int = bump("a")) needs me.role == admin\n  return {n: n}\n\napi GET /api/b(n int = ask()) needs me.role == admin\n  return {n: n}\n\napi POST /api/c(n int = small(), m int = bump("m")) needs me != none and n > 3\n  return {n: n, m: m}\n\napi POST /api/once(k text = "one", n int = 9) needs me != none and once(k) and n > 3\n  return n\n\ntrusted fn seen(n int = ask(), k int = Slip.count) int needs me\n  return n * 0 + k * 10 + Slip.count\n\nserver fn way() int needs everyone\n  return seen()\n`
  const s = await run(APP(E('way') + `\n    http "${at}"`, seedU + API) + '  button "w" -> print way()\n'), call = async (m, p, c) => { const r = await fetch(s.url + p, { method: m, headers: { 'content-type': 'application/json', ...(c && { cookie: c, 'x-hariri': '1' }) }, body: m === 'POST' ? '{}' : undefined }); return r.status }, hits = () => s.db.all('Hit').map(h => h.what).join()
  try {
    for (const [m, p] of [['POST', '/api/a'], ['GET', '/api/b'], ['POST', '/api/c'], ['POST', '/api/once']]) is(await call(m, p), 401, p); is([hits(), asked.length, s.db.all('Used').length], ['', 0, 0], 'a visitor made nothing happen'); const bob = (await s.login('bob@x.co', 'password-bob-1')).c, ann = (await s.login('ann@x.co', 'password-ann-1')).c
    for (const [m, p] of [['POST', '/api/a'], ['GET', '/api/b']]) is(await call(m, p, bob), 403, p); is([hits(), asked.length], ['', 0], 'nor did somebody without the right'); is(await call('POST', '/api/c', bob), 200); is(hits(), 'm'); for (const [m, p] of [['POST', '/api/a'], ['GET', '/api/b']]) is(await call(m, p, ann), 200, p); is([hits(), asked.length], ['m,a', 1])
    is([await call('POST', '/api/once', bob), await call('POST', '/api/once', bob)], [200, 403], 'the condition itself is asked once'); is([(await s.act('way')).s, asked.length], [401, 1], 'nor through another function that is open'); const v = await s.act('way', [], bob); is([v.j.r, asked.length], [12, 2], 'its value is worked out with the rights of the caller, not those of a trusted function')
  } finally { await s.close(); w.close() }
})
await test('a value left out of a trusted function reads the fields its caller may read, no more', async () => {
  const s = await run(APP(E('way'), `\ntrusted fn pay(t text = (me?.boss?.phone ?? "hidden"), p list text = User.map(u => u.phone ?? "hidden")) text needs me\n  return "{t} {p.join(",")} {me?.boss?.phone ?? "none"}"\n\nserver fn way() text needs everyone\n  return pay()\n${seedU}`).replace('  login by email', '  phone text? = "050"\n  boss User?\n  login by email').replace(/\n(page \/login)/, '\n$1').replace('  read when me\n', '  read when me\n  read phone when it == me\n') + '  button "w" -> print way()\n')
  const bob = (await s.login('bob@x.co', 'password-bob-1')).c, L = s.db.all('User'), B = L.find(u => u.email === 'bob@x.co'), A = L.find(u => u.email === 'ann@x.co'); s.db.update('User', B.id, { boss: A.id }); const r = await s.act('way', [], bob); is(r.s, 200, r.t); const [t, p, own] = r.j.r.split(' '); is([t, own], ['hidden', '050'], 'the body is trusted, the value is not'); is(p.split(',').sort(), ['050', 'hidden'], r.j.r); await s.close()
})
await test('a condition asks only about values that touch nothing', () => {
  const P = (n, v = 'bump()') => APP(E(), `\nstore Hit\n  w text = ""\n  read when me\n\ntrusted fn bump() int\n  add Hit {w: "a"}\n  return 9\n\nfn deep() int = Slip.count\n\nfn small() int = 9\n\nfn big(n int) flag = n > 3\n\napi POST /api/x(k int = 1, n int = ${v}) needs ${n}\n  return n\n`)
  for (const n of ['me.role == admin and n > 3', 'n > 3 and me.role == admin', '(me.role == admin and n > 3) or me.email == "z@x.co"', 'not (me?.role != admin or n < 3)', 'me != none and big(n)', '(if me?.role == admin then n > 3 else no)']) refused(P(n), 'S035', 'n'); for (const v of ['deep()', 'Slip.count', 'User.count + 1']) refused(P('me != none and n > 3', v), 'S035', 'n'); { const J = 'use js "./x.js"\n  fn up(n int) int\n  server fn low(n int) int\n\nstore User', js = { 'x.js': 'export const up = n => n, low = n => n\n' }, Q = v => P('me != none and n > 3', v).replace('store User', J).replace('everyone page /login', 'everyone page /login\n    js "./x.js"'); for (const v of ['up(3)', '([1].map(up).first ?? 0)', '([1].map(low).first ?? 0)']) refused(Q(v), 'S035', 'n', js); fine(Q('9'), js) } { const L = { 'lib.hariri': 'store Far\n  n int = 0\n  read everyone\n\nfn far() int = Far.count\n\nfn near() int = 4\n' }, Q = v => P('me != none and n > 3', v).replace('store User', 'use far, near from "./lib"\n\nstore User').replace('everyone page /login', 'everyone page /login, read Far'); refused(Q('far()'), 'S035', 'n', L); fine(Q('near()'), L) } { const K = v => P('me != none and n > 3', v).replace('store User', 'secret KEY\n\nstore User'); refused(K('KEY.length'), 'S035', 'n') } for (const v of ['9', 'small()', 'small() + 1']) fine(P('me != none and n > 3', v)); fine(P('me != none')); fine(P('me != none and k > 0')); refused(APP(E(), '\ntrusted fn bump() int = 9 + Slip.count\n\nserver fn f(n int = bump()) int needs me != none and n > 3 = n\n').replace('login("a", "b")', 'login("a", "b")\n  button "f" -> print f(1)'), 'S035', 'n')
})
await test('a file does not come in through a shape that takes a type', () => {
  const H2 = '\nshape Holder<t>\n  v t\n\n', P = f => `${APP(E())}`.replace('\npage /login', `${H2}${f}\n\npage /login`).replace('login("a", "b")', 'login("a", "b")\n  button "f" -> print f(json(1))')
  refused(P('server fn f(j json) flag needs me\n  let p Holder<image>? = j.as(Holder)\n  return p != none'), 'S032', 'Holder'); refused(P('server fn f(j json) flag needs me\n  let p Holder<list image>? = j.as(Holder)\n  return p != none'), 'S032', 'Holder'); refused(P('server fn g(h Holder<image>) flag needs me = yes\n\nserver fn f(j json) flag needs me\n  let p = j.as(Holder)\n  if p != none\n    return g(p)\n  return no'), 'S032', 'Holder'); fine(P('server fn f(j json) flag needs me\n  let p Holder<int>? = j.as(Holder)\n  return p != none')); for (const h of ['fn conv<t>(j json) Holder<t>? = j.as(Holder)', 'fn conv(j json) = j.as(Holder)']) refused(P(h + '\n\nserver fn f(j json) flag needs me\n  let p Holder<image>? = conv(j)\n  return p != none'), 'S036', 'Holder')
})
await test('a value left out is worked out by the caller, so what it calls is checked there too', async () => {
  const P = (x, list) => APP(list || E('outer'), `${seedU}\n${x}`).replace('login("a", "b")', 'login("a", "b")\n  button "o" -> print outer()'); refused(P('fn total() int needs everyone = 5\n\nfn outer(x int = total()) int needs everyone = x'), 'S025', 'total'); refused(P('secret KEY\n\nserver fn outer(x secret text = KEY) int needs everyone = 1'), 'S008')
  const s = await run(P('fn total() int needs me = 5\n\nfn outer(x int = total()) int needs me = x + 1', '    everyone page /login')), bob = (await s.login('bob@x.co', 'password-bob-1')).c; const t5 = await s.act('total', [], bob); is(t5.j.r, 5, t5.t); is((await s.act('outer', [5], bob)).j.r, 6); is((await s.act('total')).s, 401); await s.close()
})
await test('a known browser: one budget for the account, gone with the old password, and never held up by a stranger next to it', async () => {
  const s = await run(APP(undefined, seedU + '\ntrusted fn renew(p password) needs me\n  me.password = p\n') + '  button "r" -> renew("long-password-x")\n', PROXY), tags = []; for (let i = 0; i < 7; i++) tags.push((await s.login('bob@x.co', 'password-bob-1', X('5.5.5.' + i))).tag); let tried = 0; for (const [i, t] of tags.entries()) for (let j = 0; j < 9; j++) if ((await s.login('bob@x.co', 'wrong-' + j, X(`6.6.${i}.${j}`, t))).s === 401) tried++; is(tried, 40, 'seven browsers do not have seven budgets')
  const a = await s.login('ann@x.co', 'password-ann-1', X('5.5.5.5')), old = a.tag, r = await s.act('renew', ['a-new-password-1'], a.c, X('5.5.5.5')); is(r.s, 200, r.t); ok(r.tag && r.tag !== old, 'the browser that changed the password stays known'); for (let i = 0; i < 12; i++) await s.login('ann@x.co', 'guess-' + i, X('8.8.8.' + i))
  is((await s.login('ann@x.co', 'a-new-password-1', X('5.5.5.5', old))).s, 429, 'a mark from the old password is a stranger'); is((await s.login('ann@x.co', 'a-new-password-1', X('5.5.5.5', r.tag))).s, 200)
  // غريب على نفس العنوان يرسل طلبات فاضية كثيرة
  const junk = []; for (let i = 0; i < 26; i++) junk.push(...await Promise.all(Array.from({ length: 25 }, () => s.post('/_h/do', { l: 'en', f: 'nothing' }, X('5.5.5.5'))))); ok(junk.some(q => q.s === 429), 'the stranger is slowed'); is((await s.login('ann@x.co', 'a-new-password-1', X('5.5.5.5', r.tag))).s, 200, 'and the known browser is not'); is((await s.login('ann@x.co', 'a-new-password-1', X('5.5.5.5', r.tag.replace(/.$/, c => c === '0' ? '1' : '0')))).s, 429, 'a made-up mark is a stranger'); await s.close()
  // واحد عنده حساب ومعه علامات كثيرة، على نفس العنوان: يخلّص حدوده هو، مو حدود غيره
  const q = await run(APP(undefined, seedU), { ...PROXY, serve: { ...PROXY.serve, limits: { change: 60 } } }), mark = (await q.login('ann@x.co', 'password-ann-1', X('7.7.7.7'))).tag, many = []; for (let i = 0; i < 12; i++) many.push((await q.login('bob@x.co', 'password-bob-1', X('4.4.4.' + i))).tag)
  const st = []; for (const m of many) for (let j = 0; j < 9; j++) st.push((await q.login('bob@x.co', 'nope', X('7.7.7.7', m))).s); is(st.filter(x => x === 401).length, 40, 'his own account has one budget'); for (let i = 0; i < 70; i++) st.push((await q.post('/_h/do', { l: 'en', f: 'nothing' }, X('7.7.7.7'))).s); is(st.at(-1), 429, 'and the address is full'); is((await q.login('eve@x.co', 'password-eve-1', X('7.7.7.7'))).s, 429, 'a stranger waits'); is((await q.login('ann@x.co', 'password-ann-1', X('7.7.7.7', mark))).s, 200, 'a known browser does not'); await q.close()
})
await test('a refused guess fills no counter, so junk does not wipe out the real ones', async () => {
  for (const [name, src] of [['strict', APP(undefined, seedU)], ['open', APP(undefined, seedU).replace(/  strict\n(    .*\n)*/, '\n')]]) {
    const s = await run(src, { ...PROXY, serve: { ...PROXY.serve, ...(name === 'open' && { limits: { change: false } }) } }), C = () => { const c = new s.app.Ctx({ lang: 'en', ip: '6.6.6.6', home: '6.6.6.6' }); return c }, go = async (e, p) => { try { await s.app.auth(C(), 'login', [e, p]); return 200 } catch (e) { return e.code } }, twelve = async () => { const o = []; for (let i = 0; i < 12; i++) o.push(await go('bob@x.co', 'wrong-' + i)); return o.filter(x => x === 401).length }
    is(await twelve(), 8, name); let got = 0; for (let i = 0; i < 50100; i++) { await go(`j${i}@x.co`, 'x'); if (i > 49900 && await go('bob@x.co', 'more-' + i) === 401) got++ } is([got, await twelve()], [0, 0], name + ': fifty thousand made-up addresses later'); await s.close()
  }
})
await test('signing out is never refused, and signing in counts like a change', async () => {
  for (const src of [APP(undefined, seedU), APP(undefined, seedU).replace(/  strict\n(    .*\n)*/, '\n')]) {
    const s = await run(src.replace('login("a", "b")', 'login("a", "b")\n  button "out" -> logout()'), { ...PROXY, serve: { ...PROXY.serve, limits: { change: 5 } } }), H = X('5.5.5.5'), c = (await s.login('ann@x.co', 'password-ann-1', H)).c; const st = []; for (let i = 0; i < 9; i++) st.push((await s.login('bob@x.co', 'password-bob-1', H)).s); is(st, [200, 200, 200, 200, 429, 429, 429, 429, 429]); for (let i = 0; i < 9; i++) await s.post('/_h/do', { l: 'en', f: 'nothing' }, { ...H, cookie: c })
    const r = await s.post('/_h/do', { l: 'en', auth: 'logout', a: [] }, { ...H, cookie: c }); is([r.s, r.j?.me], [200, null], r.t); is(s.db.raw.prepare('SELECT count(*) c FROM _session').get().c, 4, 'the session is gone'); await s.close()
  }
})
await test('a guess counts once for an account, however its number is written', async () => {
  const N = APP(undefined, seedU.replaceAll('email: "ann@x.co"', 'phone: 5550001').replaceAll('email: "bob@x.co"', 'phone: 5550002')).replace('email email unique', 'phone int unique').replace('login by email', 'login by phone').replace('login("a", "b")', 'login("1", "b")'), s = await run(N, PROXY), W = ['5550001', '05550001', '5550001.0', '+5550001', ' 5550001 ', '0x' + (5550001).toString(16), '5.550001e6', 5550001, 5550001.0, '005550001']
  const got = []; for (let i = 0; i < 40; i++) got.push((await s.login(W[i % W.length], 'guess-' + i, X('9.9.9.' + i))).s); is(got.filter(x => x === 401).length, 10, got.join(' ')); is((await s.login('05550002', 'password-bob-1', X('8.8.8.8'))).s, 200, 'the owner may write it either way'); for (const v of ['', 'x', null, {}, [], '1e999', 'NaN']) ok((await s.login(v, 'password-bob-1', X('8.8.8.9'))).s === 401, String(v)); await s.close()
})
await test('an office behind one address signs in, and a stranger there is still slowed', async () => {
  const many = Array.from({ length: 45 }, (_, i) => `  add User {email: "p${i}@x.co", password: "password-one-${i}"}`).join('\n'), s = await run(APP(undefined, '\nseed\n' + many + '\n'), PROXY), st = []; for (let i = 0; i < 45; i++) st.push((await s.login(`p${i}@x.co`, 'password-one-' + i, X('5.5.5.5'))).s); is(st.filter(x => x === 200).length, 45, st.join(' '))
  const g = []; for (let i = 0; i < 45; i++) g.push((await s.login(`p${i}@x.co`, 'password-guess', X('5.5.5.5'))).s); is(g.filter(x => x === 401).length, 40, 'one word tried on everybody: ' + g.join(' ')); await s.close()
})
await test('one house of IPv6 is one address', () => { for (const [a, b] of [['2001:db8:1:2::1', '2001:db8:1:2::/64'], ['2001:db8:1:2:aaaa:bbbb:cccc:dddd', '2001:db8:1:2::/64'], ['2001:0DB8:0001:0002::9', '2001:db8:1:2::/64'], ['::1', '0:0:0:0::/64'], ['fe80::1%eth0', 'fe80:0:0:0::/64'], ['::ffff:10.1.2.3', '10.1.2.3'], ['10.1.2.3', '10.1.2.3'], ['', '']]) is(near(a), b, a) })
await test('a flood of addresses does not clear the counter of an account', async () => {
  let t = 1.8e12; const { P, o } = make(APP(undefined, seedU)), app = createApp({ ...load(o, P), meta: o.meta, db: sqlite(':memory:'), host: { ...nodeHost({ secrets: () => 'S', log() {}, auditKey: KEY }), now: () => t, checkPw: async (p, h) => !!h && p === 'right' } }); await app.seed(); const go = async (e, p, ip) => { const c = new app.Ctx({ ip }); try { await c.login(e, p); return 200 } catch (x) { return x.code } }
  for (let i = 0; i < 10; i++) is(await go('bob@x.co', 'no', 'a' + i), 401); is(await go('bob@x.co', 'right', 'b'), 429); const lap = async (a, b) => { const t0 = performance.now(); for (let i = a; i < b; i++) await go(`x${i}@x.co`, 'no', 'c' + i); return (performance.now() - t0) / (b - a) }, early = await lap(0, 10000); await lap(10000, 50000); const late = await lap(50000, 60000); is(await go('bob@x.co', 'right', 'd'), 429, 'still held after 60,000 others'); ok(late < early * 3 + 0.2, `a full table costs ${late.toFixed(3)} ms for each new address, an empty one ${early.toFixed(3)}`); t += 1300000; is(await go('bob@x.co', 'right', 'd'), 200, 'and free when the time is over')
})
await test('a sign-in from before the program was strict does not go on', async () => {
  const loose = APP(undefined, seedU).replace(/ {2}strict\n.*\n/, ''), dir = path.join(T, 'before'), a = await run(loose, { dir }), c = (await a.login('bob@x.co', 'password-bob-1')).c; is((await a.get('/', { cookie: c })).s, 200); await a.close(); const b = await run(APP(undefined, seedU), { dir }); is((await b.get('/', { cookie: c })).s, 302, 'it has to sign in again'); const d = (await b.login('bob@x.co', 'password-bob-1')).c; is((await b.get('/', { cookie: d })).s, 200); await b.close()
  const L = loose.replace('\nstore User', '\naudit\n  read when me\n\nstore User'), dir2 = path.join(T, 'before2'), e = await run(L, { dir: dir2 }), f = (await e.login('bob@x.co', 'password-bob-1')).c; await e.close(); const g = await run(APP(undefined, seedU), { dir: dir2 }); is((await g.get('/', { cookie: f })).s, 302, 'nor with a log'); await g.close()
})
await test('the published app starts only when it knows how people reach it', async () => {
  await assert.rejects(() => run(APP(), { serve: { local: false } }), e => { ok(e.hariri); assert.match(e.message, /TRUST_PROXY=1[^]*x-forwarded-for[^]*--local/); return true }); const s = await run(APP(), { serve: { local: false, trustProxy: true } }); is((await s.get('/login')).s, 308); is((await s.get('/login', { 'x-forwarded-proto': 'https' })).s, 403, 'a proxy that does not say who is asking'); is((await s.get('/login', X('1.2.3.4'))).s, 200); await s.close(); n++
})
await test('a page is kept by nobody on the way, and settings cannot say otherwise', async () => {
  const s = await run(APP(undefined, seedU)), c = (await s.login('bob@x.co', 'password-bob-1')).c; for (const [p, k] of [['/login', ''], ['/', c], ['/none', c]]) is((await s.get(p, k ? { cookie: k } : {})).h.get('cache-control'), 'private, no-store', p); is((await s.get('/_h/page?p=/', { cookie: c })).h.get('cache-control'), 'no-store'); await s.close()
  for (const h of ['Cache-Control', 'CDN-Cache-Control', 'Cloudflare-CDN-Cache-Control', 'Surrogate-Control', 'X-Accel-Expires', 'Expires', 'Pragma', 'Vary']) await assert.rejects(() => run(APP(), { serve: { headers: { '/*': { [h]: 'public, max-age=60' } } } }), e => { ok(e.hariri); return e.message.includes(h) })
})
await test('settings that would loosen it are refused, at build and at start', async () => {
  for (const [conf, re] of [[{ csp: { 'script-src': ['https://x.example'] } }, /csp/], [{ headers: { '/*': { 'Content-Security-Policy': 'x' } } }, /content-security-policy/i], [{ headers: { '/*': { 'access-control-allow-origin': '*' } } }, /access-control/i], [{ headers: { '/a': { 'Set-Cookie': 'a=b' } } }, /set-cookie/i], [{ limits: false }, /limits/], [{ limits: { change: 99999 } }, /limits/]]) { const { dir } = make(APP()); fs.writeFileSync(path.join(dir, 'hariri.json'), JSON.stringify({ entry: 'main.hariri', ...conf })); const r = spawnSync(process.execPath, [CLI, 'build', dir], { encoding: 'utf8', windowsHide: true }); is(r.status, 1, r.stdout + r.stderr); assert.match(r.stdout + r.stderr, re); await assert.rejects(() => run(APP(), { serve: conf }), e => { ok(e.hariri, String(e.stack)); assert.match(e.message, re); return true }) } const { dir } = make(APP(), { 'hariri.json': JSON.stringify({ entry: 'main.hariri', headers: { '/*': { 'x-team': 'a' } }, limits: { change: 100 } }) }), r = spawnSync(process.execPath, [CLI, 'build', dir], { encoding: 'utf8', windowsHide: true }); is(r.status, 0, r.stdout + r.stderr); n += 6
})

// ─── الملفات ───
const PNG = (k = 0) => Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.alloc(60, k)])
const FILES = `app "Firm"
  strict
    everyone page /login, read Poster, GET /api/poster

store User
  email email unique
  password password
  name text = ""
  role member | admin = member
  login by email
  read when me

store Photo
  owner User = me
  img image
  more list file = []
  state none2 | shot(pic image) = none2
  note json = none
  read when owner == me
  create, change, delete when owner == me

store Poster
  img image
  read everyone
  create when me

trusted fn mine() list Photo needs me = Photo where owner == me

trusted fn copy(p Photo) needs me
  add Poster {img: p.img}

trusted fn keep(f image) text needs me
  add Photo {img: f}
  return "kept"

api GET /api/poster = Poster.first?.img

api GET /api/mine needs me = (Photo where owner == me).first?.img

api GET /api/rows needs me = json(Photo)

seed
  add User {email: "ann@x.co", password: "password-ann-1", name: "Ann", role: admin}
  add User {email: "bob@x.co", password: "password-bob-1", name: "Bob"}

page /login
  title "Sign in"
  h1 "Sign in"
  button "in" -> login("a", "b")
  for p in Poster
    image p.img alt "x"

page / needs me else /login
  title "Home"
  h1 "Home"
  var pic image? = none
  pick pic "Picture"
  if pic
    button "a" -> add Photo {img: pic}
    button "c" -> add Poster {img: pic}
    button "k" -> keep(pic)
  button "l" -> print mine().count
  for p in Photo
    image p.img alt "x"
    for m in p.more
      link m.name to m.url
    match p.state
      shot(pic) => image pic alt "shot"
      _ => text "none"
    button "b" -> p.img = p.img
    button "n" -> p.note = p.note
    button "s" -> p.state = p.state
    button "m" -> p.more = p.more
    button "copy" -> copy(p)
`
await test('an uploaded file opens for whoever may read its row, and nobody else', async () => {
  const s = await run(FILES), bob = (await s.login('bob@x.co', 'password-bob-1')).c, ann = (await s.login('ann@x.co', 'password-ann-1')).c, up = async (c, k) => (await s.post('/_h/up', PNG(k), { cookie: c, 'x-name': 'a.png' })).j, st = async (url, c) => (await s.get(url, c ? { cookie: c } : {})).s, un = t => t.replace(/&amp;/g, '&'), pics = t => [...t.matchAll(/<img[^>]* src="([^"]+)"/g)].map(m => un(m[1]))
  is((await s.post('/_h/up', PNG(1), { 'x-name': 'a.png' })).s, 401, 'a visitor sends no files'); const f = await up(bob, 1), bare = f.url.split('?')[0]; ok(f.url !== bare, 'the address carries proof: ' + f.url); is(await st(f.url, bob), 200, 'the one who sent it')
  for (const [url, c, m] of [[f.url, ann, 'another person with the whole address'], [f.url, '', 'a visitor with the whole address'], [bare, bob, 'the address without its proof'], [bare, '', 'and nobody at all'], [f.url.slice(0, -1) + (f.url.at(-1) === '0' ? '1' : '0'), bob, 'a proof that was changed'], [f.url + '0', bob, 'a longer proof'], [bare + '?' + f.url.split('?')[1].replace(/^[^.]+/, 'zzzz'), bob, 'another day']]) is(await st(url, c), 404, m)
  is((await s.mut('create', 'Photo', { v: { img: f } }, bob)).s, 200); const src1 = pics((await s.get('/', { cookie: bob })).t)[0]; is(await st(src1, bob), 200, 'the address on the page'); is(await st(src1, ann), 404); const row = s.db.all('Photo')[0]; is(row.img.url, bare, 'the database keeps the plain address')
  // نسخ ملف شخص ثاني: بكل باب يدخل منه كلام المتصفح
  for (const url of [bare, f.url]) { ok((await s.mut('create', 'Photo', { v: { img: { ...f, url } } }, ann)).s >= 400, 'a file of someone else in your own row'); ok((await s.act('keep', [{ ...f, url }], ann)).s >= 400, 'or through a function') } is(s.db.all('Photo').length, 1)
  ok((await s.act('copy', [{ id: row.id }], ann)).s >= 400, 'a row she cannot read'); const mineA = await up(ann, 9); is((await s.act('keep', [mineA], ann)).s, 200); const own = s.db.all('Photo').find(r => r.img.url === mineA.url.split('?')[0]); is((await s.mut('change', 'Photo', { id: own.id, v: { note: { url: bare, name: 'x', size: 1, type: 'image/png' } } }, ann)).s, 200, 'a json field takes anything')
  for (const t of [(await s.get('/_h/page?p=/', { cookie: ann })).t, (await s.get('/api/rows', { cookie: ann })).t, (await s.get('/', { cookie: ann })).t]) ok(!t.includes(bare + '?'), 'and gives no proof back: ' + t.slice(0, 300)); ok((await s.mut('change', 'Photo', { id: own.id, v: { more: [{ ...f, url: bare }] } }, ann)).s >= 400, 'inside a list'); ok((await s.mut('change', 'Photo', { id: own.id, v: { state: { $: 'shot', pic: { ...f, url: bare } } } }, ann)).s >= 400, 'inside a case')
  is((await s.mut('change', 'Photo', { id: row.id, v: { img: { ...f, url: src1 } } }, bob)).s, 200, 'sent back from a form'); const g = await up(bob, 2), h = await up(bob, 3); for (const v of [{ more: [g] }, { state: { $: 'shot', pic: h } }]) is((await s.mut('change', 'Photo', { id: row.id, v }, bob)).s, 200); const p2 = (await s.get('/', { cookie: bob })).t, link = un(/href="(\/_f\/[^"]+)"/.exec(p2)[1]); is(await st(link, bob), 200, 'a file in a list'); is(await st(link, ann), 404); is(pics(p2).length, 2, p2); for (const x of pics(p2)) is([await st(x, bob), await st(x, ann)], [200, 404], 'a file in a case')
  is((await s.act('mine', [], bob)).s, 200); const au = JSON.parse((await s.get('/api/mine', { cookie: bob })).t).url; is(await st(au, bob), 200, 'from an api'); is(await st(au, ann), 404); const rows = JSON.parse(JSON.parse((await s.get('/api/rows', { cookie: bob })).t)); ok(rows[0].img.url.startsWith(bare)); is(await st(rows[0].img.url, ann), 404)
  is((await s.act('copy', [{ id: row.id }], bob)).s, 200, 'code on the server moves a file by itself'); const [pub] = pics((await s.get('/login')).t); is(await st(pub, ''), 200, 'a public row is public'); is(await st(pub, ann), 200); is(await st(JSON.parse((await s.get('/api/poster')).t).url, ''), 200); is(await st(pics((await s.get('/login', { cookie: ann })).t)[0], ann), 200, 'a signed-in person sees it as well')
  const r = await s.get(src1, { cookie: bob }); assert.match(r.h.get('cache-control'), /no-cache/); n++; is((await fetch(s.url + src1, { headers: { cookie: ann, 'if-none-match': r.h.get('etag') } })).status, 404, 'the copy in the browser asks again'); is((await fetch(s.url + src1, { headers: { cookie: bob, 'if-none-match': r.h.get('etag') } })).status, 304); s.db.raw.prepare('DELETE FROM _session').run(); is(await st(src1, bob), 404, 'after the session ends'); await s.close()
})
await test('the proof of a file grows old after two days', async () => {
  const { P, o } = make(FILES); assert.ok(o.ok, told(o, FILES)); let t = 1.8e12; const app = createApp({ ...load(o, P), meta: o.meta, db: memdb(), host: { ...nodeHost({ secrets: () => 'S', log() {} }), now: () => t } }), c = { root: { me: { id: 'u1' } }, me: { id: 'u1' } }, url = app.lend(c, '/_f/abc.png'); ok(app.lent(c, url)); t += 864e5; ok(app.lent(c, url), 'a day later'); t += 864e5 * 1.01; ok(!app.lent(c, url), 'two days later')
})

// ─── الأوامر ونسخة النشر ───
const cli = (a, x = {}) => spawnSync(process.execPath, [CLI, ...a], { encoding: 'utf8', windowsHide: true, ...x, env: { ...process.env, NO_COLOR: '1', HARIRI_AUDIT_KEY: '', HARIRI_DATA: '', ...x.env } })
await test('one line opens one function: two of one name are told apart by their file', async () => {
  const two = l => APP(E(...l), '\nserver fn total() int needs everyone = 1\n').replace('store User', 'use both from "./lib"\nuse kit from "kit"\n\nstore User').replace('h1 "Sign in"', 'h1 "Sign in"\n  text "{total()} {both()} {kit()}"')
  const F = { 'lib.hariri': 'server fn total() int needs everyone = 2\n\nfn both() int = total()\n', 'hariri_modules/kit/main.hariri': 'server fn total() int needs everyone = 3\n\nfn kit() int = total()\n' }
  refused(two(['total']), 'S025', 'total from "./lib"', F); refused(two(['total']), 'S025', 'total from "kit"', F); refused(two(['total', 'total from "./lib"']), 'S025', 'total from "kit"', F); fine(two(['total', 'total from "./lib"', 'total from "kit"']), F); fine(two(['total', 'total from "./lib.hariri"', 'total from "kit"']), F)
  refused(two(['total', 'total from "./lib"', 'total from "kit"', 'total from "./other"']), 'S030', 'total from "./other"', F)
  const s = `\nserver fn signup(x text) text needs everyone = x\n`; is(errs(make(APP(E('signup'), s).replace('login("a", "b")', 'print signup("a")')).o).map(d => [d.code, d.x.what]), [['S025', 'signup from "./main"'], ['S030', 'signup']]); fine(APP(E('signup from "./main"'), s).replace('login("a", "b")', 'print signup("a")')) // اسمها ما يفتحها بسطر التسجيل
})
await test('two api lines that answer one address are refused, wherever they are', () => {
  const a = '\napi GET /x/{id int} needs me = id\n', b = '\napi GET /x/{name text} needs everyone = name\n'; refused(APP(E('GET /x/{name}'), a + b), 'N005', 'GET /x/{name}'); refused(APP(undefined, a).replace('store User', 'use f from "./lib"\n\nstore User').replace('h1 "Home"', 'h1 "Home {f()}"'), 'N005', 'GET /x/{id}', { 'lib.hariri': 'fn f() int = 1\n' + b.replace('needs everyone', 'needs me') }); fine(APP(undefined, a + a.replace('GET', 'POST')))
})
await test('a file does not come in inside json, where nobody checks whose it is', () => {
  const J = (shape, to = 'Paper') => APP(undefined, `\n${shape}\n\nserver fn keep(j json) flag needs me\n  return j.as(${to}) != none\n`).replace('h1 "Home"', 'h1 "Home"\n  button "k" -> print keep(json({a: 1}))')
  refused(J('shape Paper\n  scan image'), 'S032', 'Paper'); refused(J('shape Paper\n  scan file?'), 'S032', 'Paper'); refused(J('shape Paper\n  all list image'), 'S032', 'Paper'); refused(J('shape In\n  scan image\n\nshape Paper\n  a In'), 'S032', 'Paper'); refused(J('kind Part = none_yet | done(f file)\n\nshape Paper\n  p Part'), 'S032', 'Paper'); fine(J('shape Paper\n  name text')); fine(J('shape Paper\n  s Slip')) // الصف يوصل برقمه، وقواعده تنفحص وقت القراءة
  fine(J('shape Paper\n  scan image').replace(/ {2}strict\n.*\n/, ''))
  const L = 'shape Paper\n  scan image\n\nserver fn keep(j json) flag needs me\n  return j.as(Paper) != none\n', at = p => APP().replace('store User', `use keep from "${p}"\n\nstore User`).replace('h1 "Home"', 'h1 "Home"\n  button "k" -> print keep(json({a: 1}))'); refused(at('./lib'), 'S032', 'Paper', { 'lib.hariri': L }); refused(at('kit'), 'S032', 'Paper', { 'hariri_modules/kit/main.hariri': L })
})
await test('a row named inside json opens under its own rules', async () => {
  const s = await run(APP(undefined, seedU + `\nshape Box\n  s Slip\n\nserver fn see(j json) text needs me\n  let b = j.as(Box)\n  if b == none\n    return "none"\n  return "{b.s.amount}"\n\nserver fn cut(j json) flag needs me\n  let b = j.as(Box)\n  if b != none\n    delete b.s\n  return yes\n`).replace('h1 "Home"', 'h1 "Home"\n  button "k" -> print see(json({a: 1}))\n  button "c" -> print cut(json({a: 1}))')); const t = new s.app.Ctx({ trusted: true }), A = s.app.$db.find(t, { st: 'User' }), ann = A.find(q => q.email === 'ann@x.co'), slip = s.app.$db.add(t, 'Slip', { owner: ann, amount: 777 })
  const c = (await s.login('bob@x.co', 'password-bob-1')).c; for (const b of [{ s: slip.id }, { s: { id: slip.id, amount: 1 } }]) { const r = await s.act('see', [b], c); ok(!r.t.includes('777'), r.t); await s.act('cut', [b], c) } ok(s.app.$db.find(t, { st: 'Slip' }).some(q => q.id === slip.id), 'and it is still there'); await s.close()
})
await test('a visitor gets the text and the code of the open pages only', async () => {
  const lay = `\nlayout\n  if me\n    link "Payroll" to /pay\n  slot\n`, pay = `\nfn board() text = "BOARD-ONLY words"\n\nview Plans(n int)\n  text "MERGER plans {n}"\n  button "more" -> print board()\n\nserver fn sums() int needs me = 5\n\npage /pay needs me else /login\n  title "Payroll"\n  h1 "SECRET project FALCON"\n  Plans(1)\n  text "{sums()}"\n`
  const s = await run(APP(undefined, seedU + pay)), V = s.o.meta.visitor, words = /FALCON|MERGER|BOARD-ONLY|\/pay|sums/; const v = (await s.get('/login')).t, src = /<script type="module" src="([^"]+)"/.exec(v)[1]; is(src, V.js); const own = await s.get(src); is(own.s, 200); ok(!words.test(own.t), 'none of it is in the file of a visitor'); ok(own.h.get('cache-control').startsWith('public'))
  is((await s.get(s.o.meta.js)).s, 404, 'and the whole file is not there for him'); is((await s.get(s.o.meta.js, { cookie: 'hariri_s=x.1.y' })).s, 404); ok(!words.test(v) && !v.includes(s.o.meta.js), 'nor its name'); for (const p of ['/nope', '/pay/x', '/_a/nope.js']) { const r = await s.get(p); is(r.s, 404); ok(!words.test(r.t.replaceAll(p, '')) && !r.t.includes(s.o.meta.js), r.t) }
  const c = (await s.login('bob@x.co', 'password-bob-1')).c, all = await s.get(s.o.meta.js, { cookie: c }); is(all.s, 200); ok(/FALCON/.test(all.t) && /MERGER/.test(all.t) && /BOARD-ONLY/.test(all.t)); ok(all.h.get('cache-control').startsWith('private')); const pg = await s.get('/pay', { cookie: c }); is(pg.s, 200); ok(pg.t.includes(s.o.meta.js) && pg.t.includes('FALCON')); await s.close()
  // التخطيط ينرسم للزائر بس لو صفحة مفتوحة تستخدمه
  const b = await run(APP(undefined, seedU + pay + lay).replace('\npage /login', '\npage /login bare')); is(b.o.meta.visitor.layout, false); const no = await b.get('/nope'); is(no.s, 404); ok(!/Payroll|\/pay/.test(no.t), no.t); ok(!/Payroll/.test((await b.get(b.o.meta.visitor.js)).t)); await b.close()
  is(fine(APP(undefined, seedU).replace(/ {2}strict\n.*\n/, '')).meta.visitor, undefined, 'a program without strict has one file, as before')
})
await test('a program with every page closed gives a visitor no script at all', async () => {
  const s = await run(APP('').replace(/page \/login\n[^]*?\n\n/, '').replace(' else /login', '')), v = s.o.meta.visitor; is(v.js, '', 'nothing is open'); for (const [p, st] of [['/', 403], ['/nope', 404]]) { const r = await s.get(p); is(r.s, st, p); ok(!/<script[^>]*\ssrc=/.test(r.t) && !r.t.includes(s.o.meta.js) && !r.t.includes('Home'), r.t) } is((await s.get(s.o.meta.js)).s, 404); await s.close()
})
await test('limits are counted for each person, wherever they sit', async () => {
  const s = await run(APP(undefined, seedU + '\nserver fn ping() int needs me = 1\n').replace('h1 "Home"', 'h1 "Home"\n  button "p" -> print ping()'), { ...PROXY, serve: { ...PROXY.serve, limits: { change: 3 } } }), go = async (c, ip, k) => { const L = []; for (let i = 0; i < k; i++) L.push((await s.act('ping', [], '', X(ip, c))).s); return L.join(' ') }
  const [a, b] = [(await s.login('ann@x.co', 'password-ann-1', X('5.5.5.5'))).c, (await s.login('bob@x.co', 'password-bob-1', X('5.5.5.5'))).c]; is(await go(a, '5.5.5.5', 4), '200 200 200 429', 'her own three'); is(await go(b, '5.5.5.5', 3), '200 200 200', 'he sits behind the same address and has his own'); is(await go(b, '6.6.6.6', 1), '429', 'another address does not give him more'); await s.close()
})
await test('what a closed rule may look like, and what it may not', () => {
  const R = (w, fn = '') => APP(undefined, `${fn}\nstore Note\n  t text\n  hidden flag = no\n  read when ${w}\n`), F = '\nfn inside() flag = me != none\n', G = '\nfn outside() flag = me == none\n'
  for (const [w, f] of [['inside()', F], ['not outside()', G], ['not (me == none)'], ['not (me == none or hidden)'], ['inside() and not hidden', F], ['me.role == admin or inside()', F]]) fine(R(w, f)); for (const [w, f] of [['outside()', G], ['not inside()', F], ['me == none'], ['not (me == none and hidden)'], ['inside() or hidden', F], ['not (me != none)']]) refused(R(w, f), 'S025', 'read Note')
})
await test('plain http is for a server inside the network of the company, and only for requests', () => {
  const Q = (site, l) => APP(E('ask') + `\n    http "${l || site}"`, `\nserver fn ask() text needs everyone\n  return http.get("${site}/a").text\n`).replace('login("a", "b")', 'print ask()'), none = site => is(errs(make(Q(site)).o)[0]?.code, 'P062', site)
  for (const a of ['http://hr.internal:8080', 'http://payroll', 'http://10.2.3.4', 'http://192.168.1.9:81', 'http://172.20.0.1', 'http://localhost:3', 'https://api.x.example', 'https://my_host.example']) fine(Q(a)); for (const a of ['http://api.x.example', 'http://8.8.8.8', 'http://172.32.0.1', 'http://internal.evil.example', 'ftp://payroll']) none(a)
})
await test('a password is counted by its letters, not by the marks on them', async () => {
  const s = await run(APP(E('signup')).replace('login("a", "b")', 'signup({email: "a@x.co", password: "a long password"})')); const up = p => s.post('/_h/do', { l: 'en', auth: 'signup', a: { email: 'q' + ++seq + '@x.co', password: p } }); ok((await up('مُحَمَّدٌ')).s !== 200, 'five letters with their marks'); { const r = await up('كلمة سر طويلة جدا'); is(r.s, 200, r.t) }; await s.close()
})
await test('hariri strict writes the list, and the program compiles with it: every example', async () => {
  const { ready } = await import(u('src/cli/strict.js')), D = [['templates', 'examples']].flat().flatMap(b => fs.readdirSync(path.join(H, b)).map(d => path.join(H, b, d))).filter(d => fs.existsSync(path.join(d, 'main.hariri'))); let k = 0; for (const d of D) { const P = project(d), src = fs.readFileSync(P.entry, 'utf8').replaceAll('"password-', '"longer-password-'); if (!/^page /m.test(src) || !/^app /m.test(src)) continue; const r = ready(P), text = r.text; ok(/^  strict/m.test(text), d); if (/^  strict$/m.test(src)) { ok(r.same, 'the list of ' + d + ' is the truth'); k++; continue } const lines = src.split('\n'), i = lines.findIndex(l => /^app /.test(l)), next = [...lines.slice(0, i + 1), text.replace(/\n$/, ''), ...lines.slice(i + 1)].join('\n'), o = build(P, { over: { [P.entry]: next } }); ok(o.ok, `${d}\n${text}\n${told(o, next)}`); k++ } ok(k >= 10, String(k))
  const { dir } = make(APP('')), r = cli(['strict', dir]); is(r.status, 0, r.stderr); assert.match(r.stdout, /everyone page \/login/); const q = cli(['strict', make(APP()).dir]); assert.match(q.stdout, /everyone page \/login/); n += 2
})
await test('the production build of a strict program', async () => {
  const { dir } = make(APP(undefined, seedU)); is(cli(['build', dir, '--static']).status, 1); const b = cli(['build', dir]); is(b.status, 0, b.stdout + b.stderr); const st = path.join(dir, 'dist', 'start.js'), go = (a, env) => spawnSync(process.execPath, [st, ...a], { encoding: 'utf8', windowsHide: true, env: { ...process.env, PORT: '0', TRUST_PROXY: '', ...env }, timeout: 20000 }), no = go(['--local'], { HARIRI_AUDIT_KEY: '' }); is(no.status, 1); assert.match(no.stderr, /HARIRI_AUDIT_KEY/); const how = go([], { HARIRI_AUDIT_KEY: KEY }); is(how.status, 1); assert.match(how.stderr, /TRUST_PROXY=1/); assert.match(how.stderr, /--local/); is(cli(['build', dir, '--maps']).status, 1, 'the source does not go next to the app'); const J = JSON.parse(fs.readFileSync(path.join(dir, 'dist', 'app.json'), 'utf8')).meta; ok(J.visitor?.js && J.js !== J.visitor.js && J.shut.includes(J.js), 'two files'); const p = spawn(process.execPath, [st], { windowsHide: true, env: { ...process.env, PORT: '0', TRUST_PROXY: '1', HARIRI_AUDIT_KEY: KEY } }); let t = ''; p.stdout.on('data', d => t += d); p.stderr.on('data', d => t += d)
  try { const end = Date.now() + 20000; while (!/Running on \S+[^]*audit \S+/.test(t) && Date.now() < end) await new Promise(r => setTimeout(r, 50)); const url = /Running on (\S+)/.exec(t)?.[1]; ok(url, t); is((await fetch(url + '/login', { redirect: 'manual' })).status, 308); const r = await fetch(url + '/login', { headers: { 'x-forwarded-proto': 'https', 'x-forwarded-for': '1.1.1.1' } }); is(r.status, 200); const page = await r.text(), H2 = { 'x-forwarded-proto': 'https', 'x-forwarded-for': '1.1.1.1' }; ok(page.includes(J.visitor.js) && !page.includes(J.js), 'a visitor is given his own file'); is((await fetch(url + J.js, { headers: H2 })).status, 404); is((await fetch(url + J.visitor.js, { headers: H2 })).status, 200); ok(r.headers.get('strict-transport-security')); ok(!/https:(\s|;)/.test(r.headers.get('content-security-policy'))) } finally { p.kill(); await new Promise(r => p.once('exit', r)) } n++
})
LOG(`${bad ? 'FAIL' : 'PASS'} strict mode: ${n} checks${bad ? `, ${bad} failed` : ''}`); try { fs.rmSync(T, { recursive: true, force: true }) } catch {} process.exit(bad ? 1 : 0)
