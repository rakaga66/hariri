// أوامر السجل: تقرا ملف القاعدة مباشرة، بدون التطبيق وبدون كوده
import fs from 'node:fs'
import crypto from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { reader } from './sqlite.js'
import { verify, accept as take, say as tell } from './audit.js'

const mac = (t, k) => crypto.createHmac('sha256', k).update(t).digest('hex'), oops = m => { throw Object.assign(Error(m), { hariri: 1 }) }
const open = (file, f, write) => { if (!fs.existsSync(file)) oops(`There is no database at ${file}`); const d = new DatabaseSync(file, { readOnly: !write }); d.exec('PRAGMA busy_timeout=5000'); try { d.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN'); const r = f(d); d.exec('COMMIT'); return r } finally { d.close() } }
const need = key => key || oops('Set HARIRI_AUDIT_KEY to the key the log was written with. Without it nobody can tell whether an entry is real.')
export const check = (file, { key, seal, lang } = {}) => { need(key); try { return open(file, d => verify({ log: reader(d), mac, key, seal, lang })) } catch (e) { if (!/malformed|not a database/.test(e.message)) throw e; return { ok: false, notes: [], bad: [{ code: 'broken', text: tell(lang, 'broken', { what: e.message }) }] } } } // قاعدة خربها أحد لين ما تنفتح
export const accept = (file, { key, why }) => { need(key); if (!why?.trim()) oops('Say why, for example: --why "wrong import, ticket 88". The reason stays in the log.'); return open(file, d => { const F = ['id', 'n', 'at', 'who', 'person', 'ip', 'via', 'verb', 'store', 'row', 'changes', 'seal'], q = d.prepare(`INSERT INTO "Audit"(${F.map(f => `"${f}"`)}) VALUES(${F.map(() => '?')})`); return take({ db: { audit: reader(d), insert: (_, r) => { q.run(...F.map(f => f === 'changes' ? JSON.stringify(r[f]) : r[f])) } }, mac, key, now: Date.now, why: why.trim(), c: { root: { via: 'accept' } } }) }, true) }

const T = {
  whole: ['The log is whole: {n} entries, from {a} to {b}.', 'السجل سليم: {n} سطر، من {a} إلى {b}.'], same: ['The data matches it: {rows} rows in {s}.', 'والبيانات تطابقه: {rows} صف في {s}.'],
  keep: ['Its seal now is:\n\n  {seal}\n\nKeep that line somewhere this server cannot change. Give it next time with --seal, and a log that was cut short or replaced by an old copy is found.', 'ختمه الآن:\n\n  {seal}\n\nاحفظ هذا السطر في مكان ما يقدر الخادم يغيّره، وعطه للفحص الجاي مع ‎--seal. كذا ينكشف السجل لو انقص آخره أو رجعت نسخة قديمة منه.'],
  bad: ['The audit log and the data do not agree:', 'السجل والبيانات ما يتفقون:'], more: ['  and {n} more', '  و{n} غيرها'], took: ['Accepted as they are now, and written in the log: {s}', 'انقبلت مثل ما هي الآن، وانكتب هذا في السجل: {s}'], nothing: ['Everything already matches. There is nothing to accept.', 'كل شي مطابق من الأساس. ما فيه شي ينقبل.']
}
const when = t => { try { return new Date(t).toISOString().replace('T', ' ').slice(0, 19) } catch { return String(t) } }, cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s
// audit [check | accept] [مشروع أو ملف .db] وخياراته. نفس القراءة في أمر hariri وفي start.js
export const HELP = `  audit [path] [--last 30] [--json]       who changed what, and when
  audit check [path] [--seal 1204:3fa9]   was the log or the data changed behind the app?
  audit accept [path] --why "reason"      keep rows that were put right by hand. The log says so

  path is the project, or a database file such as backup/app.db. --lang ar answers in Arabic.
  check and accept need the key the log is sealed with, in HARIRI_AUDIT_KEY.`
export function parse(argv) {
  const o = { cmd: '' }, opt = { json: 0, dev: 0, help: 0, last: 1, seal: 1, why: 1, lang: 1 }, L = [...argv]; if (['check', 'accept'].includes(L[0])) o.cmd = L.shift()
  while (L.length) { const a = L.shift(), m = /^--([\w-]+)(?:=([^]*))?$/.exec(a); if (!m) { if (a.startsWith('-') || o.path) oops(`Not understood: ${a}\n\n${HELP}`); o.path = a; continue } if (!Object.hasOwn(opt, m[1])) oops(`There is no --${m[1]} here.\n\n${HELP}`); if (!opt[m[1]]) { o[m[1]] = true; continue } const v = m[2] ?? L.shift(); if (v === undefined) oops(`--${m[1]} needs a value.\n\n${HELP}`); o[m[1]] = v }
  return o
}
// args: الأمر وخياراته. يرجع رقم الخروج: 0 كل شي سليم، 1 فيه شي
export function main(o, { file, key, out = console.log, err = console.error }) {
  const lang = o.lang === 'ar' ? 1 : 0, say = (k, x = {}) => T[k][lang].replace(/\{(\w+)\}/g, (_, q) => x[q] ?? '')
  if (o.cmd === 'check') {
    const r = check(file, { key, seal: o.seal, lang: o.lang }); for (const t of r.notes) out(t); if (!r.ok) { err(say('bad')); for (const b of r.bad.slice(0, 50)) err('  ' + b.text); if (r.bad.length > 50) err(say('more', { n: r.bad.length - 50 })); return 1 }
    out(say('whole', { n: r.entries, a: when(r.first), b: when(r.last.at) })); out(say('same', { rows: r.stores.reduce((a, s) => a + s.rows, 0), s: r.stores.map(s => s.name).join(', ') || '-' })); out('\n' + say('keep', { seal: `${r.last.n}:${r.last.seal}` })); return 0
  }
  if (o.cmd === 'accept') { const d = accept(file, { key, why: o.why }); out(d.length ? say('took', { s: d.join(', ') }) : say('nothing')); return 0 }
  return open(file, d => {
    const log = reader(d); if (!log.has()) { err('There is no audit log in this database.'); return 1 }
    if (o.json) { for (const e of log.all()) out(JSON.stringify({ n: e.n, at: when(e.at).replace(' ', 'T') + 'Z', who: e.who, person: e.person, ip: e.ip, via: e.via, verb: e.verb, store: e.store, row: e.row, changes: (() => { try { return JSON.parse(e.changes) } catch { return e.changes } })(), seal: e.seal })); return 0 }
    const n = o.last === undefined ? 30 : +o.last; if (!Number.isInteger(n) || n < 1) oops('--last needs a whole number, such as --last 50'); for (const e of [...log.tail(n)].reverse()) { let ch = []; try { ch = JSON.parse(e.changes) } catch {} const t = ['begin', 'end'].includes(e.verb) ? '' : ch.map(c => c.hidden ? `${c.field} (hidden)` : e.verb === 'change' ? `${c.field} ${cut(c.before ?? '-', 40)} > ${cut(c.after ?? '-', 40)}` : `${c.field} ${cut(c.after ?? c.before ?? '-', 40)}`).join(', ').replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' '); out(`${String(e.n).padStart(6)}  ${when(e.at)}  ${cut(e.who || '-', 40)}  ${e.verb} ${e.store}${e.row ? ' ' + e.row : ''}  ${t}${e.via ? `  (${cut(e.via, 60)}${e.ip ? ', ' + e.ip : ''})` : ''}`) } return 0
  })
}
