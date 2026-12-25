// نواة الخادم: ما تعرف نوع الشبكة ولا قاعدة البيانات. القواعد والتحقق والاستعلامات الحية هنا
import { Doc, serialize, rawInto, parseInto } from './dom.js'
import * as std from './std.js'
import * as core from './core.js'
import { ledger, shapeOf } from './audit.js'

// عناوين الملفات المرفوعة داخل أي قيمة، حتى لو كانت وسط نص أو سجل
export const fileIds = v => { const s = typeof v === 'string' ? v : JSON.stringify(v) ?? ''; return s.includes('/_f/') ? [...s.matchAll(/\/_f\/([\w-]+\.\w+)/g)].map(m => m[1]) : [] }
export const MAX = { read: 6000, change: 600, api: 1200, upload: 60 }
const RTL = new Set(['ar', 'he', 'fa', 'ur']), Fail = core.$Fail
export const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0) }
const M = {
  need: ['{f} is required', '{f}: لا تتركها فاضية'], short: ['{f} must be at least {n} characters', '{f}: أقل طول هو {n}'], long: ['{f} must be at most {n} characters', '{f}: أكبر طول هو {n}'], low: ['{f} must be {n} or more', '{f}: لازم {n} أو أكثر'], high: ['{f} must be {n} or less', '{f}: لازم {n} أو أقل'],
  type: ['{f} has the wrong type', '{f}: النوع غير صحيح'], email: ['{f} is not a valid email', '{f}: اكتب بريد صحيح'], url: ['{f} is not a valid address', '{f}: اكتب رابط صحيح'], unique: ['{f} is already used', '{f}: مستخدم من قبل'], deny: ['You are not allowed to do this', 'ما عندك صلاحية لهالإجراء'], sign: ['Please sign in first', 'سجّل دخولك أول'],
  gone: ['This item no longer exists', 'هالعنصر ما عاد موجود'], used: ['It is still used by {n} {st}', 'لا يزال مستخدم في {n} من {st}'], held: ['It is still in use elsewhere', 'لا يزال مستخدم في مكان ثاني'], login: ['Wrong email or password', 'البريد أو كلمة السر غير صحيحة'], slow: ['Too many attempts. Try again in a few minutes.', 'محاولات كثيرة. جرّب بعد كم دقيقة.'], big: ['This is larger than {n} MB', 'هذا أكبر من {n} ميقا'], bad: ['This request does not match the app', 'الطلب ما يطابق التطبيق'], file: ['{f} is not an accepted file', 'الملف {f} نوعه غير مقبول']
}
const say = (lang, k, x = {}) => M[k][lang === 'ar' ? 1 : 0].replace(/\{(\w+)\}/g, (_, n) => x[n] ?? ''), nice = (f, lang) => !f ? '' : (lang === 'ar' && Object.hasOwn(NAMED, f) && NAMED[f]) || std.$text_capital(f.replace(/_/g, ' '))
// أسماء الحقول الشائعة، عشان الرسالة العربية ما يطلع فيها «Email». الحقل اللي مو هنا يطلع باسمه
const NAMED = { email: 'البريد', password: 'كلمة السر', name: 'الاسم', username: 'اسم المستخدم', phone: 'الجوال', mobile: 'الجوال', title: 'العنوان', body: 'النص', text: 'النص', message: 'الرسالة', note: 'الملاحظة', notes: 'الملاحظات', description: 'الوصف', price: 'السعر', amount: 'المبلغ', total: 'المجموع', quantity: 'الكمية', count: 'العدد', date: 'التاريخ', day: 'اليوم', time: 'الوقت', hour: 'الساعة', city: 'المدينة', address: 'العنوان', country: 'الدولة', image: 'الصورة', photo: 'الصورة', file: 'الملف', url: 'الرابط', link: 'الرابط', age: 'العمر', code: 'الرمز', color: 'اللون', status: 'الحالة', category: 'التصنيف' }
const DESC_FAIL = (c, k, f, x) => { throw new Fail(say(c.lang, k, { f: nice(f, c.lang) || (c.lang === 'ar' ? 'القيمة' : 'Value'), ...x }), { code: 400, field: f }) }
// يحوّل قيمة جاية من برا إلى نوعها، أو يرفضها
export function as(c, v, d, f) {
  const bad = (k, x) => DESC_FAIL(c, k, f, x)
  if (d[0] === 'opt') return v === null || v === undefined || (v === '' && d[1][0] !== 'text') ? null : as(c, v, d[1], f)
  if (v === null && d[0] === 'json') return null // «ولا شي» قيمة صحيحة في json
  if (v === null || v === undefined) bad('need')
  switch (d[0]) {
    case 'text': { if (typeof v !== 'string') bad('type'); if (v.includes('\u0000')) bad('type'); if (d[3] === 'email') { if (v.length > 400) bad('email'); v = v.trim().toLowerCase(); if (v.length > 254 || !/^[^\s@"<>]+@[^\s@"<>.]+(\.[^\s@"<>.]+)+$/.test(v)) bad('email') } if (d[3] === 'url' && !/^(https?:\/\/|\/)\S*$/i.test(v)) bad('url'); const n = [...v].length; if (d[1] !== null && (d[3] === 'password' ? [...v.replace(/\p{M}/gu, '')].length : n) < d[1]) bad(n === 0 || !v.trim() ? 'need' : 'short', { n: d[1] }); if (d[1] > 0 && !v.trim()) bad('need'); if (d[2] !== null && n > d[2]) bad('long', { n: d[2] }); if (d[2] === null && n > 200000) bad('long', { n: 200000 }); return v }
    case 'int': case 'num': case 'money': if (typeof v !== 'number' || !Number.isFinite(v) || (d[0] !== 'num' && !Number.isSafeInteger(v))) bad('type'); if (d[1] !== null && v < d[1]) bad('low', { n: d[0] === 'money' ? c.fmt(d[1]) : d[1] }); if (d[2] !== null && v > d[2]) bad('high', { n: d[0] === 'money' ? c.fmt(d[2]) : d[2] }); return v
    case 'flag': if (typeof v !== 'boolean') bad('type'); return v
    case 'time': case 'dur': if (typeof v !== 'number' || !Number.isFinite(v)) bad('type'); return v
    case 'list': if (!Array.isArray(v) || v.length > 10000) bad('type'); if (d[2] !== null && v.length < d[2]) bad('low', { n: d[2] }); if (d[3] !== null && v.length > d[3]) bad('high', { n: d[3] }); return v.map(x => as(c, x, d[1], f))
    case 'map': { if (typeof v !== 'object' || Array.isArray(v)) bad('type'); const o = {}; for (const k of Object.keys(v)) if (k !== '__proto__') o[k] = as(c, v[k], d[1], f); return o }
    case 'rec': { if (typeof v !== 'object' || Array.isArray(v)) bad('type'); const o = {}; for (const k in d[1]) o[k] = as(c, v[k], d[1][k], k); return o }
    case 'row': { const id = typeof v === 'string' ? v : v.id; if (typeof id !== 'string' || id.length > 64) bad('type'); return { id } }
    case 'kind': { const n = typeof v === 'object' ? v.$ : v; if (typeof n !== 'string' || !Object.hasOwn(d[1], n)) bad('type'); const q = d[1][n]; if (!q) return n; const o = { $: n }; for (const k in q) o[k] = as(c, v[k], q[k], k); return o }
    case 'file': { const q = typeof v === 'object' && typeof v.url === 'string' && (c.file ? c.file(v.url) : v); if (!q || (d[1] && !String(q.type).startsWith(d[1] + '/'))) bad('file'); return { url: q.url || v.url, name: q.name, size: q.size, type: q.type } }
    // اللون يدخل في CSS، فما نقبل إلا صيغة لون معروفة
    case 'color': if (!std.$iscolor(v)) bad('type'); return v
    case 'json': return v
  }
  bad('type')
}
export const fromJson = s => { if (std.$deep(s)) throw Error('nested too deeply'); return JSON.parse(s) }
export function createApp({ client, server, meta, db, host, dev, limits = {} }) {
  let book = null, key = null // سجل التدقيق ومفتاحه، لو البرنامج يبيه
  const progs = {}, langs = meta.langs.length ? meta.langs : [meta.lang || 'en'], now = () => host.now(), P0 = () => prog(langs[0])
  const bind = v => v === undefined || v === null ? null : v !== v ? '' : // NaN: علاقة مستورة (شف same)، وما فيه صف رقمه فاضي
    typeof v === 'boolean' ? (v ? 1 : 0) : typeof v === 'object' ? JSON.stringify(v) : v
  const prog = l => progs[l] ||= server({ lang: l, cur: meta.currency, now, $db, $b: bind, $as: (v, d) => { try { return v == null || holds(d) ? null : as({ lang: l, fmt: String }, v, d) } catch { return null } }, $bg: f => { depth ? later.push(f) : bg(f) }, $plain: (c, v, js) => plain(c, v, js), $js: js, $hush: hush, $open: (c, v) => v && typeof v === 'object' && isRow(v) ? plain(c, v) : v, $spread: (c, v, fs) => spread(c, v, fs), ext: host.ext || {}, $rand: host.rand })
  const S = st => P0().stores[st], names = () => Object.keys(P0().stores), D = d => d[0] === 'opt' ? d[1] : d
  let touched = null, depth = 0, later = [], undo = [], marks = 0 // اللي بالخلفية يبدأ بعد الحفظ، وما يبدأ لو فشلت الخطوة
  const bg = f => { Promise.resolve().then(f).catch(e => host.log(e)) }

  class Ctx {
    constructor(o) { Object.assign(this, { lang: langs[0], me: null, trusted: false, ip: '', rows: new Map(), out: { cookies: [] }, sid: null, writes: 0 }, o); this.root = this }
    trust() { if (this.trusted) return this; const c = Object.create(this); c.trusted = true; return c }
    get p() { return prog(this.lang) }
    // ملف مرفوع عندنا فعلًا؟ اسمه ونوعه وحجمه من سجل الرفع، مو من كلام المتصفح
    file(url) { if (host.file) return host.file(url); if (tight && this.far && !(url = lent(this, url))) return null; if (!/^\/_f\/[\w-]+(\.\w+)?$/.test(url)) return null; const f = db.file.get(url.slice(4)); return f && { ...f, url } }
    fmt(n) { return this.p.$fmt ? this.p.$fmt(n) : String(n / 100) }
    fail(k, code = 400, x) { throw new Fail(say(this.lang, k, x), { code }) }
    deny() { this.fail(this.me ? 'deny' : 'sign', this.me ? 403 : 401) }
    secret(n) { const v = host.secret(n); if (v == null || v === '') throw Error(`Secret ${n} is not set. Set the environment variable ${(P0().secrets.find(s => s[0] === n) || [])[1] || n}.`); return v }
    hash(v) { return host.sha(String(v)) } sign(t, k) { return host.hmac(t, k) } same(a, b) { return host.same(String(a), String(b)) }
    http(m, url, a, b) { return host.http(m, url, m === 'get' ? null : plain(this, a), (m === 'get' ? a : b)?.headers) }
    async signup(rec) { if (this.ip && !limit('signup:' + home(this), 20, 600000)) this.fail('slow', 429); const s = S(P0().user); const row = $db.add(this.trust(), P0().user, { ...rec, [s.pw]: rec[s.pw] }, true); await start(this, row) }
    async login(e, p, page) {
      // نفس الحساب بأي كتابة ينعد مرة وحدة: "0555" و555 لو الحقل رقم، والحروف الكبيرة والصغيرة لو بريد
      const st = P0().user, s = S(st), d = D(s.f[s.login].d), t = String(e ?? '').slice(0, 400).trim(), v = ['int', 'num', 'money', 'time'].includes(d[0]) ? (t && Number.isFinite(+t) ? +t + 0 : null) : d[3] === 'email' ? t.toLowerCase() : t
      const row = v === null ? null : db.find1(st, s.login, v), who = row ? row.id : '\n' + v, tag = tight && row ? tagged(this, row) : ''; if (page) spend(this, 'change', tag ? 'account ' + row.id : payer(this))
      // متصفح دخل هذا الحساب قبل: له عدّاده لحاله، فمحاولات غيره ما توقفه. والباقي ينعدون على العنوان وعلى الحساب، والحساب اللي مو موجود نفس الشي
      // نسأل كل العدّادات أول، وما نعد إلا لو كلها سمحت: المحاولة المرفوضة ما تعبي عدّاد غيرها، ولا تحجز مكان جديد في الذاكرة
      const spent = tag ? [['tag:' + tag, 8, 300000], ['devices:' + row.id, 40, 600000, guesses]] : [['login:' + home(this) + ':' + who, 8, 300000], ['login:' + home(this), 40, 300000], ...(tight ? [row ? [row.id, 10, 600000, guesses] : ['account:' + who, 10, 600000]] : [])]
      if (!spent.every(q => fits(...q))) this.fail('slow', 429); for (const [k, n, ms, of] of spent) limit(k, n, ms, 1, of)
      const ok = await host.checkPw(String(p ?? ''), row ? db.secret(st, row.id, s.pw) : null); if (!row || !ok) { if (book) $db.tx(() => book.sign(this, 'failed', row ? st : '', row), this); this.fail('login', 401) }
      for (const [k, , , of = hits] of spent) { const h = of.get(k); if (h) h.a = Math.max(0, h.a - 1) } hits.delete(spent[0][0]); await start(this, row, tag) // الدخول الصحيح ما ينعد محاولة
    }
    async logout() { const was = this.root.me; $db.tx(() => { if (this.root.sid) db.session.del(this.root.sid); if (book && was) book.sign(this, 'logout', P0().user, was) }, this); this.root.sid = null; this.root.me = null; this.out.cookies.push(['', 0]) }
  }
  // مع السجل: رقم الجلسة مختوم بالمفتاح ومعه صاحبها، فاللي يكتب في القاعدة ما يقدر يصنع جلسة باسم أحد
  const tight = meta.strict, LIFE = tight ? 43200 : 30 * 86400 // الصارم: الدخول 12 ساعة، واللي دخل قبل ما ينكتب strict يدخل من جديد
  const sid = t => tight ? host.hmac(`strict session ${LIFE}\n${t}`, key) : book ? host.hmac('session\n' + t, key) : host.sha(t)
  // علامة المتصفح اللي سبق ودخل هذا الحساب: ما تدخّل أحد، بس تفرقه عن غريب يجرّب كلمات سر. مختومة على الحساب وكلمة سره الحالية، فاللي يعرف كلمة سر قديمة ما تنفعه
  const tagOf = (row, n) => host.hmac(`tag\n${row.id}\n${n}\n${db.secret(P0().user, row.id, S(P0().user).pw)}`, key)
  const tagged = (c, row) => { const m = /^([\w-]{22})\.([0-9a-f]{64})$/.exec(c.root.tag || ''); return m && host.same(tagOf(row, m[1]), m[2]) ? m[1] : '' }
  // الصارم: عنوان الملف ما يفتح إلا مع إثبات مختوم باسم الشخص. الإثبات ينعطى مع الصف اللي يحق له يقراه، وعمره يومين كحد أقصى
  const proof = (id, who, day) => host.hmac(`file\n${id}\n${who}\n${day}`, key).slice(0, 32), today = () => Math.floor(now() / 864e5), far = c => { if (!tight) return c; const o = Object.create(c); o.far = 1; return o }
  const lend = (c, url) => { const m = /^\/_f\/([\w-]+\.\w+)$/.exec(url); if (!tight || !m) return url; const day = today(); return `${url}?${day.toString(36)}.${proof(m[1], c.me?.id || '', day)}` }
  const lent = (c, url) => { const m = /^(\/_f\/([\w-]+\.\w+))\?([0-9a-z]{1,8})\.([0-9a-f]{32})$/.exec(url); if (!m) return null; const day = parseInt(m[3], 36), t = today(); return (day === t || day === t - 1) && ['', ...(c.me ? [c.me.id] : [])].some(w => host.same(proof(m[2], w, day), m[4])) ? m[1] : null }
  const filed = new WeakMap(), holds = d => { if (!tight || !Array.isArray(d)) return false; if (d[0] === 'file') return true; let v = filed.get(d); if (v === undefined) { filed.set(d, false); filed.set(d, v = ['opt', 'list', 'map'].includes(d[0]) ? holds(d[1]) : d[0] === 'rec' ? Object.values(d[1]).some(holds) : d[0] === 'kind' ? Object.values(d[1]).some(q => q && Object.values(q).some(holds)) : false) } return v }
  const hand = (c, v, d) => { if (v == null || !holds(d)) return v; const all = q => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, q[k] ? hand(c, x, q[k]) : x])); switch (d[0]) { case 'file': return { ...v, url: lend(c, v.url) }; case 'opt': return hand(c, v, d[1]); case 'list': return v.map(x => hand(c, x, d[1])); case 'map': return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, hand(c, x, d[1])])); case 'rec': return all(d[1]); case 'kind': return typeof v === 'object' ? all(d[1][v.$] || {}) : v } return v }
  // حقول الملفات الجاية من المتصفح تنفحص هنا، قبل ما تدخل الكود اللي ما يفرق بين كلام المتصفح وكلام القاعدة
  const take = (c, st, v) => tight ? Object.fromEntries(Object.entries(v).map(([k, x]) => { const s = Object.hasOwn(S(st).f, k) && S(st).f[k]; return [k, s && holds(s.d) && x !== undefined ? as(far(c), x, s.d, k) : x] })) : v
  const start = async (c, row, tag) => { const t = book ? host.token() + '.' + row.id : host.token(), id = sid(t); $db.tx(() => { if (c.root.sid) db.session.del(c.root.sid); db.session.set(id, row.id, now() + LIFE * 1000); book?.sign(c, 'login', P0().user, row) }, c); c.root.sid = id; c.root.me = row; c.out.cookies.push([t, LIFE]); if (tight) c.out.mark = tag || host.token().slice(0, 22) }
  // تنحسب وقت الرد، من كلمة السر اللي في القاعدة فعلًا بعد ما خلص كل شي
  const marked = c => { const n = c.out.mark, row = n && c.root.me && db.get(P0().user, c.root.me.id); return row ? `${n}.${tagOf(row, n)}` : '' }
  // عدّاد نافذة منزلقة: رقمين لكل مفتاح بدل قائمة أوقات، فما يبطأ مع كثرة الطلبات. لو امتلأ نشيل المنتهي ثم الأقدم، وما نمسح الكل
  // محاولات الحسابات الموجودة في خريطة لحالها ما ينشال منها شي قبل وقته، فمحد يصفّرها بعناوين كثيرة. حجمها ما يزيد عن عدد الحسابات
  const hits = new Map(), guesses = new Map(); let swept = 0, room = 10000
  const old = (of, t) => { for (const [a, x] of of) if (t - x.t >= 2 * x.ms) of.delete(a) }
  const limit = (k, n, ms, cost = 1, of = hits) => {
    if (n === false) return true; const t = now(); let h = of.get(k), w = h ? Math.floor((t - h.t) / ms) : 0
    if (!h) { if (of === guesses) { if (of.size >= room) { old(of, t); room = Math.max(10000, 2 * of.size) } } else if (of.size >= 50000) { if (Math.abs(t - swept) > 5000) { old(of, t); swept = t } if (of.size >= 50000) of.delete(of.keys().next().value) } of.set(k, h = { t, ms, a: 0, b: 0 }) }
    else if (w > 0) { h.b = w === 1 ? h.a : 0; h.a = 0; h.t += w * ms }
    if (h.b * (1 - (t - h.t) / ms) + h.a + cost > n) return false; h.a += cost; return true
  }
  // يسأل بس: فيه مكان لواحد زيادة؟ ما يعد ولا يحجز
  const fits = (k, n, ms, of = hits) => { const t = now(), h = of.get(k); if (!h) return n >= 1; const w = Math.floor((t - h.t) / ms), a = w ? 0 : h.a, b = w ? w === 1 ? h.a : 0 : h.b; return b * (1 - ((t - h.t) / ms - w)) + a + 1 <= n }

  // حدود الدقيقة لكل عنوان. كل قراءة تنحسب لحالها حتى لو جو كلهم في طلب واحد. اللي يرسله الخادم من نفسه ما ينحسب
  const home = c => c.root.home || c.ip // عنوان واحد أو بيت IPv6 كامل: عليه الحدود، والسجل يكتب العنوان نفسه
  // الصارم: كل موظف وحده، لأن الشركة كلها غالبًا وراء عنوان واحد. والدخول من متصفح دخل قبل ينحسب على حسابه، عشان غريب على نفس العنوان ما يسد الباب عليه
  const payer = c => tight && c.me ? 'me ' + c.me.id : home(c)
  const spend = (c, kind, who = payer(c)) => { if (limits !== false && c.ip && !limit(kind + ':' + who, limits[kind] ?? MAX[kind], 60000)) c.fail('slow', 429) }

  // ─── القواعد ───
  const pass = (c, rs, row) => rs.some(q => 'all' in q ? q.all : !(q.me && !c.me) && (() => { const w = q.f(c.trust()); return !!w.w(row) })())
  const allowed = (c, verb, st, row, fields) => { if (c.trusted) return true; const s = c.p.stores[st], fr = s.fr[verb] || {}, own = fields ? fields.filter(f => fr[f]) : []; if (own.some(f => !pass(c, fr[f], row))) return false; return fields && verb === 'change' && own.length === fields.length ? true : pass(c, s.r[verb], row) }
  const touch = (c, st) => { c.root.writes++; (c.root.wrote ||= new Set()).add(st); c.root.rows.clear(); (touched ||= new Set()).add(st); if (!depth) commit() }
  // قيمة تطلع كاملة (json و print وحقل json وجسم http): كل صف فيها يصير سجل عادي، بدون أسرار وبدون اللي ما يحق للشخص يقراه
  const isRow = v => typeof v.$st === 'string' && !Object.prototype.propertyIsEnumerable.call(v, '$st')
  // الأسرار ما هي في الصف. هذا بابها الوحيد: المترجم يناديه لما ينكتب اسم الحقل، والقص والطباعة وJavaScript ما يوصلونه
  // fresh: أسرار صف ما انحفظ للحين، لأن قواعد create و change ممكن تسأل عنها. و late: أسرار صف راح في نفس الطلب (انحذف، أو انضاف داخل try فشلت)، ما عدا كلمة السر
  const fresh = new WeakMap(), late = new WeakMap(), isSec = (st, f) => !!S(st).f[f]?.sec, keep1 = (c, st, id, x) => { x = Object.fromEntries(Object.entries(x).filter(([f]) => isSec(st, f) && D(S(st).f[f].d)[3] !== 'password')); let m = late.get(c.root); if (!m) late.set(c.root, m = new Map()); m.set(st + ':' + id, x) }, part = (st, r) => { const o = {}, x = {}; for (const f in r) (isSec(st, f) ? x : o)[f] = r[f]; return [o, x] }
  const lock = (c, r, f) => { if (r == null) return null; if (!isRow(r)) return r[f] ?? null; const fr = c.p.stores[r.$st].fr.read?.[f]; if (fr && !c.trusted && !pass(c, fr, r)) return null; const x = fresh.get(r); if (x && Object.hasOwn(x, f)) return x[f] ?? null; const v = db.secret(r.$st, r.id, f), was = v === undefined && late.get(c.root)?.get(r.$st + ':' + r.id); if (v === undefined && !(was && Object.hasOwn(was, f))) c.fail('gone', 404); return was ? was[f] : v }
  const cell = (c, r, f) => { if (!isRow(r)) return r[f] ?? null; const fr = (c ? c.p : P0()).stores[r.$st].fr.read?.[f]; return fr && !c?.trusted && !(c && pass(c, fr, r)) ? null : r[f] ?? null }
  const plain = (c, v, go) => { // go: 2 أو 3 داخلة على JavaScript، و3 لو دوالنا اللي فيها ممكن تستلم دوال منه. 1 طالعة لشخص، فملفات صفوفها معها إثباتها
    // دالة تنعطى لكود JavaScript: اللي ترجعه له ينقص بعد. ونفس الدالة تطلع له نفسها كل مرة، عشان يقدر يشيلها بعد ما يحفظها
    if (typeof v === 'function') {
      if (raw.has(v)) return raw.get(v); if (theirs.has(v)) return v; let m = gone.get(v); if (!m) gone.set(v, m = new WeakMap()); let l = m.get(c); if (!l) m.set(c, l = {}); if (l[go]) return l[go]
      const f = like(v, function (...a) { const x = Reflect.apply(v, this, a.map(y => js(c, y, go !== 2))); return typeof x?.then === 'function' ? x.then(y => plain(c, y, go)) : plain(c, x, go) }); theirs.add(f); return l[go] = f
    }
    if (v === null || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(x => plain(c, x, go)); if (go > 1 && !isRow(v)) { if (raw.has(v)) return raw.get(v); if (!simple(v)) return v } const o = {} // تاريخ أو Map أو غيره: سواه JavaScript، فيرجع له مثل ما هو
    if (isRow(v)) { o.id = v.id; for (const [f, q] of Object.entries(S(v.$st).f)) if (!q.sec) { const x = plain(c, cell(c, v, f), go); o[f] = go === 1 ? hand(c, x, q.d) : x } } else for (const k of Object.keys(v)) if (k !== '__proto__') o[k] = plain(c, v[k], go)
    return o
  }
  // العكس: قيمة جاية من JavaScript. الدالة اللي فيها ما تستلم إلا اللي ينقص، وما توصلها قيمتنا اللي هي محفوظة فيها (this)، واللي ترجعه مثلها
  const theirs = new WeakSet(), raw = new WeakMap(), gone = new WeakMap(), like = (v, f) => Object.defineProperty(f, 'length', { value: v.length, configurable: true })
  const simple = v => { const p = Object.getPrototypeOf(v); return p === null || p === Object.prototype || Array.isArray(v) }
  // دوال JavaScript داخل json: ترجع له مثل ما هي. اللي ما وصلنا له ينلف مثل دوالنا، فما يضر
  const mark = v => { const seen = new Set(), todo = [v]; for (let n = 0; todo.length && n < 10000; n++) { const x = todo.pop(); if (typeof x === 'function') theirs.add(x); else if (x !== null && typeof x === 'object' && !seen.has(x) && simple(x)) { seen.add(x); for (const k of Object.keys(x).slice(0, 10000)) { const y = Object.getOwnPropertyDescriptor(x, k)?.value; if (typeof y === 'object' || typeof y === 'function') todo.push(y) } } } }
  const inn = (c, v, own) => { // ما نسأل القيمة وش فيها: ممكن تخبي دوالها (Proxy أو قائمة لها دالة). نوعها قال فيه دوال، فتنلف كلها
    if (typeof v === 'function') { if (raw.has(v)) return v; const f = like(v, (...a) => inn(c, Reflect.apply(v, own, a.map(x => plain(c, x, 3))))); raw.set(f, own ? (...a) => Reflect.apply(v, own, a) : v); return f }
    if (v === null || typeof v !== 'object') return v; if (typeof v.then === 'function') return Promise.resolve(v).then(x => inn(c, x))
    const get = k => { const x = Reflect.get(v, k, v); return inn(c, x, typeof x === 'function' ? v : undefined) }
    if (Array.isArray(v)) { const l = Array.from(v, x => inn(c, x)); for (let p = v; p && p !== Array.prototype && p !== Object.prototype; p = Object.getPrototypeOf(p)) for (const k of p === v && Object.keys(v).length === v.length ? [] : Object.getOwnPropertyNames(p)) if (!(k in l)) Object.defineProperty(l, k, { get: () => get(k), configurable: true }); return l }
    const p = new Proxy({}, { get: (_, k) => get(k), has: (_, k) => k in v, ownKeys: () => Reflect.ownKeys(v), getOwnPropertyDescriptor: (_, k) => { const d = Object.getOwnPropertyDescriptor(v, k); return d && { value: get(k), enumerable: d.enumerable, writable: true, configurable: true } } }); raw.set(p, v); return p
  }
  const js = (c, v, fn) => { if (v !== null && typeof v === 'object' && typeof v.then === 'function') return Promise.resolve(v).then(x => js(c, x, fn)); if (fn) return inn(c, v); mark(v); return v }
  // مكان نوعه «ما يرجّع شي»: d وين الدوال داخل القيمة
  const still = new WeakMap(), hush = (v, d) => { if (v == null) return v; if (d === 1) { let f = still.get(v); if (!f) still.set(v, f = like(v, (...a) => { const x = v(...a); return typeof x?.then === 'function' ? x.then(() => null) : null })); return f } if (Array.isArray(d)) return Array.isArray(v) ? v.map(x => hush(x, d[0])) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, hush(x, d[0])])); const o = { ...v }; for (const k in d) o[k] = hush(v[k], d[k]); return o }
  const spread = (c, r, fs) => { const o = {}; if (r) for (const f of fs) o[f] = f === 'id' ? r.id : !isRow(r) ? r[f] ?? null : D(S(r.$st).f[f].d)[0] === 'row' ? $db.rel(c, r, f) : isSec(r.$st, f) ? lock(c, r, f) : cell(c, r, f); return o }
  const norm = (c, st, f, v) => { const s = S(st).f[f]; if (!s) DESC_FAIL(c, 'type', f); let x = as(c, v, s.d, f); const d = D(s.d); if (x === null) return null; if (d[0] === 'row') { if (!db.get(d[1], x.id)) c.fail('gone', 404); return x.id } if (s.sec && d[3] === 'password') return host.hashPw(x); return typeof x === 'object' ? plain(c, x) : x }
  // صف انحذف أو تغيّر حقله: ملفاته القديمة ترجع مرشحة للحذف، والتنظيف يتأكد إن ما فيه صف ثاني يستخدمها
  const loose = (row, fs) => { for (const f of fs) { const v = isSec(row.$st, f) ? D(S(row.$st).f[f].d)[3] === 'password' ? null : db.secret(row.$st, row.id, f) : row[f]; if (v && typeof v !== 'number') for (const id of fileIds(v)) db.file.loose(id) } }
  const uniq = (c, st, row, only) => { for (const [f, s] of Object.entries(S(st).f)) if (s.u && row[f] != null && (!only || only.includes(f))) { const o = db.find1(st, f, row[f]); if (o && o.id !== row.id) DESC_FAIL(c, 'unique', f) } }
  const ruleSql = (c, st) => { // قاعدة القراءة كشرط
    if (c.trusted) return { all: 1 }; const rs = c.p.stores[st].r.read; if (rs.some(q => q.all === true)) return { all: 1 }; const ps = rs.filter(q => q.f && !(q.me && !c.me)).map(q => q.f(c.trust())); if (!ps.length) return { none: 1 }
    return { w: row => ps.some(p => p.w(row)), s: ps.every(p => p.sw && !p.rw) ? { sw: '(' + ps.map(p => '(' + p.sw + ')').join(' OR ') + ')', sb: ps.flatMap(p => p.sb) } : null }
  }
  // التغيير وسطره في السجل ينحفظون سوا، حتى في دالة تنتظر
  const kept = (c, f) => book ? $db.tx(f, c) : f()
  const $db = {
    find(c, p) {
      c.root.reads?.add(p.st); const ru = ruleSql(c, p.st), zero = { get: null, first: null, count: 0, sum: 0, empty: true }[p.get !== undefined ? 'get' : p.agg]
      if (ru.none) return zero === undefined ? [] : zero
      if (p.get !== undefined) { const id = p.get?.id ?? p.get, k = p.st + ':' + id, r = id == null ? null : c.root.rows.get(k) || db.get(p.st, String(id)); if (r) c.root.rows.set(k, r); return r && (ru.all || ru.w(r)) ? r : null }
      const conds = [], js = []; let sql = db.sql
      if (sql) { if (!ru.all) ru.s ? conds.push(ru.s) : js.push(ru.w); if (p.sw) conds.push(p); if (p.rw) js.push(p.rw); else if (p.w && !p.sw) js.push(p.w) } else { if (!ru.all) js.push(ru.w); if (p.w) js.push(p.w) }
      const pure = sql && !js.length, w = conds.map(x => x.sw).join(' AND '), b = conds.flatMap(x => x.sb)
      if (pure && p.agg && p.agg !== 'first' && p.lim == null) return db.agg(p.st, p.agg, p.sel, w, b)
      const lim = p.agg === 'first' ? 1 : p.lim, so = !p.by || p.so
      let rows = sql ? db.all(p.st, { w, b, so: so ? p.so : null, lim: pure && so ? lim : null, skip: pure && so ? p.skip : null }) : db.all(p.st)
      if (js.length) rows = rows.filter(r => js.every(f => f(r)))
      if (!(pure && so)) rows = std.$q(rows, null, (sql && so) || !p.by ? null : p.by, lim, p.skip)
      switch (p.agg) { case 'count': return rows.length; case 'empty': return !rows.length; case 'first': return rows[0] || null; case 'sum': return rows.reduce((a, r) => a + (r[p.sel] || 0), 0) } return rows
    },
    lock,
    // للمقارنة بس: NaN ما تساوي شي، ولا نفسها
    same(c, row, f) { if (row == null) return null; const fr = isRow(row) && c.p.stores[row.$st].fr.read?.[f]; return fr && !c.trusted && !pass(c, fr, row) ? NaN : isRow(row) && isSec(row.$st, f) ? lock(c, row, f) : row[f] ?? null },
    get1(c, row, f) { if (row == null) return null; const st = row.$st; return cell(c, row, f) },
    add(c, st, rec, signup) {
      const s = c.p.stores[st], all = { id: host.uid() }; for (const k in rec) if (!s.f[k]) DESC_FAIL(c, 'type', k)
      for (const [f, q] of Object.entries(s.f)) { if (Object.hasOwn(rec, f) && rec[f] !== undefined) all[f] = norm(c, st, f, rec[f]); else if (q.init) { const v = q.init(c); if (v == null && q.d[0] !== 'opt' && q.d[0] !== 'json') c.fail('sign', 401); all[f] = norm(c, st, f, v) } else if (q.d[0] === 'opt') all[f] = null; else DESC_FAIL(c, 'need', f) }
      const [row, hid] = part(st, all); tag(st, row); fresh.set(row, hid); if (!signup && !allowed(c, 'create', st, row, Object.keys(rec))) c.deny(); uniq(c, st, all); kept(c, () => { db.insert(st, all); touch(c, st); book?.add(c, st, db.full(st, row.id)) }); fresh.delete(row); if (depth && Object.keys(hid).length) undo.push(() => keep1(c, st, row.id, hid)); return row
    },
    set(c, st, row, patch) {
      if (row == null) c.fail('gone', 404); const old = db.get(st, row.id); if (!old) c.fail('gone', 404); const fs = Object.keys(patch); if (!allowed(c, 'change', st, old, fs)) c.deny()
      const p = {}; for (const f of fs) p[f] = norm(c, st, f, patch[f]); const [pub, hid] = part(st, p), next = tag(st, { ...old, ...pub }), seen = Object.keys(pub); fresh.set(next, hid); if (!allowed(c, 'change', st, next, fs)) c.deny(); uniq(c, st, { ...next, ...p }, fs); loose(old, fs); kept(c, () => { const was = book && db.full(st, row.id); db.update(st, row.id, p); book?.set(c, st, was, db.full(st, row.id)) }); const hold = o => { if (depth) { const was = Object.fromEntries(seen.map(f => [f, o[f]])); undo.push(() => Object.assign(o, was)) } if (isRow(o)) return Object.assign(o, pub); for (const f of seen) o[f] = cell(c, next, f) /* صف سواه JavaScript وهو ماسكه: ما ينكتب فيه حقل مخفي */ }; hold(row); if (st === P0().user && fs.some(f => S(st).f[f].sec)) { const own = c.root.me?.id === row.id; db.session.drop(row.id, own ? c.root.sid : null); if (own && tight && c.ip) /* اللي غيّر كلمة سره بنفسه، متصفحه يبقى معروف */ c.out.mark ||= host.token().slice(0, 22) } if (c.root.me && c.root.me !== row && c.root.me.id === row.id && st === P0().user) hold(c.root.me); touch(c, st); return row
    },
    del(c, st, x) {
      for (const r of Array.isArray(x) ? [...x] : [x]) {
        if (r == null) continue; const old = db.get(st, r.id); if (!old) continue; if (!allowed(c, 'delete', st, old)) c.deny()
        const empty = []; for (const o of names()) for (const [f, q] of Object.entries(S(o).f)) { const d = D(q.d); if (d[0] !== 'row' || d[1] !== st) continue; const n = db.count1(o, f, r.id); if (!n) continue; if (q.d[0] === 'opt') { empty.push([o, f]) } else if ($db.find(c, { st: o, agg: 'count', w: x => (isSec(o, f) ? lock : cell)(c, x, f) === r.id }) === n) c.fail('used', 409, { n, st: o }); else c.fail('held', 409) } // عدد صفوف ما يشوفها، أو ما يشوف إنها تشير لهذا الصف، ما ينقال له
        kept(c, () => { for (const [o, f] of empty) { const L = book ? db.using(o, f, r.id).map(x => db.full(o, x.id)) : []; db.nullify(o, f, r.id); touch(c, o); for (const x of L) if (!(o === st && x.id === r.id)) book.set(c, o, x, { ...x, [f]: null }) } const last = book && db.full(st, r.id), kept1 = Object.keys(S(st).f).filter(f => isSec(st, f) && D(S(st).f[f].d)[3] !== 'password'); if (kept1.length) keep1(c, st, r.id, Object.fromEntries(kept1.map(f => [f, db.secret(st, r.id, f)]))); loose(old, Object.keys(S(st).f)); db.remove(st, r.id); book?.del(c, st, last) }); if (st === P0().user) db.session.drop(r.id); touch(c, st)
      }
    },
    // علامة رجوع. try يمسك الفشل، فترجع تغييرات اللي داخله بس: القاعدة، والصفوف اللي بيد الكود، واللي كان بيبدأ بالخلفية
    mark(c) { const k = { d: depth, n: ++marks, u: undo.length, l: later.length, t: touched && new Set(touched), c }; if (depth) db.save(k.n); else db.begin(); depth++; return k },
    keep(k) { if (k.done) return; if (k.d) db.keep(k.n); else db.commit(); k.done = 1; depth = k.d; if (depth) return; undo = []; const L = later; later = []; if (touched) commit(); L.forEach(bg) },
    back(k) { if (k.done) return; k.done = 1; depth = k.d; if (k.d) db.back(k.n); else db.rollback(); while (undo.length > k.u) undo.pop()(); later.length = k.l; touched = k.t; k.c?.root.rows.clear() },
    tx(f, c) { if (depth) return f(); const k = $db.mark(c); try { const r = f(); $db.keep(k); return r } catch (e) { $db.back(k); throw e } },
    // استدعاء كله أو ولا شي
    all(f, a) { return $db.tx(() => f(...a), a[0]) },
    // try كقيمة: لو فشلت ترجع none ويرجع اللي تغيّر
    try(c, f) { const k = $db.mark(c); try { const v = f(); $db.keep(k); return v } catch { $db.back(k); return null } }
  }
  const tag = (st, r) => { Object.defineProperty(r, '$st', { value: st, enumerable: false, configurable: true }); return r }; db.tag = tag
  $db.rel = (c, row, f) => { if (row == null) return null; if (!isRow(row)) return typeof row[f] === 'object' ? row[f] : null; const id = isSec(row.$st, f) ? lock(c, row, f) : cell(c, row, f); if (id == null) return null; if (typeof id === 'object') return id; const st = D(S(row.$st).f[f].d)[1], k = st + ':' + id; c.root.reads?.add(st); let r = c.root.rows.get(k); if (!r) { r = db.get(st, id); if (r) c.root.rows.set(k, r) } if (!r) return null; if (c.trusted) return r; const ru = ruleSql(c, st); return ru.all || (!ru.none && ru.w(r)) ? r : null }

  // ─── ما يطلع للمتصفح: الحقول المطلوبة بس ───
  // صف ما له $st جاي من JavaScript: كل اللي فيه نقص قبل ما يوصله
  const project = (c, p, r) => { if (r == null || typeof r !== 'object') return null; const o = { id: r.id ?? null }, st = !isRow(r) ? null : S(r.$st), fr = st && c.p.stores[r.$st].fr.read; for (const f in p) { if (f === 'id') continue; if (fr && fr[f] && !c.trusted && !pass(c, fr[f], r)) { o[f] = null; continue } if (Array.isArray(p[f])) { const q = $db.rel(c, r, f); o[f] = q === null ? null : project(c, p[f][1], q) } else o[f] = (st ? hand(c, r[f], st.f[f]?.d) : plain(c, r[f], 1)) ?? null } return o }
  const out = (c, v, d) => {
    if (v == null) return null
    switch (d[0]) { case 'unit': return null; case 'json': return plain(c, v, 1); case 'file': return hand(c, plain(c, v), d); case 'opt': return out(c, v, d[1]); case 'never': throw Error('A secret was about to leave the server'); case 'row': return project(c, d[2] || {}, v); case 'list': return v.map(x => out(c, x, d[1])); case 'map': return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, out(c, x, d[1])])); case 'rec': return Object.fromEntries(Object.keys(d[1]).map(k => [k, out(c, v[k], d[1][k])])); case 'kind': { if (typeof v !== 'object') return v; const o = { $: v.$ }; for (const k in d[1][v.$]) o[k] = out(c, v[k], d[1][v.$][k]); return o } } return typeof v === 'object' ? plain(c, v, 1) : v
  }
  const me = c => c.me && P0().user ? project(c, P0().me, c.me) : null
  // دخول أو خروج يطلبه المتصفح بنفسه: بس لو فيه صفحة تناديه مباشرة. اللي ينادى داخل دالة خادم طريقه الدالة وشرطها
  const auth = async (c, op, a) => {
    c.root.via ||= 'page'
    const p = c.p; if (!p.user || typeof op !== 'string' || !p.auth.includes(op)) c.fail('bad'); if (op === 'login') return c.login(a?.[0], a?.[1], true); if (op === 'logout') return c.logout(); spend(c, 'change') // الخروج ما ينرفض أبدًا
    const v = a && typeof a === 'object' ? a : {}; if (Object.keys(v).some(f => !p.signup.includes(f))) c.fail('bad'); return c.signup(take(c, p.user, v))
  }
  // يشغّل استعلام أو دالة معروفة للمترجم. أي اسم ثاني مرفوض
  const run = (c, id, a) => {
    if (typeof id !== 'string' || !Array.isArray(a)) c.fail('bad')
    // دالة تغيّر البيانات ما تنقرأ كقيمة، ولا تنترك كاشتراك يعيدها لحاله: طريقها الوحيد /_h/do
    if (id.startsWith('f:')) { const n = id.slice(2); if (Object.hasOwn(c.p.actions, n) && c.p.actions[n].w) c.fail('bad'); return act(c, n, a, true) }
    const q = Object.hasOwn(c.p.queries, id) && c.p.queries[id]; if (!q || a.length !== q.a.length) c.fail('bad')
    // المخازن اللي انقرت فعلًا، ومعها اللي داخل دوال القواعد: أي تغيير فيها يعيد الاستعلام
    const was = c.root.reads, seen = c.root.reads = new Set(q.s); try { const v = $db.find(c, q.f(c, q.a.map((d, i) => as(far(c), a[i], d)))); return pack(q.k === 'list' ? v.map(r => project(c, q.p, r)) : q.k === 'get' || q.k === 'first' ? project(c, q.p, v) : v, seen) } finally { c.root.reads = was }
  }
  const pack = (v, deps) => { const q = [v, hash(JSON.stringify(v ?? null))]; q.deps = [...deps]; return q }
  const load = (c, d, v) => { if (v == null || !Array.isArray(d)) return v; if (d[0] === 'opt') return load(c, d[1], v); if (d[0] === 'row') { const r = $db.find(c, { st: d[1], get: v.id }); if (!r) c.fail('gone', 404); return r } if (d[0] === 'list') return v.map(x => load(c, d[1], x)); if (d[0] === 'rec') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, load(c, d[1][k], x)])); if (d[0] === 'map') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, load(c, d[1], x)])); if (d[0] === 'kind' && v.$) return { $: v.$, ...Object.fromEntries(Object.entries(d[1][v.$]).map(([k, q]) => [k, load(c, q, v[k])])) }; return v }
  const act = (c, name, a, live) => {
    c.root.via ||= typeof name === 'string' ? name : ''
    const f = Object.hasOwn(c.p.actions, name) && c.p.actions[name]; if (!f || a.length !== f.a.length) c.fail('bad'); const args = f.a.map((d, i) => load(c, d, as(far(c), a[i], d)))
    const seen = c.root.reads = new Set(), end = v => { const o = out(c, v, f.o); if (c.me) seen.add(P0().user); return live ? pack(o, c.root.writes ? [] : seen) : o }, sync = f.f.constructor.name !== 'AsyncFunction'
    if (sync) return end($db.tx(() => f.f(c, ...args))); return f.f(c, ...args).then(end)
  }
  const mutate = (c, m) => {
    c.root.via ||= 'page'
    const q = typeof m.m === 'string' && Object.hasOwn(P0().muts, m.m) && P0().muts[m.m]; if (!q) c.fail('bad'); const only = v => { if (!v || typeof v !== 'object') c.fail('bad'); for (const k of Object.keys(v)) if (!q.f.includes(k)) c.fail('bad') }
    return $db.tx(() => { if (q.v === 'create') { only(m.v); return project(c, q.p, $db.add(c, q.st, take(c, q.st, m.v))) } const get = id => { const r = $db.find(c, { st: q.st, get: String(id) }); if (!r) c.fail('gone', 404); return r }; if (q.v === 'change') { only(m.v); $db.set(c, q.st, get(m.id), take(c, q.st, m.v)); return null } $db.del(c, q.st, (Array.isArray(m.id) ? m.id.slice(0, 1000) : [m.id]).map(get)); return null })
  }

  // ─── البث الحي ───
  const conns = new Map(); let timer = 0
  const commit = () => { if (timer || !touched) return; timer = 1; host.soon(() => { timer = 0; const t = touched; touched = null; if (t) publish(t) }) }
  const ctxOf = k => { const c = new Ctx({ lang: k.lang, ip: k.ip }); if (k.sid) { const s = db.session.get(k.sid); if (s && s.exp > now()) { c.sid = k.sid; c.me = db.get(P0().user, s.user) } } return c }
  const refresh = async (k, t, memo) => {
    const c = k.of ? k.of() : ctxOf(k), u = []; let m
    for (const [key, s] of k.subs) if (!t || s.deps.some(x => t.has(x))) try { const mk = k.lang + '|' + (c.me?.id || '') + '|' + key; let q = memo?.get(mk); if (!q) { q = await run(c, s.id, s.a); memo?.set(mk, q) } s.deps = q.deps; if (q[1] !== s.h) { s.h = q[1]; u.push([key, q[0], q[1]]) } } catch (e) { if (!std.$failed(e)) host.log(e) }
    if (k.meh !== undefined && (!t || t.has(P0().user))) { const v = me(c), h = JSON.stringify(v); if (h !== k.meh) { k.meh = h; m = v } } return { u, ...(m !== undefined ? { me: m } : {}) }
  }
  const publish = async t => { const memo = new Map(); for (const k of conns.values()) { const r = await refresh(k, t, memo); if (r.u.length || 'me' in r) k.send(r) } }
  // أقدم سؤال يطلع لما يمتلي، مو الجديد: اللي يتصفح كثير تبقى صفحته الحالية حية
  const sub = (k, id, a, q) => { const key = id + JSON.stringify(a); k.subs.delete(key); if (k.subs.size >= 500) k.subs.delete(k.subs.keys().next().value); k.subs.set(key, { id, a, h: q[1], deps: q.deps }) }

  // ─── الرسم على الخادم ───
  // عنوان التحويل: داخل الموقع دايمًا، ومرمّز لأن ترويسة HTTP ما تقبل حروف عربية
  const V = meta.visitor, inside = to => { try { const u = new URL(to, 'http://h'); return u.host === 'h' && u.protocol === 'http:' ? u.pathname.replace(/^\/+/, '/') + u.search + u.hash : '/' } catch { return '/' } }
  const page = async (c, url, k) => {
    const s = url.split(/[?#]/)[0].split('/'), l = langs.slice(1).includes(s[1]) ? s[1] : langs[0]; c.lang = l; let path = l === langs[0] ? url.split(/[?#]/)[0] : '/' + s.slice(2).join('/'); if (path.length > 1) path = path.replace(/\/$/, '') || '/'
    const doc = new Doc(), el = doc.createElement('div'); let err = null
    const E = { doc, root: el, ssr: 1, ext: host.ext, raw: rawInto, path, lang: l, langs, base: meta.base, me: me(c), dark: c.dark, plain: V && !c.me && !V.layout, cache: {}, status: 200, heads: {}, head(a, v) { E.heads[a] = v }, oops(e) { err ||= e || Error('A library threw ' + e) }, later() {}, ask(e) { const key = e.id + JSON.stringify(e.a), got = q => { E.cache[key] = q; if (k) sub(k, e.id, e.a, q); return q }, r = run(c, e.id, e.a); return r.then ? r.then(got) : got(r) }, send() { throw Error('A page cannot change data while it is being drawn') } }
    const A = client(E); if (A.env) { A.env.now = null } A.boot(); const stop = now() + 15000; while (E.n > 0) { await new Promise(r => { E.idle = r; host.wait?.(r, 1000) }); A.flush(); if (now() > stop) throw Error('The page took too long to load its data') } A.flush(); if (err) throw err
    if (E.redirect || E.went) return { to: inside(E.redirect || E.went), status: 302 }
    const pg = A.match(path)?.p; return { status: E.status, body: serialize(el).replace(/^<div>|<\/div>$/g, ''), cache: E.cache, me: E.me, heads: E.heads, lang: l, path, live: !pg || pg.live !== 0 }
  }
  const e = v => std.$esc(v ?? '')
  const shell = (r, o = {}) => {
    const L = v => v && typeof v === 'object' ? v[r.lang] ?? Object.values(v)[0] : v, t = r.heads?.title, site = L(meta.title), title = t && site && t !== site ? `${t} · ${site}` : t || site, desc = r.heads?.description || L(meta.description), base = meta.url || o.origin || '', at = l => base + (l === langs[0] ? '' : '/' + l) + (r.path === '/' && l !== langs[0] ? '' : std.$coded(r.path))
    const own = u => meta.base && u[0] === '/' && u[1] !== '/' ? meta.base + u : u, out = V && !r.me, js = r.live && (out ? V.js : meta.js), json = JSON.stringify({ path: r.path, lang: r.lang, langs, ...(out && r.status === 403 ? { deny: 1 } : {}), ...(meta.base != null ? { base: meta.base } : {}), me: r.me, cache: Object.fromEntries(Object.entries(r.cache || {}).map(([k, q]) => [k, [q[0], q[1]]])), ...(dev ? { dev: 1 } : {}) }).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
    return `<!doctype html><html lang="${r.lang}" dir="${RTL.has(r.lang) ? 'rtl' : 'ltr'}"${o.mode ? ` data-mode="${o.mode}"` : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title>${desc ? `<meta name="description" content="${e(desc)}"><meta property="og:description" content="${e(desc)}">` : ''}<meta property="og:title" content="${e(title)}"><meta property="og:type" content="website">${meta.image ? `<meta property="og:image" content="${e(/^http/.test(meta.image) ? meta.image : base + meta.image)}">` : ''}${r.status === 404 ? '<meta name="robots" content="noindex">' : base ? `<link rel="canonical" href="${e(at(r.lang))}">` : ''}${langs.length > 1 && base && r.status !== 404 ? langs.map(l => `<link rel="alternate" hreflang="${l}" href="${e(at(l))}">`).join('') : ''}${meta.icon ? `<link rel="icon" href="${e(own(meta.icon))}">` : '<link rel="icon" href="data:,">'}<link rel="stylesheet" href="${own(meta.css)}">${js ? `<script type="module" src="${own(js)}"></script>` : ''}${o.head || ''}</head><body><div id="app">${r.body}</div>${js ? `<script type="application/json" id="_d">${json}</script>` : ''}</body></html>`
  }
  const api = async (c, method, path, req) => {
    path = std.$seg(path)
    for (const a of c.p.apis) { if (a.method !== method) continue; const m = a.re.exec(path); if (!m) continue; c.request = req; c.root.via = method + ' ' + a.path; const ps = a.ps.map((d, i) => { const v = decodeURIComponent(m[i + 1]); return load(c, d, as(far(c), D(d)[0] === 'int' ? Number(v) : v, d)) }); let b = {}; if (a.bs.length) { b = req.query; if (method !== 'GET') { try { b = fromJson(req.body || '{}') } catch { c.fail('bad') } } } const bs = a.bs.map(([n, d, o]) => { let v = b?.[n]; if (method === 'GET' && v != null) v = ['int', 'num', 'money', 'time'].includes(D(d)[0]) ? Number(v) : D(d)[0] === 'flag' ? v === 'true' || v === '1' || v === 'yes' : v; return v == null && o ? undefined : load(c, d, as(far(c), v, d, n)) }); return { v: out(c, await (method === 'GET' ? a.run(c, ...ps, ...bs) : whole(a.run, c, ...ps, ...bs)), a.out) ?? null } }
    return null
  }
  const A = P0().audit; let was = null
  if (A) {
    key = host.auditKey || (db.mem ? host.token() : ''); const shapes = {}; for (const [st, s] of Object.entries(P0().stores)) if (!s.built && !A.skip.includes(st)) shapes[st] = shapeOf(st, s, A)
    book = ledger({ db, mac: host.hmac, key, now, shapes, login: P0().user && S(P0().user).login, touch: c => { (c.root.wrote ||= new Set()).add('Audit'); (touched ||= new Set()).add('Audit') } }); was = book.ready()
  }
  db.init(P0().stores, { after: () => { if (book) { depth++; try { book.open(new Ctx({}), was) } finally { depth--; touched = null } } }, log: host.log, now: now(), defaults(st, f, q) { if (!q.init) return null; const c = new Ctx({}).trust(); let v; try { v = q.init(c) } catch { return null } return v == null ? null : norm(c, st, f, v) } })
  const whole = (f, ...a) => f.constructor.name === 'AsyncFunction' ? f(...a) : $db.tx(() => f(...a)) // كله أو ولا شي
  const jobs = () => P0().jobs.map(j => host.every(j.every, async () => { try { await whole(j.run, new Ctx({ via: 'every' }).trust()) } catch (x) { host.log(x) } }))
  // تشتغل مرة وحدة لكل قاعدة بيانات. لو فشلت ما نعلّمها منتهية
  const seed = async () => { const f = P0().seed; if (!f || db.mark('seed')) return; const c = new Ctx({ via: 'seed' }).trust(); if (f.constructor.name === 'AsyncFunction') { await f(c); db.mark('seed', 1) } else $db.tx(() => { f(c); db.mark('seed', 1) }) }
  return { Ctx, prog, seed, spend, payer, marked, lend, lent, client, ext: host.ext, page, shell, run, act, auth, mutate, api, conns, sub, refresh, me, limit, langs, $db, jobs, as, say, commit: () => new Promise(r => host.soon(r)), audit: book, session(t) { if (!t) return null; const id = sid(t), s = db.session.get(id); return s && s.exp > now() && (!book || t.split('.')[1] === s.user) ? { id, user: s.user } : null }, user: id => db.get(P0().user, id), db, meta, parseInto }
}
