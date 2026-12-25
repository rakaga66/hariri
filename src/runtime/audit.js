// سجل التدقيق: كل تغيير سطر، وكل سطر مختوم على اللي قبله بمفتاح ما هو في القاعدة. ما يعرف نوع القاعدة ولا Node
const core = d => d[0] === 'opt' ? d[1] : d, KIND = { __proto__: null, int: 'num', num: 'num', dur: 'num', money: 'money', flag: 'flag', time: 'time', text: 'text', color: 'text', row: 'text' }
const classOf = d => { d = core(d); return KIND[d[0]] || (d[0] === 'kind' ? Object.values(d[1]).every(x => !x) ? 'text' : 'kind' : 'json') }
export class Raw { constructor(t) { this.t = t } } // نص مثل ما هو في القاعدة
// القيمة نص واحد ثابت: هو اللي ينقرا في السجل، وهو اللي ينقارن بالجدول وقت الفحص
const tidy = v => String(v).replace(/\p{Cs}/gu, '\ufffd')
export const cellText = (k, v) => {
  if (v === null || v === undefined) return null; if (v instanceof Raw) return v.t; if (k === 'flag') return v === true || v === 1 ? 'yes' : v === false || v === 0 ? 'no' : String(v)
  if (k === 'money' && Number.isInteger(v)) { const s = String(Math.abs(v)).padStart(3, '0'); return (v < 0 ? '-' : '') + s.slice(0, -2) + '.' + s.slice(-2) } if (k === 'time' && Number.isInteger(v) && Math.abs(v) <= 8.64e15) return new Date(v).toISOString()
  return k === 'json' || typeof v === 'object' ? JSON.stringify(v) : tidy(v) // نص فيه نص حرف: القاعدة تحفظه كذا
}
export const sealOf = (mac, key, prev, e, changes) => mac('entry\n' + JSON.stringify([prev, e.n, e.at, e.who, e.person, e.ip, e.via, e.verb, e.store, e.row, changes]), key)
// حقول المخزن اللي تنكتب: [الاسم، الصنف، مستور]. السر واللي له قاعدة قراءة لحاله ينكتب مكانه بصمة
export const shapeOf = (st, s, { skip = [], show = [] }) => Object.entries(s.f).filter(([f]) => !skip.includes(st + '.' + f)).map(([f, q]) => { const own = s.fr.read?.[f]; return [f, classOf(q.d), q.sec || (own && !own.some(x => x.all === true) && !show.includes(st + '.' + f)) ? 1 : 0] }).sort((a, b) => a[0] < b[0] ? -1 : 1)

const at = (e, f) => { try { return (typeof e.changes === 'string' ? JSON.parse(e.changes) : e.changes).find(c => c.field === f)?.after ?? null } catch { return null } }
const cells = (mac, key, st, shape, id, row) => shape.map(([f, k, h]) => { const t = cellText(k, row[f]); return h && t !== null ? '#' + mac('cell\n' + JSON.stringify([st, id, f, t]), key).slice(0, 32) : t })
const digest = (mac, key, rows) => { let h = ''; for (const id of [...rows.keys()].sort()) h = mac('rows\n' + h + JSON.stringify([id, rows.get(id)]), key); return h }
const table = (log, mac, key, st, shape) => { const it = log.rows(st, shape); if (!it) return null; const o = new Map(); o.twice = new Set(); for (const [id, v] of it) { if (o.has(id)) o.twice.add(id); o.set(id, cells(mac, key, st, shape, id, v)) } return o }
// آخر علامة لكل مخزن: من وين يبدأ سجله، أو وين انتهى
const marksOf = log => { const o = new Map(); if (log.has()) for (const e of log.marks()) o.set(e.store, e); return o }

const M = {
  key: ['The log is not sealed with this key. Either HARIRI_AUDIT_KEY is not the one it was written with, or all of it was sealed again.', 'السجل مو مختوم بهذا المفتاح. إما إن HARIRI_AUDIT_KEY مو اللي انكتب فيه، أو إن أحد ختمه كله من جديد.'],
  none: ['There is no audit log in this database.', 'ما فيه سجل تدقيق في هذي القاعدة.'], empty: ['The audit log is empty. An app that keeps one always has entries.', 'سجل التدقيق فاضي. والتطبيق اللي له سجل دايم فيه سطور.'],
  cut: ['The database counted {n} entries, and the log holds {b}. The newest ones were taken out.', 'القاعدة عدّت {n} سطر، والسجل فيه {b}. يعني انشالت آخر سطوره.'], gone0: ['The audit log is empty, but the database counted {n} entries in it. They were taken out.', 'سجل التدقيق فاضي، والقاعدة عدّت فيه {n} سطر. يعني انشالت.'],
  late: ['The log of {store} starts at entry {n}, when it already had {was} rows. It cannot tell who made those.', 'سجل {store} يبدأ من السطر {n}، وكان فيه وقتها {was} صف. من سوّاها قبل كذا ما يعرفه السجل.'],
  gap: ['Entries {a} to {b} are missing.', 'السطور من {a} إلى {b} ناقصة.'], one: ['Entry {a} is missing.', 'السطر {a} ناقص.'], seal: ['Entry {n} was changed, or put in a place that is not its own.', 'السطر {n} تغيّر، أو انحط في غير مكانه.'],
  short: ['The log ends at entry {b}, but entry {n} was sealed before. The end was cut off, or an older copy was put back.', 'السجل ينتهي عند السطر {b}، والسطر {n} كان مختوم من قبل. يعني انقص آخره، أو رجعت نسخة أقدم.'], other: ['Entry {n} is not the one that was sealed before. The log was written again.', 'السطر {n} مو نفسه اللي كان مختوم من قبل. يعني السجل انكتب من جديد.'],
  table: ['{store}: the table is gone, or a column of it is.', '{store}: الجدول انحذف، أو انحذف عمود منه.'], cell: ['{store} {row}: "{field}" is {now}, and the log says {was} (entry {n}).', '{store} {row}: «{field}» قيمته {now}، والسجل يقول {was} (السطر {n}).'],
  gone: ['{store} {row}: the row is gone, and the log has no delete for it (last entry {n}).', '{store} {row}: الصف انحذف، والسجل ما فيه حذف له (آخر سطر {n}).'], back: ['{store} {row}: the row is there, and the log says it was deleted (entry {n}).', '{store} {row}: الصف موجود، والسجل يقول إنه انحذف (السطر {n}).'],
  trigger: ['The database does something of its own whenever {on} changes: a trigger called {name}. This app did not put it there.', 'القاعدة تسوي شي من نفسها كل ما تغيّر {on}: trigger اسمه {name}. التطبيق ما حطه.'],
  form: ['{store}: the table was built again in another way, so the app may read something else than what is checked here.', '{store}: الجدول انعمل من جديد بشكل ثاني، فالتطبيق ممكن يقرا غير اللي ينفحص هنا.'],
  twice: ['{store} {row}: two rows have this id, and the app reads one of them only.', '{store} {row}: فيه صفين بنفس الرقم، والتطبيق يقرا واحد منهم بس.'], broken: ['SQLite says that the file is not whole: {what}', 'SQLite نفسها تقول إن الملف مو سليم: {what}'],
  extra: ['{store} {row}: the row is there, and the log never saw it created.', '{store} {row}: الصف موجود، والسجل ما شاف أحد أضافه.'], old: ['{store}: rows from before entry {n} are not as they were then ({was} rows then, {now} now).', '{store}: الصفوف اللي قبل السطر {n} مو مثل ما كانت وقتها (كانت {was} صف، والحين {now}).'],
  moved: ['{store}: at entry {n} the store took a new shape, and its rows did not match the log then.', '{store}: عند السطر {n} تغيّر شكل المخزن، وصفوفه وقتها ما كانت تطابق السجل.'], accept: ['{store}: at entry {n} the rows were accepted as they were. Reason given: {why}', '{store}: عند السطر {n} انقبلت الصفوف مثل ما هي. السبب المكتوب: {why}']
}
export const say = (lang, code, x) => M[code][lang === 'ar' ? 1 : 0].replace(/\{(\w+)\}/g, (_, k) => k in x ? x[k] === null ? lang === 'ar' ? 'فاضي' : 'empty' : ['now', 'was'].includes(k) && typeof x[k] === 'string' ? JSON.stringify(x[k].length > 80 ? x[k].slice(0, 80) + '…' : x[k]) : x[k] : '')

// نرجع بالجدول من حاله الآن إلى حاله يوم بدأ السجل، سطر سطر. أي شي انسوى من ورا التطبيق ما يطابق
function walk(log, mac, key, st, mark) {
  const bad = [], add = (code, x) => bad.push({ code, store: st, ...x }); let shape; try { shape = JSON.parse(at(mark, 'shape')) } catch {} if (!Array.isArray(shape)) return { bad, rows: 0 } // العلامة نفسها ما تنقرا: فحص السلسلة يقولها
  const now = table(log, mac, key, st, shape); if (!now) { add('table'); return { bad, rows: 0 } } for (const row of now.twice) add('twice', { row }); const rows = now.size, pos = new Map(shape.map(([f], i) => [f, i])), blank = () => shape.map(() => null), lost = new Set(), cell = (row, cur, c, n) => { const i = pos.get(c.field); if (i === undefined) return; if (cur[i] !== c.after) add('cell', { row, field: c.field, now: cur[i], was: c.after, n }); cur[i] = c.before }
  for (const e of log.of(st, mark.n)) {
    if (!['create', 'change', 'delete'].includes(e.verb)) continue; let ch; try { ch = JSON.parse(e.changes) } catch { continue } const id = e.row, cur = now.get(id)
    if (e.verb === 'delete') { if (cur) add('back', { row: id, n: e.n }); lost.delete(id); const v = blank(); for (const c of ch) if (pos.has(c.field)) v[pos.get(c.field)] = c.before; now.set(id, v); continue }
    if (!cur) { if (!lost.has(id)) { lost.add(id); add('gone', { row: id, n: e.n }) } if (e.verb === 'create') lost.delete(id); continue }
    if (e.verb === 'change') { for (const c of ch) cell(id, cur, c, e.n); continue }
    const m = new Map(ch.map(c => [c.field, c])); for (const f of pos.keys()) cell(id, cur, m.get(f) || { field: f, before: null, after: null }, e.n); now.delete(id)
  }
  const was = +at(mark, 'rows'); if (!was) for (const id of now.keys()) add('extra', { row: id }); else if (!lost.size && !(now.size === was && digest(mac, key, now) === at(mark, 'rowseal'))) add('old', { n: mark.n, was, now: now.size }); return { bad, rows }
}
export function verify({ log, mac, key, seal, lang }) {
  const bad = [], notes = [], stores = [], end = last => { for (const b of bad) b.text = say(lang, b.code, b); return { ok: !bad.length, entries: last?.n || 0, first, last, bad, notes, stores } }; let want = null, first = null
  if (seal !== undefined) { const m = /^(\d+):([0-9a-f]{64})$/.exec(String(seal).trim()); if (!m) throw Object.assign(Error('A seal looks like 1204:3fa9… with 64 letters and digits after the colon. Copy the whole of it.'), { hariri: 1 }); want = { n: +m[1], seal: m[2] } }
  if (!log.has()) { bad.push({ code: 'none' }); return end(null) }
  let prev = '', n = 0, last = null, off = 0, kept = null; const at0 = []
  for (const e of log.all()) {
    first ??= e.at; const good = e.id === String(e.n) && e.seal === sealOf(mac, key, prev, e, e.changes)
    if (e.n > n + 1) bad.push(e.n === n + 2 ? { code: 'one', a: n + 1 } : { code: 'gap', a: n + 1, b: e.n - 1 }); else if (e.n !== n + 1 || !good) { off++; if (at0.length < 50) at0.push({ code: 'seal', n: e.n }) }
    if (want?.n === e.n) kept = e.seal; prev = e.seal; n = e.n; last = { n: e.n, seal: e.seal, at: e.at }
  }
  const seq = log.seq?.() || 0; if (!last) { bad.push(seq ? { code: 'gone0', n: seq } : { code: 'empty' }); return end(null) } if (off && off >= n - bad.length) { bad.length = 0; bad.push({ code: 'key' }); return end(last) } bad.push(...at0); if (seq > n) bad.push({ code: 'cut', n: seq, b: n })
  const own = [...marksOf(log)].filter(([, m]) => m.verb === 'begin').map(([st]) => st); bad.push(...log.odd?.(own) || [])
  if (want) { if (want.n > n) bad.push({ code: 'short', n: want.n, b: n }); else if (kept !== want.seal) bad.push({ code: 'other', n: want.n }) }
  const taken = new Map(); for (const e of log.marks()) { if (e.verb !== 'begin') continue; if (at(e, 'matched') === 'new' && at(e, 'rows') !== '0') notes.push(say(lang, 'late', { store: e.store, n: e.n, was: at(e, 'rows') })); if (e.via === 'accept') { taken.set(e.store, e.n); notes.push(say(lang, 'accept', { store: e.store, n: e.n, why: at(e, 'why') ?? '' })) } }
  for (const e of log.marks()) if (e.verb === 'begin' && e.via !== 'accept' && at(e, 'matched') === 'no' && !(taken.get(e.store) > e.n)) bad.push({ code: 'moved', store: e.store, n: e.n })
  for (const [st, m] of marksOf(log)) if (m.verb === 'begin') { const w = walk(log, mac, key, st, m); bad.push(...w.bad); stores.push({ name: st, rows: w.rows, since: m.n }) }
  return end(last)
}

const oops = m => { throw Object.assign(Error(m), { hariri: 1 }) }
// يكتب السجل. كل نداء يشتغل داخل معاملة التغيير نفسه: ينحفظون سوا، أو ما ينحفظ ولا واحد
export function ledger({ db, mac, key, now, shapes, login, touch = () => {} }) {
  if (!key) oops('This app keeps an audit log, and every entry in it is sealed with a key. Set HARIRI_AUDIT_KEY to a long random text (32 letters or more), and keep a copy of it away from this server.'); if (key.length < 32) oops('HARIRI_AUDIT_KEY is too short to protect the audit log. Use 32 letters or more, chosen at random.')
  const log = db.audit, name = u => u ? tidy((login && u[login]) ?? '') : ''
  const put = (c, verb, store, row, changes, u = c.root.me) => { const l = log.last(), e = { n: (l?.n || 0) + 1, at: now(), who: name(u), person: u?.id || '', ip: c.root.ip || '', via: c.root.via || '', verb, store, row, changes }; db.insert('Audit', { id: String(e.n), ...e, seal: sealOf(mac, key, l?.seal || '', e, JSON.stringify(changes)) }); touch(c) }
  const diff = (st, id, a, b) => { const s = shapes[st], x = a ? cells(mac, key, st, s, id, a) : null, y = b ? cells(mac, key, st, s, id, b) : null, o = []; s.forEach(([field, , h], i) => { const before = x ? x[i] : null, after = y ? y[i] : null; if (before !== after) o.push({ field, before, after, hidden: !!h }) }); return o }
  const begin = (c, st, matched, why) => { const s = shapes[st], rows = table(log, mac, key, st, s) || new Map(), f = (field, after) => ({ field, before: null, after, hidden: false }); put(c, 'begin', st, '', [f('shape', JSON.stringify(s)), f('rows', String(rows.size)), f('rowseal', digest(mac, key, rows)), f('matched', matched), ...(why ? [f('why', why)] : [])], null) }
  return {
    add(c, st, row) { if (shapes[st]) put(c, 'create', st, row.id, diff(st, row.id, null, row)) }, set(c, st, a, b) { if (!shapes[st]) return; const d = diff(st, b.id, a, b); if (d.length) put(c, 'change', st, b.id, d) }, del(c, st, row) { if (shapes[st]) put(c, 'delete', st, row.id, diff(st, row.id, row, null)) },
    sign(c, verb, st, u) { put(c, verb, st, u?.id || '', [], u) }, begin, head: () => { const l = log.last(); return l ? `${l.n}:${l.seal}` : '' }, check: (x = {}) => verify({ log, mac, key, ...x }),
    // قبل ما تتغير الجداول: هل المفتاح هو نفسه؟ والمخزن اللي بيتغير شكله، هل كان يطابق السجل؟
    ready() { const o = new Map(); if (!log.has()) return o; const l = log.last(), k = !l && log.seq?.(); if (k) oops(say('en', 'gone0', { n: k }) + ' The app does not start, so that nobody takes a new log for the whole story. Put back a copy of the database that still has them.'); if (l && sealOf(mac, key, l.prev, l, l.changes) !== l.seal) oops('The last entry of the audit log is not sealed with this HARIRI_AUDIT_KEY. Either the key is not the one the log was written with, or the entry was changed. The app does not start, so that nothing is written on top of it. To see which: audit check'); for (const [st, m] of marksOf(log)) if (m.verb === 'begin' && at(m, 'shape') !== JSON.stringify(shapes[st])) o.set(st, walk(log, mac, key, st, m).bad.length ? 'no' : 'yes'); return o },
    open(c, was) { const have = marksOf(log); for (const [st, m] of have) if (m.verb === 'begin' && !shapes[st]) put(c, 'end', st, '', [{ field: 'matched', before: null, after: was.get(st) || 'yes', hidden: false }], null); for (const st in shapes) { const m = have.get(st); if (!m || m.verb === 'end' || at(m, 'shape') !== JSON.stringify(shapes[st])) begin(c, st, was.get(st) || 'new') } }
  }
}
// صفوف رجّعها أحد بيده: تنقبل مثل ما هي، والسجل يحتفظ إنها كانت مختلفة، ومتى، وليش
export function accept({ db, mac, key, now, why, c }) {
  const log = db.audit, r = verify({ log, mac, key }), fix = new Set(r.bad.filter(b => ['table', 'cell', 'gone', 'back', 'extra', 'old', 'moved'].includes(b.code)).map(b => b.store)), done = []; if (r.bad.some(b => b.code === 'key')) oops(r.bad[0].text)
  const shapes = {}; for (const [st, m] of marksOf(log)) if (m.verb === 'begin') shapes[st] = JSON.parse(at(m, 'shape')); const L = ledger({ db, mac, key, now, shapes }); for (const st of fix) if (shapes[st] && log.rows(st, shapes[st])) { L.begin(c, st, 'no', why); done.push(st) } return done
}
