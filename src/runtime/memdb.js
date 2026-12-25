import { fileIds } from './server.js'
// قاعدة بيانات في الذاكرة: للاختبارات والـ Playground
export function memdb() {
  const eq = (a, b) => a === b || (a !== null && b !== null && typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b)) // نفس مقارنة SQLite: القوائم والسجلات محفوظة نص
  let T = {}, defs = {}, snaps = [], files = new Map(), ses = new Map(); const marks = new Set(), db = {
    sql: false, mem: true, tag: (s, r) => r, init(stores, { after = () => {} } = {}) { defs = stores; for (const s in stores) T[s] ||= new Map(); after() },
    audit: { has: () => !!T.Audit, all: () => logs(), last() { const a = logs(), e = a.at(-1); return e ? { ...e, prev: a.at(-2)?.seal || '' } : null }, marks: () => logs().filter(e => e.verb === 'begin' || e.verb === 'end'), of: (st, n) => logs().filter(e => e.store === st && e.n > n).reverse(), tail: n => logs().slice(-n).reverse(), rows: st => T[st] ? [...T[st]] : null },
    // الصف يطلع بدون حقوله السرية، مثل SQLite
    out: (st, r) => r && db.tag(st, Object.fromEntries(Object.entries(r).filter(([f]) => !defs[st].f[f]?.sec).map(([f, v]) => [f, structuredClone(v)]))), secret: (st, id, f) => { const r = T[st].get(id); return r && structuredClone(r[f] ?? null) }, full: (st, id) => structuredClone(T[st].get(id)), all: st => [...T[st].values()].map(r => db.out(st, r)), get: (st, id) => db.out(st, T[st].get(id)) || null,
    find1: (st, f, v) => { for (const r of T[st].values()) if (eq(r[f], v)) return db.out(st, r); return null }, count1: (st, f, v) => { let n = 0; for (const r of T[st].values()) if (r[f] === v) n++; return n },
    using: (st, f, v) => [...T[st].values()].filter(r => r[f] === v).map(r => db.out(st, r)), nullify(st, f, v) { for (const r of T[st].values()) if (r[f] === v) r[f] = null }, insert(st, r) { T[st].set(r.id, structuredClone(r)) }, update(st, id, p) { Object.assign(T[st].get(id), structuredClone(p)) }, remove(st, id) { T[st].delete(id) },
    mark(k, on) { if (on) marks.add(k); else return marks.has(k) },
    begin() { snaps = [copy()] }, commit() { snaps = [] }, rollback() { if (snaps.length) restore(snaps[0]); snaps = [] },
    save() { snaps.push(copy()) }, keep() { snaps.pop() }, back() { restore(snaps.pop()) },
    file: { put: (id, f) => files.set(id, { ...f, used: 0 }), get: id => files.get(id), loose: id => { const f = files.get(id); if (f) { f.used = 0; f.at = Date.now() } }, sweep: t => { const old = [...files].filter(([, f]) => !f.used && f.at < t).map(([id]) => id); if (!old.length) return old; const held = new Set(Object.entries(T).flatMap(([s, m]) => defs[s]?.built ? [] : [...m.values()].flatMap(fileIds))); return old.filter(id => held.has(id) ? (files.get(id).used = 1, false) : files.delete(id)) } },
    session: { set: (id, user, exp) => ses.set(id, { user, exp }), get: id => ses.get(id), del: id => ses.delete(id), drop: (u, but) => { for (const [k, s] of ses) if (s.user === u && k !== but) ses.delete(k) } }, dump: () => Object.fromEntries(Object.entries(T).map(([s, m]) => [s, [...m.values()]]))
  }, logs = () => [...(T.Audit?.values() || [])].map(e => ({ ...e, changes: JSON.stringify(e.changes) })), dup = m => new Map([...m].map(([k, v]) => [k, { ...v }])), copy = () => [Object.fromEntries(Object.entries(T).map(([s, m]) => [s, dup(m)])), dup(files), dup(ses)], restore = s => { [T, files, ses] = s }; return db
}
