// أشياء تصير مع الوقت: المهام المجدولة، والبيانات الأولية مرة وحدة، وتغيير شكل المخزن مع بقاء الصفوف. خادم وقاعدة فعليين على القرص
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { project, build, load, externs } from '../src/cli/project.js'
import { serve } from '../src/runtime/node.js'
import { sqlite } from '../src/runtime/sqlite.js'
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-jobs-')), wait = ms => new Promise(r => setTimeout(r, ms)); let n = 0, bad = 0
const run = async (name, src, dbName = name) => { const dir = path.join(T, name + '-' + n); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'main.hariri'), src); const P = project(dir), o = build(P, {}); assert.ok(o.ok, name + ': ' + JSON.stringify(o.diags)); const log = [], file = path.join(T, dbName + '.db'), s = await serve({ ...load(o, P), meta: o.meta, assets: o.assets, db: sqlite(file), port: 0, log: e => log.push(String(e?.message || e)), ext: await externs(o, P.root) }); return { ...s, log, file, get: async (u = '/api') => (await fetch(s.url + u)).json() } }
const test = async (name, f) => { try { await f(); console.log('ok   ' + name) } catch (e) { bad++; console.log(`FAIL ${name}: ${String(e.stack).split('\n').slice(0, 6).join('\n     ')}`) } }, is = (a, b, m) => { n++; assert.deepEqual(a, b, m) }, ok = (v, m) => { n++; assert.ok(v, m) }
const PAGE = '\npage /\n  title "T"\n  h1 "T"\n'

await test('a job runs on time, survives a failure, and stops with the server', async () => {
  const s = await run('every', `store Tick\n  at time = now\n  who text\n  read everyone\n\nevery 1s\n  add Tick {who: "a"}\n\nevery 1s\n  add Tick {who: "b"}\n  fail "broken on purpose"\n\napi GET /api\n  return Tick.map(t => t.who)\n${PAGE}`)
  is(await s.get(), [], 'nothing before the first second'); const t0 = performance.now(); await wait(3400); const a = await s.get(), most = Math.floor((performance.now() - t0) / 1000) + 1, na = a.filter(x => x === 'a').length; ok(na >= 3 && na <= most, `ran ${na} times, wanted 3 to ${most}`); is(a.filter(x => x === 'b').length, 0, 'a failed job leaves nothing behind'); const nb = s.log.filter(x => /broken on purpose/.test(x)).length; ok(nb >= 3 && nb <= most, 'each failure is in the log')
  await s.close(); const d = sqlite(s.file), rows = () => d.raw.prepare('SELECT count(*) c FROM Tick').get().c, last = rows(); await wait(1300); is(rows(), last, 'no job after closing'); d.close()
})
await test('first data is written once for each database', async () => {
  const src = `store City\n  name text unique\n  read everyone\n\nseed\n  for c in ["Riyadh", "Abha"]\n    add City {name: c}\n\napi GET /api\n  return City.map(c => c.name)\n${PAGE}`
  let s = await run('seed', src); is(await s.get(), ['Riyadh', 'Abha']); await s.close(); s = await run('seed', src); is(await s.get(), ['Riyadh', 'Abha'], 'again after a restart'); await s.close(); s = await run('seed', src, 'seed2'); is((await s.get()).length, 2, 'another database gets its own'); await s.close()
  await assert.rejects(run('bad', src.replace('"Abha"', '"Riyadh"')), 'a failing seed stops the start'); n++; const d = sqlite(path.join(T, 'bad.db')); is(d.raw.prepare('SELECT count(*) c FROM City').get().c, 0, 'nothing of a failed seed stays'); d.close()
})
await test('changing a store keeps its rows', async () => {
  const mk = f => `kind Mood\n  calm\n  loud\n\nstore Note\n${f.map(x => '  ' + x).join('\n')}\n  read everyone\n\nseed\n  ${f.some(x => /^(level|due)/.test(x)) ? 'print "none"' : 'add Note {body: "one"}\n  add Note {body: "two"}'}\n\napi GET /api\n  return Note\n${PAGE}`
  let s = await run('move', mk(['body text', 'old int = 7'])); const a = await s.get(); is(a.map(x => x.old), [7, 7]); await s.close()
  s = await run('move', mk(['body text', 'stars int 0..5 = 3', 'tag text?', 'mood Mood = loud', 'tags list text = []'])); const b = await s.get(); is(b.map(({ id, ...x }) => x), ['one', 'two'].map(body => ({ body, stars: 3, tag: null, mood: 'loud', tags: [] })), 'new fields take their default, an old field goes'); is(b.map(x => x.id), a.map(x => x.id), 'the ids stay')
  const copies = fs.readdirSync(T).filter(f => /^move\.backup-.*\.db$/.test(f)); is(copies.length, 1, 'one copy of the old data'); const d = sqlite(path.join(T, copies[0])); is(d.raw.prepare('SELECT body, old FROM Note ORDER BY _n').all().map(x => ({ ...x })), [{ body: 'one', old: 7 }, { body: 'two', old: 7 }], 'the copy has the field that went away'); d.close(); ok(s.log.some(x => /copy of the old data/.test(x)), 'the log says where the copy is'); await s.close()
  await assert.rejects(run('move', mk(['body text', 'level int'])).then(s => s.close()), e => /level/.test(e.message)); n++; await assert.rejects(run('move', mk(['body text', 'due time'])), e => /due/.test(e.message) && /Note/.test(e.message), 'a required field with no default is refused by name'); n++
  s = await run('move', mk(['body text', 'stars int 0..5 = 3'])); is((await s.get()).map(x => x.body), ['one', 'two'], 'the refused change harmed nothing'); await s.close()
  s = await run('move', mk(['body text', 'tag text?', 'stars int 0..5 = 3'])); await s.close(); s = await run('move', mk(['body text', 'tag text = "new"', 'stars int 0..5 = 3'])); is((await s.get()).map(x => x.tag), ['new', 'new'], 'an empty optional field takes the default when it becomes required'); await s.close()
  await assert.rejects(run('move', mk(['body text', 'stars int 0..2 = 1'])), e => /Nothing was changed/.test(e.message)); n++; s = await run('move', mk(['body text', 'stars int 0..5 = 3'])); is((await s.get()).map(x => x.stars), [3, 3], 'rows outside a new limit stop the change, and stay'); await s.close()
})
await test('a json field that may hold nothing can be added to rows that exist', async () => {
  const src = x => `store Item\n  name text\n${x}  read, create everyone\n\napi POST /add\n  add Item {name: "a"}\n  return 1\n\napi GET /api\n  return Item.map(i => i)\n${PAGE}`
  let s = await run('json1', src(''), 'json'); await fetch(s.url + '/add', { method: 'POST' }); await s.close()
  s = await run('json2', src('  extra json = none\n'), 'json'); is((await fetch(s.url + '/add', { method: 'POST' })).status, 200); is((await s.get()).map(r => r.extra), [null, null]); await s.close()
  s = await run('json3', src('  extra json = none\n  more text = "m"\n'), 'json'); is((await s.get()).map(r => [r.extra, r.more]), [[null, 'm'], [null, 'm']]); await s.close()
})
await test('an API call that fails leaves nothing behind', async () => {
  const s = await run('whole', `store Item\n  name text 1..5\n  read, create everyone\n\napi POST /two\n  add Item {name: "a"}\n  add Item {name: "b"}\n  fail "no"\n\napi GET /api\n  return Item.count\n${PAGE}`)
  const r = await fetch(s.url + '/two', { method: 'POST' }); ok(r.status >= 400, 'status ' + r.status); is(await s.get(), 0); await s.close()
})
await test('work in the background does not break the one step, and starts only after it is saved', async () => {
  const http = await import('node:http'), got = []; const m = http.createServer((q, r) => { got.push(q.url); r.end('ok') }); await new Promise(r => m.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${m.address().port}`
  const s = await run('back', `store Item\n  name text 1..5\n  read, create everyone\n\nserver fn order(name text, bad flag)\n  add Item {name: name}\n  background\n    tell(name)\n  if bad\n    fail "no"\n\nserver fn tell(what text)\n  http.get("${U}/" + what)\n\napi POST /good\n  order("good", no)\n  return 1\n\napi POST /bad\n  order("bad", yes)\n  return 1\n\napi POST /slow\n  add Item {name: "slow"}\n  tell("slow")\n  fail "no"\n\napi GET /api\n  return Item.count\n${PAGE}`)
  const post = async p => (await fetch(s.url + p, { method: 'POST' })).status; is(await post('/good'), 200); ok(await post('/bad') >= 400); await wait(150); is(await s.get(), 1, 'the failed order is not saved'); is(got, ['/good'], 'and nobody is told about it')
  ok(await post('/slow') >= 400); is(await s.get(), 2, 'a call that really waits saves each change as it happens, as documented'); await s.close(); m.close()
})
await test('work in the background is a step of its own', async () => {
  const s = await run('bg', `store Item\n  name text\n  read everyone\n\ntrusted fn go1(bad flag) needs everyone\n  add Item {name: "main"}\n  background\n    add Item {name: "side"}\n    if bad\n      fail "broken side"\n\napi POST /good\n  go1(no)\n  return 1\n\napi POST /bad\n  go1(yes)\n  return 1\n\napi GET /api\n  return Item.map(i => i.name)\n${PAGE}`), post = async p => (await fetch(s.url + p, { method: 'POST' })).status
  is(await post('/bad'), 200); await wait(150); is(await s.get(), ['main'], 'nothing of the failed side work stays'); ok(s.log.some(x => /broken side/.test(x)), 'and the log says why'); is(await post('/good'), 200); await wait(150); is(await s.get(), ['main', 'main', 'side']); await s.close()
})
await test('a value that needs more than one step is one step for everyone', async () => {
  const s = await run('race', `store Box\n  left int 0..10 = 10\n  read everyone\n\nseed\n  add Box {}\n\ntrusted fn take() needs everyone\n  let b = Box.first else fail "none"\n  if b.left < 1\n    fail "empty"\n  b.left -= 1\n\napi POST /take\n  take()\n  return "ok"\n\napi GET /api\n  return Box.map(b => b.left)\n${PAGE}`)
  const r = await Promise.all(Array.from({ length: 30 }, () => fetch(s.url + '/take', { method: 'POST' }).then(r => r.status))); is(r.filter(x => x === 200).length, 10, 'exactly ten of thirty'); is(await s.get(), [0]); await s.close()
})
await test('a kind that starts to carry values keeps its rows, and so does going back', async () => {
  const src = (kind, extra = '') => `kind Pay = ${kind}\n\nstore Bill\n  pay Pay\n  was Pay?\n  read, create everyone\n\nseed\n  add Bill {pay: Pay.cash, was: Pay.card}\n  add Bill {pay: Pay.card}\n\n${extra}api GET /api\n  return Bill.map(b => json([b.pay, b.was]))\n${PAGE}`
  let s = await run('kinds', src('cash | card')); is(await s.get(), ['["cash","card"]', '["card",null]']); await s.close()
  s = await run('kinds', src('cash | card | bank(iban text)', 'api POST /more\n  add Bill {pay: Pay.bank("SA00"), was: Pay.cash}\n  return 1\n\n')); is(await s.get(), ['["cash","card"]', '["card",null]'], 'plain to rich'); is((await fetch(s.url + '/more', { method: 'POST' })).status, 200); is((await s.get()).at(-1), '[{"$":"bank","iban":"SA00"},"cash"]'); await s.close()
  const d = sqlite(path.join(T, 'kinds.db')); d.raw.exec(`DELETE FROM Bill WHERE pay LIKE '%bank%'`); d.close(); s = await run('kinds', src('cash | card')); is(await s.get(), ['["cash","card"]', '["card",null]'], 'rich to plain'); await s.close()
})
try { fs.rmSync(T, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch {}
console.log(`${bad ? 'FAIL' : 'PASS'} ${n} checks of jobs, first data and changed stores`); process.exit(bad ? 1 : 0)
