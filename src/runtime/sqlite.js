// SQLite من داخل Node نفسه. الجداول STRICT، والقيود تنكتب في القاعدة بعد
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileIds } from './server.js'
const core = d => d[0] === 'opt' ? d[1] : d, plainKind = d => Object.values(d[1]).every(x => !x)
const sqlType = d => ({ int: 'INTEGER', money: 'INTEGER', flag: 'INTEGER', num: 'REAL', time: 'REAL', dur: 'REAL' })[core(d)[0]] || 'TEXT'
const isJson = d => ['list', 'map', 'rec', 'file', 'json'].includes(d[0]) || (d[0] === 'kind' && !plainKind(d)), Q = s => '"' + s + '"', lit = s => "'" + String(s).replace(/'/g, "''") + "'"
export function sqlite(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true }); const d = new DatabaseSync(file), cache = new Map(), p = s => { let q = cache.get(s); if (!q) { q = d.prepare(s); cache.set(s, q) } return q }; let defs = {}, dec = {}
  d.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA busy_timeout=5000;PRAGMA foreign_keys=OFF;')
  const low = s => String(s ?? '').toLowerCase(), fn = (n, f) => d.function(n, { deterministic: true }, f); fn('h_has', (a, b) => low(a).includes(low(b)) ? 1 : 0); fn('h_starts', (a, b) => String(a ?? '').startsWith(b) ? 1 : 0); fn('h_ends', (a, b) => String(a ?? '').endsWith(b) ? 1 : 0)
  const col = (f, s) => { const t = core(s.d), c = [Q(f), sqlType(s.d)], n = Q(f); if (s.d[0] !== 'opt' && s.d[0] !== 'json') c.push('NOT NULL'); if (t[0] === 'flag') c.push(`CHECK(${n} IN (0,1))`); if (t[0] === 'kind' && plainKind(t)) c.push(`CHECK(${n} IN (${Object.keys(t[1]).map(lit).join(',')}))`); if (['int', 'num', 'money'].includes(t[0]) && (t[1] !== null || t[2] !== null)) c.push(`CHECK(${[t[1] !== null && `${n}>=${t[1]}`, t[2] !== null && `${n}<=${t[2]}`].filter(Boolean).join(' AND ')})`); if (t[0] === 'text' && !s.sec && (t[1] || t[2] !== null)) c.push(`CHECK(${[t[1] && `length(${n})>=${t[1]}`, t[2] !== null && `length(${n})<=${t[2]}`].filter(Boolean).join(' AND ')})`); return c.join(' ') }
  const ddl = (st, s, name = st) => `CREATE TABLE ${Q(name)}(_n INTEGER PRIMARY KEY AUTOINCREMENT,"id" TEXT NOT NULL UNIQUE${Object.entries(s.f).map(([f, x]) => ',' + col(f, x)).join('')}) STRICT`
  const enc = (st, f, v) => v === undefined || v === null ? null : dec[st]?.[f] === 2 ? JSON.stringify(v) : typeof v === 'boolean' ? (v ? 1 : 0) : v
  const row = (st, r) => { if (!r) return null; const o = { id: r.id }, m = dec[st]; for (const f in m) { const v = r[f]; o[f] = v === null ? null : m[f] === 1 ? v === 1 : m[f] === 2 ? JSON.parse(v) : v } return db.tag(st, o) }
  const zero = s => { const t = core(s.d)[0]; return s.d[0] === 'opt' || (t === 'json' && s.init) ? 'NULL' : t === 'flag' ? '0' : t === 'list' ? "'[]'" : t === 'map' ? "'{}'" : t === 'text' && !core(s.d)[1] ? "''" : null }
  const db = {
    sql: true, tag: (s, r) => r, raw: d, file,
    init(stores, { log = () => {}, defaults = () => undefined } = {}) {
      defs = stores; d.exec('CREATE TABLE IF NOT EXISTS _hariri(name TEXT PRIMARY KEY, ddl TEXT) STRICT;CREATE TABLE IF NOT EXISTS _session(id TEXT PRIMARY KEY, user TEXT NOT NULL, exp INTEGER NOT NULL) STRICT;CREATE TABLE IF NOT EXISTS _file(id TEXT PRIMARY KEY, name TEXT NOT NULL, size INTEGER NOT NULL, type TEXT NOT NULL, at INTEGER NOT NULL, used INTEGER NOT NULL) STRICT;'); d.prepare('DELETE FROM _session WHERE exp<?').run(Date.now())
      const have = new Map(d.prepare('SELECT name, ddl FROM _hariri').all().map(r => [r.name, r.ddl])); let backed = false
      for (const [st, s] of Object.entries(stores)) {
        const want = ddl(st, s); dec[st] = Object.fromEntries(Object.entries(s.f).map(([f, x]) => [f, core(x.d)[0] === 'flag' ? 1 : isJson(core(x.d)) ? 2 : 0]))
        if (!have.has(st)) { d.exec(want) } else if (have.get(st) !== want) {
          const old = d.prepare(`SELECT name FROM pragma_table_info(${lit(st)})`).all().map(r => r.name), n = d.prepare(`SELECT count(*) c FROM ${Q(st)}`).get().c, cols = Object.entries(s.f), gone = old.filter(c => c !== '_n' && c !== 'id' && !s.f[c]), fill = []
          // القيمة للصفوف القديمة: الافتراضي المكتوب، وإلا الفراغ الطبيعي للنوع. ما نخترع رقم ولا حالة
          const lack = (f, k) => Object.assign(Error(`Store ${st} needs a value in "${f}", but ${k} saved row(s) have none. Give it a default (${f} … = value) or make it optional (?).`), { hariri: 1 })
          for (const [f, x] of cols) {
            const v = x.d[0] !== 'opt' || !old.includes(f) ? enc(st, f, defaults(st, f, x)) : null, z = v !== undefined && v !== null ? (typeof v === 'number' ? String(v) : lit(v)) : zero(x)
            if (!old.includes(f)) { if (z === null && n) throw lack(f, n); if (z !== null) fill.push([f, z]); continue }
            // نوع صارت حالاته تحمل قيم (أو رجعت بدونها) ينكتب بشكل ثاني: "a" بدل a
            const c = Q(f), t = core(x.d), was = t[0] !== 'kind' && t[0] !== 'json' ? c : dec[st][f] === 2 ? `CASE WHEN ${c} IS NULL OR json_valid(${c}) THEN ${c} ELSE json_quote(${c}) END` : `CASE WHEN json_valid(${c}) AND json_type(${c})='text' THEN ${c}->>'$' ELSE ${c} END`
            if (x.d[0] === 'opt' || x.d[0] === 'json') { fill.push([f, was]); continue }
            if (z === null) { const k = d.prepare(`SELECT count(*) c FROM ${Q(st)} WHERE ${Q(f)} IS NULL`).get().c; if (k) throw lack(f, k) } fill.push([f, z === null ? was : `coalesce(${was},${z})`])
          }
          if (n && file !== ':memory:' && !backed) { const b = file.replace(/\.db$/, '') + `.backup-${new Date().toISOString().replace(/[:.]/g, '-')}.db`; d.exec(`VACUUM INTO ${lit(b)}`); backed = true; log(`Database shape changed. A copy of the old data is in ${b}`) }
          d.exec('BEGIN IMMEDIATE'); try { d.exec(`DROP TABLE IF EXISTS "_new_${st}"`); d.exec(ddl(st, s, '_new_' + st)); d.exec(`INSERT INTO "_new_${st}"(_n,"id"${fill.map(([f]) => ',' + Q(f)).join('')}) SELECT _n,"id"${fill.map(([, v]) => ',' + v).join('')} FROM ${Q(st)}`); d.exec(`DROP TABLE ${Q(st)}`); d.exec(`ALTER TABLE "_new_${st}" RENAME TO ${Q(st)}`); d.exec('COMMIT') } catch (e) { d.exec('ROLLBACK'); throw Object.assign(Error(`Store ${st} could not move to its new shape: ${e.message}. Nothing was changed.`), { hariri: 1 }) } if (gone.length) log(`Store ${st}: removed ${gone.join(', ')}`)
        }
        d.prepare('INSERT INTO _hariri VALUES(?,?) ON CONFLICT(name) DO UPDATE SET ddl=excluded.ddl').run(st, want)
        for (const [f, x] of Object.entries(s.f)) { const ix = `"ix_${st}_${f}"`; if (x.u) d.exec(`CREATE UNIQUE INDEX IF NOT EXISTS ${ix} ON ${Q(st)}(${Q(f)})`); else if (x.ix || core(x.d)[0] === 'row') d.exec(`CREATE INDEX IF NOT EXISTS ${ix} ON ${Q(st)}(${Q(f)})`) }
      }
    },
    all(st, { w, b = [], so, lim, skip } = {}) { return p(`SELECT * FROM ${Q(st)}${w ? ' WHERE ' + w : ''} ORDER BY ${so ? so + ',' : ''}_n${lim != null || skip ? ' LIMIT ? OFFSET ?' : ''}`).all(...b, ...(lim != null || skip ? [lim == null ? -1 : Math.max(0, lim), Math.max(0, skip || 0)] : [])).map(r => row(st, r)) },
    agg(st, a, sel, w, b) { const f = `FROM ${Q(st)}${w ? ' WHERE ' + w : ''}`; if (a === 'empty') return !p(`SELECT 1 ${f} LIMIT 1`).get(...b); return p(`SELECT ${a === 'count' ? 'count(*)' : `coalesce(sum(${Q(sel)}),0)`} v ${f}`).get(...b).v },
    get: (st, id) => row(st, p(`SELECT * FROM ${Q(st)} WHERE "id"=?`).get(id)), find1: (st, f, v) => row(st, p(`SELECT * FROM ${Q(st)} WHERE ${Q(f)}=? LIMIT 1`).get(enc(st, f, v))), count1: (st, f, v) => p(`SELECT count(*) c FROM ${Q(st)} WHERE ${Q(f)}=?`).get(enc(st, f, v)).c, nullify: (st, f, v) => { p(`UPDATE ${Q(st)} SET ${Q(f)}=NULL WHERE ${Q(f)}=?`).run(enc(st, f, v)) },
    insert(st, r) { const f = Object.keys(defs[st].f); p(`INSERT INTO ${Q(st)}("id"${f.map(x => ',' + Q(x)).join('')}) VALUES(?${',?'.repeat(f.length)})`).run(r.id, ...f.map(x => enc(st, x, r[x]))) }, update(st, id, x) { const f = Object.keys(x); if (f.length) p(`UPDATE ${Q(st)} SET ${f.map(k => Q(k) + '=?').join(',')} WHERE "id"=?`).run(...f.map(k => enc(st, k, x[k])), id) }, remove(st, id) { p(`DELETE FROM ${Q(st)} WHERE "id"=?`).run(id) },
    mark(k, on) { if (on) p('INSERT OR REPLACE INTO _hariri VALUES(?,?)').run('#' + k, '1'); else return !!p('SELECT 1 FROM _hariri WHERE name=?').get('#' + k) },
    save(n) { d.exec('SAVEPOINT h' + n) }, keep(n) { d.exec('RELEASE h' + n) }, back(n) { d.exec(`ROLLBACK TO h${n}`); d.exec('RELEASE h' + n) },
    begin() { d.exec('BEGIN IMMEDIATE') }, commit() { d.exec('COMMIT') }, rollback() { try { d.exec('ROLLBACK') } catch {} }, close() { d.close() },
    session: { set: (id, u, e) => { p('INSERT INTO _session VALUES(?,?,?)').run(id, u, e) }, get: id => p('SELECT user, exp FROM _session WHERE id=?').get(id), del: id => { p('DELETE FROM _session WHERE id=?').run(id) }, drop: (u, but) => { p('DELETE FROM _session WHERE user=? AND id IS NOT ?').run(u, but ?? null) } },
    file: { put: (id, f) => { p('INSERT INTO _file VALUES(?,?,?,?,?,0)').run(id, f.name, f.size, f.type, f.at) }, get: id => p('SELECT name, size, type, at, used FROM _file WHERE id=?').get(id), loose: id => { p('UPDATE _file SET used=0, at=? WHERE id=?').run(Date.now(), id) },
      // يحذف من السجل كل ملف مر وقته وما يذكره أي صف، ويرجع أسماءها. مرور واحد على الجداول، مهما كان عدد الملفات
      sweep(t) {
        const old = p('SELECT id FROM _file WHERE used=0 AND at<?').all(t).map(r => r.id); if (!old.length) return old; const held = new Set()
        for (const st in defs) { const f = Object.keys(defs[st].f).map(Q); if (f.length) for (const r of d.prepare(`SELECT ${f} FROM ${Q(st)} WHERE ${f.map(x => `instr(${x},'/_f/')`).join(' OR ')}`).iterate()) for (const id of fileIds(r)) held.add(id) }
        return old.filter(id => { p(held.has(id) ? 'UPDATE _file SET used=1 WHERE id=?' : 'DELETE FROM _file WHERE id=?').run(id); return !held.has(id) })
      } }
  }; return db
}
