// المكتبة القياسية النقية: يستخدمها المقيّم وقت الترجمة والبرنامج وقت التشغيل
export const $env = { lang: 'en', cur: 'USD', f: 100, now: null }
export function $loc() { return $env.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : $env.lang }
export function $now() { return $env.now ?? Date.now() }
export function $own(a, b) { return a != null && a === b }
export function $s(v) { return v == null ? '' : v }
// خطأ يقصده البرنامج ونصه يوصل للزائر. العلامة رمز، فخطأ من مكتبة JavaScript فيه حقل fail ما ينحسب منه
export const $OURS = Symbol.for('hariri.fail')
export function $failed(e) { return e != null && typeof e === 'object' && e[$OURS] === true }
// نفس العنوان ينكتب بالعربي أو مرمّز. للمطابقة نرمّز كل جزء، وللقراءة نفك
export function $seg(p) { return p.split('/').map(s => { try { s = decodeURIComponent(s) } catch {} try { return encodeURIComponent(s) } catch { return s } }).join('/') }
export function $read(p) { try { return decodeURI(p.replace(/%25/g, '%2525')) } catch { return p } }
export function $coded(p) { try { return encodeURI($read(p)).replace(/%25([0-9a-f]{2})/gi, '%$1') } catch { return p } }
// التنسيق من Intl بطيء في الإنشاء وسريع في الاستخدام، فننشئه مرة لكل لغة
const $made = new Map()
function $intl(k, f) { const n = k + '|' + $loc() + '|' + $env.cur; let v = $made.get(n); if (!v) $made.set(n, v = f($loc())); return v }
export function $num(v) { return v == null ? '' : String(Math.round(v * 1e10) / 1e10) }
export function $flag(v) { return v == null ? '' : $env.lang === 'ar' ? (v ? 'نعم' : 'لا') : v ? 'yes' : 'no' }
export function $eq(a, b) { if (a === b) return true; if (a == null || b == null) return a == b; if (typeof a !== 'object' || typeof b !== 'object') return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => $eq(a[x], b[x])) }
export function $same(a, b) { return (a ? a.id : null) === (b ? b.id : null) }
export function $cmp(a, b) { return a == null ? (b == null ? 0 : -1) : b == null ? 1 : typeof a === 'string' ? (a < b ? -1 : a > b ? 1 : 0) : a - b }
export function $key(v) { return v && typeof v === 'object' ? v.id ?? JSON.stringify(v) : v }
const $MOST = 1e6 // رقم من زائر ما يحجز الخادم
function $room(n) { if (n > 1e7) throw Error('A text of this length is too long to make') } // ولا نص يكبر من نص صغير
// دالة JavaScript داخل دالة صغيرة أو where: لازم تجاوب فورًا
export function $sync(v, n) { if (v != null && typeof v.then === 'function') throw Error(`${n}() answers later (it returned a promise), but here it has to answer at once`); return v }
export function $range(a, b) { if (b - a >= $MOST) throw Error(`A range holds at most ${$MOST} numbers`); const o = []; for (let i = a; i <= b; i++) o.push(i); return o }
export function $q(list, w, by, lim, skip) { let o = w ? list.filter(w) : list.slice(); if (by) { by = by.map(([f, d]) => [$once(f), d]); o.sort((a, b) => { for (const [f, d] of by) { const c = $cmp(f(a), f(b)); if (c) return d ? -c : c } return 0 }) } if (skip) o = o.slice(skip); return lim == null ? o : o.slice(0, lim) }
export function $has(b, a) { return typeof b === 'string' ? b.includes(a) : b.some(x => x === a || $eq($key(x), $key(a))) }
export const $no = {} // صف ناقص ما هو في أي قائمة، حتى لو فيها صف مستور
export function $holds(b, a) { return a != null && $has(b, a) }
export function $sel(f, v) { return f ? f(v) : v }
export function $once(f) { const m = new Map(); return x => { if (m.has(x)) return m.get(x); const v = f ? f(x) : x; m.set(x, v); return v } }

export function $text_length(s) { let n = s.length; for (let i = 0; i < s.length - 1; i++) { const c = s.charCodeAt(i); if (c > 55295 && c < 56320) { const d = s.charCodeAt(i + 1); if (d > 56319 && d < 57344) { n--; i++ } } } return n }
export function $text_upper(s) { return s.toUpperCase() }
export function $text_lower(s) { return s.toLowerCase() }
export function $text_trim(s) { return s.trim() }
export function $text_empty(s) { return s.trim() === '' }
export function $text_has(s, a) { return s.toLowerCase().includes(a.toLowerCase()) }
export function $text_starts(s, a) { return s.startsWith(a) }
export function $text_ends(s, a) { return s.endsWith(a) }
export function $text_split(s, a) { return s.split(a) }
export function $text_replace(s, a, b) { const p = s.split(a); $room(s.length + (p.length - 1) * (b.length - a.length)); return p.join(b) }
export function $text_slice(s, a, b) { if (!/[\ud800-\udfff]/.test(s)) return s.slice(a, b ?? undefined); $room(s.length); return [...s].slice(a, b ?? undefined).join('') }
export function $text_lines(s) { return s.split(/\r?\n/) }
export function $text_words(s) { return s.trim() ? s.trim().split(/\s+/) : [] }
export function $text_repeat(s, n) { $room(s.length * n); return s.repeat(Math.max(0, n)) }
export function $text_pad(s, n, c) { $room(n); return s.padStart(n, c ?? ' ') }
export function $text_number(s) { const t = s.trim().replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace('٫', '.'); return t !== '' && isFinite(t) ? Number(t) : null }
export function $text_int(s) { const n = $text_number(s); return Number.isInteger(n) ? n : null }
export function $text_reverse(s) { $room(s.length); return [...s].reverse().join('') }
export function $text_capital(s) { return s.charAt(0).toUpperCase() + s.slice(1) }
export function $text_slug(s) { return s.trim().toLowerCase().replace(/[\u064b-\u065f\u0670]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') }
export function $text_index(s, a) { return s.indexOf(a) }

export function $num_round(n, d) { const f = 10 ** (d || 0); return Math.round((n + (n < 0 ? -1 : 1) * Number.EPSILON * Math.abs(n)) * f) / f }
export function $num_floor(n) { return Math.floor(n) }
export function $num_ceil(n) { return Math.ceil(n) }
export function $num_abs(n) { return Math.abs(n) }
export function $num_clamp(n, a, b) { return Math.min(b, Math.max(a, n)) }
export function $num_format(n) { return $intl('n', l => new Intl.NumberFormat(l, { maximumFractionDigits: 2 })).format(n) }
export function $num_text(n) { return $num(n) }
export function $num_percent(n) { return $intl('p', l => new Intl.NumberFormat(l, { style: 'percent', maximumFractionDigits: 1 })).format(n) }
export function $num_sqrt(n) { return Math.sqrt(n) }
export function $num_power(n, p) { return n ** p }
export function $num_pad(n, w) { $room(w); return String(n).padStart(w, '0') }
export function $num_odd(n) { return n % 2 !== 0 }
export function $num_even(n) { return n % 2 === 0 }
export function $zero() { throw Object.assign(Error($env.lang === 'ar' ? 'قسمة على صفر' : 'division by zero'), { [$OURS]: true }) }
export function $div(a, b) { return b === 0 ? $zero() : a / b }
export function $mod(a, b) { return b === 0 ? $zero() : ((a % b) + b) % b }
export function $money(n) { return Math.round(n * $env.f) }
export function $money_format(m) { const w = m % $env.f ? undefined : 0; return m == null ? '' : $intl('m' + w, l => new Intl.NumberFormat(l, { style: 'currency', currency: $env.cur, minimumFractionDigits: w })).format(m / $env.f) }
export function $money_num(m) { return m / $env.f }
export function $money_abs(m) { return Math.abs(m) }

export function $time_date(t) { return t == null ? '' : $intl('d', l => new Intl.DateTimeFormat(l, { year: 'numeric', month: 'short', day: 'numeric' })).format(t) }
export function $time_clock(t) { return $intl('c', l => new Intl.DateTimeFormat(l, { hour: '2-digit', minute: '2-digit' })).format(t) }
export function $time_ago(t) { const s = (t - $now()) / 1000, a = Math.abs(s), f = $intl('a', l => new Intl.RelativeTimeFormat(l, { numeric: 'auto' })); for (const [u, n] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (a >= n) return f.format(Math.trunc(s / n), u); return f.format(0, 'second') }
export function $time_year(t) { return new Date(t).getFullYear() }
export function $time_month(t) { return new Date(t).getMonth() + 1 }
export function $time_day(t) { return new Date(t).getDate() }
export function $time_weekday(t) { return new Date(t).getDay() }
export function $time_hour(t) { return new Date(t).getHours() }
export function $time_minute(t) { return new Date(t).getMinutes() }
export function $time_iso(t) { return new Date(t).toISOString() }
export function $time_startofday(t) { return new Date(t).setHours(0, 0, 0, 0) }
export function $time_monthname(t) { return $intl('h', l => new Intl.DateTimeFormat(l, { month: 'long' })).format(t) }
export function $time(y, m, d) { return new Date(y, m - 1, d).getTime() }
export function $dur_seconds(d) { return d / 1000 }
export function $dur_minutes(d) { return d / 60000 }
export function $dur_hours(d) { return d / 3600000 }
export function $dur_days(d) { return d / 86400000 }
export function $dur_text(d) { if (d == null) return ''; const s = Math.floor(Math.abs(d) / 1000), p = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600); return (h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) }

export function $list_count(l) { return l.length }
export function $list_empty(l) { return l.length === 0 }
export function $list_first(l) { return l[0] ?? null }
export function $list_last(l) { return l[l.length - 1] ?? null }
export function $list_map(l, f) { return l.map(x => f(x)) }
export function $list_keep(l, f) { return l.filter(x => f(x)) }
export function $list_drop(l, f) { return l.filter(x => !f(x)) }
export function $list_find(l, f) { return l.find(x => f(x)) ?? null }
export function $list_any(l, f) { return l.some(x => f(x)) }
export function $list_all(l, f) { return l.every(x => f(x)) }
export function $list_sum(l, f) { return l.reduce((a, x) => a + ($sel(f, x) || 0), 0) }
export function $list_avg(l, f) { return l.length ? $list_sum(l, f) / l.length : 0 }
export function $list_min(l, f) { return l.length ? l.map(x => $sel(f, x)).reduce((a, b) => $cmp(a, b) <= 0 ? a : b) : null }
export function $list_max(l, f) { return l.length ? l.map(x => $sel(f, x)).reduce((a, b) => $cmp(a, b) >= 0 ? a : b) : null }
export function $list_sort(l, f) { f = $once(f); return l.slice().sort((a, b) => $cmp(f(a), f(b))) }
export function $list_sortdesc(l, f) { f = $once(f); return l.slice().sort((a, b) => $cmp(f(b), f(a))) }
// قيمة نوعها ما ينعرف إلا وقت التشغيل: رقم، أو نص، أو json
export function $say(v) { return v == null ? '' : typeof v === 'number' ? $num(v) : typeof v === 'object' ? JSON.stringify(v) : String(v) }
export function $list_join(l, s, f = $say) { if (l == null) return ''; const p = l.map(x => f(x)); $room(p.reduce((n, x) => n + (x.length || 0) + s.length, 0)); return p.join(s) }
export function $list_has(l, a) { return $has(l, a) }
export function $list_index(l, a) { return l.findIndex(x => $eq($key(x), $key(a))) }
export function $list_take(l, n) { return l.slice(0, Math.max(0, n)) }
export function $list_skip(l, n) { return l.slice(Math.max(0, n)) }
export function $list_reverse(l) { return l.slice().reverse() }
export function $list_unique(l) { const s = new Set(); return l.filter(x => { const k = $key(x); return s.has(k) ? false : s.add(k) }) }
export function $list_group(l, f) { const m = new Map(); for (const x of l) { const v = f(x), k = $key(v); if (!m.has(k)) m.set(k, { key: v, items: [] }); m.get(k).items.push(x) } return [...m.values()] }
export function $list_plus(l, a) { return [...l, a] }
export function $list_at(l, i) { return l[i] ?? null }
export function $list_chunks(l, n) { const o = []; for (let i = 0; i < l.length; i += Math.max(1, n)) o.push(l.slice(i, i + Math.max(1, n))); return o }
export function $list_reduce(l, a, f) { return l.reduce((p, x) => f(p, x), a) }
export function $map_get(m, k) { return Object.hasOwn(m, k) ? m[k] : null }
export function $map_has(m, k) { return Object.hasOwn(m, k) }
export function $map_keys(m) { return Object.keys(m) }
export function $map_values(m) { return Object.values(m) }
export function $map_count(m) { return Object.keys(m).length }

// التعديل يرجّع نسخة جديدة: القيم ما تتغير من ورا أحد
export function $mut_list_add(l, a) { return [...l, a] }
export function $mut_list_remove(l, a) { const k = $key(a); return l.filter(x => !$eq($key(x), k)) }
export function $mut_list_removeat(l, i) { return l.filter((_, n) => n !== i) }
export function $mut_list_clear() { return [] }
export function $mut_list_insert(l, i, a) { return [...l.slice(0, i), a, ...l.slice(i)] }
export function $mut_list_toggle(l, a) { return $has(l, a) ? $mut_list_remove(l, a) : [...l, a] }
export function $mut_map_set(m, k, v) { return { ...m, [k]: v } }
export function $mut_map_remove(m, k) { const { [k]: _, ...r } = m; return r }
export function $mut_map_clear() { return {} }
// وصف نوع يحتوي نفسه: ['up', n] يصير الوصف نفسه اللي فوقه
export function $knot(d, up = []) {
  if (!Array.isArray(d)) return d; if (d[0] === 'up') return up[d[1]]; const deep = d[0] === 'kind' || d[0] === 'rec', all = o => { for (const k in o) if (Array.isArray(o[k])) o[k] = $knot(o[k], up) }
  if (deep) { up.push(d); for (const k in d[1]) { const v = d[1][k]; if (Array.isArray(v)) d[1][k] = $knot(v, up); else if (v) all(v) } up.pop() } else if (d[0] === 'opt' || d[0] === 'list' || d[0] === 'map') d[1] = $knot(d[1], up); return d
}
export function $put(o, p, f, i = 0) { if (i === p.length) return f(o); const k = p[i], v = $put(o != null && Object.hasOwn(o, k) ? o[k] : undefined, p, f, i + 1); if (!Array.isArray(o)) return { ...o, [k]: v }; const n = o.slice(); n[k] = v; return n }

export function $uid() { const a = crypto.getRandomValues(new Uint8Array(12)); let s = ''; for (const b of a) s += 'abcdefghijklmnopqrstuvwxyz234567'[b & 31]; return s }
export function $random(a, b) { return a + Math.floor(Math.random() * (b - a + 1)) }
// رقم من 0 إلى 1 يبان عشوائي، ونفس المدخل يعطي نفس الناتج دائمًا
export function $noise(a, b = 0) { let h = Math.imul(Math.round(a * 4096) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.round((b ?? 0) * 4096) + 0x7f4a7c15, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296 }
export function $min(a, b) { return $cmp(a, b) <= 0 ? a : b }
export function $max(a, b) { return $cmp(a, b) >= 0 ? a : b }
const $RAD = Math.PI / 180
export function $sin(n) { return Math.sin(n * $RAD) }
export function $cos(n) { return Math.cos(n * $RAD) }
export function $atan(y, x) { return Math.atan2(y, x) / $RAD }
export function $lerp(a, b, k) { return a + (b - a) * k }
export function $percent(n) { return $num(n) + '%' }
export function $rem(n) { return $num(n) + 'rem' }
export function $px(n) { return $num(n) + 'px' }
export function $mix(a, b, n) { return `color-mix(in oklab,${b} ${$num(n * 100)}%,${a})` }
export function $fade(c, n) { return `color-mix(in oklab,${c} ${$num(n * 100)}%,transparent)` }
export function $rgb(r, g, b) { return `rgb(${r} ${g} ${b})` }
export function $maybe(f) { try { return f() } catch (e) { if (e instanceof TypeError) return null; throw e } }
export function $json(v) { return JSON.stringify(v) }
export function $of(v, fs) { const o = {}; if (v) for (const f of fs) if (v[f] !== undefined) o[f] = v[f]; return o }
// عمق JSON محدود، لأن الفحص والحفظ يمشون داخله بالنداء على نفسهم
export function $deep(s) { if (s.length > 1000) for (let i = 0, d = 0, str = false; i < s.length; i++) { const c = s.charCodeAt(i); if (str) { if (c === 92) i++; else if (c === 34) str = false } else if (c === 34) str = true; else if (c === 91 || c === 123) { if (++d > 500) return true } else if (c === 93 || c === 125) d-- } return false }
export function $parse(s) { if ($deep(s)) return null; try { return JSON.parse(s) } catch { return null } }
export function $map() { return {} }
export function $json_get(j, k) { return j != null && typeof j === 'object' && Object.hasOwn(j, k) ? j[k] : null }
export function $json_text(j) { return typeof j === 'string' ? j : null }
export function $json_num(j) { return typeof j === 'number' ? j : null }
export function $json_list(j) { return Array.isArray(j) ? j : [] }
export function $wait(ms) { return new Promise(r => setTimeout(r, ms)) }
// حساب المقاسات: نفس الوحدة تنحسب رقم، والمختلفة تصير calc
export function $sz(op, a, b) {
  const u = v => typeof v === 'number' ? [v, ''] : (/^(-?[\d.]+)([a-z%]+)$/.exec(v) || []).slice(1).map((x, i) => i ? x : +x), [x, p] = u(a), [y, q] = u(b)
  if (x !== undefined && y !== undefined) { if ((op === '+' || op === '-') && p === q) return $num(op === '+' ? x + y : x - y) + p; if (op === '*') return $num(x * y) + (p || q); if (op === '/' && !q && !y) $zero(); if (op === '/' && !q) return $num(x / y) + p }
  const z = v => String(v).replace(/^calc/, ''); return `calc(${z(a)} ${op} ${z(b)})`
}
// نص داخل CSS: بين علامتي تنصيص، والاسم حروف وأرقام بس، والعنوان ما يطلع برا قوسه
export function $quote(v) { return `"${$say(v).replace(/[\\"]/g, '\\$&').replace(/[\n\r\f<]/g, c => `\\${c.codePointAt(0).toString(16)} `)}"` }
export function $ident(v) { return 'v-' + $say(v).replace(/[^\p{L}\p{N}_-]/gu, c => '_' + c.codePointAt(0).toString(36)) }
export function $urlcss(v) { return `url(${$quote($url(v))})` }
// خط متقطع: أرقام بس. ولون ومقاس: الصيغ المعروفة بس. كل شي غيرها ممكن يكون كلام زائر
export function $dash(v) { v = $say(v); return /^\s*\d*\.?\d+%?([\s,]+\d*\.?\d+%?)*\s*$/.test(v) ? v.trim() : 'none' }
export function $iscolor(v) { return typeof v === 'string' && v.length <= 200 && /^(#[0-9a-f]{3,8}|(var|rgb|color-mix)\([\w\s#%,.()/-]*\))$/i.test(v) && !/url|expression/i.test(v) }
export function $issize(v) { return typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && v.length <= 200 && /^(-?[\d.]+[a-z%]*|(calc|min|max|clamp)\([\w\s%,.()*/+-]*\))$/i.test(v) }
export function $size(v) { return typeof v === 'number' ? $num(v * .25) + 'rem' : v }
export function $url(u) { u = String(u ?? ''); return /^(javascript|data|vbscript):/i.test(u.replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '')) && !/^data:image\/(png|jpe?g|gif|webp);/i.test(u) ? '#' : u } // المتصفح يتجاهل المسافات والرموز المخفية داخل اسم البروتوكول
export function $enc(v) { return encodeURIComponent($s(v)) }

// Markdown آمن: يهرّب كل شي أول، وبعدها يبني العلامات المعروفة بس
export function $esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
export function $markdown(src, href = $url) {
  const codes = [], inl = s => $esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0001' + (codes.length - 1) + '\u0001' }).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|\W)\*([^*\n]+)\*/g, '$1<em>$2</em>').replace(/\[([^[\]]{1,2000})\]\(([^)\s]{1,2000})\)/g, (_, t, u) => `<a href="${$esc(href(u.replace(/&amp;/g, '&')))}">${t}</a>`).replace(/\u0001(\d+)\u0001/g, (_, i) => `<code dir="ltr">${codes[i]}</code>`)
  const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0
  const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'))
  while (i < L.length) {
    const l = L[i]; let m
    if (!l.trim()) { i++; continue }
    if ((m = /^```(\w*)/.exec(l))) { const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++; out.push(`<pre dir="${/^\s*[\u0600-\u06ff]/.test(b.join('\n')) ? 'rtl' : 'ltr'}"><code class="lang-${m[1] || 'text'}">${$hl(b.join('\n'), m[1])}</code></pre>`); continue }
    if ((m = /^(#{1,4}) (.*)/.exec(l))) { out.push(`<h${m[1].length} id="${$esc($text_slug(m[2].replace(/[`*]/g, '')))}">${inl(m[2])}</h${m[1].length}>`); i++; continue }
    if (/^\|/.test(l) && /^\|?[\s:|-]+$/.test(L[i + 1] || '')) { const h = cells(l), rows = []; i += 2; while (i < L.length && /^\|/.test(L[i])) rows.push(cells(L[i++])); out.push(`<div class="tw"><table><thead><tr>${h.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue }
    if ((m = /^(\s*)([-*]|\d+\.) /.exec(l))) { const ol = /\d/.test(m[2]), it = []; while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) { let t = L[i++].replace(/^\s*([-*]|\d+\.) /, ''); while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*]|\d+\.) /.test(L[i])) t += ' ' + L[i++].trim(); it.push(`<li>${inl(t)}</li>`) } out.push(`<${ol ? 'ol' : 'ul'}>${it.join('')}</${ol ? 'ol' : 'ul'}>`); continue }
    if (/^> /.test(l)) { const b = []; while (i < L.length && /^> ?/.test(L[i])) b.push(L[i++].replace(/^> ?/, '')); out.push(`<blockquote>${inl(b.join(' '))}</blockquote>`); continue }
    if (/^---+$/.test(l)) { out.push('<hr>'); i++; continue }
    const b = []; while (i < L.length && L[i].trim() && !/^(#{1,4} |```|\||> |\s*([-*]|\d+\.) )/.test(L[i])) b.push(L[i++]); if (!b.length) b.push(L[i++]); out.push(`<p>${inl(b.join('\n'))}</p>`)
  }
  return out.join('\n')
}
export function $hl(s, lang) {
  if (lang !== 'hariri') return $esc(s)
  return s.replace(/(--[^\n]*)|("(?:\\.|\{[^{}]*\}|[^"\\{])*")|(#[0-9a-fA-F]{3,8}\b)|(\b\d[\d_.]*(?:ms|rem|px|%|db|s|m|h|d|w|f)?(?![\w]))|([\p{L}_][\p{L}\p{M}\p{N}_]*)|([<>&]|[^\p{L}\p{N}"#<>&-]+|.)/gu, (m, c, t, h, n, w) => c ? `<i class="_hc">${$esc(c)}</i>` : t ? `<i class="_hs">${$esc(t)}</i>` : h || n ? `<i class="_hn">${m}</i>` : w ? ($HK.has(w) ? `<i class="_hk">${w}</i>` : /^\p{Lu}/u.test(w) ? `<i class="_ht">${w}</i>` : w) : $esc(m))
}
export const $HK = new Set('app theme use from store shape kind fn view page layout look motion api every seed saved secret trusted needs test let var if then else for in while match return fail add delete go notice try catch together on expect where by desc limit and or not is yes no none me now read create change when everyone slot login languages currency تطبيق لغات عملة هوية تعبئة استخدم من مخزن شكل نوع دالة مكون صفحة إطار مظهر حركة اختبار سر موثوقة يتطلب ثابت متغير إذا ثم وإلا لكل في طالما طابق أرجع أضف احذف اذهب نبه حيث حسب تنازلي حد عند توقع معا و أو ليس نعم لا فارغ أنا الآن اقرأ أنشئ غير الجميع متى كل واجهة افشل حاول التقط اطبع خادم متصفح محل_المحتوى تخط توقف قف_هنا بالخلفية دخول بدون_إطار غير_موجود فريد مفهرس لا_أحد بصفة افتح يفشل print server client skip stop pause background bare missing unique index nobody as visit fails'.split(' '))
