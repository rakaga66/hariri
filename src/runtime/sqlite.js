// SQLite من داخل Node نفسه. الجداول STRICT، والقيود تنكتب في القاعدة بعد
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileIds } from './server.js'
import { Raw } from './audit.js'
const core = d => d[0] === 'opt' ? d[1] : d, plainKind = d => Object.values(d[1]).every(x => !x)
const sqlType = d => ({ int: 'INTEGER', money: 'INTEGER', flag: 'INTEGER', num: 'REAL', time: 'REAL', dur: 'REAL' })[core(d)[0]] || 'TEXT'
const isJson = d => ['list', 'map', 'rec', 'file', 'json'].includes(d[0]) || (d[0] === 'kind' && !plainKind(d)), Q = s => '"' + s + '"', lit = s => "'" + String(s).replace(/'/g, "''") + "'"
// السجل ينزاد فيه بس، حتى من أمر SQL انكتب بالغلط. اللي يقصد التلاعب يقدر يشيلها، والختم هو اللي يكشفه
const NO = "BEGIN SELECT RAISE(ABORT,'The audit log can only be added to'); END", GUARDS = { Audit_no_change: `BEFORE UPDATE ON "Audit" ${NO}`, Audit_no_delete: `BEFORE DELETE ON "Audit" ${NO}`, Audit_only_next: `BEFORE INSERT ON "Audit" WHEN NEW.n <> (SELECT coalesce(max(n),0)+1 FROM "Audit") ${NO}` }
// القيمة لازم تكون من صنف العمود. الجدول ممكن ينعمل من جديد بدون أصناف، والتطبيق يقرا النص "yes" غير ما يقرا 1، فما ينحسبون نفس الشي
const NUMS = new Set(['num', 'money', 'flag', 'time']), kept = (k, v, raw) => (NUMS.has(k) ? typeof v === 'number' || typeof v === 'bigint' : typeof v === 'string') ? raw(v) : new Raw(`(${v instanceof Uint8Array ? 'bytes' : typeof v === 'string' ? 'text' : 'number'}) ${v}`)
// القراءة الخام للسجل وللجداول: يستخدمها التطبيق وهو شغال، والفحص من برا الملف. الأسماء هنا ممكن تكون من ملف تلاعب فيه أحد
const SAYS = { __proto__: null, table: /^CREATE (VIRTUAL )?TABLE /, index: /^CREATE (UNIQUE )?INDEX /, view: /^CREATE VIEW / }
// الجدول مكتوب بشكل ddl تحت: بدون COLLATE ولا DEFAULT ولا عمود محسوب، و"id" ما يتكرر. الشروط وحدها ما تهم، لأن القيم نفسها تنقارن
const COL = /,("[^"]+") (?:INTEGER|REAL|TEXT)(?: NOT NULL)?(?: CHECK\((?:\1 IN \((?:'[^']*'|\d+)(?:,(?:'[^']*'|\d+))*\)|(?:length\(\1\)|\1)[<>]=[-+.\de]+(?: AND (?:length\(\1\)|\1)<=[-+.\de]+)?)\))?/y
// عمود زاده أحد بـ ALTER TABLE، والتطبيق ما يقراه. SQLite تكتبه في الآخر مثل ما كتبه صاحبه، وبعده ممكن أعمدة التطبيق الجديدة
const MORE = /, *(?:"[^"]+"|[A-Za-z]\w*) +(?:INT|INTEGER|REAL|TEXT|BLOB|ANY)(?: +NOT +NULL)?(?: +DEFAULT +(?:NULL|-?\d+(?:\.\d+)?|'(?:[^']|'')*'))?(?= *[,)])/iy
const built = (st, sql) => { const head = `CREATE TABLE "${st}"(_n INTEGER PRIMARY KEY AUTOINCREMENT,"id" TEXT NOT NULL UNIQUE`; if (!sql.startsWith(head)) return false; let i = head.length; for (;;) { const q = [COL, MORE].find(q => { q.lastIndex = i; return q.test(sql) && /[,)]/.test(sql[q.lastIndex]) }); if (!q) break; i = q.lastIndex } return sql.slice(i) === ') STRICT' }
export function reader(d) {
  const cache = new Map(), p = s => { let q = cache.get(s); if (!q) { q = d.prepare(s); q.setReadBigInts(true); cache.set(s, q) } return q }, N = s => '"' + String(s).replace(/"/g, '""') + '"', num = v => typeof v === 'bigint' && v >= -9007199254740991n && v <= 9007199254740991n ? Number(v) : v
  const cols = st => new Set(d.prepare('SELECT name FROM pragma_table_info(?)').all(st).map(r => r.name)), ent = r => r && { id: r.id, n: Number(r.n), at: Number(r.at), who: r.who, person: r.person, ip: r.ip, via: r.via, verb: r.verb, store: r.store, row: r.row, changes: r.changes, seal: r.seal }
  const each = function* (s, ...b) { const q = d.prepare(s); q.setReadBigInts(true); for (const r of q.iterate(...b)) yield ent(r) }, kind = t => { let v; try { v = JSON.parse(t) } catch { return '?' + t } return typeof v === 'string' ? v : t }
  return {
    has: () => { const c = cols('Audit'); return ['id', 'n', 'at', 'who', 'person', 'ip', 'via', 'verb', 'store', 'row', 'changes', 'seal'].every(f => c.has(f)) }, last: () => { const [a, b] = p('SELECT * FROM "Audit" ORDER BY n DESC LIMIT 2').all(); return a ? { ...ent(a), prev: b?.seal || '' } : null },
    seq: () => { try { return Number(d.prepare("SELECT seq FROM sqlite_sequence WHERE name='Audit'").get()?.seq ?? 0) } catch { return 0 } }, // كم سطر انكتب من البداية. القاعدة تعدّهم لحالها
    all: () => each('SELECT * FROM "Audit" ORDER BY n, _n'), marks: () => [...each(`SELECT * FROM "Audit" WHERE verb IN ('begin','end') ORDER BY n`)], of: (st, n) => each('SELECT * FROM "Audit" WHERE store=? AND n>? ORDER BY n DESC', st, n), tail: n => [...each('SELECT * FROM "Audit" ORDER BY n DESC LIMIT ?', n)],
    rows(st, shape) { const c = cols(st); if (!c.has('id') || shape.some(([f]) => !c.has(f))) return null; const q = d.prepare(`SELECT id${shape.map(([f], i) => `,${N(f)} c${i}`).join('')} FROM ${N(st)}`); q.setReadBigInts(true); return (function* () { for (const r of q.iterate()) yield [r.id, Object.fromEntries(shape.map(([f, k], i) => { const v = num(r['c' + i]); return [f, v === null ? null : kept(k, v, v => k === 'json' ? new Raw(v) : k === 'kind' ? new Raw(kind(v)) : v)] }))] })() },
    // هل القاعدة نفسها مثل ما بناها التطبيق؟ جدول انعمل بشكل ثاني، أو view بداله، أو فهرس يودّي لصف ثاني: كلها تخلي التطبيق يقرا غير اللي نفحصه
    odd(stores) {
      const o = [], all = d.prepare('SELECT type, name, tbl_name, sql FROM sqlite_master').all(), low = s => String(s).toLowerCase()
      for (const q of all) if (q.type === 'trigger' ? !(Object.hasOwn(GUARDS, q.name) && q.sql === `CREATE TRIGGER "${q.name}" ${GUARDS[q.name]}`) : q.sql !== null && !SAYS[q.type]?.test(q.sql)) o.push({ code: 'trigger', name: q.name, on: q.tbl_name })
      for (const st of ['Audit', ...stores]) { const l = all.filter(q => low(q.name) === low(st)); if (l.length && !(l.length === 1 && l[0].type === 'table' && built(st, l[0].sql))) o.push({ code: 'form', store: st }) }
      const w = d.prepare('PRAGMA integrity_check(3)').all().map(r => Object.values(r)[0]); if (w[0] !== 'ok') o.push({ code: 'broken', what: w.join('. ') }); return o
    }
  }
}
export function sqlite(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true }); const d = new DatabaseSync(file), cache = new Map(), p = s => { if (wait) for (const x of wait) if (s.includes(Q(x))) asked.add(x); let q = cache.get(s); if (!q) { try { q = d.prepare(s) } catch (e) { if (wait) blind ??= e.message; throw e } cache.set(s, q) } return q }; let wait = null, blind = null, asked = new Set(), defs = {}, dec = {}, see = {}, seen = {} // see و seen: الأعمدة اللي تنقرا مع الصف. الحقل السري مو منها
  d.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA busy_timeout=5000;PRAGMA foreign_keys=OFF;')
  const low = s => String(s ?? '').toLowerCase(), fn = (n, f) => d.function(n, { deterministic: true }, f); fn('h_has', (a, b) => low(a).includes(low(b)) ? 1 : 0); fn('h_starts', (a, b) => String(a ?? '').startsWith(b) ? 1 : 0); fn('h_ends', (a, b) => String(a ?? '').endsWith(b) ? 1 : 0)
  const col = (f, s) => { const t = core(s.d), c = [Q(f), sqlType(s.d)], n = Q(f); if (s.d[0] !== 'opt' && s.d[0] !== 'json') c.push('NOT NULL'); if (t[0] === 'flag') c.push(`CHECK(${n} IN (0,1))`); if (t[0] === 'kind' && plainKind(t)) c.push(`CHECK(${n} IN (${Object.keys(t[1]).map(lit).join(',')}))`); if (['int', 'num', 'money'].includes(t[0]) && (t[1] !== null || t[2] !== null)) c.push(`CHECK(${[t[1] !== null && `${n}>=${t[1]}`, t[2] !== null && `${n}<=${t[2]}`].filter(Boolean).join(' AND ')})`); if (t[0] === 'text' && !s.sec && (t[1] || t[2] !== null)) c.push(`CHECK(${[t[1] && `length(${n})>=${t[1]}`, t[2] !== null && `length(${n})<=${t[2]}`].filter(Boolean).join(' AND ')})`); return c.join(' ') }
  const ddl = (st, s, name = st) => `CREATE TABLE ${Q(name)}(_n INTEGER PRIMARY KEY AUTOINCREMENT,"id" TEXT NOT NULL UNIQUE${Object.entries(s.f).map(([f, x]) => ',' + col(f, x)).join('')}) STRICT`
  const enc = (st, f, v) => v === undefined || v === null ? null : dec[st]?.[f] === 2 ? JSON.stringify(v) : typeof v === 'boolean' ? (v ? 1 : 0) : v
  const val = (k, v) => v === null ? null : k === 1 ? v === 1 : k === 2 ? JSON.parse(v) : v, row = (st, r) => { if (!r) return null; const o = { id: r.id }, m = dec[st]; for (const f of see[st]) o[f] = val(m[f], r[f]); if (wait?.has(st)) for (const f of Object.keys(defs[st].f)) if (!defs[st].f[f].sec && !see[st].includes(f)) Object.defineProperty(o, f, { get() { blind ??= `${st}.${f} is new too`; return null } }); return db.tag(st, o) }
  const zero = s => { const t = core(s.d)[0]; return s.d[0] === 'opt' || (t === 'json' && s.init) ? 'NULL' : t === 'flag' ? '0' : t === 'list' ? "'[]'" : t === 'map' ? "'{}'" : t === 'text' && !core(s.d)[1] ? "''" : null }
  const db = {
    sql: true, mem: file === ':memory:', tag: (s, r) => r, raw: d, file,
    audit: reader(d),
    // كل المخازن تنتقل سوا أو ما ينتقل منها شي. after: آخر خطوة قبل الحفظ
    init(stores, { log = () => {}, defaults = () => undefined, after = () => {} } = {}) {
      defs = stores; d.exec('CREATE TABLE IF NOT EXISTS _hariri(name TEXT PRIMARY KEY, ddl TEXT) STRICT;CREATE TABLE IF NOT EXISTS _session(id TEXT PRIMARY KEY, user TEXT NOT NULL, exp INTEGER NOT NULL) STRICT;CREATE TABLE IF NOT EXISTS _file(id TEXT PRIMARY KEY, name TEXT NOT NULL, size INTEGER NOT NULL, type TEXT NOT NULL, at INTEGER NOT NULL, used INTEGER NOT NULL) STRICT;'); d.prepare('DELETE FROM _session WHERE exp<?').run(Date.now())
      const have = new Map(d.prepare('SELECT name, ddl FROM _hariri').all().map(r => [r.name, r.ddl])), said = []; let copy = null
      if (stores.Audit?.built && have.has('Audit') && !d.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='Audit'").get()) throw Object.assign(Error('This database had an audit log, and the log is gone. The app does not start, so that nobody takes a new log for the whole story. Put back a copy of the database that still has it.'), { hariri: 1 })
      if (stores.Audit?.built && !have.get('Audit')?.includes('"seal"') && d.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='Audit'").get()) { let n = 'Audit_old', i = 1; while (d.prepare('SELECT 1 FROM sqlite_master WHERE name=?').get(n)) n = 'Audit_old' + ++i; d.exec(`BEGIN IMMEDIATE;ALTER TABLE "Audit" RENAME TO ${Q(n)};DELETE FROM _hariri WHERE name='Audit';COMMIT`); for (const r of d.prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name=? AND sql IS NOT NULL").all(n)) d.exec(`DROP INDEX ${Q(r.name)}`); have.delete('Audit'); log(`This database had a store of yours called Audit. It is kept in the table ${n}, and Audit is now the audit log.`) }
      if (file !== ':memory:' && Object.entries(stores).some(([st, s]) => have.has(st) && have.get(st) !== ddl(st, s) && d.prepare(`SELECT 1 FROM ${Q(st)} LIMIT 1`).get())) { copy = file.replace(/\.db$/, '') + `.backup-${new Date().toISOString().replace(/[:.]/g, '-')}.db`; d.exec(`VACUUM INTO ${lit(copy)}`) }
      d.exec('BEGIN IMMEDIATE'); try {
      const look = (st, s, had) => { see[st] = Object.keys(s.f).filter(f => !s.f[f].sec && (!had || had.includes(f))); seen[st] = ['id', ...see[st]].map(Q).join(',') }; const kinds = (st, s) => { dec[st] = Object.fromEntries(Object.entries(s.f).map(([f, x]) => [f, core(x.d)[0] === 'flag' ? 1 : isJson(core(x.d)) ? 2 : 0])) }, columns = st => d.prepare(`SELECT name FROM pragma_table_info(${lit(st)})`).all().map(r => r.name)
      for (const [st, s] of Object.entries(stores)) { kinds(st, s); look(st, s, columns(st)) } // قيمة افتراضية ممكن تقرا مخزن ما انتقل للحين: بأعمدته اللي عنده
      // مخزن قيمته الافتراضية تقرا مخزن ثاني ينتظره لين ينتقل. والجديدة تنعمل أول
      const line = Object.entries(stores).sort(([a], [b]) => have.has(a) - have.has(b)), late = new Map(); wait = new Set(line.map(([st]) => st))
      while (line.length) { const [st, s] = line.shift(), at = have.has(st) && have.get(st) !== ddl(st, s) ? columns(st) : null, vals = {}
        if (at) { asked.clear(); let lost = null; for (const [f, x] of Object.entries(s.f)) if (x.d[0] !== 'opt' || !at.includes(f)) { blind = null; vals[f] = enc(st, f, defaults(st, f, x)); if (blind && !at.includes(f)) lost ??= [f, blind] } asked.delete(st); if (asked.size && (late.get(st) || 0) < Object.keys(stores).length) { late.set(st, (late.get(st) || 0) + 1); line.push([st, s]); continue }
          if (lost && (lost[1].startsWith(`${st}.${lost[0]} `) || lost[1].endsWith(`: ${st}.${lost[0]}`))) throw Object.assign(Error(`Store ${st}: the default of "${lost[0]}" reads "${lost[0]}" itself, and saved rows do not have it yet. Give it a plain default, start the app once, then write the one you want. Nothing was changed.`), { hariri: 1 })
          if (lost) throw Object.assign(Error(`Store ${st}: the default of "${lost[0]}" reads something this database does not have yet (${lost[1]}). Start the app once without one of the two fields, then add it. Nothing was changed.`), { hariri: 1 }) } // بدل قيمة غلط بصمت
        const want = ddl(st, s), fits = (f, x) => `(CASE WHEN json_valid(${Q(f)}) THEN ${{ list: `json_type(${Q(f)})='array'`, map: `json_type(${Q(f)})='object'`, rec: `json_type(${Q(f)})='object'` }[core(x.d)[0]] || 1} ELSE 0 END)`, other = f => `"${f}" has saved values of another type`
        // النص والقائمة عمودهم في SQLite واحد، فما يبان من شكل الجدول. وأقدم صف يكفي: هو اللي انكتب قبل التغيير
        if (have.get(st) === want) for (const [f, x] of Object.entries(s.f)) if (dec[st][f] === 2 && d.prepare(`SELECT ${fits(f, x)} ok FROM ${Q(st)} WHERE ${Q(f)} IS NOT NULL ORDER BY _n LIMIT 1`).get()?.ok === 0) throw Object.assign(Error(`Store ${st} could not move to its new shape: ${other(f)}. Nothing was changed.`), { hariri: 1 })
        if (!have.has(st)) { d.exec(want) } else if (have.get(st) !== want) {
          const old = columns(st), n = d.prepare(`SELECT count(*) c FROM ${Q(st)}`).get().c, cols = Object.entries(s.f), gone = old.filter(c => c !== '_n' && c !== 'id' && !s.f[c]), fill = []
          // القيمة للصفوف القديمة: الافتراضي المكتوب، وإلا الفراغ الطبيعي للنوع. ما نخترع رقم ولا حالة
          const lack = (f, k) => Object.assign(Error(`Store ${st} needs a value in "${f}", but ${k} saved row(s) have none. Give it a default (${f} … = value) or make it optional (?).`), { hariri: 1 })
          for (const [f, x] of cols) {
            const v = vals[f] ?? null, z = v !== undefined && v !== null ? (typeof v === 'number' ? String(v) : lit(v)) : zero(x)
            if (!old.includes(f)) { if (z === null && n) throw lack(f, n); if (z !== null) fill.push([f, z]); continue }
            // نوع صارت حالاته تحمل قيم (أو رجعت بدونها) ينكتب بشكل ثاني: "a" بدل a
            const c = Q(f), t = core(x.d), was = t[0] !== 'kind' && t[0] !== 'json' ? c : dec[st][f] === 2 ? `CASE WHEN ${c} IS NULL OR json_valid(${c}) THEN ${c} ELSE json_quote(${c}) END` : `CASE WHEN json_valid(${c}) AND json_type(${c})='text' THEN ${c}->>'$' ELSE ${c} END`
            if (x.d[0] === 'opt' || x.d[0] === 'json') { fill.push([f, was]); continue }
            if (z === null) { const k = d.prepare(`SELECT count(*) c FROM ${Q(st)} WHERE ${Q(f)} IS NULL`).get().c; if (k) throw lack(f, k) } fill.push([f, z === null ? was : `coalesce(${was},${z})`])
          }
          try { d.exec(`DROP TABLE IF EXISTS "_new_${st}"`); d.exec(ddl(st, s, '_new_' + st)); d.exec(`INSERT INTO "_new_${st}"(_n,"id"${fill.map(([f]) => ',' + Q(f)).join('')}) SELECT _n,"id"${fill.map(([, v]) => ',' + v).join('')} FROM ${Q(st)}`)
            // كان نص وصار قائمة: لو مرّت، كل قراءة للصف بعدها تطيح. فترفض مثل نص صار رقم
            for (const [f, x] of cols) if (old.includes(f) && dec[st][f] === 2 && d.prepare(`SELECT 1 FROM "_new_${st}" WHERE ${Q(f)} IS NOT NULL AND NOT ${fits(f, x)} LIMIT 1`).get()) throw Error(other(f))
            d.exec(`DROP TABLE ${Q(st)}`); d.exec(`ALTER TABLE "_new_${st}" RENAME TO ${Q(st)}`) } catch (e) { throw Object.assign(Error(`Store ${st} could not move to its new shape: ${e.message}. Nothing was changed.`), { hariri: 1 }) } if (gone.length) said.push(`Store ${st}: removed ${gone.join(', ')}`)
        }
        look(st, s); wait.delete(st); d.prepare('INSERT INTO _hariri VALUES(?,?) ON CONFLICT(name) DO UPDATE SET ddl=excluded.ddl').run(st, want)
        for (const [f, x] of Object.entries(s.f)) { const ix = `"ix_${st}_${f}"`; if (x.u) d.exec(`CREATE UNIQUE INDEX IF NOT EXISTS ${ix} ON ${Q(st)}(${Q(f)})`); else if (x.ix || core(x.d)[0] === 'row') d.exec(`CREATE INDEX IF NOT EXISTS ${ix} ON ${Q(st)}(${Q(f)})`) }
        if (s.built) d.exec(`CREATE INDEX IF NOT EXISTS "ix_Audit_marks" ON "Audit"(n) WHERE verb IN ('begin','end');` + Object.entries(GUARDS).map(([n, t]) => `CREATE TRIGGER IF NOT EXISTS "${n}" ${t}`).join(';'))
      }
      wait = null; after(); d.exec('COMMIT') } catch (e) { wait = null; d.exec('ROLLBACK'); if (copy) try { fs.rmSync(copy, { force: true }) } catch {} throw e } // ما تغيّر شي، فالنسخة ما لها داعي
      if (copy) log(`Database shape changed. A copy of the old data is in ${copy}`); said.forEach(t => log(t))
    },
    all(st, { w, b = [], so, lim, skip } = {}) { return p(`SELECT ${seen[st]} FROM ${Q(st)}${w ? ' WHERE ' + w : ''} ORDER BY ${so ? so + ',' : ''}_n${lim != null || skip ? ' LIMIT ? OFFSET ?' : ''}`).all(...b, ...(lim != null || skip ? [lim == null ? -1 : Math.max(0, lim), Math.max(0, skip || 0)] : [])).map(r => row(st, r)) },
    agg(st, a, sel, w, b) { const f = `FROM ${Q(st)}${w ? ' WHERE ' + w : ''}`; if (a === 'empty') return !p(`SELECT 1 ${f} LIMIT 1`).get(...b); return p(`SELECT ${a === 'count' ? 'count(*)' : `coalesce(sum(${Q(sel)}),0)`} v ${f}`).get(...b).v },
    get: (st, id) => row(st, p(`SELECT ${seen[st]} FROM ${Q(st)} WHERE "id"=?`).get(id)), find1: (st, f, v) => row(st, p(`SELECT ${seen[st]} FROM ${Q(st)} WHERE ${Q(f)}=? LIMIT 1`).get(enc(st, f, v))), count1: (st, f, v) => p(`SELECT count(*) c FROM ${Q(st)} WHERE ${Q(f)}=?`).get(enc(st, f, v)).c, using: (st, f, v) => p(`SELECT ${seen[st]} FROM ${Q(st)} WHERE ${Q(f)}=? ORDER BY _n`).all(enc(st, f, v)).map(r => row(st, r)), nullify: (st, f, v) => { p(`UPDATE ${Q(st)} SET ${Q(f)}=NULL WHERE ${Q(f)}=?`).run(enc(st, f, v)) },
    // قيمة حقل سري واحد، أو undefined لو الصف مو موجود. والسجل بس يقرا الصف كامل، عشان يختم بصمة أسراره
    secret(st, id, f) { const r = p(`SELECT ${Q(f)} v FROM ${Q(st)} WHERE "id"=?`).get(id); return r && val(dec[st][f], r.v) },
    full(st, id) { const r = p(`SELECT * FROM ${Q(st)} WHERE "id"=?`).get(id); return r && Object.fromEntries([['id', r.id], ...Object.entries(dec[st]).map(([f, k]) => [f, val(k, r[f])])]) },
    insert(st, r) { const f = Object.keys(defs[st].f); p(`INSERT INTO ${Q(st)}("id"${f.map(x => ',' + Q(x)).join('')}) VALUES(?${',?'.repeat(f.length)})`).run(r.id, ...f.map(x => enc(st, x, r[x]))) }, update(st, id, x) { const f = Object.keys(x); if (f.length) p(`UPDATE ${Q(st)} SET ${f.map(k => Q(k) + '=?').join(',')} WHERE "id"=?`).run(...f.map(k => enc(st, k, x[k])), id) }, remove(st, id) { p(`DELETE FROM ${Q(st)} WHERE "id"=?`).run(id) },
    mark(k, on) { if (on) p('INSERT OR REPLACE INTO _hariri VALUES(?,?)').run('#' + k, '1'); else return !!p('SELECT 1 FROM _hariri WHERE name=?').get('#' + k) },
    save(n) { d.exec('SAVEPOINT h' + n) }, keep(n) { d.exec('RELEASE h' + n) }, back(n) { d.exec(`ROLLBACK TO h${n}`); d.exec('RELEASE h' + n) },
    begin() { d.exec('BEGIN IMMEDIATE') }, commit() { d.exec('COMMIT') }, rollback() { try { d.exec('ROLLBACK') } catch {} }, close() { d.close() },
    session: { set: (id, u, e) => { p('INSERT INTO _session VALUES(?,?,?)').run(id, u, e) }, get: id => p('SELECT user, exp FROM _session WHERE id=?').get(id), del: id => { p('DELETE FROM _session WHERE id=?').run(id) }, drop: (u, but) => { p('DELETE FROM _session WHERE user=? AND id IS NOT ?').run(u, but ?? null) } },
    file: { put: (id, f) => { p('INSERT INTO _file VALUES(?,?,?,?,?,0)').run(id, f.name, f.size, f.type, f.at) }, get: id => p('SELECT name, size, type, at, used FROM _file WHERE id=?').get(id), loose: id => { p('UPDATE _file SET used=0, at=? WHERE id=?').run(Date.now(), id) },
      // يحذف من السجل كل ملف مر وقته وما يذكره أي صف، ويرجع أسماءها. مرور واحد على الجداول، مهما كان عدد الملفات
      sweep(t) {
        const old = p('SELECT id FROM _file WHERE used=0 AND at<?').all(t).map(r => r.id); if (!old.length) return old; const held = new Set()
        for (const st in defs) { if (defs[st].built) continue; const f = Object.keys(defs[st].f).map(Q); if (f.length) for (const r of d.prepare(`SELECT ${f} FROM ${Q(st)} WHERE ${f.map(x => `instr(${x},'/_f/')`).join(' OR ')}`).iterate()) for (const id of fileIds(r)) held.add(id) }
        return old.filter(id => { p(held.has(id) ? 'UPDATE _file SET used=1 WHERE id=?' : 'DELETE FROM _file WHERE id=?').run(id); return !held.has(id) })
      } }
  }; return db
}
