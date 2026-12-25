// سجل التدقيق: خادم فعلي وملف قاعدة فعلي. نصفه يتأكد إن كل تغيير انكتب، ونصفه يتلاعب بالملف ويتأكد إنه انكشف
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { spawnSync, spawn } from 'node:child_process'
import { pathToFileURL, fileURLToPath } from 'node:url'
const H = process.env.HARIRI_TREE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), u = f => pathToFileURL(path.join(H, f)).href, CLI = path.join(H, 'bin', 'hariri.js')
const { project, build, load, externs } = await import(u('src/cli/project.js')), { serve, nodeHost } = await import(u('src/runtime/node.js')), { sqlite } = await import(u('src/runtime/sqlite.js')), { memdb } = await import(u('src/runtime/memdb.js')), { createApp } = await import(u('src/runtime/server.js')), { check } = await import(u('src/runtime/auditor.js')), { runTests } = await import(u('src/runtime/testing.js'))
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-audit-')), only = process.argv[2], LOG = console.log.bind(console), KEY = 'k'.repeat(20) + 'audit-key-for-tests-0123456789'; let n = 0, bad = 0, seq = 0
const is = (a, b, m) => { n++; assert.deepEqual(a, b, m) }, ok = (v, m) => { n++; assert.ok(v, m) }
const test = async (name, f) => { if (only && !name.includes(only)) return; const t = Date.now(); try { await Promise.race([f(), new Promise((_, no) => setTimeout(() => no(Error('took more than 60 s')), 60000).unref())]); LOG(`ok   ${name}  ${Date.now() - t} ms`) } catch (e) { bad++; LOG(`FAIL ${name}: ${String(e.stack).slice(0, 1200)}`) } }
const make = (src, files = {}, dir = path.join(T, 'p' + ++seq)) => { fs.mkdirSync(dir, { recursive: true }); for (const [f, b] of Object.entries({ 'main.hariri': src, ...files })) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), b) } const P = project(dir); return { P, dir, o: build(P, {}) } }
const codes = o => (o.diags || []).filter(d => d.sev === 'error').map(d => d.code), refused = (src, code, files) => { const { o } = make(src, files); assert.ok(!o.ok, `it compiled, wanted ${code}:\n${src}`); assert.ok(codes(o).includes(code), `wanted ${code}, got ${codes(o)}:\n${src}`); n++ }, fine = (src, files) => { const { o } = make(src, files); assert.ok(o.ok, `${JSON.stringify(o.diags?.filter(d => d.sev === 'error').map(d => [d.code, d.x]))}\n${src}`); n++; return o }
// مشروع في مجلد ثابت: نفس القاعدة تبقى بين تشغيلة وتشغيلة
const run = async (src, x = {}) => {
  const { P, dir, o } = make(src, x.files, x.dir); assert.ok(o.ok, JSON.stringify(o.diags?.filter(d => d.sev === 'error').map(d => [d.code, d.x, src.slice(d.s, d.e)]))); const log = [], file = path.join(dir, 'app.db'), db = sqlite(file), quiet = async f => { const L = console.log; console.log = (...a) => log.push(a.join(' ')); try { return await f() } finally { console.log = L } }
  const s = await quiet(async () => serve({ local: true, ...load(o, P), meta: o.meta, assets: o.assets, db, port: 0, uploadDir: path.join(dir, 'up'), secrets: () => 'S', ext: await externs(o, P.root), auditKey: KEY, log: e => log.push(String(e?.stack || e)), ...x.serve }))
  const post = (p, b, h = {}) => quiet(async () => { const r = await fetch(s.url + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hariri': '1', ...h }, body: Buffer.isBuffer(b) ? b : JSON.stringify(b) }), t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, t, j, c: r.headers.get('set-cookie')?.split(';')[0] } })
  const get = (p, h = {}) => quiet(async () => { const r = await fetch(s.url + p, { headers: h, redirect: 'manual' }); return { s: r.status, t: await r.text(), h: r.headers } }), acts = s.app.prog('en').actions
  return { ...s, o, db, dir, file, log, post, get, quiet, act: (f, a = [], c = '') => { ok(acts[f], 'no action ' + f); return post('/_h/do', { l: 'en', f, a }, c ? { cookie: c } : {}) }, login: async (e, p) => (await post('/_h/do', { l: 'en', auth: 'login', a: [e, p] })).c, entries: () => db.all('Audit'), last: () => db.all('Audit').at(-1), mut: (v, st, x, c = '') => { const m = Object.entries(s.app.prog('en').muts).find(([, m]) => m.v === v && m.st === st)?.[0]; ok(m, `no ${v} ${st} on a page`); return post('/_h/do', { l: 'en', m, ...x }, c ? { cookie: c } : {}) }, check: seal => check(file, { key: KEY, seal }) }
}
const good = (r, m) => { n++; assert.ok(r.ok, `${m || 'the log should be whole'}: ${JSON.stringify(r.bad?.slice(0, 5))}`); return r }, broken = (r, re, m) => { n++; assert.ok(!r.ok, `${m}: nothing was noticed`); assert.match(r.bad.map(b => b.text).join('\n'), re, m) }
const raw = (file, f) => { const d = new DatabaseSync(file); try { return f(d) } finally { d.close() } }, free = d => { for (const t of d.prepare("SELECT name FROM sqlite_master WHERE type='trigger'").all()) d.exec(`DROP TRIGGER "${t.name}"`) }
const copy = async (s, f) => { s.db.raw.exec('PRAGMA wal_checkpoint(TRUNCATE)'); const g = path.join(T, `c${++seq}.db`); fs.copyFileSync(s.file, g); raw(g, d => { free(d); f(d) }); return g }

const PAGE = '\npage /\n  title "T"\n  h1 "T"\n'
const APP = (x = '', audit = '  read when me.role == admin\n') => `app "Firm"

store User
  email email unique
  password password
  name text 1..60
  pin secret text = "0000"
  phone text = ""
  role member | admin = member
  boss User?
  login by email
  read when me
  read phone when it == me
  change name, phone when it == me
  change role when me.role == admin
  delete when me.role == admin

store Team
  title text
  read, create, change, delete when me

store Task
  title text 1..200
  team Team?
  owner User = me
  cost money = 0
  hours num = 0
  done flag = no
  due time?
  tags list text = []
  state open | blocked(why text) = open
  extra json = none
  read, create, change, delete when me
${x}
audit
${audit}
seed
  let a = add User {email: "admin@x.co", password: "password-1", name: "Admin", role: admin, pin: "pin-of-tests-4411", phone: "0501112222"}
  add User {email: "bob@x.co", password: "password-2", name: "Bob", pin: "pin-of-tests-4411", boss: a}
  add Team {title: "North"}
`
const FNS = `
fn newtask(title text) Task needs me = add Task {title: title}
fn rename(t Task, title text) needs me
  t.title = title

fn price(t Task, c money) needs me
  t.cost = c
  t.hours = 1.25
  t.done = yes
  t.tags = ["a", "b"]
  t.state = blocked("no money")
  t.extra = {a: [1, none, 3]}
  t.due = now

fn both(t Task) needs me
  t.title = "one"
  fail "stop"

fn caught(t Task) needs me
  t.hours = 3
  try
    t.title = "lost"
    fail "x"
  catch
    print "caught"

fn slow(t Task) needs me
  t.title = "first"
  wait(5ms)
  t.title = "second"
  fail "after both were saved"

trusted fn raise(u User, r User.role) needs me.role == admin
  u.role = r

trusted fn repin(u User, p text) needs me.role == admin
  u.pin = p

trusted fn pass(p password) needs me
  me.password = p

fn dropteam(t Team) needs me
  delete t

fn droptask(t Task) needs me
  delete t

api POST /api/task(title text)
  if me
    add Task {title: title}
  return "ok"

page /
  title "T"
  var e = ""
  h1 "T"
  for t in Task by title
    text t.title
    button "1" -> rename(t, "x")
    button "2" -> price(t, money(5))
    button "3" -> both(t)
    button "4" -> caught(t)
    button "5" -> slow(t)
    button "6" -> droptask(t)
    button "7" -> delete t
    field t.title "Title"
  for t in Team
    button "8" -> dropteam(t)
  for u in User
    button "9" -> raise(u, admin)
    button "10" -> repin(u, "9")
  button "11" -> newtask("x")
  button "12" -> pass("password-3")
  form
    field e "Email"
    button "in"
    on submit
      login(e, "p")
  button "out" -> logout()

page /log needs me.role == admin else /
  title "Log"
  h1 "Log"
  for a in Audit by n desc limit 50
    text "{a.n} {a.who} {a.verb} {a.store}"
    for c in a.changes
      text "[{c.field}] {c.before ?? "-"} > {c.after ?? "-"}"

page /peek
  title "Peek"
  h1 "Peek"
  for a in Audit limit 50
    text "peek {a.verb}"
`
const by = (e, f) => e.changes.find(c => c.field === f), pair = (e, f) => { const c = by(e, f); return c && [c.before, c.after] }, plain = e => ({ who: e.who, via: e.via, verb: e.verb, store: e.store })

// ─── ما يترجم ───
await test('the log is only read: no code can write to it, whoever runs it', () => {
  fine(APP() + PAGE)
  for (const w of ['add Audit {n: 1}', 'for a in Audit\n    delete a', 'for a in Audit\n    a.who = "x"', 'for a in Audit\n    a.changes.add({field: "x", hidden: no})']) { for (const h of ['fn f() needs me', 'trusted fn f() needs me', 'every 1h', 'api POST /api/x']) refused(APP() + `\n${h}\n  ${w}\n${PAGE}${h.includes('fn') ? '  button "x" -> f()\n' : ''}`, 'S026') }
  refused(APP() + '\ntest "x"\n  for a in Audit\n    delete a\n' + PAGE, 'S026'); refused(APP() + PAGE + '  for a in Audit\n    button "x" -> delete a\n', 'S026')
  refused(APP('', '  read everyone\n') + PAGE, 'S026'); refused(APP('', '  change when me\n') + PAGE, 'P063'); refused(APP('', '  read who when me\n') + PAGE, 'P063')
})
await test('names in skip and show have to exist, and a password can never be shown', () => {
  refused(APP('', '  skip Nope\n') + PAGE, 'N018'); refused(APP('', '  skip Task.nope\n') + PAGE, 'N004'); refused(APP('', '  show Task.nope\n') + PAGE, 'N004'); refused(APP('', '  show User.password\n') + PAGE, 'S001'); refused(APP('', '  show User.pin\n') + PAGE, 'S001'); refused(APP('', '  show Task\n') + PAGE, 'P063'); refused(APP('', '  skip Audit\n') + PAGE, 'N018')
  fine(APP('', '  skip Task, User.name\n  show User.phone\n') + PAGE); refused(APP() + 'audit\n' + PAGE, 'N002'); refused(APP('\nstore Audit\n  x text\n') + PAGE, 'N001')
})
await test('a program from before that uses these words as names means the same', () => {
  fine('store Audit\n  strict flag = no\n  skip int = 0\n  show text = ""\n  audit text = ""\n  read, create everyone\n\nfn audit(strict flag, show text) text = "{strict} {show}"\n\npage /\n  title "T"\n  h1 audit(yes, "a")\n  for a in Audit\n    text "{a.strict} {a.skip} {a.show} {a.audit}"\n')
})
await test('without a read rule nobody sees the log inside the app', () => { refused(APP('', '  skip Team\n') + PAGE + '  for a in Audit\n    text a.who\n', 'S003') })

// ─── كل تغيير ينكتب ───
await test('who, when, from where, and what it was: every way a program can change data', async () => {
  const s = await run(APP() + FNS), t0 = Date.now(), E = s.entries(); is(E.filter(e => e.verb === 'begin').map(e => e.store).sort(), ['Task', 'Team', 'User'], 'each store starts with a mark'); const seeds = E.filter(e => e.via === 'seed'); is(seeds.map(e => [e.verb, e.store, e.who]), [['create', 'User', ''], ['create', 'User', ''], ['create', 'Team', '']]); is(pair(seeds[0], 'email'), [null, 'admin@x.co'])
  const bobId = s.db.find1('User', 'email', 'bob@x.co').id, bob = await s.login('bob@x.co', 'password-2'); let e = s.last(); is(plain(e), { who: 'bob@x.co', via: 'page', verb: 'login', store: 'User' }); is(e.person, bobId); is(e.row, bobId); ok(e.ip.includes('127.0.0.1')); ok(e.at >= t0 - 1000 && e.at <= Date.now())
  is((await s.post('/_h/do', { l: 'en', auth: 'login', a: ['bob@x.co', 'not-his-password'] })).s, 401); e = s.last(); is(plain(e), { who: 'bob@x.co', via: 'page', verb: 'failed', store: 'User' })
  is((await s.post('/_h/do', { l: 'en', auth: 'login', a: ['my-secret-password-typed-in-the-wrong-box', 'x'] })).s, 401); e = s.last(); is([e.verb, e.who, e.person, e.row], ['failed', '', '', '']); ok(!JSON.stringify(s.entries()).includes('wrong-box'), 'a word that is not an account is not kept')
  const r = await s.act('newtask', ['Write'], bob); is(r.s, 200, r.t); e = s.last(); const id = e.row; is(plain(e), { who: 'bob@x.co', via: 'newtask', verb: 'create', store: 'Task' }); is([pair(e, 'title'), pair(e, 'owner'), pair(e, 'done'), pair(e, 'cost'), pair(e, 'due')], [[null, 'Write'], [null, bobId], [null, 'no'], [null, '0.00'], undefined])
  is((await s.act('price', [{ id }, 1250], bob)).s, 200); const P = s.entries().slice(-7); is(P.map(x => x.changes.length), [1, 1, 1, 1, 1, 1, 1]); is(P.map(x => x.changes[0].field), ['cost', 'hours', 'done', 'tags', 'state', 'extra', 'due']); is(pair(P[0], 'cost'), ['0.00', '12.50']); is(pair(P[1], 'hours'), ['0', '1.25']); is(pair(P[2], 'done'), ['no', 'yes']); is(pair(P[3], 'tags'), ['[]', '["a","b"]']); is(pair(P[4], 'state'), ['open', '{"$":"blocked","why":"no money"}']); is(pair(P[5], 'extra')[1], '{"a":[1,null,3]}'); ok(/^\d{4}-\d\d-\d\dT.*Z$/.test(pair(P[6], 'due')[1]))
  is((await s.mut('change', 'Task', { id, v: { title: 'By hand' } }, bob)).s, 200); e = s.last(); is([plain(e), pair(e, 'title')], [{ who: 'bob@x.co', via: 'page', verb: 'change', store: 'Task' }, ['Write', 'By hand']])
  let c = s.entries().length; is((await s.mut('change', 'Task', { id, v: { title: 'By hand' } }, bob)).s, 200); is(s.entries().length, c, 'a save that changes nothing adds nothing')
  is((await s.post('/api/task', { title: 'From api' }, { cookie: bob })).s, 200); e = s.last(); is([e.via, e.who, e.verb], ['POST /api/task', 'bob@x.co', 'create'])
  const admin = await s.login('admin@x.co', 'password-1'); is((await s.act('raise', [{ id: bobId }, 'admin'], admin)).s, 200); e = s.last(); is([e.who, e.via, e.row, pair(e, 'role')], ['admin@x.co', 'raise', bobId, ['member', 'admin']], 'trusted code still says who asked')
  c = s.entries().length; is((await s.act('both', [{ id }], bob)).s, 400); is(s.entries().length, c, 'undone together with the change'); is((await s.act('caught', [{ id }], bob)).s, 200); is(s.entries().slice(c).map(x => x.changes[0].field), ['hours'], 'what a try undid is not in the log')
  c = s.entries().length; is((await s.act('slow', [{ id }], bob)).s, 400); is(s.entries().slice(c).map(x => x.changes[0].after), ['first', 'second'], 'a function that waits saves as it goes, and so does its log'); is(s.db.get('Task', id).title, 'second')
  is((await s.mut('delete', 'Task', { id }, bob)).s, 200); e = s.last(); is([e.verb, e.row, pair(e, 'title'), pair(e, 'cost')], ['delete', id, ['second', null], ['12.50', null]], 'a deleted row can be read back from the log')
  is((await s.post('/_h/do', { l: 'en', auth: 'logout', a: [] }, { cookie: bob })).s, 200); e = s.last(); is([e.verb, e.who, e.person], ['logout', 'bob@x.co', bobId]); is(s.entries().map(x => x.n), s.entries().map((_, i) => i + 1), 'numbered without a gap'); good(s.check()); await s.close(); good(s.check(), 'after the server stopped')
})
await test('a job, a sign-up, and rows changed because another was deleted', async () => {
  const s = await run(APP(`\nstore Beat\n  at time = now\n  read when me\n`) + `\nevery 1s\n  add Beat {}\n\nfn enter(e email) needs everyone\n  signup({email: e, password: "password-9", name: "New"})\n` + FNS.replace('  button "out"', '  button "en" -> enter("n@x.co")\n  button "out"')); let r = await s.act('enter', ['new@x.co']); is(r.s, 200, r.t); const [a, b] = s.entries().filter(e => e.via === 'enter'); is([a.verb, a.who, pair(a, 'email')], ['create', '', [null, 'new@x.co']]); is([b.verb, b.who], ['login', 'new@x.co'])
  const c = r.c; for (const t of ['a', 'b']) await s.act('newtask', [t], c); const T1 = s.db.all('Task'), team = s.db.all('Team')[0]; for (const t of T1) s.db.raw.prepare('SELECT 1').get(), is((await s.quiet(async () => { const x = new s.app.Ctx({ me: s.db.find1('User', 'email', 'new@x.co') }); s.app.$db.set(x, 'Task', t, { team: { id: team.id } }) })), undefined)
  const k = s.entries().length; r = await s.act('dropteam', [{ id: team.id }], c); is(r.s, 200, r.t); const D = s.entries().slice(k).filter(e => e.via === 'dropteam'); is(D.map(e => [e.verb, e.store]), [['change', 'Task'], ['change', 'Task'], ['delete', 'Team']]); is(D[0].changes.map(x => [x.field, x.before, x.after]), [['team', team.id, null]]); is(D.slice(0, 2).map(x => x.row).sort(), T1.map(t => t.id).sort()); ok(D.every(e => e.who === 'new@x.co'))
  const end = Date.now() + 8000; while (!s.entries().some(e => e.store === 'Beat' && e.verb === 'create') && Date.now() < end) await new Promise(r => setTimeout(r, 100)); const j = s.entries().find(e => e.store === 'Beat' && e.verb === 'create'); is([j.via, j.who, j.ip], ['every', '', '']); good(s.check()); await s.close()
})
await test('deleting a person keeps their name in the log', async () => {
  const s = await run(APP() + `\nfn fire(u User) needs me.role == admin\n  delete u\n` + FNS.replace('    button "9"', '    button "f" -> fire(u)\n    button "9"')), bob = await s.login('bob@x.co', 'password-2'), id = s.last().person, admin = await s.login('admin@x.co', 'password-1'); const r = await s.act('fire', [{ id }], admin); is(r.s, 200, r.t); is(s.db.get('User', id), null); const e = s.entries().find(e => e.verb === 'login' && e.person === id); is(e.who, 'bob@x.co'); is((await s.act('newtask', ['x'], bob)).s, 401); good(s.check()); await s.close()
})

// ─── الأسرار ───
await test('a secret, a password and a field with its own read rule are never written', async () => {
  const s = await run(APP() + FNS), bob = await s.login('bob@x.co', 'password-2'), admin = await s.login('admin@x.co', 'password-1'), id = s.db.find1('User', 'email', 'bob@x.co').id; await s.act('pass', ['password-changed'], bob); await s.act('repin', [{ id }, 'pin-of-tests-7788'], admin); const all = JSON.stringify(s.entries()); for (const w of ['pin-of-tests-4411', 'pin-of-tests-7788', '0501112222', 'password-1', 'password-2', 'password-changed', 's$32768']) ok(!all.includes(w), w)
  const E = s.entries(), [a, b] = E.filter(e => e.via === 'seed' && e.store === 'User'); for (const f of ['pin', 'password', 'phone']) { ok(by(a, f).hidden, f); ok(/^#[0-9a-f]{32}$/.test(by(a, f).after), f) } ok(!by(a, 'email').hidden); assert.notEqual(by(a, 'pin').after, by(b, 'pin').after, 'the same pin of two people leaves two marks'); n++
  const sha = async t => Buffer.from(await crypto.subtle.digest('SHA-256', Buffer.from(t))).toString('hex'); for (const t of ['pin-of-tests-4411', `User${a.row}pinpin-of-tests-4411`]) ok(!by(a, 'pin').after.includes((await sha(t)).slice(0, 32)), 'the mark cannot be guessed without the key')
  const p = E.find(e => e.via === 'pass'); is([p.changes.length, p.changes[0].field, p.changes[0].hidden], [1, 'password', true]); const q = E.find(e => e.via === 'repin'); ok(by(q, 'pin').hidden && by(q, 'pin').before !== by(q, 'pin').after); good(s.check()); const f = await copy(s, () => {}); ok(!fs.readFileSync(f).includes('"after":"pin-of-tests-7788"')); await s.close()
  const o = await run(APP('', '  show User.phone\n  read when me\n') + FNS); is(pair(o.entries().find(e => e.via === 'seed'), 'phone'), [null, '0501112222'], 'show opens a field on purpose'); good(o.check()); await o.close()
})
await test('skip leaves out a store or a field, and the check knows', async () => {
  const s = await run(APP('', '  skip Task, User.name\n') + FNS.replace(/page \/log[^]*$/, '')), bob = await s.login('bob@x.co', 'password-2'); is((await s.act('newtask', ['quiet'], bob)).s, 200); ok(!s.entries().some(e => e.store === 'Task')); ok(!s.entries().some(e => by(e, 'name'))); good(s.check()); await s.close()
})
await test('reading the log follows its rule, live as well', async () => {
  const s = await run(APP() + FNS), bob = await s.login('bob@x.co', 'password-2'), admin = await s.login('admin@x.co', 'password-1'); const a = await s.get('/log', { cookie: admin }); is(a.s, 200); ok(a.t.includes('bob@x.co login User'), a.t.slice(-600)); ok(a.t.includes('[email]')); is((await s.get('/log', { cookie: bob })).s, 302); for (const [c, w] of [['', no => no], [bob, no => no]]) { const t = (await s.get('/peek', c ? { cookie: c } : {})).t; ok(!t.includes('peek begin') && !t.includes('peek login'), 'closed to ' + (c ? 'a member' : 'a visitor')) } ok((await s.get('/peek', { cookie: admin })).t.includes('peek login'))
  const Q = Object.entries(s.app.prog('en').queries).filter(([, q]) => q.s.includes('Audit')).map(([k]) => k); ok(Q.length); for (const q of Q) { const r = await s.post('/_h/q', { q: [[q, []]] }, { cookie: bob }); is(r.j.q[0][0], [], 'asked straight from the server') }
  const got = []; const ac = new AbortController(), res = await fetch(s.url + '/_h/live?l=en', { headers: { cookie: admin }, signal: ac.signal }), rd = res.body.getReader(), dec = new TextDecoder(); const first = dec.decode((await rd.read()).value), k = /data: (\S+)/.exec(first)[1]; (async () => { try { for (;;) { const x = await rd.read(); if (x.done) break; got.push(dec.decode(x.value)) } } catch {} })(); await s.post('/_h/q', { c: k, q: [[Q[0], []]] }, { cookie: admin }); await s.act('newtask', ['alive'], bob); const end = Date.now() + 4000; while (!got.join('').includes('alive') && !got.join('').includes('"create"') && Date.now() < end) await new Promise(r => setTimeout(r, 30)); ok(/create/.test(got.join('')), 'an open page shows the new entry'); ac.abort(); await s.close()
})
await test('a file only the log still mentions is removed', async () => {
  const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.alloc(60)]), s = await run(APP(`\nstore Pic\n  img image\n  read, create, delete when me\n`) + `\nfn drop(p Pic) needs me\n  delete p\n` + FNS.replace('  for t in Team', '  for p in Pic\n    image p.img alt "x"\n    button "d" -> drop(p)\n    button "a" -> add Pic {img: p.img}\n  for t in Team')), bob = await s.login('bob@x.co', 'password-2'), f = (await s.post('/_h/up', PNG, { cookie: bob, 'x-name': 'a.png' })).j; ok(f.url); is((await s.mut('create', 'Pic', { v: { img: f } }, bob)).s, 200); const id = s.last().row; ok(JSON.stringify(s.last().changes).includes(f.url)); await s.act('drop', [{ id }], bob); await s.tidy(-5000); is(fs.readdirSync(path.join(s.dir, 'up')), []); await s.close()
})

// ─── السجل يطابق البيانات بعد تاريخ عادي ───
await test('an ordinary life raises no false alarm: restart, new fields, removed fields, changed types', async () => {
  const dir = path.join(T, 'life'), S = (f, a = '') => `app "L"\n\nstore User\n  email email unique\n  password password\n  login by email\n  read when me\n\nstore Item\n${f}  read, create, change, delete when me\n\naudit\n${a}  read when me\n\nseed\n  add User {email: "a@x.co", password: "password-1"}\n\nfn mk(t text) needs me\n  add Item {title: t}\n\nfn up(i Item, t text) needs me\n  i.title = t\n\npage /\n  title "T"\n  h1 "T"\n  button "a" -> mk("x")\n  button "in" -> login("a@x.co", "p")\n  for i in Item\n    button "b" -> up(i, "y")\n`
  const step = async (src, x = '') => { const s = await run(src, { dir }), c = await s.login('a@x.co', 'password-1'); const m = await s.act('mk', ['row ' + seq++ + x], c); is(m.s, 200, m.t + s.log.join('\n')); const L = s.db.all('Item'); await s.act('up', [{ id: L[0].id }, 'changed ' + seq++], c); good(s.check(), 'running'); const r = s.entries(); await s.close(); good(s.check(), 'stopped'); return r }
  await step(S('  title text\n  gone int = 4\n')); let E = await step(S('  title text\n  gone int = 4\n')); is(E.filter(e => e.verb === 'begin').length, 2, 'a plain restart adds no mark')
  E = await step(S('  title text\n  gone int = 4\n  extra int = 7\n  when time = now\n')); is(E.filter(e => e.verb === 'begin').length, 3); is(E.filter(e => e.verb === 'begin').at(-1).changes.filter(c => c.field === 'matched').map(c => c.after), ['yes'])
  await step(S('  title text\n  extra int = 7\n')); await step(S('  title text\n  extra num = 7\n')); await step(S('  title text\n  extra num = 7\n  state a | b = a\n')); await step(S('  title text\n  extra num = 7\n  state a | b | c(n int) = a\n')); await step(S('  title text\n  extra num = 7\n  state a | b | c(n int) = a\n', '  skip Item.extra\n')); await step(S('  title text\n  extra num = 7\n  state a | b | c(n int) = a\n'))
  E = await step(S('  title text\n', '  skip User\n')); ok(E.some(e => e.verb === 'end' && e.store === 'User')); E = await step(S('  title text\n')); is(E.filter(e => e.store === 'User' && ['begin', 'end'].includes(e.verb)).map(e => e.verb), ['begin', 'end', 'begin'])
})
await test('turned on over rows that were already there', async () => {
  const dir = path.join(T, 'late'), A = 'app "L"\n\nstore Note\n  body text\n  at time = now\n  read, create everyone\n\nseed\n  for i in 1..50\n    add Note {body: "n{i}"}\n', s0 = await run(A + PAGE, { dir }); await s0.close(); const s = await run(A + 'audit\n' + PAGE, { dir }); is(s.entries().map(e => [e.verb, e.store, pair(e, 'rows')?.[1]]), [['begin', 'Note', '50']]); good(s.check()); await s.close(); const id = raw(s.file, d => { const r = d.prepare('SELECT id FROM Note LIMIT 1').get().id; d.prepare('UPDATE Note SET body=? WHERE id=?').run('edited', r); return r }); broken(s.check(), /Note/, 'an old row edited behind the app'); ok(id)
  const t = await run(A + 'audit\n' + PAGE, { dir }); broken(t.check(), /Note/, 'and a restart does not hide it'); await t.close(); const v = await run(A.replace('  at time', '  n int = 1\n  at time') + 'audit\n' + PAGE, { dir }); is(pair(v.entries().filter(e => e.verb === 'begin').at(-1), 'matched')[1], 'no'); broken(v.check(), /Note/, 'not even a new shape for the store'); await v.close()
})
await test('letters, numbers and shapes that databases store in their own way', async () => {
  const s = await run(APP() + FNS), bob = s.db.find1('User', 'email', 'bob@x.co'), c = () => new s.app.Ctx({ me: bob, via: 'x' }); const V = ['\ud800 half', 'سلام\u0640 😀', '"\\\n\t', '#0123456789abcdef0123456789abcdef', ' '.repeat(3) + 'x']; for (const title of V) s.app.$db.add(c(), 'Task', { title }); for (const hours of [-0, 0.1 + 0.2, 1e21, 5e-324, 1e15 + 0.5, -7]) s.app.$db.add(c(), 'Task', { title: 'n', hours }); for (const cost of [9007199254740991, -9007199254740991, 9007199254740990, -1, 99, 100]) s.app.$db.add(c(), 'Task', { title: 'n', cost }); for (const due of [0.5, -1, 8.64e15, 9e15]) s.app.$db.add(c(), 'Task', { title: 'n', due }); for (const extra of [null, 0, false, '', '\udfff', { 2: 1, 1: 2, b: { '#': 'x' } }, [[]], '#abc']) s.app.$db.add(c(), 'Task', { title: 'n', extra })
  is(s.entries().filter(e => e.via === 'x' && e.changes.some(q => q.field === 'cost')).slice(-14, -8).length, 6); is(s.db.all('Audit').filter(e => pair(e, 'cost')?.[1]?.includes('9007')).map(e => pair(e, 'cost')[1]), ['90071992547409.91', '-90071992547409.91', '90071992547409.90']); good(s.check()); const t = s.db.all('Task')[0]; s.app.$db.set(c(), 'Task', t, { title: '\ud800 half' }); good(s.check()); await s.close()
})

// ─── التلاعب ───
const filled = async () => { const s = await run(APP() + FNS), bob = await s.login('bob@x.co', 'password-2'); for (let i = 0; i < 6; i++) await s.act('newtask', ['task ' + i], bob); const L = s.db.all('Task'); await s.act('price', [{ id: L[0].id }, 700], bob); await s.act('rename', [{ id: L[1].id }, 'renamed'], bob); await s.act('droptask', [{ id: L[5].id }], bob); good(s.check()); return { s, L, bob } }
await test('a change made to the data behind the app is found, and named', async () => {
  const { s, L } = await filled(), id = L[0].id, at = async (sql, re, m, ...a) => { const f = await copy(s, d => { is(d.prepare(sql).run(...a).changes, 1, sql) }); const r = check(f, { key: KEY }); broken(r, re, m); return r }
  let r = await at('UPDATE Task SET cost=1 WHERE id=?', /Task.*cost/, 'a changed amount', id); is([r.bad.length, r.bad[0].row, r.bad[0].field, r.bad[0].store], [1, id, 'cost', 'Task']); r = await at('UPDATE Task SET title=\'x\' WHERE id=?', /title/, 'a row that was only created', L[2].id); is(r.bad[0].row, L[2].id)
  await at("UPDATE User SET role='admin' WHERE email='bob@x.co'", /User.*role/, 'a member made admin'); await at("UPDATE User SET password=(SELECT password FROM User WHERE email='bob@x.co') WHERE email='admin@x.co'", /password/, 'a copied password hash'); await at("UPDATE User SET pin='1' WHERE email='bob@x.co'", /pin/, 'a changed secret'); await at('DELETE FROM Task WHERE id=?', new RegExp(id), 'a deleted row', id); await at('INSERT INTO Team("id","title") VALUES(?,?)', /Team/, 'an added row', 'zzz', 'Ghost')
  await at('UPDATE Task SET hours=1.26 WHERE id=?', /hours/, 'the smallest number', id); await at('UPDATE Task SET tags=\'["a"]\' WHERE id=?', /tags/, 'inside a list', id); await at("UPDATE Task SET extra='{bad' WHERE id=?", /extra/, 'broken json', id); await at('UPDATE Task SET due=due+1 WHERE id=?', /due/, 'one millisecond', id); const f = await copy(s, d => d.exec('DROP TABLE Team')); broken(check(f, { key: KEY }), /Team/, 'a whole table'); await s.close()
})
await test('a table built again without its types, or a trigger left in the file, is found', async () => {
  const { s, L } = await filled(), id = L[0].id, loose = (d, st, f) => { const C = d.prepare(`PRAGMA table_info("${st}")`).all().map(c => c.name).filter(c => c !== '_n'); d.exec(`CREATE TABLE x_(_n INTEGER PRIMARY KEY AUTOINCREMENT,${C.map(c => `"${c}"`).join(',')});INSERT INTO x_ SELECT _n,${C.map(c => `"${c}"`).join(',')} FROM "${st}";DROP TABLE "${st}";ALTER TABLE x_ RENAME TO "${st}"`); if (f) is(d.prepare(f).run(id).changes, 1, f) }
  broken(check(await copy(s, d => loose(d, 'Task')), { key: KEY }), /Task.*another way/, 'a table without types, even with the same values'); const row = s.db.get('Task', id), money = (row.cost / 100).toFixed(2), time = new Date(row.due).toISOString()
  for (const [f, v] of [['cost', `'${money}'`], ['hours', `'${row.hours}'`], ['due', `'${time}'`], ['title', "CAST(title AS BLOB)"]]) broken(check(await copy(s, d => loose(d, 'Task', `UPDATE Task SET ${f}=${v} WHERE id=?`)), { key: KEY }), new RegExp(f), `${f} kept as another kind of value`)
  for (const sql of ['CREATE TRIGGER t1 AFTER UPDATE ON Task BEGIN UPDATE User SET role=\'admin\'; END', 'CREATE TRIGGER "Audit_no_change" BEFORE UPDATE ON "Audit" BEGIN SELECT 1; END']) broken(check(await copy(s, d => d.exec(sql)), { key: KEY }), /trigger/, sql); const g = path.join(T, `c${++seq}.db`); s.db.raw.exec('PRAGMA wal_checkpoint(TRUNCATE)'); fs.copyFileSync(s.file, g); is(raw(g, d => d.prepare("SELECT count(*) c FROM sqlite_master WHERE type='trigger'").get().c), 3); good(check(g, { key: KEY }), 'the three of the app itself'); await s.close()
})
await test('a database that answers the app with something else than what is checked is found', async () => {
  const { s, L } = await filled(), bob = s.db.find1('User', 'email', 'bob@x.co').id, ann = s.db.find1('User', 'email', 'admin@x.co').id, sql = (d, t) => d.prepare('SELECT sql FROM sqlite_master WHERE name=?').get(t).sql, cols = (d, t) => d.prepare('SELECT name FROM pragma_table_info(?)').all(t).map(r => `"${r.name}"`), again = (st, f) => d => { const c = cols(d, st), was = sql(d, st), now = f(was); assert.notEqual(now, was, 'the edit changed nothing'); d.exec(`ALTER TABLE "${st}" RENAME TO x_;${now};INSERT INTO "${st}"(${c}) SELECT ${c} FROM x_;DROP TABLE x_`) }, open = (f, g) => { const d = new DatabaseSync(f, { defensive: false }); try { free(d); g(d) } finally { d.close() } }, at = async (f, re, m) => { s.db.raw.exec('PRAGMA wal_checkpoint(TRUNCATE)'); const g = path.join(T, `c${++seq}.db`); fs.copyFileSync(s.file, g); open(g, f); broken(check(g, { key: KEY }), re, m) }
  await at(d => { again('User', q => q.replace('"id" TEXT NOT NULL UNIQUE', '"id" TEXT NOT NULL'))(d); const c = cols(d, 'User').slice(1); d.exec(`INSERT INTO "User" SELECT -5,${c.map(n => n === '"role"' ? "'admin'" : n === '"email"' ? "'zz@x.co'" : n)} FROM "User" WHERE id='${bob}'`) }, new RegExp(`User ${bob}: two rows`), 'one id, two rows')
  await at(d => { const c = cols(d, 'User'); d.exec(`ALTER TABLE "User" RENAME TO x_;CREATE VIEW "User" AS SELECT ${c.map(n => n === '"role"' ? `CASE WHEN (SELECT foreign_keys FROM pragma_foreign_keys)=0 AND id='${bob}' THEN 'admin' ELSE role END AS "role"` : n)} FROM x_`) }, /User.*another way/, 'a view in place of the table')
  for (const [f, m] of [[q => q.replace(/"title" TEXT/, '"title" TEXT COLLATE NOCASE'), 'letters that no longer matter'], [q => q.replace(/"title" TEXT/, "\"title\" TEXT DEFAULT 'x'"), 'a value of its own'], [q => q.replace(/ STRICT$/, ''), 'no types'], [q => q.replace(/\) STRICT$/, ',CHECK(1)) STRICT'), 'one more rule'], [q => q.replace('NOT NULL UNIQUE', 'NOT NULL ON CONFLICT REPLACE UNIQUE'), 'a rule that replaces']]) await at(again('Task', f), /Task.*another way/, m)
  await at(d => { d.exec("CREATE TRIGGER t1 AFTER INSERT ON Task BEGIN UPDATE Task SET cost=1 WHERE id=NEW.id; END;PRAGMA writable_schema=ON;UPDATE sqlite_master SET type='Trigger' WHERE name='t1';PRAGMA writable_schema=RESET") }, /t1/, 'a trigger under another name')
  await at(d => { const c = cols(d, 'User').slice(1), i = d.prepare("SELECT name, rootpage r FROM sqlite_master WHERE type='index' AND tbl_name='User' AND sql IS NULL").get(); d.exec(sql(d, 'User').replace('CREATE TABLE "User"', 'CREATE TABLE z_')); d.exec(`INSERT INTO z_ SELECT (SELECT _n FROM User WHERE id=CASE u.id WHEN '${bob}' THEN '${ann}' ELSE '${bob}' END),${c} FROM "User" u WHERE id IN ('${bob}','${ann}')`); const z = d.prepare("SELECT rootpage r FROM sqlite_master WHERE type='index' AND tbl_name='z_' AND sql IS NULL").get().r; d.exec('PRAGMA writable_schema=ON'); d.prepare('UPDATE sqlite_master SET rootpage=? WHERE name=?').run(z, i.name); d.prepare("UPDATE sqlite_master SET rootpage=? WHERE type='index' AND tbl_name='z_' AND sql IS NULL").run(i.r); d.exec('PRAGMA writable_schema=RESET') }, /not whole/, 'an index that leads to another row')
  await at(again('User', q => q.replace('"id" TEXT NOT NULL UNIQUE', '"id" TEXT NOT NULL')), /User.*another way/, 'an id that may come twice'); await at(again('Task', q => q.replace(') STRICT', ',extra2 TEXT COLLATE NOCASE) STRICT')), /Task.*another way/, 'an extra column with a rule of its own'); await at(d => d.exec("CREATE VIEW v1 AS SELECT 1;PRAGMA writable_schema=ON;UPDATE sqlite_master SET name='v2' WHERE name='v1';PRAGMA writable_schema=RESET"), /not whole/, 'a file that SQLite will not open'); ok(L.length); await s.close()
  // حياة عادية: أشكال حقول كثيرة، ومخزن تغيّر شكله، وجداول زيادة ما تخص التطبيق
  const dir = path.join(T, 'p' + ++seq), Z = x => `app "Z"\n\nstore User\n  email email unique\n  password password\n  login by email\n  read when me\n\nstore Trigger\n  a int 1..5 = 1\n  b num -2.5..1000000 = 0\n  c text 2..9 = "ab"\n  d text? \n  e list text = []\n  f flag = no\n  g red | blue(why text) = red\n  h one | two = one\n  i time?\n  k User?\n  l money within 0..99 = 1\n${x}  read when me\n\naudit\n  read when me\n\nseed\n  add Trigger {}\n${PAGE}`.replace('money within', 'money').replace('text? \n', 'text?\n')
  let z = await run(Z(''), { dir }); good(z.check(), 'every sort of field'); z.db.raw.exec('CREATE TABLE notes(a);CREATE VIEW v AS SELECT * FROM notes;ANALYZE'); good(z.check(), 'tables of somebody else'); z.db.raw.exec(`ALTER TABLE Trigger ADD COLUMN note TEXT;ALTER TABLE Trigger ADD "my note" int NOT NULL DEFAULT -1;ALTER TABLE Trigger ADD COLUMN why text default 'it''s, (x)'`); good(z.check(), 'columns that the app does not read'); await z.close(); z = await run(Z('  m text 1..60 = "it\'s"\n'), { dir }); good(z.check(), 'after a new shape'); await z.close()
})
await test('a change made to the log itself is found, and named', async () => {
  const { s, bob } = await filled(), N = s.entries().length, x = s.entries().find(e => e.via === 'price').n, at = async (f, re, m) => broken(check(await copy(s, f), { key: KEY }), re, m), one = (d, q, ...a) => is(d.prepare(q).run(...a).changes, 1, q), re = new RegExp(`\\b${x}\\b`)
  for (const [c, v] of [['who', 'someone@x.co'], ['person', 'p'], ['at', 5], ['ip', '1.1.1.1'], ['via', 'v'], ['verb', 'login'], ['store', 'Team'], ['row', 'r'], ['changes', '[]'], ['seal', 'f'.repeat(64)], ['id', 'other']]) await at(d => one(d, `UPDATE Audit SET "${c}"=? WHERE n=?`, v, x), re, c)
  await at(d => one(d, 'DELETE FROM Audit WHERE n=?', x), re, 'an entry taken out'); await at(d => { one(d, 'DELETE FROM Audit WHERE n=?', x); d.exec(`UPDATE Audit SET n=-n WHERE n>${x}`); d.exec('UPDATE Audit SET n=-n-1, id=CAST(-n-1 AS TEXT) WHERE n<0') }, re, 'taken out and numbered again'); await at(d => { const a = d.prepare('SELECT * FROM Audit WHERE n=?').get(x), b = d.prepare('SELECT * FROM Audit WHERE n=?').get(x + 1); for (const [r, o] of [[a, b], [b, a]]) d.prepare('UPDATE Audit SET who=?,person=?,at=?,ip=?,via=?,verb=?,store=?,row=?,changes=?,seal=? WHERE n=?').run(o.who, o.person, o.at, o.ip, o.via, o.verb, o.store, o.row, o.changes, o.seal, r.n) }, re, 'two entries swapped')
  await at(d => { d.prepare('INSERT INTO Audit("id",n,at,who,person,ip,via,verb,store,row,changes,seal) SELECT ?,?,at,who,person,ip,via,verb,store,row,changes,seal FROM Audit WHERE n=?').run(String(N + 1), N + 1, x) }, new RegExp(`\\b${N + 1}\\b`), 'an old entry said again'); await at(d => { d.exec('DELETE FROM Audit') }, /./, 'an empty log'); await at(d => d.exec('DROP TABLE Audit'), /./, 'no log at all')
  await at(d => { d.prepare('UPDATE Task SET cost=1 WHERE cost=700').run(); const e = d.prepare('SELECT * FROM Audit WHERE n=?').get(x), t = e.changes.replace('7.00', '0.01'); assert.notEqual(t, e.changes); one(d, 'UPDATE Audit SET changes=? WHERE n=?', t, x) }, re, 'the row and its entry together'); ok(bob); await s.close()
})
await test('the tail cut off, or an old copy put back: found with a seal that was kept elsewhere', async () => {
  const { s } = await filled(), r = s.check(), seal = `${r.last.n}:${r.last.seal}`; good(s.check(seal), 'its own seal'); const old = await copy(s, () => {}); const c = await s.login('bob@x.co', 'password-2'); await s.act('newtask', ['later'], c); const now = s.check(seal); good(now, 'an older seal still fits a longer log'); const s2 = `${now.last.n}:${now.last.seal}`; good(check(old, { key: KEY }), 'an old copy is whole in itself, which is why the seal exists'); broken(check(old, { key: KEY, seal: s2 }), new RegExp(`\\b${now.last.n}\\b`), 'an old copy put back')
  const cut = d => { const t = d.prepare("SELECT row, n FROM Audit WHERE verb='create' AND store='Task' ORDER BY n DESC LIMIT 1").get(); d.prepare('DELETE FROM Audit WHERE n>=?').run(t.n); d.prepare('DELETE FROM Task WHERE id=?').run(t.row) }; broken(check(await copy(s, cut), { key: KEY }), /taken out/, 'the database itself counted more entries'); const f = await copy(s, d => { cut(d); d.exec("UPDATE sqlite_sequence SET seq=(SELECT max(n) FROM Audit) WHERE name='Audit'") }); good(check(f, { key: KEY })); broken(check(f, { key: KEY, seal: s2 }), /./, 'the last entries and their row'); broken(s.check(`${r.last.n}:${'0'.repeat(64)}`), new RegExp(`\\b${r.last.n}\\b`), 'a seal that does not belong'); assert.throws(() => s.check('rubbish'), /seal/); n++; await s.close()
})
await test('without the key the log cannot be sealed again', async () => {
  const { s } = await filled(), { createHmac } = await import('node:crypto'), { sealOf } = await import(u('src/runtime/audit.js')); broken(check(s.file, { key: KEY + 'x' }), /key/i, 'another key'); const f = await copy(s, d => { const R = d.prepare('SELECT * FROM Audit ORDER BY n').all(); let prev = ''; for (const e of R) { if (e.via === 'price') e.changes = e.changes.replace('7.00', '9.00'); prev = sealOf((t, k) => createHmac('sha256', k).update(t).digest('hex'), 'a guessed key', prev, e, e.changes); d.prepare('UPDATE Audit SET changes=?, seal=? WHERE n=?').run(e.changes, prev, e.n) } }); broken(check(f, { key: KEY }), /key/i, 'sealed again with a guess'); await s.close()
})
await test('plain SQL on the running database cannot rewrite the log', async () => {
  const { s } = await filled(); for (const q of ["UPDATE Audit SET who='x' WHERE n=1", 'DELETE FROM Audit WHERE n=1', 'DELETE FROM Audit', "REPLACE INTO Audit SELECT * FROM Audit WHERE n=2"]) { assert.throws(() => raw(s.file, d => d.exec(q)), /audit log/i, q); n++ } good(s.check()); await s.close()
})
await test('starting on a log that is sealed with another key, or without a key, is refused', async () => {
  const { s } = await filled(), dir = s.dir, src = fs.readFileSync(path.join(dir, 'main.hariri'), 'utf8'); await s.close(); const no = async (auditKey, re) => { await assert.rejects(() => run(src, { dir, serve: { auditKey } }), e => { assert.match(e.message, re); ok(e.hariri, 'a message, not a stack'); return true }); n++ }; await no('another-key-that-is-long-enough-0123456789', /HARIRI_AUDIT_KEY/); await no(undefined, /HARIRI_AUDIT_KEY/); await no('short', /32/); good(check(s.file, { key: KEY })); const t = await run(src, { dir }); good(t.check()); await t.close()
})
await test('a session written into the database signs nobody in', async () => {
  const { createHash, createHmac } = await import('node:crypto'), { s, bob } = await filled(), me = async c => (await s.get('/log', { cookie: c })).s, admin = s.db.find1('User', 'email', 'admin@x.co').id, bid = s.db.find1('User', 'email', 'bob@x.co').id, name = bob.split('=')[0], tok = bob.slice(name.length + 1), D = s.db.raw, far = Date.now() + 1e9
  const real = await s.login('admin@x.co', 'password-1'); is(await me(real), 200); is(await me(bob), 302, 'bob is not an admin'); ok(tok.endsWith('.' + bid), tok)
  for (const id of [createHash('sha256').update('t.' + admin).digest('hex'), createHmac('sha256', 'guess').update('session\nt.' + admin).digest('hex'), 't.' + admin]) D.prepare('INSERT INTO _session VALUES(?,?,?)').run(id, admin, far); is(await me(`${name}=t.${admin}`), 302, 'a row somebody made up')
  D.prepare('UPDATE _session SET user=? WHERE user=?').run(admin, bid); is(await me(bob), 302, 'a real session moved to another person'); is(await me(`${name}=${tok.split('.')[0]}.${admin}`), 302, 'and with the name in the cookie changed too'); is(await me(real), 200); await s.close()
})
await test('a program that had its own store called Audit keeps it when the log is turned on', async () => {
  const dir = path.join(T, 'own'), A = 'app "L"\n\nstore Note\n  body text\n  read, create everyone\n\nseed\n  add Note {body: "n"}\n', s0 = await run(A.replace('\nseed\n', '\nstore Audit\n  what text\n  read everyone\n\nseed\n  add Audit {what: "mine"}\n') + PAGE, { dir }); await s0.close(); const s = await run(A + '\naudit\n' + PAGE, { dir }); is(s.db.raw.prepare('SELECT what FROM Audit_old').all().map(r => r.what), ['mine']); good(s.check()); await s.close(); const t = await run(A + '\naudit\n' + PAGE, { dir }); good(t.check()); await t.close()
})
await test('a log that was emptied or dropped stops the app, it does not start a new one', async () => {
  for (const q of ['DELETE FROM Audit', 'DROP TABLE Audit']) { const { s } = await filled(), src = fs.readFileSync(path.join(s.dir, 'main.hariri'), 'utf8'); await s.close(); raw(s.file, d => { free(d); d.exec(q) }); await assert.rejects(() => run(src, { dir: s.dir }), e => { ok(e.hariri, String(e.stack)); assert.match(e.message, /audit log/i); return true }, q); broken(check(s.file, { key: KEY }), /./, q) }
})
await test('a change of shape that fails halfway leaves the data and the log as they were', async () => {
  const dir = path.join(T, 'half'), S = (a, b, x = '') => `app "L"\n\nstore A\n  t text\n${a}  read everyone\n\nstore B\n  t text\n${b}  read everyone\n\naudit\n\nseed\n  add A {t: "a"}\n  add B {t: "b"${x}}\n` + PAGE, s = await run(S('', ''), { dir }), E = s.entries().length; await s.close(); await assert.rejects(() => run(S('  n int = 1\n', '  must int\n', ', must: 5'), { dir }), e => { ok(e.hariri, String(e.stack)); return true }); n++; good(check(s.file, { key: KEY })); is(raw(s.file, d => [d.prepare('SELECT count(*) c FROM Audit').get().c, d.prepare('PRAGMA table_info(A)').all().map(c => c.name)]), [E, ['_n', 'id', 't']]); const t = await run(S('  n int = 1\n', '  must int = 5\n'), { dir }); good(t.check()); is(t.entries().filter(e => e.verb === 'begin').length, 4); await t.close()
})
await test('data that was put right by hand can be accepted, and the log keeps that it was', async () => {
  const { s, L } = await filled(), { accept } = await import(u('src/runtime/auditor.js')); s.db.raw.prepare('UPDATE Task SET cost=5 WHERE id=?').run(L[0].id); broken(s.check(), /cost/, 'before'); accept(s.file, { key: KEY, why: 'wrong import, ticket 88' }); const r = good(s.check(), 'after'); ok(r.notes.some(t => /Task/.test(t) && /ticket 88/.test(t)), JSON.stringify(r.notes)); const e = s.entries().filter(e => e.store === 'Task').at(-1); is([e.verb, pair(e, 'matched')[1], e.via], ['begin', 'no', 'accept']); const c = await s.login('bob@x.co', 'password-2'); await s.act('newtask', ['more'], c); good(s.check()); await s.close()
})
await test('300 random changes, then one random edit behind the app: found every time', async () => {
  let x = 20261225; const R = k => { x = Math.imul(x ^ x >>> 15, x | 1) + 0x6d2b79f5 | 0; return (x >>> 0) % k }, s = await run(APP() + FNS), bob = s.db.find1('User', 'email', 'bob@x.co'), D = s.app.$db, c = () => new s.app.Ctx({ me: bob, via: 'r' }); for (let i = 0; i < 300; i++) { const L = s.db.all('Task'), G = s.db.all('Team'), t = L[R(L.length || 1)], g = G[R(G.length || 1)]; switch (R(7)) { case 0: case 1: D.add(c(), 'Task', { title: 't' + i, ...(g && R(2) ? { team: { id: g.id } } : {}), tags: ['x'.repeat(R(4) + 1)] }); break; case 2: if (t) D.set(c(), 'Task', t, { hours: R(1000) / 7, done: !t.done }); break; case 3: if (t) D.set(c(), 'Task', t, { due: R(2) ? null : R(1e9), extra: { a: R(9) } }); break; case 4: if (t && R(3) === 0) D.del(c(), 'Task', t); break; case 5: D.add(c(), 'Team', { title: 'g' + i }); break; case 6: if (g) { const k = D.mark(c()); D.del(c(), 'Team', g); if (R(3)) D.back(k); else D.keep(k) } } }
  good(s.check(), 'after 300'); const all = s.db.raw.prepare('SELECT count(*) c FROM Task').get().c; ok(all > 20); const cols = { Task: { title: "title||'x'", team: "CASE WHEN team IS NULL THEN 'q' END", owner: "owner||'x'", cost: 'cost+1', hours: 'hours+0.001', done: '1-done', due: 'coalesce(due,0)+1', tags: "'[]'", state: `'{"$":"blocked","why":"z"}'`, extra: "'7'" }, Team: { title: "title||' '" } }; let k = 0; for (const [st, C] of Object.entries(cols)) for (const [f, v] of Object.entries(C)) for (let i = 0; i < 2; i++) { const g = await copy(s, d => { const ids = d.prepare(`SELECT id FROM ${st}`).all(), id = ids[R(ids.length)].id; is(d.prepare(`UPDATE ${st} SET ${f}=${v} WHERE id=?`).run(id).changes, 1) }), r = check(g, { key: KEY }); broken(r, new RegExp(f), `${st}.${f}`); is(r.bad.length, 1); k++ } ok(k === 22); await s.close()
})
await test('both databases write the same log', async () => {
  const { P, o } = make(APP() + FNS), out = []; for (const mk of [() => sqlite(':memory:'), memdb]) { let i = 0, t = 1.7e12; const host = { ...nodeHost({ secrets: () => 'S', log() {} }), auditKey: KEY, uid: () => 'id' + String(++i).padStart(6, '0'), now: () => t += 1000, hashPw: p => 'h$' + p }, app = createApp({ ...load(o, P), meta: o.meta, db: mk(), host }); await app.seed(); const bob = app.db.find1('User', 'email', 'bob@x.co'), c = () => new app.Ctx({ me: bob, via: 'x', ip: '::1' }); const a = app.$db.add(c(), 'Task', { title: 'ا\ud800', tags: ['z'], extra: { b: 1, 1: 2 }, hours: 0.1, due: 12.5, team: app.db.all('Team')[0] }); app.$db.set(c(), 'Task', a, { done: true, cost: 5 }); app.$db.del(c(), 'Team', app.db.all('Team')[0]); app.$db.del(c(), 'Task', a); out.push(app.db.all('Audit').map(e => JSON.stringify(e))); is(app.audit.check().bad, []) } is(out[0], out[1])
})

// ─── الأوامر والنسخة المنشورة ───
const node = (a, x = {}) => spawnSync(process.execPath, a, { encoding: 'utf8', windowsHide: true, ...x, env: { ...process.env, NO_COLOR: '1', HARIRI_AUDIT_KEY: '', HARIRI_DATA: '', ...x.env } })
await test('the production build: no key no start, and it can check its own log', async () => {
  const { dir } = make(APP() + FNS), b = node([CLI, 'build', dir]); is(b.status, 0, b.stdout + b.stderr); const st = path.join(dir, 'dist', 'start.js'), no = node([st], { cwd: dir, env: { PORT: '0' }, timeout: 20000 }); assert.notEqual(no.status, 0); assert.match(no.stderr + no.stdout, /HARIRI_AUDIT_KEY/); ok(!/at .*\.js:\d+/.test(no.stderr), 'a message, not a stack:\n' + no.stderr)
  const p = spawn(process.execPath, [st], { cwd: dir, windowsHide: true, env: { ...process.env, PORT: '0', HARIRI_AUDIT_KEY: KEY, HARIRI_DATA: '' } }); let t = ''; p.stdout.on('data', d => t += d); p.stderr.on('data', d => t += d); try { const end = Date.now() + 20000; while (!/Running on \S+[^]*audit \S+/.test(t) && Date.now() < end) await new Promise(r => setTimeout(r, 50)); const url = /Running on (\S+)/.exec(t)?.[1]; ok(url, t); assert.match(t, /audit \d+:[0-9a-f]{64}/); n++; await fetch(url + '/_h/do', { method: 'POST', headers: { 'content-type': 'application/json', 'x-hariri': '1' }, body: JSON.stringify({ auth: 'login', a: ['bob@x.co', 'password-2'] }) }); const c = node([st, 'audit', 'check'], { cwd: dir, env: { HARIRI_AUDIT_KEY: KEY } }); is(c.status, 0, c.stdout + c.stderr); assert.match(c.stdout, /\d+:[0-9a-f]{64}/) } finally { p.kill(); await new Promise(r => p.once('exit', r)) }
  const f = path.join(dir, 'data', 'app.db'); ok(fs.existsSync(f)); let c = node([CLI, 'audit', 'check', dir], { env: { HARIRI_AUDIT_KEY: KEY } }); is(c.status, 0, c.stdout + c.stderr); c = node([CLI, 'audit', dir, '--last', '1'], { env: { HARIRI_AUDIT_KEY: KEY } }); is(c.status, 0, c.stderr); assert.match(c.stdout, /bob@x\.co/); is(c.stdout.trim().split('\n').filter(l => /login/.test(l)).length, 1); c = node([CLI, 'audit', dir, '--json']); is(c.status, 0, c.stderr); const J = c.stdout.trim().split('\n').map(l => JSON.parse(l)); is(J.at(-1).verb, 'login'); is(J[0].n, 1)
  c = node([CLI, 'audit', 'check', dir]); is(c.status, 1); assert.match(c.stderr + c.stdout, /HARIRI_AUDIT_KEY/); raw(f, d => { free(d); d.exec("UPDATE User SET role='admin' WHERE email='bob@x.co'") }); c = node([CLI, 'audit', 'check', dir], { env: { HARIRI_AUDIT_KEY: KEY } }); is(c.status, 1); assert.match(c.stdout + c.stderr, /role/); c = node([CLI, 'audit', 'check', dir, '--lang', 'ar'], { env: { HARIRI_AUDIT_KEY: KEY } }); assert.match(c.stdout + c.stderr, /[\u0600-\u06ff]/); n += 5
})
await test('tests written in the language can read the log, and dev makes its own key', async () => {
  const src = APP() + `\ntest "the log"\n  let u = add User {email: "t@x.co", password: "password-7", name: "T", role: admin}\n  as u\n    let t = newtask("from a test")\n    expect Audit.last?.verb == "create"\n    expect (Audit where store == "Task" and row == t.id).count == 1\n    expect Audit.last?.changes.any(c => c.field == "title" and c.after == "from a test")\n` + FNS, { P, dir } = make(src), o = build(P, { tests: 1 }); ok(o.ok, JSON.stringify(o.diags)); for (const mk of [() => sqlite(':memory:'), memdb]) for (const r of await runTests({ ...load(o, P), meta: o.meta, makeDb: mk, host: nodeHost({ secrets: () => 'S', log() {} }) })) ok(r.ok, r.name + ': ' + JSON.stringify(r.error))
  const { dev } = await import(u('src/cli/dev.js')), L = [], d = await dev(dir, { port: 0, log: t => L.push(t) }); try { is((await fetch(d.url)).status, 200, L.join('\n')) } finally { await d.close() } const k = fs.readFileSync(path.join(dir, '.hariri', 'audit.key'), 'utf8').trim(); ok(k.length >= 32); good(check(path.join(dir, '.hariri', 'dev.db'), { key: k })); const c = node([CLI, 'audit', 'check', dir, '--dev']); is(c.status, 0, c.stdout + c.stderr)
})
LOG(`${bad ? 'FAIL' : 'PASS'} audit log: ${n} checks${bad ? `, ${bad} failed` : ''}`); try { fs.rmSync(T, { recursive: true, force: true }) } catch {} process.exit(bad ? 1 : 0)
