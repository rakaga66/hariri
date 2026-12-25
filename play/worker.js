globalThis.$RT={"std":"// المكتبة القياسية النقية: يستخدمها المقيّم وقت الترجمة والبرنامج وقت التشغيل\nexport const $env = { lang: 'en', cur: 'USD', f: 100, now: null }\nexport function $loc() { return $env.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : $env.lang }\nexport function $now() { return $env.now ?? Date.now() }\nexport function $own(a, b) { return a != null && a === b }\nexport function $s(v) { return v == null ? '' : v }\n// خطأ يقصده البرنامج ونصه يوصل للزائر. العلامة رمز، فخطأ من مكتبة JavaScript فيه حقل fail ما ينحسب منه\nexport const $OURS = Symbol.for('hariri.fail')\nexport function $failed(e) { return e != null && typeof e === 'object' && e[$OURS] === true }\n// نفس العنوان ينكتب بالعربي أو مرمّز. للمطابقة نرمّز كل جزء، وللقراءة نفك\nexport function $seg(p) { return p.split('/').map(s => { try { s = decodeURIComponent(s) } catch {} try { return encodeURIComponent(s) } catch { return s } }).join('/') }\nexport function $read(p) { try { return decodeURI(p.replace(/%25/g, '%2525')) } catch { return p } }\nexport function $coded(p) { try { return encodeURI($read(p)).replace(/%25([0-9a-f]{2})/gi, '%$1') } catch { return p } }\n// التنسيق من Intl بطيء في الإنشاء وسريع في الاستخدام، فننشئه مرة لكل لغة\nconst $made = new Map()\nfunction $intl(k, f) { const n = k + '|' + $loc() + '|' + $env.cur; let v = $made.get(n); if (!v) $made.set(n, v = f($loc())); return v }\nexport function $num(v) { return v == null ? '' : String(Math.round(v * 1e10) / 1e10) }\nexport function $flag(v) { return v == null ? '' : $env.lang === 'ar' ? (v ? 'نعم' : 'لا') : v ? 'yes' : 'no' }\nexport function $eq(a, b) { if (a === b) return true; if (a == null || b == null) return a == b; if (typeof a !== 'object' || typeof b !== 'object') return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => $eq(a[x], b[x])) }\nexport function $same(a, b) { return (a ? a.id : null) === (b ? b.id : null) }\nexport function $cmp(a, b) { return a == null ? (b == null ? 0 : -1) : b == null ? 1 : typeof a === 'string' ? (a < b ? -1 : a > b ? 1 : 0) : a - b }\nexport function $key(v) { return v && typeof v === 'object' ? v.id ?? JSON.stringify(v) : v }\nconst $MOST = 1e6 // رقم من زائر ما يحجز الخادم\nfunction $room(n) { if (n > 1e7) throw Error('A text of this length is too long to make') } // ولا نص يكبر من نص صغير\n// دالة JavaScript داخل دالة صغيرة أو where: لازم تجاوب فورًا\nexport function $sync(v, n) { if (v != null && typeof v.then === 'function') throw Error(`${n}() answers later (it returned a promise), but here it has to answer at once`); return v }\nexport function $range(a, b) { if (b - a >= $MOST) throw Error(`A range holds at most ${$MOST} numbers`); const o = []; for (let i = a; i <= b; i++) o.push(i); return o }\nexport function $q(list, w, by, lim, skip) { let o = w ? list.filter(w) : list.slice(); if (by) { by = by.map(([f, d]) => [$once(f), d]); o.sort((a, b) => { for (const [f, d] of by) { const c = $cmp(f(a), f(b)); if (c) return d ? -c : c } return 0 }) } if (skip) o = o.slice(skip); return lim == null ? o : o.slice(0, lim) }\nexport function $has(b, a) { return typeof b === 'string' ? b.includes(a) : b.some(x => x === a || $eq($key(x), $key(a))) }\nexport const $no = {} // صف ناقص ما هو في أي قائمة، حتى لو فيها صف مستور\nexport function $holds(b, a) { return a != null && $has(b, a) }\nexport function $sel(f, v) { return f ? f(v) : v }\nexport function $once(f) { const m = new Map(); return x => { if (m.has(x)) return m.get(x); const v = f ? f(x) : x; m.set(x, v); return v } }\n\nexport function $text_length(s) { let n = s.length; for (let i = 0; i < s.length - 1; i++) { const c = s.charCodeAt(i); if (c > 55295 && c < 56320) { const d = s.charCodeAt(i + 1); if (d > 56319 && d < 57344) { n--; i++ } } } return n }\nexport function $text_upper(s) { return s.toUpperCase() }\nexport function $text_lower(s) { return s.toLowerCase() }\nexport function $text_trim(s) { return s.trim() }\nexport function $text_empty(s) { return s.trim() === '' }\nexport function $text_has(s, a) { return s.toLowerCase().includes(a.toLowerCase()) }\nexport function $text_starts(s, a) { return s.startsWith(a) }\nexport function $text_ends(s, a) { return s.endsWith(a) }\nexport function $text_split(s, a) { return s.split(a) }\nexport function $text_replace(s, a, b) { const p = s.split(a); $room(s.length + (p.length - 1) * (b.length - a.length)); return p.join(b) }\nexport function $text_slice(s, a, b) { if (!/[\\ud800-\\udfff]/.test(s)) return s.slice(a, b ?? undefined); $room(s.length); return [...s].slice(a, b ?? undefined).join('') }\nexport function $text_lines(s) { return s.split(/\\r?\\n/) }\nexport function $text_words(s) { return s.trim() ? s.trim().split(/\\s+/) : [] }\nexport function $text_repeat(s, n) { $room(s.length * n); return s.repeat(Math.max(0, n)) }\nexport function $text_pad(s, n, c) { $room(n); return s.padStart(n, c ?? ' ') }\nexport function $text_number(s) { const t = s.trim().replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace('٫', '.'); return t !== '' && isFinite(t) ? Number(t) : null }\nexport function $text_int(s) { const n = $text_number(s); return Number.isInteger(n) ? n : null }\nexport function $text_reverse(s) { $room(s.length); return [...s].reverse().join('') }\nexport function $text_capital(s) { return s.charAt(0).toUpperCase() + s.slice(1) }\nexport function $text_slug(s) { return s.trim().toLowerCase().replace(/[\\u064b-\\u065f\\u0670]/g, '').replace(/[^\\p{L}\\p{M}\\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') }\nexport function $text_index(s, a) { return s.indexOf(a) }\n\nexport function $num_round(n, d) { const f = 10 ** (d || 0); return Math.round((n + (n < 0 ? -1 : 1) * Number.EPSILON * Math.abs(n)) * f) / f }\nexport function $num_floor(n) { return Math.floor(n) }\nexport function $num_ceil(n) { return Math.ceil(n) }\nexport function $num_abs(n) { return Math.abs(n) }\nexport function $num_clamp(n, a, b) { return Math.min(b, Math.max(a, n)) }\nexport function $num_format(n) { return $intl('n', l => new Intl.NumberFormat(l, { maximumFractionDigits: 2 })).format(n) }\nexport function $num_text(n) { return $num(n) }\nexport function $num_percent(n) { return $intl('p', l => new Intl.NumberFormat(l, { style: 'percent', maximumFractionDigits: 1 })).format(n) }\nexport function $num_sqrt(n) { return Math.sqrt(n) }\nexport function $num_power(n, p) { return n ** p }\nexport function $num_pad(n, w) { $room(w); return String(n).padStart(w, '0') }\nexport function $num_odd(n) { return n % 2 !== 0 }\nexport function $num_even(n) { return n % 2 === 0 }\nexport function $zero() { throw Object.assign(Error($env.lang === 'ar' ? 'قسمة على صفر' : 'division by zero'), { [$OURS]: true }) }\nexport function $div(a, b) { return b === 0 ? $zero() : a / b }\nexport function $mod(a, b) { return b === 0 ? $zero() : ((a % b) + b) % b }\nexport function $money(n) { return Math.round(n * $env.f) }\nexport function $money_format(m) { const w = m % $env.f ? undefined : 0; return m == null ? '' : $intl('m' + w, l => new Intl.NumberFormat(l, { style: 'currency', currency: $env.cur, minimumFractionDigits: w })).format(m / $env.f) }\nexport function $money_num(m) { return m / $env.f }\nexport function $money_abs(m) { return Math.abs(m) }\n\nexport function $time_date(t) { return t == null ? '' : $intl('d', l => new Intl.DateTimeFormat(l, { year: 'numeric', month: 'short', day: 'numeric' })).format(t) }\nexport function $time_clock(t) { return $intl('c', l => new Intl.DateTimeFormat(l, { hour: '2-digit', minute: '2-digit' })).format(t) }\nexport function $time_ago(t) { const s = (t - $now()) / 1000, a = Math.abs(s), f = $intl('a', l => new Intl.RelativeTimeFormat(l, { numeric: 'auto' })); for (const [u, n] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (a >= n) return f.format(Math.trunc(s / n), u); return f.format(0, 'second') }\nexport function $time_year(t) { return new Date(t).getFullYear() }\nexport function $time_month(t) { return new Date(t).getMonth() + 1 }\nexport function $time_day(t) { return new Date(t).getDate() }\nexport function $time_weekday(t) { return new Date(t).getDay() }\nexport function $time_hour(t) { return new Date(t).getHours() }\nexport function $time_minute(t) { return new Date(t).getMinutes() }\nexport function $time_iso(t) { return new Date(t).toISOString() }\nexport function $time_startofday(t) { return new Date(t).setHours(0, 0, 0, 0) }\nexport function $time_monthname(t) { return $intl('h', l => new Intl.DateTimeFormat(l, { month: 'long' })).format(t) }\nexport function $time(y, m, d) { return new Date(y, m - 1, d).getTime() }\nexport function $dur_seconds(d) { return d / 1000 }\nexport function $dur_minutes(d) { return d / 60000 }\nexport function $dur_hours(d) { return d / 3600000 }\nexport function $dur_days(d) { return d / 86400000 }\nexport function $dur_text(d) { if (d == null) return ''; const s = Math.floor(Math.abs(d) / 1000), p = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600); return (h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) }\n\nexport function $list_count(l) { return l.length }\nexport function $list_empty(l) { return l.length === 0 }\nexport function $list_first(l) { return l[0] ?? null }\nexport function $list_last(l) { return l[l.length - 1] ?? null }\nexport function $list_map(l, f) { return l.map(x => f(x)) }\nexport function $list_keep(l, f) { return l.filter(x => f(x)) }\nexport function $list_drop(l, f) { return l.filter(x => !f(x)) }\nexport function $list_find(l, f) { return l.find(x => f(x)) ?? null }\nexport function $list_any(l, f) { return l.some(x => f(x)) }\nexport function $list_all(l, f) { return l.every(x => f(x)) }\nexport function $list_sum(l, f) { return l.reduce((a, x) => a + ($sel(f, x) || 0), 0) }\nexport function $list_avg(l, f) { return l.length ? $list_sum(l, f) / l.length : 0 }\nexport function $list_min(l, f) { return l.length ? l.map(x => $sel(f, x)).reduce((a, b) => $cmp(a, b) <= 0 ? a : b) : null }\nexport function $list_max(l, f) { return l.length ? l.map(x => $sel(f, x)).reduce((a, b) => $cmp(a, b) >= 0 ? a : b) : null }\nexport function $list_sort(l, f) { f = $once(f); return l.slice().sort((a, b) => $cmp(f(a), f(b))) }\nexport function $list_sortdesc(l, f) { f = $once(f); return l.slice().sort((a, b) => $cmp(f(b), f(a))) }\n// قيمة نوعها ما ينعرف إلا وقت التشغيل: رقم، أو نص، أو json\nexport function $say(v) { return v == null ? '' : typeof v === 'number' ? $num(v) : typeof v === 'object' ? JSON.stringify(v) : String(v) }\nexport function $list_join(l, s, f = $say) { if (l == null) return ''; const p = l.map(x => f(x)); $room(p.reduce((n, x) => n + (x.length || 0) + s.length, 0)); return p.join(s) }\nexport function $list_has(l, a) { return $has(l, a) }\nexport function $list_index(l, a) { return l.findIndex(x => $eq($key(x), $key(a))) }\nexport function $list_take(l, n) { return l.slice(0, Math.max(0, n)) }\nexport function $list_skip(l, n) { return l.slice(Math.max(0, n)) }\nexport function $list_reverse(l) { return l.slice().reverse() }\nexport function $list_unique(l) { const s = new Set(); return l.filter(x => { const k = $key(x); return s.has(k) ? false : s.add(k) }) }\nexport function $list_group(l, f) { const m = new Map(); for (const x of l) { const v = f(x), k = $key(v); if (!m.has(k)) m.set(k, { key: v, items: [] }); m.get(k).items.push(x) } return [...m.values()] }\nexport function $list_plus(l, a) { return [...l, a] }\nexport function $list_at(l, i) { return l[i] ?? null }\nexport function $list_chunks(l, n) { const o = []; for (let i = 0; i < l.length; i += Math.max(1, n)) o.push(l.slice(i, i + Math.max(1, n))); return o }\nexport function $list_reduce(l, a, f) { return l.reduce((p, x) => f(p, x), a) }\nexport function $map_get(m, k) { return Object.hasOwn(m, k) ? m[k] : null }\nexport function $map_has(m, k) { return Object.hasOwn(m, k) }\nexport function $map_keys(m) { return Object.keys(m) }\nexport function $map_values(m) { return Object.values(m) }\nexport function $map_count(m) { return Object.keys(m).length }\n\n// التعديل يرجّع نسخة جديدة: القيم ما تتغير من ورا أحد\nexport function $mut_list_add(l, a) { return [...l, a] }\nexport function $mut_list_remove(l, a) { const k = $key(a); return l.filter(x => !$eq($key(x), k)) }\nexport function $mut_list_removeat(l, i) { return l.filter((_, n) => n !== i) }\nexport function $mut_list_clear() { return [] }\nexport function $mut_list_insert(l, i, a) { return [...l.slice(0, i), a, ...l.slice(i)] }\nexport function $mut_list_toggle(l, a) { return $has(l, a) ? $mut_list_remove(l, a) : [...l, a] }\nexport function $mut_map_set(m, k, v) { return { ...m, [k]: v } }\nexport function $mut_map_remove(m, k) { const { [k]: _, ...r } = m; return r }\nexport function $mut_map_clear() { return {} }\n// وصف نوع يحتوي نفسه: ['up', n] يصير الوصف نفسه اللي فوقه\nexport function $knot(d, up = []) {\n  if (!Array.isArray(d)) return d; if (d[0] === 'up') return up[d[1]]; const deep = d[0] === 'kind' || d[0] === 'rec', all = o => { for (const k in o) if (Array.isArray(o[k])) o[k] = $knot(o[k], up) }\n  if (deep) { up.push(d); for (const k in d[1]) { const v = d[1][k]; if (Array.isArray(v)) d[1][k] = $knot(v, up); else if (v) all(v) } up.pop() } else if (d[0] === 'opt' || d[0] === 'list' || d[0] === 'map') d[1] = $knot(d[1], up); return d\n}\nexport function $put(o, p, f, i = 0) { if (i === p.length) return f(o); const k = p[i], v = $put(o != null && Object.hasOwn(o, k) ? o[k] : undefined, p, f, i + 1); if (!Array.isArray(o)) return { ...o, [k]: v }; const n = o.slice(); n[k] = v; return n }\n\nexport function $uid() { const a = crypto.getRandomValues(new Uint8Array(12)); let s = ''; for (const b of a) s += 'abcdefghijklmnopqrstuvwxyz234567'[b & 31]; return s }\nexport function $random(a, b) { return a + Math.floor(Math.random() * (b - a + 1)) }\n// رقم من 0 إلى 1 يبان عشوائي، ونفس المدخل يعطي نفس الناتج دائمًا\nexport function $noise(a, b = 0) { let h = Math.imul(Math.round(a * 4096) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.round((b ?? 0) * 4096) + 0x7f4a7c15, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296 }\nexport function $min(a, b) { return $cmp(a, b) <= 0 ? a : b }\nexport function $max(a, b) { return $cmp(a, b) >= 0 ? a : b }\nconst $RAD = Math.PI / 180\nexport function $sin(n) { return Math.sin(n * $RAD) }\nexport function $cos(n) { return Math.cos(n * $RAD) }\nexport function $atan(y, x) { return Math.atan2(y, x) / $RAD }\nexport function $lerp(a, b, k) { return a + (b - a) * k }\nexport function $percent(n) { return $num(n) + '%' }\nexport function $rem(n) { return $num(n) + 'rem' }\nexport function $px(n) { return $num(n) + 'px' }\nexport function $mix(a, b, n) { return `color-mix(in oklab,${b} ${$num(n * 100)}%,${a})` }\nexport function $fade(c, n) { return `color-mix(in oklab,${c} ${$num(n * 100)}%,transparent)` }\nexport function $rgb(r, g, b) { return `rgb(${r} ${g} ${b})` }\nexport function $maybe(f) { try { return f() } catch (e) { if (e instanceof TypeError) return null; throw e } }\nexport function $json(v) { return JSON.stringify(v) }\nexport function $of(v, fs) { const o = {}; if (v) for (const f of fs) if (v[f] !== undefined) o[f] = v[f]; return o }\n// عمق JSON محدود، لأن الفحص والحفظ يمشون داخله بالنداء على نفسهم\nexport function $deep(s) { if (s.length > 1000) for (let i = 0, d = 0, str = false; i < s.length; i++) { const c = s.charCodeAt(i); if (str) { if (c === 92) i++; else if (c === 34) str = false } else if (c === 34) str = true; else if (c === 91 || c === 123) { if (++d > 500) return true } else if (c === 93 || c === 125) d-- } return false }\nexport function $parse(s) { if ($deep(s)) return null; try { return JSON.parse(s) } catch { return null } }\nexport function $map() { return {} }\nexport function $json_get(j, k) { return j != null && typeof j === 'object' && Object.hasOwn(j, k) ? j[k] : null }\nexport function $json_text(j) { return typeof j === 'string' ? j : null }\nexport function $json_num(j) { return typeof j === 'number' ? j : null }\nexport function $json_list(j) { return Array.isArray(j) ? j : [] }\nexport function $wait(ms) { return new Promise(r => setTimeout(r, ms)) }\n// حساب المقاسات: نفس الوحدة تنحسب رقم، والمختلفة تصير calc\nexport function $sz(op, a, b) {\n  const u = v => typeof v === 'number' ? [v, ''] : (/^(-?[\\d.]+)([a-z%]+)$/.exec(v) || []).slice(1).map((x, i) => i ? x : +x), [x, p] = u(a), [y, q] = u(b)\n  if (x !== undefined && y !== undefined) { if ((op === '+' || op === '-') && p === q) return $num(op === '+' ? x + y : x - y) + p; if (op === '*') return $num(x * y) + (p || q); if (op === '/' && !q && !y) $zero(); if (op === '/' && !q) return $num(x / y) + p }\n  const z = v => String(v).replace(/^calc/, ''); return `calc(${z(a)} ${op} ${z(b)})`\n}\n// نص داخل CSS: بين علامتي تنصيص، والاسم حروف وأرقام بس، والعنوان ما يطلع برا قوسه\nexport function $quote(v) { return `\"${$say(v).replace(/[\\\\\"]/g, '\\\\$&').replace(/[\\n\\r\\f<]/g, c => `\\\\${c.codePointAt(0).toString(16)} `)}\"` }\nexport function $ident(v) { return 'v-' + $say(v).replace(/[^\\p{L}\\p{N}_-]/gu, c => '_' + c.codePointAt(0).toString(36)) }\nexport function $urlcss(v) { return `url(${$quote($url(v))})` }\n// خط متقطع: أرقام بس. ولون ومقاس: الصيغ المعروفة بس. كل شي غيرها ممكن يكون كلام زائر\nexport function $dash(v) { v = $say(v); return /^\\s*\\d*\\.?\\d+%?([\\s,]+\\d*\\.?\\d+%?)*\\s*$/.test(v) ? v.trim() : 'none' }\nexport function $iscolor(v) { return typeof v === 'string' && v.length <= 200 && /^(#[0-9a-f]{3,8}|(var|rgb|color-mix)\\([\\w\\s#%,.()/-]*\\))$/i.test(v) && !/url|expression/i.test(v) }\nexport function $issize(v) { return typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && v.length <= 200 && /^(-?[\\d.]+[a-z%]*|(calc|min|max|clamp)\\([\\w\\s%,.()*/+-]*\\))$/i.test(v) }\nexport function $size(v) { return typeof v === 'number' ? $num(v * .25) + 'rem' : v }\nexport function $url(u) { u = String(u ?? ''); return /^(javascript|data|vbscript):/i.test(u.replace(/[\\u0000-\\u0020\\u007f-\\u00a0]+/g, '')) && !/^data:image\\/(png|jpe?g|gif|webp);/i.test(u) ? '#' : u } // المتصفح يتجاهل المسافات والرموز المخفية داخل اسم البروتوكول\nexport function $enc(v) { return encodeURIComponent($s(v)) }\n\n// Markdown آمن: يهرّب كل شي أول، وبعدها يبني العلامات المعروفة بس\nexport function $esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;') }\nexport function $markdown(src, href = $url) {\n  const codes = [], inl = s => $esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\\u0001' + (codes.length - 1) + '\\u0001' }).replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>').replace(/(^|\\W)\\*([^*\\n]+)\\*/g, '$1<em>$2</em>').replace(/\\[([^[\\]]{1,2000})\\]\\(([^)\\s]{1,2000})\\)/g, (_, t, u) => `<a href=\"${$esc(href(u.replace(/&amp;/g, '&')))}\">${t}</a>`).replace(/\\u0001(\\d+)\\u0001/g, (_, i) => `<code dir=\"ltr\">${codes[i]}</code>`)\n  const L = src.replace(/\\r/g, '').split('\\n'), out = []; let i = 0\n  const cells = l => l.trim().replace(/^\\||\\|$/g, '').split(/(?<!\\\\)\\|/).map(c => c.trim().replace(/\\\\\\|/g, '|'))\n  while (i < L.length) {\n    const l = L[i]; let m\n    if (!l.trim()) { i++; continue }\n    if ((m = /^```(\\w*)/.exec(l))) { const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++; out.push(`<pre dir=\"${/^\\s*[\\u0600-\\u06ff]/.test(b.join('\\n')) ? 'rtl' : 'ltr'}\"><code class=\"lang-${m[1] || 'text'}\">${$hl(b.join('\\n'), m[1])}</code></pre>`); continue }\n    if ((m = /^(#{1,4}) (.*)/.exec(l))) { out.push(`<h${m[1].length} id=\"${$esc($text_slug(m[2].replace(/[`*]/g, '')))}\">${inl(m[2])}</h${m[1].length}>`); i++; continue }\n    if (/^\\|/.test(l) && /^\\|?[\\s:|-]+$/.test(L[i + 1] || '')) { const h = cells(l), rows = []; i += 2; while (i < L.length && /^\\|/.test(L[i])) rows.push(cells(L[i++])); out.push(`<div class=\"tw\"><table><thead><tr>${h.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue }\n    if ((m = /^(\\s*)([-*]|\\d+\\.) /.exec(l))) { const ol = /\\d/.test(m[2]), it = []; while (i < L.length && /^\\s*([-*]|\\d+\\.) /.test(L[i])) { let t = L[i++].replace(/^\\s*([-*]|\\d+\\.) /, ''); while (i < L.length && /^\\s{2,}\\S/.test(L[i]) && !/^\\s*([-*]|\\d+\\.) /.test(L[i])) t += ' ' + L[i++].trim(); it.push(`<li>${inl(t)}</li>`) } out.push(`<${ol ? 'ol' : 'ul'}>${it.join('')}</${ol ? 'ol' : 'ul'}>`); continue }\n    if (/^> /.test(l)) { const b = []; while (i < L.length && /^> ?/.test(L[i])) b.push(L[i++].replace(/^> ?/, '')); out.push(`<blockquote>${inl(b.join(' '))}</blockquote>`); continue }\n    if (/^---+$/.test(l)) { out.push('<hr>'); i++; continue }\n    const b = []; while (i < L.length && L[i].trim() && !/^(#{1,4} |```|\\||> |\\s*([-*]|\\d+\\.) )/.test(L[i])) b.push(L[i++]); if (!b.length) b.push(L[i++]); out.push(`<p>${inl(b.join('\\n'))}</p>`)\n  }\n  return out.join('\\n')\n}\nexport function $hl(s, lang) {\n  if (lang !== 'hariri') return $esc(s)\n  return s.replace(/(--[^\\n]*)|(\"(?:\\\\.|\\{[^{}]*\\}|[^\"\\\\{])*\")|(#[0-9a-fA-F]{3,8}\\b)|(\\b\\d[\\d_.]*(?:ms|rem|px|%|db|s|m|h|d|w|f)?(?![\\w]))|([\\p{L}_][\\p{L}\\p{M}\\p{N}_]*)|([<>&]|[^\\p{L}\\p{N}\"#<>&-]+|.)/gu, (m, c, t, h, n, w) => c ? `<i class=\"_hc\">${$esc(c)}</i>` : t ? `<i class=\"_hs\">${$esc(t)}</i>` : h || n ? `<i class=\"_hn\">${m}</i>` : w ? ($HK.has(w) ? `<i class=\"_hk\">${w}</i>` : /^\\p{Lu}/u.test(w) ? `<i class=\"_ht\">${w}</i>` : w) : $esc(m))\n}\nexport const $HK = new Set('app theme use from store shape kind fn view page layout look motion api every seed saved secret trusted needs test let var if then else for in while match return fail add delete go notice try catch together on expect where by desc limit and or not is yes no none me now read create change when everyone slot login languages currency تطبيق لغات عملة هوية تعبئة استخدم من مخزن شكل نوع دالة مكون صفحة إطار مظهر حركة اختبار سر موثوقة يتطلب ثابت متغير إذا ثم وإلا لكل في طالما طابق أرجع أضف احذف اذهب نبه حيث حسب تنازلي حد عند توقع معا و أو ليس نعم لا فارغ أنا الآن اقرأ أنشئ غير الجميع متى كل واجهة افشل حاول التقط اطبع خادم متصفح محل_المحتوى تخط توقف قف_هنا بالخلفية دخول بدون_إطار غير_موجود فريد مفهرس لا_أحد بصفة افتح يفشل print server client skip stop pause background bare missing unique index nobody as visit fails'.split(' '))\n","core":"// أدوات يحتاجها كود العميل والخادم المولّد\nimport { $env, $OURS, $failed } from './std.js'\nexport class $Fail extends Error { constructor(m, o) { super(m); this[$OURS] = true; if (o) Object.assign(this, o) } }\nexport function $msg(e) { return $failed(e) ? e.message : $env.lang === 'ar' ? 'صار خطأ غير متوقع. جرّب مرة ثانية.' : 'Something went wrong. Please try again.' }\nexport function $try(f) { try { return f() } catch (e) { if ($failed(e)) return null; throw e } }\nexport function $opt(v, f) { return v == null ? null : f(v) }\nexport function $kn(v) { return v && typeof v === 'object' ? v.$ : v }\nexport function $label(k, v) { if (v == null) return ''; const q = k[$kn(v)]; return typeof q === 'function' ? q() : q ?? '' }\nexport function $tr(o) { const v = o[$env.lang] ?? Object.values(o)[0]; return typeof v === 'function' ? v() : v }\nexport function $em(v) { return v + 'em' }\nexport function $ms(v) { return v + 'ms' }\n","client":"// وقت تشغيل الواجهة. نفس الكود يشتغل في المتصفح، وفي رسم الخادم، وفي الاختبارات.\n// E هو المضيف: يعطينا document وطريقة الكلام مع الخادم. كل نسخة لها حالتها، فما تختلط الطلبات.\nimport { $env, $eq, $key, $url, $markdown, $put, $s, $json, $seg, $read, $failed, $iscolor, $issize } from './std.js'\nimport { $Fail, $msg, $kn, $label } from './core.js'\n\n// ─── التفاعلية: خلايا، قيم مشتقة، وتأثيرات ───\nlet $R = null, $G = null, $I = 0 // القارئ الحالي ومصادره\nlet $E = [], $P = 0, $S = null, $H = 0, $M = [], $Q = 0, $id = 0 // الطابور، مجدول؟، النطاق، ترطيب؟، بعد الرسم، مورد؟\nclass $N {\n  constructor(v, f, e) { this.v = v; this.f = f; this.e = e; this.t = f ? 2 : 0; this.s = null; this.o = null; this.i = ++$id }\n  get() {\n    if ($R) { if (!$G && $R.s && $R.s[$I] === this) $I++; else if ($G) $G.push(this); else $G = [this] }\n    if (this.t) this.up()\n    return this.v\n  }\n  set(v) { if (this.v === v) return; this.v = v; if (this.o) { for (const o of this.o) o.stale(2); if (!$P) { $P = 1; queueMicrotask($flush) } } }\n  stale(t) { if (this.t < t) { if (!this.t && this.e) $E.push(this); this.t = t; if (this.o) for (const o of this.o) o.stale(1) } }\n  up() { if (this.t === 1) for (const s of this.s) { if (s.t) s.up(); if (this.t === 2) break } if (this.t === 2) this.run(); this.t = 0 }\n  run() {\n    const r = $R, g = $G, i = $I, old = this.v; $R = this; $G = null; $I = 0\n    try {\n      this.v = this.f()\n      if ($G) { this.cut($I); if (this.s && $I) { this.s.length = $I; this.s.push(...$G) } else this.s = $G; for (let k = $I; k < this.s.length; k++) { const s = this.s[k]; if (s.o) s.o.push(this); else s.o = [this] } } else if (this.s && $I < this.s.length) { this.cut($I); this.s.length = $I }\n    } finally { $R = r; $G = g; $I = i }\n    if (this.o && old !== this.v) for (const o of this.o) o.t = 2\n  }\n  cut(n) { if (this.s) for (let k = n; k < this.s.length; k++) { const o = this.s[k].o, j = o.indexOf(this); if (j >= 0) { o[j] = o[o.length - 1]; o.pop() } } }\n  end() { this.cut(0); this.s = null; this.f = null; this.t = 0 }\n}\nfunction $flush() {\n  $P = 0; let n = 0\n  while ($E.length) { const q = $E.sort((a, b) => a.i - b.i); $E = []; for (const x of q) if (x.f) try { x.up() } catch (e) { x.t = 0; $oops(e) } if (++n > 200) { $E = []; throw Error('Hariri: endless update loop') } }\n  $mounted()\n}\nfunction $cell(v, k) { if (k) { if (E.keep && k in E.keep) v = E.keep[k]; } const n = new $N(v), f = () => n.get(); f.set = x => n.set(x); f.n = n; if (k && E.cells) E.cells.set(k, n); return f }\nfunction $memo(f) { const n = new $N(undefined, f); if ($S) $S.push(n); return () => n.get() }\nfunction $fx(f) { const n = new $N(0, f, 1); if ($S) $S.push(n); n.up(); return n }\nfunction $still(f) { const r = $R; $R = null; try { return f() } finally { $R = r } }\nfunction $scope(f, s = []) { const o = $S, r = $R; $S = s; $R = null; try { f() } finally { $S = o; $R = r } return s }\nfunction $drop(s) { if (s) { for (const n of s) n instanceof $N ? n.end() : n(); s.length = 0 } }\nfunction $bind(g, s) { const f = () => g(); f.set = s; return f }\nfunction $clean(h) { if ($S) $S.push(() => $run(h)) }\nfunction $mount(h) { if (E.ssr) return; const s = $S; $M.push(() => { const o = $S; $S = s; try { $run(h) } finally { $S = o } }) }\nfunction $mounted() { while ($M.length) { const q = $M; $M = []; for (const f of q) f() } }\nfunction $watch(f, h) { const m = $memo(f); let first = 1; $fx(() => { m(); if (first) first = 0; else $run(h) }) }\nfunction $tick(ms, h) { $mount(() => { const i = setInterval(() => $run(h), Math.max(16, ms)); $S.push(() => clearInterval(i)) }) }\nfunction $pend(p) { E.n = (E.n || 0) + 1; const d = () => { E.n--; if (E.idle) E.idle() }; p.then(d, d); return p }\nfunction $run(h, e) { let r; const q = $R; $R = null; try { r = h(e) } catch (x) { $oops(x) } finally { $R = q } if (r && r.then) return $pend(r.then(() => {}, $oops)); return r }\nfunction $bg(f) { $run(f) }\nfunction $oops(e) { if (E.oops) return E.oops(e); if (!$failed(e)) console.error(e); $notice($msg(e), 'bad') }\n\n// ─── بناء الصفحة ───\nconst $MM = { mismatch: 1 }\nfunction $el(p, t, c, svg) {\n  if ($H) { const n = p.$c; if (n && n.nodeType === 1 && n.localName === t) { p.$c = n.nextSibling; n.$c = n.firstChild; return n } throw $MM }\n  const n = svg ? E.doc.createElementNS('http://www.w3.org/2000/svg', t) : E.doc.createElement(t)\n  if (c) svg ? n.setAttribute('class', c) : n.className = c\n  p.appendChild(n); return n\n}\nfunction $cm(p, d) { if ($H) { const n = p.$c; if (n && n.nodeType === 8 && n.data === d) { p.$c = n.nextSibling; return n } throw $MM } const n = E.doc.createComment(d); p.appendChild(n); return n }\nfunction $tx(n, v) {\n  let t, last\n  if ($H) { t = n.$c; if (t && t.nodeType === 3) { n.$c = t.nextSibling; last = t.data } else { t = E.doc.createTextNode(''); n.insertBefore(t, n.$c || null); last = '' } }\n  if (typeof v !== 'function') { v = String(v ?? ''); if (!t) n.appendChild(E.doc.createTextNode(v)); else if (last !== v) t.data = v; return }\n  if (!t) { t = E.doc.createTextNode(''); n.appendChild(t); last = '' }\n  $fx(() => { const s = String(v() ?? ''); if (s !== last) t.data = last = s })\n}\nfunction $on_(v, f) { typeof v === 'function' ? $fx(() => f(v())) : f(v) }\nfunction $at(n, k, v) {\n  $on_(v, x => {\n    if (k === 'href') { x = $href(x); if (n.$nav && x[0] === '/') $fx(() => { if ($read(x.split(/[?#]/)[0]) === $pre($route())) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current') }); x = $based(x) } else if (k === 'src') x = $based($url(x)); else if (k === 'poster' && x) x = $based($url(x))\n    if (x == null || x === false) n.removeAttribute(k); else { x = x === true ? '' : String(x); if (!$H || n.getAttribute(k) !== x) n.setAttribute(k, x); if (k === 'muted') n.muted = true }\n  })\n}\nfunction $cl(n, c, v) { $on_(v, x => n.classList.toggle(c, !!x)) }\nfunction $sv(n, k, v) { $on_(v, x => n.style.setProperty(k, String(x))) }\nfunction $html(p, s) {\n  if ($H) { const n = p.$c; if (!n || n.nodeType !== 1) throw $MM; p.$c = n.nextSibling; return }\n  if (E.raw) return E.raw(p, s)\n  // داخل رسمة: القطعة لازم تنقرأ كرسم، وإلا المتصفح ما يعرفها وما يرسمها\n  const g = p.ownerSVGElement !== undefined && p.localName !== 'foreignObject', k = g ? '<svg>' + s : s; let t = $html.c.get(k); if (!t) { t = E.doc.createElement('template'); t.innerHTML = g ? k + '</svg>' : s; if (g) t.content.replaceChildren(...t.content.firstChild.childNodes); $html.c.set(k, t) } p.appendChild(t.content.cloneNode(true))\n}\n$html.c = new Map()\nfunction $icon(p, v, c) { const n = $el(p, 'svg', c, 1); if (!$H) n.setAttribute('viewBox', '0 0 24 24'); $on_(v, x => { n.innerHTML = x || '' }); return n }\nfunction $md(p, v, c) { const n = $el(p, 'div', c); $on_(v, x => { const h = $markdown(x ?? '', u => $based($href(u))); if (!$H) n.innerHTML = h }); return n }\nfunction $native(p, c, f) { const n = $el(p, 'div', c); if (!E.ssr && !E.test) { const s = $S; n.watch = h => { $scope(() => $fx(() => { h() }), s) }; $mount(() => { const r = f(n); if (typeof r === 'function') s.push(r) }) } return n }\nfunction $exit(n, m, d) { n.$x = [m, d] }\nfunction $kill(n) {\n  if (n.$x && !E.ssr && n.isConnected && E.anim) { n.$g = 1; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = `m-${n.$x[0]} ${n.$x[1]}ms ease-in reverse both`; n.style.pointerEvents = 'none'; setTimeout(() => n.remove(), n.$x[1]) } else n.remove()\n}\nfunction $wipe(a, z) { for (let n = a; n && n !== z;) { const x = n.nextSibling; if (!n.$g) $kill(n); n = x } }\nfunction $frag(par) { const f = E.doc.createDocumentFragment(); f.$p = par.$p || par; return f }\n// كتلة تتبدل كاملة لما يتغير مفتاحها\nconst $HOLD = {} // الصفحة سقط شرطها: تتجمد مكانها لين توصل الصفحة الجاية\nfunction $dyn(p, key, pick) {\n  const a = $cm(p, '['); let z = null, last, s = null, first = 1\n  $S && $S.push(() => $drop(s))\n  $fx(() => {\n    const k = key(); if (!first && k === last) return; last = k; if (k === $HOLD) { $drop(s); s = []; return }\n    const arm = k == null || k === -1 ? null : pick(k)\n    if (first) { first = 0; s = []; if (arm) $scope(() => arm(p), s); return }\n    $drop(s); const par = z.parentNode; $wipe(a.nextSibling, z); s = []\n    if (arm) { const f = $frag(par); $scope(() => arm(f), s); par.insertBefore(f, z) }\n  })\n  z = $cm(p, ']')\n}\nfunction $if(p, sel, arms) { $dyn(p, sel, k => arms[k]) }\nfunction $pick(p, i, arms) { if (arms[i]) arms[i](p) }\nfunction $ready(p, cs, f) { $if(p, () => { for (const c of cs) { const s = c.st(); if (s === 2) return 2; if (s !== 1) return 1 } return 0 }, [f, null, p => { const n = $el(p, 'p', '_e'); $at(n, 'role', 'alert'); $tx(n, $msg(cs.find(c => c.st() === 2)?.err?.())) }]) }\nfunction $missing(p) { E.status = 404; const n = $el(p, 'div', '_c _x _404'), h = $el(n, 'h1'); $tx(h, '404'); const t = $el(n, 'p'); $tx(t, $env.lang === 'ar' ? 'الصفحة غير موجودة' : 'Page not found') }\n\n// ─── القوائم ───\nfunction $each(p, list, keyed, draw, empty) {\n  const a = $cm(p, '['), dyn = typeof list === 'function'; let z = null, items = [], es = null\n  const id = v => v?.id ?? '' // العنصر ممكن يكون none\n  const make = (q, v, i) => {\n    const it = { k: keyed ? id(v) : i, c: $cell(v), x: $cell(i), s: [], a: null, z: null }, b = $H ? q.$c : q.lastChild\n    $scope(() => draw(q, it.c, it.x), it.s)\n    if ($H) { it.a = b; it.z = q.$c ? q.$c.previousSibling : q.lastChild; if (it.a === q.$c) throw $MM } else { it.a = b ? b.nextSibling : q.firstChild; if (!it.a) it.a = $cm(q, '-'); it.z = q.lastChild }\n    return it\n  }\n  const gone = it => { $drop(it.s); $wipe(it.a, it.z.nextSibling) }\n  const place = (par, it, at) => { for (let n = it.a; ;) { const x = n.nextSibling; par.insertBefore(n, at); if (n === it.z) break; n = x } }\n  const none = (par, on) => { if (!empty) return; if (on && !es) { es = []; const f = $frag(par); $scope(() => empty(f), es); par.insertBefore(f, z) } else if (!on && es) { $drop(es); es = null; $wipe(a.nextSibling, items.length ? items[0].a : z) } }\n  const update = v => {\n    const par = z.parentNode, old = items, n = v.length, o = old.length, rects = $each.flip && draw.move ? old.map(i => [i, i.a.getBoundingClientRect?.()]) : null\n    if (es && n) { items = []; none(par, 0) }\n    const next = new Array(n); let i = 0, eo = o, en = n\n    const keep = (it, j) => { it.c.set(v[j]); it.x.set(j); next[j] = it }\n    if (!keyed) { for (; i < o && i < n; i++) keep(old[i], i) } else {\n      while (i < eo && i < en && old[i].k === id(v[i])) keep(old[i], i++)\n      while (eo > i && en > i && old[eo - 1].k === id(v[en - 1])) keep(old[--eo], --en)\n    }\n    if (i === eo) { if (i < en) { const f = $frag(par), at = en < n ? next[en].a : z; for (let j = i; j < en; j++) next[j] = make(f, v[j], j); par.insertBefore(f, at) } } else if (i === en) { if (!i && eo === o && !n && par.firstChild === a && par.lastChild === z && !old.some(q => q.a.$x)) { for (const q of old) $drop(q.s); par.textContent = ''; par.appendChild(a); par.appendChild(z) } else for (let j = i; j < eo; j++) gone(old[j]) } else {\n      const map = new Map(), src = new Array(en - i).fill(-1); for (let j = i; j < en; j++) { let k = id(v[j]); while (map.has(k)) k += '\\u0000'; map.set(k, j) }\n      let last = -1, moved = false, kept = 0; const seen = new Set()\n      for (let j = i; j < eo; j++) { let k = old[j].k; while (seen.has(k)) k += '\\u0000'; seen.add(k); const t = map.get(k); if (t === undefined) old[j].dead = 1; else { src[t - i] = j; keep(old[j], t); kept++; if (t < last) moved = true; else last = t } }\n      if (!kept && !i && eo === o && par.firstChild === a && par.lastChild === z && !old.some(q => q.a.$x)) { for (const q of old) $drop(q.s); par.textContent = ''; par.appendChild(a); par.appendChild(z) } else for (let j = i; j < eo; j++) if (old[j].dead) gone(old[j])\n      const stay = moved ? $lis(src) : null; let at = en < n ? next[en].a : z, w = stay ? stay.length - 1 : 0\n      for (let j = en - 1; j >= i;) {\n        if (src[j - i] < 0) { let b = j; while (b > i && src[b - 1 - i] < 0) b--; const f = $frag(par); for (let q = b; q <= j; q++) next[q] = make(f, v[q], q); par.insertBefore(f, at); at = next[b].a; j = b - 1; continue }\n        if (moved) { if (w >= 0 && stay[w] === j - i) w--; else place(par, next[j], at) } at = next[j].a; j--\n      }\n    }\n    items = next; none(par, !n)\n    if (rects) $each.flip(rects.filter(([q]) => !q.dead && items.includes(q)))\n  }\n  const s0 = $S; if (s0) s0.push(() => { for (const it of items) $drop(it.s); $drop(es) })\n  const start = v => { items = v.map((x, i) => make(p, x, i)); if (!v.length && empty) { es = []; $scope(() => empty(p), es) } z = $cm(p, ']') }\n  if (!dyn) return $still(() => start(list))\n  let first = 1; $fx(() => { const v = list(); $still(() => { if (first) { first = 0; start(v) } else update(v) }) })\n}\nfunction $lis(a) { // أطول تسلسل متزايد: العناصر اللي ما تحتاج تتحرك\n  const p = a.slice(), r = []; let u, v\n  for (let i = 0; i < a.length; i++) { if (a[i] < 0) continue; if (!r.length || a[r[r.length - 1]] < a[i]) { p[i] = r.length ? r[r.length - 1] : -1; r.push(i); continue } u = 0; v = r.length - 1; while (u < v) { const c = (u + v) >> 1; a[r[c]] < a[i] ? u = c + 1 : v = c } if (a[i] < a[r[u]]) { if (u) p[i] = r[u - 1]; else p[i] = -1; r[u] = i } }\n  u = r.length; v = u ? r[u - 1] : -1; while (u--) { r[u] = v; v = p[v] } return r\n}\nfunction $move(draw) { draw.move = 1; $each.flip = $flip; return draw }\nfunction $flip(rs) { if (!E.anim) return; for (const [it, r] of rs) { const n = it.a; if (!r || !n.animate) continue; const q = n.getBoundingClientRect(), x = r.left - q.left, y = r.top - q.top; if (x || y) n.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }) } }\n\n// ─── الأحداث والنماذج ───\nfunction $on(p, ev, h, key) {\n  if (E.ssr) return\n  let n = p.$p || p; const name = ev === 'key' ? 'keydown' : ev\n  if (ev === 'key' && n.$pg) n = E.doc\n  const f = e => {\n    if (ev === 'key') { if (e.isComposing) return; if (key) { const w = String(key).toLowerCase().split('+'), k = w.pop(); if ((e.key || '').toLowerCase() !== k || !!(e.ctrlKey || e.metaKey) !== w.includes('ctrl') || (w.includes('shift') && !e.shiftKey)) return; if (w.length) e.preventDefault() } }\n    if (ev === 'submit') { e.preventDefault(); if (n.$busy) return; const r = $run(h, e); if (r && r.then) { n.$busy = 1; n.setAttribute('aria-busy', 'true'); r.then(() => { n.$busy = 0; n.removeAttribute('aria-busy') }) } $flush(); return }\n    if (ev === 'drop') e.preventDefault()\n    $run(h, e); $flush()\n  }\n  n.addEventListener(name, f); if (ev === 'drop') n.addEventListener('dragover', e => e.preventDefault())\n  if (n === E.doc && $S) $S.push(() => n.removeEventListener(name, f))\n}\nfunction $form(n) { $at(n, 'method', 'post'); if (!E.ssr) n.addEventListener('submit', e => e.preventDefault()) }\nconst $digits = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/٫/g, '.')\n// منزلق الكسور: مئة درجة على الأقل، والطرفين على درجة. والمتصفح يقرّب القيمة للدرجة، وهذا مو تغيير من الزائر\nconst $grain = (a, b) => { const f = x => (String(x).split('.')[1] || '').length; return String(+(10 ** -Math.min(9, Math.max(0, f(a), f(b), 2 - Math.floor(Math.log10(Math.abs(b - a) || 1))))).toFixed(9)) }\nconst $snap = i => { const q = i.cloneNode(); q.value = i.defaultValue; return q.value }\nfunction $input(p, o, c) {\n  const t = o.t, box = t === 'check' || t === 'toggle', L = $el(p, 'label', c), nums = t === 'num' || t === 'int' || t === 'money' || t === 'slider'\n  if (!box && o.l) { const s = $el(L, 'span', o.hl ? '_vh' : ''); $tx(s, o.l) }\n  const i = $el(L, t === 'area' ? 'textarea' : t === 'choice' ? 'select' : 'input'), A = (k, v) => { if (v !== undefined) $at(i, k, v) }\n  if (t !== 'area' && t !== 'choice') A('type', { num: 'number', int: 'number', money: 'number', slider: 'range', check: 'checkbox', toggle: 'checkbox', pick: 'file', time: 'datetime-local' }[t] || t)\n  if (o.day) A('type', 'date'); if (t === 'toggle') A('role', 'switch')\n  if (o.sg) { const id = '_s' + (E.rn = (E.rn || 0) + 1), D = $el(L, 'datalist'); A('list', id); $at(D, 'id', id); $fx(() => { const l = o.sg(); $still(() => { if ($H && D.childNodes.length) return; D.textContent = ''; for (const x of l) $at($el(D, 'option'), 'value', $s(x)) }) }) }\n  if (t === 'num') A('step', 'any'); if (o.fine) A('step', $grain(o.lo, o.hi)); if (t === 'money') A('step', String(1 / $env.f)); if (nums) { A('min', o.lo); A('max', o.hi) } else if (!box && t !== 'choice' && t !== 'pick' && t !== 'time') { A('minlength', o.lo || undefined); A('maxlength', o.hi) }\n  if (o.req && !box) A('required', true); A('placeholder', o.placeholder); A('aria-label', o.al); A('id', o.id); A('name', o.name); A('rows', o.rows); A('accept', o.acc && (/^(image|video|audio)$/.test(o.acc) ? o.acc + '/*' : o.acc)); if (o.af) A('autofocus', true); if (o.dis) $on_(o.dis, v => { i.disabled = !!v })\n  if (t === 'email') A('autocomplete', 'email'); if (t === 'password') A('autocomplete', 'current-password')\n  if (box && o.l) { const s = $el(L, 'span', o.hl ? '_vh' : ''); $tx(s, o.l) } if (o.hint) { const s = $el(L, 'small'); $tx(s, o.hint) }\n  const read = () => {\n    if (box) return i.checked; const s = i.value\n    if (t === 'time') return s ? new Date(o.day ? s + 'T00:00' : s).getTime() : o.opt ? null : $still(o.g)\n    if (nums) { if (s.trim() === '') return o.opt ? null : o.lo > 0 ? (t === 'money' ? o.lo * $env.f : o.lo) : 0; const x = Number($digits(s)); return Number.isNaN(x) ? 0 : t === 'money' ? Math.round(x * $env.f) : t === 'int' ? Math.trunc(x) : x }\n    return s === '' && o.opt ? null : s\n  }\n  let opts = []\n  if (t === 'choice') {\n    $fx(() => { const l = o.o(); $still(() => { opts = l; if ($H && i.childNodes.length) return; i.textContent = ''; if (o.opt || !l.some(x => $eq($key(x), $key(o.g())))) { const e = $el(i, 'option'); $at(e, 'value', ''); $tx(e, o.opt ? '-' : '') } l.forEach((x, n) => { const e = $el(i, 'option'); $at(e, 'value', String(n)); $tx(e, o.ol ? o.ol(x) : x) }) }) })\n    $fx(() => { o.o(); const v = $key(o.g()), n = opts.findIndex(x => $eq($key(x), v)); i.value = n < 0 ? '' : String(n) })\n  } else if (t === 'pick') { if (E.ssr) return L } else if (box) $fx(() => { i.checked = !!o.g() }); else {\n    const early = $H && !E.ssr && i.value !== (t === 'slider' ? $snap(i) : i.defaultValue)\n    if (early) $still(() => o.s(read()))\n    $fx(() => { const v = o.g(); if (v != null && read() === v && i.value !== '') return; const s = v == null ? '' : t === 'time' ? $local(v).slice(0, o.day ? 10 : 16) : t === 'money' ? String(v / $env.f) : String(v); if (i.value !== s && !(nums && i.value === '' && v === read())) i.value = s; else if (E.ssr) i.value = s })\n  }\n  if (E.ssr) return L\n  const put = v => { $run(() => o.s(v)); $flush() }\n  if (t === 'choice') i.addEventListener('change', () => put(i.value === '' ? null : opts[+i.value]))\n  else if (t === 'pick') i.addEventListener('change', () => { const f = i.files && i.files[0]; if (!f) return; L.setAttribute('aria-busy', 'true'); $run(async () => { try { const v = await E.up(f); o.s(v) } finally { L.removeAttribute('aria-busy') } }) })\n  else i.addEventListener(box || o.lazy || t === 'time' ? 'change' : 'input', () => put(read()))\n  return L\n}\n// pick: كل الخيارات ظاهرة، مجموعة radio حقيقية تشتغل بالأسهم وقارئ الشاشة\nfunction $radios(p, o, c) {\n  const F = $el(p, 'fieldset', c), name = 'r' + (E.rn = (E.rn || 0) + 1); let opts = []; if (o.l) { const s = $el(F, 'legend', o.hl ? '_vh' : ''); $tx(s, o.l) } if (o.al) $at(F, 'aria-label', o.al)\n  const W = $el(F, 'div'); if (o.id) $at(F, 'id', o.id); if (o.hint) { const s = $el(F, 'small'); $tx(s, o.hint) } if (o.dis) $on_(o.dis, v => { F.disabled = !!v })\n  $fx(() => { const l = o.o(); $still(() => { opts = l; if ($H && W.childNodes.length) return; W.textContent = ''; l.forEach((x, n) => { const L = $el(W, 'label'), i = $el(L, 'input'); $at(i, 'type', 'radio'); $at(i, 'name', name); $at(i, 'value', String(n)); if (o.req) $at(i, 'required', true); $tx($el(L, 'span'), o.ol ? o.ol(x) : x) }) }) })\n  $fx(() => { o.o(); const v = $key(o.g()); W.childNodes.forEach((L, n) => { L.firstChild.checked = n < opts.length && $eq($key(opts[n]), v) }) })\n  if (!E.ssr) W.addEventListener('change', e => { $run(() => o.s(opts[+e.target.value])); $flush() }); return F\n}\nfunction $local(v) { const d = new Date(v), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }\nfunction $dialog(n, g, set) { if (E.ssr) return; $mount(() => { $fx(() => { const v = g(); if (v && !n.open) n.showModal(); else if (!v && n.open) n.close() }) }); n.addEventListener('close', () => { $run(() => set(false)); $flush() }); n.addEventListener('click', e => { if (e.target === n) n.close() }) }\nfunction $follow(n) { if (E.ssr || !E.watchSize) return; $mount(() => { let stick = true; n.addEventListener('scroll', () => { stick = n.scrollHeight - n.scrollTop - n.clientHeight < 60 }); const go = () => { if (stick) n.scrollTop = n.scrollHeight }; go(); $S.push(E.watchSize(n, go)) }) }\nfunction $notice(t, tone) { if (E.ssr) return; let b = E.toasts; if (!b) { b = E.toasts = E.doc.createElement('div'); b.id = 'toasts'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite'); E.doc.body.appendChild(b) } const d = E.doc.createElement('div'); if (tone) d.className = tone; d.textContent = String(t); b.appendChild(d); if (!E.test) setTimeout(() => d.remove(), 4500) }\nfunction $head(k, v) { $on_(v, x => E.head(k, String($s(x)))) }\n\n// ─── البيانات ───\nconst $L = new Map()\nconst $me = $cell(E.me || null)\nfunction $got(e, q) { if (e.h !== q[1] || e.s.n.v !== 1) { e.h = q[1]; e.c.set(q[0]); e.s.set(1) } }\nfunction $fetch(e) { const bad = x => { e.x = x; e.s.set(2) }; let r; try { r = E.ask(e) } catch (x) { return bad(x) } if (r && r.then) $pend(r.then(q => $got(e, q), bad)); else $got(e, r) }\nfunction $sub(id, a, init, store) { const k = id + $json(a); let e = $L.get(k); if (!e) { e = { k, id, a, c: $cell(init), s: $cell(0), h: 0, n: 0, w: store }; $L.set(k, e); const q = E.cache && E.cache[k]; if (q) { $got(e, q); if (E.fresh) E.fresh(e) } else $fetch(e) } return e }\nfunction $rel(e) { if (--e.n || E.ssr) return; E.later(() => { if (!e.n && $L.get(e.k) === e) { $L.delete(e.k); if (E.cache) delete E.cache[e.k]; if (E.unsub) E.unsub(e) } }) }\nfunction $live(id, args, init, store) {\n  let cur = null, last = init, seen = 0; const box = $cell(null), key = $memo(() => $json(args()))\n  $S && $S.push(() => cur && $rel(cur))\n  $fx(() => { key(); $still(() => { const e = $sub(id, args(), init, store); e.n++; if (cur) $rel(cur); cur = e; box.set(e) }) })\n  const val = $memo(() => { const e = box(); return e.s() === 1 ? last = e.c() : last }), f = () => val()\n  f.st = () => { const s = box().s(); if (s === 1) seen = 1; return s === 0 && seen ? 1 : s }; f.err = () => box().x; return f\n}\nfunction $res(fn) {\n  const c = $cell(null), s = $cell(0); let n = 0, cur = null, err = null\n  $S && $S.push(() => cur && $rel(cur))\n  $fx(() => {\n    const i = ++n; let r; $Q = 1; try { r = fn() } catch (x) { err = x; s.set(2); return } finally { $Q = 0 }\n    if (r && r.$e) { const e = r.$e; if (e !== cur) { e.n++; if (cur) $rel(cur); cur = e } const t = e.s(); if (t === 1) { c.set(e.c()); s.set(1) } else if (t === 2) { err = e.x; s.set(2) } } else if (r && r.then) $pend(r.then(v => { if (i === n) { c.set(v); s.set(1) } }, x => { if (i === n) { err = x; s.set(2) } })); else { c.set(r); s.set(1) }\n  })\n  const f = () => c(); f.st = () => s(); f.err = () => err; return f\n}\nasync function $ask(id, a) { return (await E.ask({ id, a }))[0] }\nfunction $call(name, a) { if ($Q) return { $e: $still(() => $sub('f:' + name, a, null, '')) }; return $send({ f: name, a }) }\nasync function $send(m) { const r = await E.send(m); $apply(r); if (!r.u && r.w) for (const e of [...$L.values()]) if (e.n) $fetch(e); return r.r }\n// نفس المستخدم بنفس بياناته ما يعيد رسم شي. ولو تغيّر الشخص (دالة خادم سجّلت دخوله مثلًا) نبدأ اتصال جديد باسمه\nfunction $iam(m) { const o = $me.n.v; if ($json(m) === $json(o)) return; $me.set(m); if (o?.id !== m?.id) $anew() }\nfunction $anew() { for (const e of [...$L.values()]) if (e.n) $fetch(e); else $L.delete(e.k); if (E.cache) E.cache = {}; if (E.reset) E.reset() }\nfunction $apply(r) { if (r.u) for (const [k, v, h] of r.u) { const e = $L.get(k); if (e) $got(e, [v, h]) } if ('me' in r) $iam(r.me) }\nfunction $mut(m, v) { return $send({ m, v }) }\nconst $near = (st, f) => { const back = []; for (const e of $L.values()) if (e.w === st && e.n) { const o = e.c.n.v, v = f(o); if (v !== o) { back.push([e, o, e.h]); e.h = 0; e.c.set(v) } } return () => { for (const [e, o, h] of back) if (!e.h) { e.h = h; e.c.set(o) } } }\nasync function $change(m, st, row, patch) {\n  const hit = x => x && x.id === row.id ? { ...x, ...patch } : x, undo = $near(st, o => Array.isArray(o) ? o.some(x => x && x.id === row.id) ? o.map(hit) : o : hit(o))\n  try { return await $send({ m, id: row.id, v: patch }) } catch (x) { undo(); throw x }\n}\nasync function $del(m, st, x) {\n  const ids = new Set((Array.isArray(x) ? x : [x]).map(r => r.id)), undo = $near(st, o => Array.isArray(o) && o.some(r => r && ids.has(r.id)) ? o.filter(r => !ids.has(r.id)) : o)\n  try { await $send({ m, id: [...ids] }) } catch (e) { undo(); throw e }\n}\nasync function $auth(op, a) { const r = await E.send({ auth: op, a }); $me.set(r.me); $anew() }\n\n// ─── الصفحات واللغة ───\nconst $path = $cell($read(E.path || '/')), $lng = $cell(E.lang), $drk = $cell(!!E.dark), $cur = $cell(null)\nlet $app = null\nObject.defineProperty($env, 'lang', { get: () => $lng(), configurable: true })\nfunction $route() { return $path() }\nfunction $lang() { return $lng() }\nfunction $dark() { return $drk() }\nfunction $setdark(v) { $drk.set(v); if (E.setDark) E.setDark(v) }\nfunction $setlang(v) { if (E.langs.includes(v) && v !== $lng.n.v) { E.keep = {}; for (const [k, n] of E.cells || []) E.keep[k] = n.v; const u = $still($route); return $nav(v === E.langs[0] ? u : '/' + v + (u === '/' ? '' : u), 1) } }\nfunction $pre(p) { const l = $lng(); return E.langs && l !== E.langs[0] ? '/' + l + (p === '/' ? '' : p) : p }\n// here(\"en\"): عنوان نفس الصفحة بلغة ثانية. الرابط اللي يبدأ بلغة من لغات التطبيق ما ينضاف له لغة ثانية\nfunction $here(l) { const p = E.status === 404 ? '/' : $route(); return '/' + l + (p === '/' ? '' : p) }\nfunction $href(u) { u = $url(u); if (u[0] !== '/' || u[1] === '/' || /\\.\\w+$/.test(u) || /^\\/_h\\//.test(u)) return u; const m = E.langs && /^\\/([a-z-]+)(?=[/?#]|$)/.exec(u); return m && E.langs.includes(m[1]) ? (m[1] === E.langs[0] ? u.slice(m[0].length) || '/' : u) : $pre(u) }\n// ملفات ثابتة داخل مجلد: البرنامج يقول /about، والصفحة تقول /my-site/about\nfunction $based(u) { return E.base && u[0] === '/' && u[1] !== '/' ? E.base + u : u }\nfunction $split(u) { const m = /^([^?#]*)([^]*)$/.exec(u), s = m[1].split('/'); let l = E.langs ? E.langs[0] : E.lang, p = m[1]; if (E.langs && E.langs.slice(1).includes(s[1])) { l = s[1]; p = '/' + s.slice(2).join('/') } return { l, p: p.length > 1 ? p.replace(/\\/$/, '') : p || '/', q: m[2] } }\nfunction $match(path) {\n  path = $seg(path)\n  o: for (const p of $app.pages) { const m = p.re.exec(path); if (!m) continue; const a = {}; let i = 1; for (const [n, d] of p.ps || []) { let v; try { v = decodeURIComponent(m[i++]) } catch { continue o } if (d[0] === 'int') { if (!/^-?\\d{1,15}$/.test(v)) continue o; v = Number(v); if ((d[1] !== null && v < d[1]) || (d[2] !== null && v > d[2])) continue o } else if (d[0] === 'kind' && !Object.hasOwn(d[1], v)) continue o; a[n] = v } return { p, a } }\n  return null\n}\nfunction $guard(c) { if (!c.p.needs || $still(() => c.p.needs(c.a))) return null; return c.p.to ? $inside($still(() => c.p.to(c.a))) : '!' }\n// وجهة داخل الموقع. //evil.com و /\\evil.com يفهمها المتصفح كموقع ثاني، ويتجاهل السطر والتبويب داخل العنوان\nfunction $inside(u) { u = String(u).replace(/[\\t\\n\\r]/g, ''); return /^\\/(?![/\\\\])/.test(u) ? u : '/' }\nfunction $go(u) { u = String(u); if (/^https?:/i.test(u)) { if (E.leave) E.leave(u); return } if (u[0] !== '/' || $inside(u) !== u) return; const r = $still(() => $href(u)); E.went = r; if (E.ssr) return; return $pend($nav(r, 1).catch($oops)) }\n// else go في الصفحة: الخادم يرد بتحويل، والمتصفح ينتقل بعد ما يخلص الرسم\nfunction $away(u) { if (E.ssr) return $go(u()); const t = $nav.t; $pend(Promise.resolve().then(() => $nav.t === t && $go(u())).catch($oops)) }\nasync function $nav(url, push, hops = 0) {\n  const t = $nav.t = (($nav.t || 0) + 1), { l, p, q } = $split(url), c = $match(p)\n  if (!c) { if (E.leave && !E.test && !E.local) return E.leave(url); $cur.set({ none: 1 }); E.status = 404; return }\n  const g = $guard(c); if (g && g !== '!' && hops < 5) return $nav($still(() => $href(g)), push, hops + 1)\n  if (E.prime) { const r = await E.prime(url); if (t !== $nav.t) return; if (r.to && hops < 5) return $nav(r.to, push, hops + 1); if (r.cache) { E.cache = r.cache; E.at = r.c } if ('me' in r) $me.set(r.me) }\n  E.status = 200; if (g === '!') E.status = 403\n  const show = () => { if (E.moved) E.moved(url, push, l); $lng.set(l); $path.set($read(p)); $cur.set(g === '!' ? { deny: 1 } : { ...c }); $flush(); E.keep = null; if (E.arrived) E.arrived(q, push) }\n  if ($app.travel && E.anim && E.doc.startViewTransition) { const v = E.doc.startViewTransition(show); v.finished.catch(() => {}); v.ready.catch(() => {}); await v.updateCallbackDone } else show()\n}\nfunction $page(q, c) {\n  if (c.none || c.deny) { const n = $el(q, 'main', '_c _p'); if (c.none) $missing(n); else { const t = $el(n, 'p', '_e'); $tx(t, $env.lang === 'ar' ? 'ما عندك صلاحية لهذي الصفحة' : 'You do not have access to this page') } return }\n  const w = c.p.w, n = w ? $el(q, w[0], w[1]) : q; if (n.nodeType === 1) n.$pg = 1; c.p.run(n, c.a)\n}\nfunction $start(app) {\n  const shut = () => { const c = $cur(); return !!(c && c.p && c.p.needs && !c.p.needs(c.a)) }\n  $app = app; const pg = p => $dyn(p, () => shut() ? $HOLD : $cur(), c => q => $page(q, c)), draw = () => $dyn(E.root, () => { const c = $cur(); return !app.layout || E.plain || (c.p && c.p.bare) ? 1 : 0 }, k => k ? pg : p => app.layout(p, pg))\n  const boot = hydrate => {\n    let c = $match(E.path || '/'), g = null\n    if (!c) { c = E.deny ? { deny: 1 } : { none: 1 }; E.status = 404 } else if ((g = $guard(c))) { if (g !== '!') { E.redirect = $still(() => $href(g)); return } c = { deny: 1 }; E.status = 403 }\n    $cur.set(c); let s = []\n    if (hydrate) { $H = 1; E.root.$c = E.root.firstChild; try { $scope(draw, s); if (E.root.$c) throw $MM } catch (x) { if (x !== $MM) throw x; if (E.dev) console.warn('Hariri: server HTML differs, page drawn again'); $drop(s); s = []; $H = 0; $M = []; E.root.textContent = '' } $H = 0; if (s.length) { $flush(); return s } }\n    $scope(draw, s); $flush(); return s\n  }\n  // تسجيل خروج أو سحب صلاحية والصفحة مفتوحة: ننقله لوجهة needs، إلا لو الكود نقله بنفسه\n  const guard = () => $fx(() => {\n    if (!shut()) return; const c = $cur.n.v, t = $nav.t\n    $pend(new Promise(r => setTimeout(r, 0)).then(() => { const g = $cur.n.v === c && $nav.t === t && $guard(c); if (g === '!') { E.status = 403; $cur.set({ deny: 1 }) } else if (g) return $nav($still(() => $href(g)), 1).catch($oops) }))\n  })\n  const begin = h => { const s = boot(h); if (!E.ssr) guard(); if (E.fresh && $me.n.v) E.fresh(); if (E.saves) { E.saves.forEach(f => f()); $flush() } return s }\n  return { boot: begin, nav: $nav, match: $match, flush: $flush, apply: $apply, subs: $L, me: $me, env: $env, go: $go, notice: $notice, cells: () => { const o = {}; for (const [k, n] of E.cells || []) o[k] = n.v; return o } }\n}\n// متغير saved: يبقى في متصفح الزائر. القيمة القديمة ما تنقبل إلا لو تطابق نوعها الحالي\nfunction $fits(v, d) {\n  const o = v !== null && typeof v === 'object' && !Array.isArray(v), k = d[0]; if (k === 'opt') return v === null || $fits(v, d[1]); if (k === 'text') return typeof v === 'string'; if (k === 'flag') return typeof v === 'boolean'; if (k === 'list') return Array.isArray(v) && v.every(x => $fits(x, d[1])); if (k === 'map') return o && Object.values(v).every(x => $fits(x, d[1]))\n  if (k === 'rec') return o && Object.keys(d[1]).every(n => $fits(v[n], d[1][n])); if (k === 'kind') { const n = o ? v.$ : v, q = Object.hasOwn(d[1], n) && d[1][n]; return q === 0 ? !o : !!q && o && Object.keys(q).every(x => $fits(v[x], q[x])) } if (k === 'color') return $iscolor(v); if (k === 'size') return $issize(v); if (k === 'json') return true; if (k === 'row') return o && typeof v.id === 'string'; if (k === 'file') return o && typeof v.url === 'string'; return typeof v === 'number' && Number.isFinite(v)\n}\nfunction $saved(c, k, d) {\n  if (E.disk) (E.saves ||= []).push(() => { const read = t => { try { const v = JSON.parse(t); if (t && $fits(v, d)) c.set(v) } catch {} }; read(E.disk.get(k)); $fx(() => E.disk.set(k, JSON.stringify(c()))); E.disk.on(k, read) }); return c\n}\nfunction $copy(t) { return E.copy && E.copy(t) }\nfunction $download(name, text) { return E.download && E.download(name, text) }\nfunction $scrollto(id) { $M.push(() => E.scroll && E.scroll(id)); if (!$P) { $P = 1; queueMicrotask($flush) } }\nfunction $focus(id) { $M.push(() => E.focus && E.focus(id)); if (!$P) { $P = 1; queueMicrotask($flush) } }\nfunction $confirm(t) { return E.confirm ? E.confirm(t) : true }\nfunction $reload() { if (E.reload) E.reload() }\nfunction $src(f) { return f && f.url }\n// ─── حركة ومؤشر ورسم ───\n// كل كلمة قطعة لحالها، فتتحرك لحالها. الحرف العربي ما ينفصل عن كلمته\nfunction $words(n, v) {\n  const put = (q, s) => { const w = s.split(/\\s+/).filter(Boolean); n.style.setProperty('--n', String(w.length)); w.forEach((t, i) => { if (i) $tx(q, ' '); const k = $el(q, 'span', '_wd'); k.style.setProperty('--i', String(i)); $tx(k, t) }) }\n  if (typeof v !== 'function') return put(n, String(v ?? '')); let last, own\n  $fx(() => { const s = String(v() ?? ''); if (s === last) return; const first = last === undefined; last = s; if (first) { put(n, s); own = n.childNodes.length; return } for (; own > 0; own--) n.firstChild.remove(); const f = $frag(n); put(f, s); own = f.childNodes.length; n.insertBefore(f, n.firstChild) })\n}\nconst $raf = f => typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : 0, $unraf = id => { if (id) cancelAnimationFrame(id) }\n// رقم يمشي لقيمته الجديدة بدل ما ينط لها\nfunction $tween(f, ms = 600) {\n  const c = $cell(0); let id = 0, first = 1; $S && $S.push(() => $unraf(id))\n  $fx(() => { const b = f(); $still(() => { $unraf(id); id = 0; const a = c.n.v; if (first || a === b || !E.anim || E.ssr || E.test) { first = 0; return c.set(b) } let t0 = 0; const go = t => { t0 ||= t; const k = ms > 0 ? Math.min(1, (t - t0) / ms) : 1; c.set(k === 1 ? b : a + (b - a) * (1 - (1 - k) ** 3)); id = k < 1 ? $raf(go) : 0; $flush() }; id = $raf(go) }) }); return c\n}\nfunction $frame(h) { $mount(() => { let id = 0, last = 0; const go = t => { const d = last ? Math.min(100, t - last) : 0; last = t; id = $raf(go); $run(h, d); $flush() }; id = $raf(go); $S.push(() => $unraf(id)) }) }\n// مكان المؤشر داخل العنصر. along من بداية السطر: يمين في العربي ويسار في الإنجليزي\nconst $fit = (n, w, h) => { const f = n.$cw && w && h ? getComputedStyle(n).objectFit : '', a = w / n.$cw, b = h / n.$ch; return f === 'cover' ? Math.max(a, b) : f === 'contain' ? Math.min(a, b) : 0 }\nfunction $spot(n, e, o) {\n  const q = n.getBoundingClientRect ? n.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, f = $fit(n, q.width, q.height), kx = f ? 1 / f : n.$cw && q.width ? n.$cw / q.width : 1, ky = f ? 1 / f : n.$ch && q.height ? n.$ch / q.height : 1, x = (e.clientX || 0) - q.left - (f ? (q.width - n.$cw * f) / 2 : 0), y = (e.clientY || 0) - q.top - (f ? (q.height - n.$ch * f) / 2 : 0), part = (a, b) => b ? Math.min(1, Math.max(0, a / b)) : 0\n  return { x: x * kx, y: y * ky, dx: (o ? e.clientX - o[0] : e.movementX || 0) * kx, dy: (o ? e.clientY - o[1] : e.movementY || 0) * ky, along: part(q.width && getComputedStyle(n).direction === 'rtl' ? q.width - x : x, q.width), down: part(y, q.height), width: q.width * kx, height: q.height * ky }\n}\n// السحب: المؤشر يبقى مع العنصر حتى لو طلع برا، واللمس ما يحرك الصفحة معه\nfunction $hold(n) {\n  if (n.$hd) return; n.$hd = 1; if (n.style.touchAction !== undefined) { n.style.touchAction = 'none'; n.style.userSelect = 'none' }\n  n.addEventListener('pointerdown', e => { const b = e.target.closest?.('a,button,input,select,textarea,summary'); if (e.button || (b && b !== n && n.contains(b))) return; n.$o = [e.clientX, e.clientY]; try { n.setPointerCapture(e.pointerId) } catch {} })\n  n.addEventListener('dragstart', e => { if (n.$o) e.preventDefault() }) // صورة أو كلام محدد: المتصفح يبدأ سحبه هو ويقطع سحبنا\n  n.addEventListener('lostpointercapture', () => { n.$o = null })\n}\nfunction $ev(p, k, h) {\n  if (E.ssr) return; const n = p.$p || p, run = v => { $run(h, v); $flush() }, on = (ev, f, o) => n.addEventListener(ev, f, o), W = E.test ? null : window\n  if (k[0] !== '@') return on(k, e => { if (k === 'wheel' || k === 'contextmenu') e.preventDefault(); const m = e.deltaMode ? 16 : 1; run(k === 'wheel' ? { dx: (e.deltaX || 0) * m, dy: (e.deltaY || 0) * m } : $spot(n, e)) }, { passive: false })\n  if (k === '@drag' || k === '@release') { $hold(n); if (k === '@drag') return on('pointermove', e => { if (n.$o) run($spot(n, e, n.$o)) }); for (const q of ['pointerup', 'pointercancel']) on(q, e => { if (n.$o) run($spot(n, e, n.$o)) }); return }\n  if (!W) return\n  if (k === '@scroll') {\n    const page = n.$pg, t = page ? W : n, read = () => { const q = page ? E.doc.scrollingElement : n, mx = q.scrollWidth - q.clientWidth, my = q.scrollHeight - q.clientHeight, x = Math.abs(q.scrollLeft), y = q.scrollTop; return { x, y, along: mx > 0 ? Math.min(1, x / mx) : 0, down: my > 0 ? Math.min(1, y / my) : 0 } }\n    let id = 0; const f = () => { id ||= $raf(() => { id = 0; run(read()) }) }; t.addEventListener('scroll', f, { passive: true }); if ($S) $S.push(() => { t.removeEventListener('scroll', f); $unraf(id) }); return $mount(() => { const v = read(); if (v.x || v.y) run(v) })\n  }\n  $mount(() => {\n    let o, was = false\n    if (k === '@resize') o = new ResizeObserver(() => run({ width: n.offsetWidth, height: n.offsetHeight })); else o = new IntersectionObserver(l => { const v = l.at(-1).isIntersecting; if (v === was) return; was = v; if (v === (k === '@seen')) run() }, { rootMargin: '-12% 0px' })\n    o.observe(n); $S.push(() => o.disconnect())\n  })\n}\nfunction $canvas(n, w, h) { for (const [k, q, v] of [['$cw', '--cw', w], ['$ch', '--ch', h]]) $on_(v, x => { n[k] = x; n.style.setProperty(q, String(x)); if (n.$again) n.$again() }) }\nconst $IMG = new Map()\n// القلم: نفس وحدات اللوحة في كل شاشة، والألوان من ألوان البرنامج\nfunction $pen(n, c, again) {\n  const s = getComputedStyle(n), C = new Map(), ink = v => { let q = C.get(v); if (!q) C.set(v, q = String(v).replace(/var\\((--[\\w-]+)\\)/g, (_, k) => s.getPropertyValue(k).trim()).replace(/currentcolor/gi, s.color)); return q }\n  const line = (pts, f, w = 2) => { if (!pts.length) return; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (pts.length === 1) c.lineTo(pts[0][0], pts[0][1]); if (w) { c.strokeStyle = ink(f); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke() } else { c.closePath(); c.fillStyle = ink(f); c.fill() } }\n  const arc = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7) }, say = (x, y, t, f, z, a) => { c.fillStyle = ink(f); c.font = `${s.fontWeight} ${z}px ${s.fontFamily}`; c.direction = s.direction; c.textAlign = a; c.textBaseline = a === 'center' ? 'middle' : 'alphabetic'; c.fillText(t, x, y) }\n  return {\n    width: n.$cw, height: n.$ch, rect(x, y, w, h, f, r = 0) { c.fillStyle = ink(f); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() }, circle(x, y, r, f) { arc(x, y, r); c.fillStyle = ink(f); c.fill() }, ring(x, y, r, f, w = 2) { arc(x, y, r); c.strokeStyle = ink(f); c.lineWidth = w; c.stroke() },\n    line(a, b, x, y, f, w) { line([[a, b], [x, y]], f, w || 2) }, path(l, f, w) { line(l, f, w || 2) }, area(l, f) { line(l, f, 0) }, text(x, y, t, f, z = 16) { say(x, y, t, f, z, 'start') }, centered(x, y, t, f, z = 16) { say(x, y, t, f, z, 'center') },\n    image(u, x, y, w, h) { u = $based($url(u)); let i = $IMG.get(u); if (!i) { i = new Image(); i.src = u; $IMG.set(u, i) } if (i.complete) { if (i.naturalWidth) c.drawImage(i, x, y, w, h) } else i.addEventListener('load', again, { once: true }) }\n  }\n}\n// الرسمة نتيجة القيم: أي قيمة تقراها وتتغير، تنرسم من جديد\nfunction $draw(p, h) {\n  if (E.ssr || E.test) return; const n = p.$p || p\n  $mount(() => {\n    const c = n.getContext('2d'), v = $cell(0), again = () => { v.set(v.n.v + 1); $flush() }, o = new ResizeObserver(again), m = matchMedia('(prefers-color-scheme:dark)'); n.$again = again; o.observe(n); m.addEventListener('change', again); if (E.doc.fonts) E.doc.fonts.ready.then(() => { if (n.isConnected) again() }); $S.push(() => { o.disconnect(); m.removeEventListener('change', again); n.$again = null })\n    $fx(() => {\n      $drk(); v(); const W = n.$cw, H = n.$ch, k = Math.min(4, Math.max(1, ($fit(n, n.clientWidth, n.clientHeight) || n.clientWidth / W || 1) * (devicePixelRatio || 1))), w = Math.round(W * k), q = Math.round(H * k)\n      if (n.width !== w) n.width = w; if (n.height !== q) n.height = q; c.setTransform(w / W, 0, 0, q / H, 0, 0); c.clearRect(0, 0, W, H); try { h($pen(n, c, again)) } catch (e) { $oops(e) }\n    })\n  })\n}\nfunction $menu(p, t, c, b, say) {\n  const n = $el(p, 'div', c), k = $el(n, 'button', b), id = '_m' + (E.rn = (E.rn || 0) + 1); $at(k, 'type', 'button'); $at(k, 'popovertarget', id); if (say) $at(k, 'aria-label', say); $tx(k, t)\n  const q = $el(n, 'div', '_c _mp'); $at(q, 'id', id); $at(q, 'popover', true); if (!E.ssr) q.addEventListener('click', e => { if (e.target.closest && e.target.closest('a,button') && q.hidePopover) q.hidePopover() }); return n\n}\nfunction $pic(v) { return $urlcss($based($url(v && v.url ? v.url : v))) }\n// تشغيل فيديو أو صوت، والقفز لوقت فيه، وملء الشاشة، والمشاركة\nconst $by = f => { $M.push(() => !E.ssr && !E.test && $run(f)); if (!$P) { $P = 1; queueMicrotask($flush) } }, $calm = q => { if (q && q.catch) q.catch(() => {}) }\nfunction $playback(id, on) { $by(() => { const n = E.doc.getElementById(id); if (n && n.play) on ? $calm(n.play()) : n.pause() }) }\nfunction $seek(id, ms) { $by(() => { const n = E.doc.getElementById(id); if (n && 'currentTime' in n) n.currentTime = ms / 1000 }) }\nfunction $fullscreen(id) { if (E.ssr || E.test) return; const D = E.doc, n = D.getElementById(id); if (D.fullscreenElement) $calm(D.exitFullscreen()); else if (n && n.requestFullscreen) $calm(n.requestFullscreen()) }\nfunction $share(t, u) { if (E.ssr || E.test) return; const url = new URL($based($href(u)), location.href).href; if (navigator.share) $calm(navigator.share({ title: t, url })); else if (E.copy) $calm(E.copy(url)) }\nexport { $words, $tween, $frame, $ev, $canvas, $draw, $menu, $pic, $playback, $seek, $fullscreen, $share, $here, $flush, $saved, $cell, $memo, $fx, $still, $scope, $drop, $bind, $clean, $mount, $watch, $tick, $bg, $el, $tx, $at, $cl, $sv, $html, $icon, $md, $native, $exit, $dyn, $if, $pick, $ready, $missing, $away, $each, $move, $on, $form, $input, $radios, $dialog, $follow, $notice, $head, $me, $live, $res, $ask, $call, $mut, $change, $del, $auth, $route, $lang, $dark, $setdark, $setlang, $go, $start, $copy, $download, $scrollto, $focus, $confirm, $reload, $src, $put, $kn, $label }\n","browser":"// مضيف المتصفح: شبكة، تنقل، اتصال حي\nimport { $Fail } from './core.js'\nexport function $host() {\n  const D = document, d = JSON.parse(D.getElementById('_d').textContent), W = window, html = D.documentElement\n  let conn = '', es = null, late = null, queue = null, gone = [], cuts = 0, pre = null, back = null\n  const post = async (u, b) => {\n    // اللي رجعنا نتابعه ما ينلغى. وcuts يعدّ مرات الإلغاء: صفحة انطلبت قبل إلغاء ووصلت بعده ممكن متابعتها انلغت معه\n    gone = gone.filter(k => !$L.has(k)); if (gone.length) { b.un = gone; gone = []; cuts++ } if (conn) b.c = conn; let r, j\n    try { r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hariri': '1' }, body: JSON.stringify(b) }) } catch { throw new $Fail(E.lang === 'ar' ? 'ما فيه اتصال' : 'No connection') }\n    try { j = await r.json() } catch { throw new $Fail('HTTP ' + r.status) } if (j.e) throw new $Fail(j.e, { code: j.c, field: j.f }); return j\n  }\n  const E = {\n    ...d, doc: D, root: D.getElementById('app'), anim: !matchMedia('(prefers-reduced-motion:reduce)').matches, cells: new Map(), keep: null,\n    dark: html.dataset.mode ? html.dataset.mode === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches,\n    ask(e) { if (!queue) { queue = []; queueMicrotask(async () => { const q = queue; queue = null; try { const r = await post('/_h/q', { l: D.documentElement.lang, q: q.map(x => [x.e.id, x.e.a]) }); q.forEach((x, i) => r.q[i].e ? x.no(new $Fail(r.q[i].e)) : x.ok(r.q[i])) } catch (x) { q.forEach(y => y.no(x)) } }) } return new Promise((ok, no) => queue.push({ e, ok, no })) },\n    // e: سؤال جوابه جاي مع الصفحة. لو الصفحة انطلبت قبل ما يجهز الاتصال الحي، الخادم ما يدري إننا نتابعه، فنقول له\n    fresh(e) { if (es) { if (!e || !conn || E.at === conn) return; if (!late) { late = []; queueMicrotask(async () => { const q = late; late = null; try { $apply(await post('/_h/sub', { l: html.lang, q: q.map(e => [e.id, e.a, e.h]) })) } catch {} }) } return void late.push(e) } if (!W.EventSource) return; es = new EventSource('/_h/live?l=' + html.lang); es.addEventListener('hi', async m => { conn = m.data; const q = [...$L.values()]; if (q.length || $me.n.v) try { const r = await post('/_h/sub', { l: html.lang, q: q.map(e => [e.id, e.a, e.h]) }); $apply(r) } catch {} }); es.onmessage = m => $apply(JSON.parse(m.data)); es.onerror = () => { conn = '' } },\n    send: m => post('/_h/do', { l: html.lang, ...m }), unsub(e) { gone.push(e.k) }, later: f => setTimeout(f, 4000), reset() { if (es) { es.close(); es = null; conn = '' } if ($me.n.v || $L.size) E.fresh() },\n    async up(f) { const r = await fetch('/_h/up', { method: 'POST', headers: { 'x-hariri': '1', 'x-name': encodeURIComponent(f.name), 'content-type': f.type || 'application/octet-stream' }, body: f }), j = await r.json(); if (j.e) throw new $Fail(j.e); return j },\n    prime(u) { const n = pre && pre.u === u ? pre.n : cuts, sure = r => n === cuts ? r : { ...r, c: '' }; if (pre && pre.u === u && Date.now() - pre.t < 5000) { const p = pre.p; pre = null; return p.then(sure) } return fetch('/_h/page?c=' + conn + '&p=' + encodeURIComponent(u)).then(r => r.json()).then(sure).catch(() => { E.leave(u); return new Promise(() => {}) }) },\n    leave(u) { location.href = $based(u) }, moved(u, push, l) { if (push) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u) } html.lang = l; html.dir = l === 'ar' || l === 'he' || l === 'fa' || l === 'ur' ? 'rtl' : 'ltr' },\n    arrived(q, push) { const h = /#(.+)$/.exec(q); if (h) { const n = D.getElementById(decodeURIComponent(h[1])); if (n) return n.scrollIntoView() } if (back !== null) { scrollTo(0, back); back = null } else if (push) { scrollTo(0, 0); const m = D.querySelector('main') || E.root; if (!D.activeElement || D.activeElement === D.body || !D.activeElement.isConnected || D.activeElement.closest('a')) { m.tabIndex = -1; m.focus({ preventScroll: true }) } } },\n    head(k, v) { if (k === 'title') D.title = v; else { let m = D.querySelector(`meta[name=${k}]`); if (!m) { m = D.createElement('meta'); m.name = k; D.head.appendChild(m) } m.content = v } },\n    setDark(v) { html.dataset.mode = v ? 'dark' : 'light'; D.cookie = `mode=${v ? 'dark' : 'light'};path=/;max-age=31536000;samesite=lax` },\n    watchSize(n, f) { const m = new MutationObserver(f); m.observe(n, { childList: true, subtree: true, characterData: true }); return () => m.disconnect() },\n    disk: { get(k) { try { return localStorage.getItem('hariri:' + k) } catch { return null } }, set(k, v) { try { if (localStorage.getItem('hariri:' + k) !== v) localStorage.setItem('hariri:' + k, v) } catch {} }, on(k, f) { addEventListener('storage', e => { if (e.key === 'hariri:' + k) f(e.newValue) }) } },\n    copy: t => navigator.clipboard.writeText(t), download(n, t) { const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([t])); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) },\n    scroll: id => D.getElementById(id)?.scrollIntoView({ behavior: E.anim ? 'smooth' : 'auto' }), focus: id => D.getElementById(id)?.focus(), confirm: t => W.confirm(t), reload: () => location.reload()\n  }\n  // موقع ثابت: ما فيه خادم نسأله، فالروابط والرجوع للمتصفح نفسه\n  if (d.base != null) { E.prime = u => { E.leave(u); return new Promise(() => {}) }; return E }\n  const link = e => { const a = e.target.closest && e.target.closest('a[href]'); return a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && !a.pathname.startsWith('/_h/') ? a : null }\n  D.addEventListener('pointerdown', e => { const a = link(e); if (a && !e.button && a.pathname !== location.pathname) { const u = a.pathname + a.search; pre = { u: u + a.hash, t: Date.now(), n: cuts, p: fetch('/_h/page?c=' + conn + '&p=' + encodeURIComponent(u)).then(r => r.json()) }; pre.p.catch(() => { pre = null }) } })\n  D.addEventListener('click', e => { if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; const a = link(e); if (!a) return; if (a.pathname === location.pathname && a.hash) return; e.preventDefault(); $nav(a.pathname + a.search + a.hash, 1).catch($oops) })\n  addEventListener('popstate', e => { back = e.state?.y ?? 0; $nav(location.pathname + location.search + location.hash, 0).catch($oops) })\n  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'\n  return E\n}\nexport function $boot(app) { let y = 0; if (E.dev) try { const k = JSON.parse(sessionStorage.getItem('hariri-keep')); sessionStorage.removeItem('hariri-keep'); if (k && k.p === location.pathname) { E.keep = k.c; y = k.y } } catch {} const a = $start(app); $boot.app = a; a.boot(E.root.firstChild !== null); if (E.dev) window.$hariri = a; E.keep = null; if (y) scrollTo(0, y); document.documentElement.dataset.ready = '1' }\n","film":"// وقت الفيلم: جدول واحد بالفريمات، وكل فريم ينحسب من رقمه بس. فالقفز لأي لحظة يعطي نفس الصورة كل مرة\nimport { $el, $at, $cell, $flush } from './client.js'\nimport { $noise } from './std.js'\nlet $C = null\nfunction $film(p, o) {\n  const F = E.film = { ...o, el: p, scenes: [], overs: [], tracks: [], flat: !E.ssr && /[?&]flat\\b/.test(location.search), n: 0 }, ms = 1000 / F.fps, zoom = (f, s, n) => { const a = Math.ceil((f.o - .01) / ms), z = Math.min(s.len, f.u != null ? Math.ceil((f.u - .01) / ms) : s.len) - 1; return f.z[0] + (f.z[1] - f.z[0]) * (z > a ? Math.max(0, Math.min(1, (n - s.at - a) / (z - a))) : 0) }, fr = t => Math.round(t / ms); let look = null, v = 0; if (F.flat) p.style.background = 'none'; if (F.defs && !E.ssr) p.insertAdjacentHTML('afterbegin', `<svg width=\"0\" height=\"0\" style=\"position:absolute\">${F.defs}</svg>`)\n  F.len = s => { const f = s.feet.find(f => f.to != null); return s.len = Math.max(1, fr(s.d ?? (f ? (f.to - f.a) / f.sp + f.o : 0))) }\n  // يرتب المشاهد ورا بعض. dissolve يدخل المشهد فوق آخر اللي قبله\n  F.lay = () => {\n    if (F.total) return F.total; let at = 0, prev = 0\n    for (const s of F.scenes) {\n      F.len(s); s.x = at ? Math.max(0, Math.min(fr(s.dis || 0), prev, s.len)) : 0; s.at = at - s.x; at = s.at + s.len; prev = s.len - s.x\n      for (const f of s.feet) f.b = Math.min(f.to ?? Infinity, f.a + Math.max(0, Math.min(f.u ?? Infinity, s.len * ms) - f.o) * f.sp)\n    }\n    for (const s of F.overs) { s.at = 0; s.len = at; s.x = 0; s.el.style.setProperty('--sc', at * ms + 'ms') }\n    // مشهد لقطته تختلط مع اللي فوقها ينرسم كله هنا، والمشهد اللي يشاركه انتقال مثله\n    const fx = F.overs.find(s => s.fx)?.fx; for (const s of F.scenes) s.why = s.fx || (fx && s.feet.length ? fx + ' in over' : null)\n    for (let go = 1; go;) { go = 0; F.scenes.forEach((s, i) => { const q = F.scenes[i + 1]; if (q?.x) for (const [a, b] of [[s, q], [q, s]]) if ((a.why || q.via) && !b.why && b.feet.length) { b.why = q.via ? 'via ' + q.via[0] : 'shares a transition'; go = 1 } }) } if (!E.ssr) for (const s of F.scenes) if (s.why) s.el.classList.add('_dr'); return F.total = Math.max(1, at)\n  }\n  // توقيت الكلمات بالنسبة لبداية المشهد: من كلام اللقطة نفسها، أو من voice\n  const heard = s => {\n    const o = [], put = (w, a, b, at, sp) => { for (const [t, x, y] of w || []) if (y > a && x < b) o.push([t, at + (x - a) / sp, at + (y - a) / sp]) }\n    const feet = q => q.feet.forEach(f => put(f.w, f.a, f.b, (q.at - s.at) * ms + f.o, f.sp)); if (s.over) F.scenes.forEach(feet); else feet(s)\n    if (!o.length) for (const k of F.tracks) if (k.w) put(k.w, k.a || 0, k.b ?? Infinity, (k.at || 0) - s.at * ms, 1); return o.sort((a, b) => a[1] - b[1])\n  }\n  const group = (w, n) => { const g = []; let c = null; for (const x of w) { const l = c?.w.at(-1); if (!c || c.w.length >= n || x[1] - l[2] > 600 || /[.!?؟…]$/.test(l[0]) || (/[,،:؛]$/.test(l[0]) && c.w.length > 1)) g.push(c = { w: [] }); c.w.push(x) } g.forEach((q, i) => { q.a = q.w[0][1]; q.b = Math.min(g[i + 1]?.w[0][1] ?? Infinity, q.w.at(-1)[2] + 300) }); return g }\n  const say = (c, s, t) => {\n    c.g ||= group(heard(s), c.max); const i = c.g.findIndex(g => t >= g.a && t < g.b), g = c.g[i]; let j = -1; if (g) g.w.forEach((w, k) => { if (t >= w[1]) j = k })\n    if (c.i !== i) { c.i = i; c.j = -1; c.el.textContent = ''; if (g) for (const w of g.w) $el(c.el, 'span').textContent = w[0] } if (g && c.j !== j) { c.el.childNodes[c.j]?.classList.remove('_on'); c.el.childNodes[j]?.classList.add('_on'); c.j = j }\n  }\n  // fit: لو النص أعرض من حده نصغّر خطه لين يدخل. العرض من التخطيط نفسه، فما يتأثر بالتكبير والدوران\n  F.fits = new Set(); const root = E.ssr ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize), fit = () => { for (const e of F.fits) { if (!e.isConnected) { if (e.$k) F.fits.delete(e); continue } const v = typeof e.$w === 'function' ? e.$w() : e.$w, w = parseFloat(v) * (/rem$/.test(v) ? root : 1), k = e.textContent + w; if (e.$k === k || !e.offsetWidth) continue; e.style.fontSize = ''; for (let i = 0; i < 3 && e.offsetWidth > w; i++) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * w / (e.offsetWidth + i) + 'px'; e.$k = k } }\n  const show = (s, on) => { if (s.on !== on) { s.on = on; s.el.style.display = on ? '' : 'none' } }, fade = (s, o) => { if (s.o !== o) { s.o = o; s.el.style.opacity = o === 1 ? '' : o; s.el.style.mixBlendMode = o === 1 ? '' : 'plus-lighter' } }\n  // الانتقالات اللي تحرّك: الجديد فوق القديم، والقديم يبقى تحته كامل فما يبان سواد\n  const fast = (x, a = .07, b = 0, c = .12, d = 1) => { let l = 0, h = 1; for (let i = 0; i < 30; i++) { const t = (l + h) / 2; 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3 < x ? l = t : h = t } return 3 * b * l * (1 - l) ** 2 + 3 * d * l * l * (1 - l) + l ** 3 }\n  const move = (s, k, v) => { const m = s.mv ||= {}; if ((m[k] ?? '') !== v) { m[k] = v; s.el.style[k] = v } }\n  const turn = (s, i, n) => {\n    const q = F.scenes[i + 1], go = (r, out) => { if (!r?.via || !r.x || n < r.at || n >= r.at + r.x) return null; const T = (n - r.at + 1) / (r.x + 1), [k, d] = r.via; if (k === 'push') { const e = fast(T), p = +((out ? -e : 1 - e) * 100).toFixed(3); return { translate: { up: `0 ${p}%`, down: `0 ${-p}%`, left: `${p}% 0`, right: `${-p}% 0` }[d] } } if (out) return null\n      if (k === 'blinds') { const w = F.w / 8, o = +(w * (.08 + .92 * T)).toFixed(2); return { maskImage: `repeating-linear-gradient(90deg,#000 0 ${o}px,#0000 ${o}px ${w}px)` } } const c = F.w / 8, h = c * 8 / 9; let g = ''; for (let y = 0; y * h < F.h; y++) for (let x = 0; x < 8; x++) if ($noise(x + y * 8, i) < T) g += `M${x * c} ${y * h}h${c}v${h}h${-c}z`; return { clipPath: `path('${g || 'M0 0'}')` } }, m = { ...go(q, 1), ...go(s, 0) }\n    for (const k of ['translate', 'maskImage', 'clipPath']) move(s, k, m[k] || '')\n  }\n  // يرسم الفريم رقم n، ويرجع وصف للحالة: لو تطابق مع اللي قبله فالصورة نفسها\n  F.seek = n => {\n    n = Math.max(0, Math.min(F.lay() - 1, n)); F.n = n; look ||= new MutationObserver(() => { v++ }); if (!look.on) { look.on = 1; look.observe(F.el, { childList: true, subtree: true, characterData: true, attributes: true }) }\n    const all = [...F.scenes, ...F.overs]; for (const s of all) { const on = n >= s.at && n < s.at + s.len; show(s, on); if (on) { s.clock.set((n - s.at) / F.fps); for (const c of s.caps) say(c, s, (n - s.at) * ms); for (const f of s.feet) if (f.video && (f.z[0] !== 1 || f.z[1] !== 1)) f.video.style.scale = zoom(f, s, n) } } $flush(); fit()\n    F.scenes.forEach((s, i) => { const q = F.scenes[i + 1]; if (s.on) { turn(s, i, n); fade(s, s.x && !s.via && n < s.at + s.x ? (n - s.at + 1) / (s.x + 1) : q?.x && !q.via && n >= q.at ? 1 - (n - q.at + 1) / (q.x + 1) : 1) } })\n    let sig = ''; for (const s of all) if (s.on) { const t = (n - s.at) * ms + .01; for (const a of s.el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = t; const c = a.effect.getComputedTiming(); sig += (c.progress ?? 'x') + ',' + c.currentIteration + ';' } sig += '|' }\n    if (look.takeRecords().length) v++; return v + '#' + sig\n  }\n  // الخطوط والصور كلها تنحمل قبل أول فريم، واللي ما انحمل ينذكر بالاسم\n  F.ready = async () => {\n    const bad = [], all = [...F.scenes, ...F.overs]; F.lay(); if (F.flat && window.CanvasRenderingContext2D?.prototype.drawElementImage && !/[?&]png\\b/.test(location.search)) { const c = F.pad = document.createElement('canvas'); c.width = F.w; c.height = F.h; c.style.display = 'block'; c.setAttribute('content', 'drawable'); F.el.setAttribute('drawable', ''); F.el.before(c); c.append(F.el); F.ink = c.getContext('2d') } await Promise.all([...document.fonts].map(f => f.load().catch(() => bad.push('font ' + f.family)))); all.forEach(s => show(s, true)); await Promise.all([...document.images].map(i => (i.decoding = 'sync', i.loading = 'eager', i).decode().catch(() => bad.push('image ' + i.getAttribute('src'))))); await document.fonts.ready\n    if (F.flat) for (const s of F.scenes) if (s.why) for (const f of s.feet) f.lay = [f.el.offsetWidth, f.el.offsetHeight]; else if (s.feet.length) hole(s); all.forEach(s => show(s, false)); F.seek(0); return [...new Set(bad)]\n  }\n  // وقت التصدير: الخلفية تنرسم هنا وفيها فتحة بمقاس اللقطة، واللقطة نفسها يركبها ffmpeg تحتها بدون ما تمر على المتصفح\n  const hole = s => {\n    const S = s.el, o = S.getBoundingClientRect(), g = document.createElement('div'), H = []; for (const f of s.feet) { const r = f.el.getBoundingClientRect(), e = x => Math.round(x / 2) * 2, q = getComputedStyle(f.el).borderTopLeftRadius, R = (parseFloat(q) || 0) * (/^[\\d.]+%/.test(q) ? r.width / 100 : 1); f.box = [e(r.left - o.left), e(r.top - o.top), Math.max(2, e(r.width)), Math.max(2, e(r.height))]; H.push(`<rect x=\"${f.box[0]}\" y=\"${f.box[1]}\" width=\"${f.box[2]}\" height=\"${f.box[3]}\" rx=\"${f.r = Math.min(R, f.box[2] / 2, f.box[3] / 2)}\"/>`) }\n    g.className = '_fg'; g.style.background = getComputedStyle(S).background; g.style.mask = `linear-gradient(#000 0 0) exclude,url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"${o.width}\" height=\"${o.height}\">${H.join('')}</svg>`)}') 0 0/100% 100%`; S.prepend(g); S.style.background = 'none'\n  }\n  // لقطات المشاهد اللي تنرسم هنا: كل فريم يوصل خام من ffmpeg بنفس مقاسه\n  F.feed = l => { for (const [i, j, w, h] of l) { const f = F.scenes[i].feet[j], c = f.video = $el(f.el, 'canvas'); c.width = w; c.height = h; c.style.objectPosition = c.style.transformOrigin = `${f.c[0] * 100}% ${f.c[1] * 100}%`; f.key = i + '_' + j; f.ink = c.getContext('2d') } }\n  const pull = (f, i) => f.next?.i === i ? f.next.p : fetch(`/_r/${f.key}/${i}`).then(r => { if (!r.ok) throw Error(`No picture ${i} of ${f.s}`); return r.arrayBuffer() }), live = n => F.scenes.flatMap(s => n >= s.at && n < s.at + s.len ? s.feet.filter(f => f.key).map(f => [f, n - s.at]) : [])\n  const shoot = () => new Promise((ok, no) => { const t = setTimeout(() => no(Error('The browser did not draw the picture in time')), 15000); F.pad.onpaint = () => { clearTimeout(t); F.pad.onpaint = null; try { F.ink.reset(); F.ink.drawElementImage(F.el, 0, 0); ok(F.ink.getImageData(0, 0, F.w, F.h).data) } catch (e) { no(e) } }; F.pad.requestPaint() })\n  // يرسم الفريم كامل بلقطاته ويرسله خام. نفس الوصف مثل last يعني ما تغيّر شي وما يرسل\n  F.frame = async (n, last, m) => {\n    let sig = F.seek(n); if (m) F.note(n, sig, m); await Promise.all(live(n).map(async ([f, i]) => { if (f.i !== i) { const b = await pull(f, i); f.ink.putImageData(new ImageData(new Uint8ClampedArray(b), f.video.width, f.video.height), 0, 0); f.i = i } })); for (const [f, i] of live(n)) sig += '@' + i\n    if (sig === last) return sig; const d = F.pad ? await shoot() : await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))); for (const [f, i] of live(n + 1)) if (f.next?.i !== i) { f.next = { i, p: pull(f, i) }; f.next.p.catch(() => {}) }\n    if (d) { const r = await fetch('/_x', { method: 'POST', body: d }); if (!r.ok) throw Error('The picture did not arrive') } return sig\n  }\n  // النص اللي يشوفه الناس في هذا الفريم: كم فريم يبقى، وهل يطلع من المساحة الآمنة. النص شبه الشفاف زينة فما ينحسب\n  const texts = new Map(), ids = new WeakMap(), WORD = /[\\p{L}\\p{M}\\p{N}]+/gu, LOOSE = /[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}]/u; let last = null, id = 0\n  // كلمة وحدة على سطرين\n  const cut = (g, t) => { for (const w of t.data.matchAll(WORD)) if (!LOOSE.test(w[0])) { g.setStart(t, w.index); g.setEnd(t, w.index + w[0].length); const q = g.getClientRects(); if (q.length > 1 && q[q.length - 1].top - q[0].top > q[0].height * .5) return 1 } return 0 }\n  // شي مرسوم فوق الكلام: صورة أو خلفية أو كلام ثاني. الفيلم داخل canvas، والمتصفح ما يعرف وش فوق وش هناك، فنحسبها من ترتيب الرسم\n  const level = q => { const c = getComputedStyle(q), z = +c.zIndex || 0; return z || (c.position !== 'static' || c.transform !== 'none' || +c.opacity < 1 ? .5 : 0) }\n  const above = (q, e) => { let a = q, b = e; for (const up = new Set((function* () { for (let p = e; p; p = p.parentElement) yield p })()); !up.has(a.parentElement); a = a.parentElement); while (b.parentElement !== a.parentElement) b = b.parentElement; const x = level(a), y = level(b); return x === y ? !!(b.compareDocumentPosition(a) & 4) : x > y }\n  const alpha = new Map(), seeThrough = (img, x, y) => { let d = alpha.get(img.currentSrc); if (!d) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); try { g.drawImage(img, 0, 0, 32, 32); d = g.getImageData(0, 0, 32, 32).data } catch { d = [] } alpha.set(img.currentSrc, d) } return (d[(Math.floor(y * 32) * 32 + Math.floor(x * 32)) * 4 + 3] ?? 255) < 128 }\n  // وين يغطي العنصر فعلًا: صناديق، أو ولا شي لو كان شفاف أو مقصوص أو مايل\n  const covers = (q, feet) => { let r = q.getBoundingClientRect(), k = 1, l = r.left, t = r.top, x = r.right, y = r.bottom; for (let p = q; p && p !== F.el; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || c.mixBlendMode !== 'normal' || c.clipPath !== 'none' || (c.maskImage || 'none') !== 'none' || (c.rotate || 'none') !== 'none' || /^matrix3d|^matrix\\((?!-?[\\d.e-]+, 0, 0,)/.test(c.transform)) return []; k *= +c.opacity; if (p !== q && c.overflow !== 'visible') { const o = p.getBoundingClientRect(); l = Math.max(l, o.left); t = Math.max(t, o.top); x = Math.min(x, o.right); y = Math.min(y, o.bottom) } } if (k < .5 || x <= l || y <= t) return []\n    const one = { l, t, x, y, r, img: q.matches('img') ? q : null }; if (one.img || feet.has(q) || q.matches('canvas,video')) return [one]; const c = getComputedStyle(q).backgroundColor, a = /^rgba\\(.*,\\s*([\\d.]+)\\)$|\\/\\s*([\\d.]+)\\)$/.exec(c); if (!a || +(a[1] ?? a[2]) > .5) return [one]\n    const R = []; if (!q.closest('[aria-hidden=true]')) for (const n of q.childNodes) if (n.nodeType === 3 && n.data.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const b of g.getClientRects()) R.push({ w: q.textContent.trim(), l: Math.max(l, b.left), t: Math.max(t, b.top + b.height * .25), x: Math.min(x, b.right), y: Math.min(y, b.bottom - b.height * .25) }) } return R }\n  const under = (e, L, o, all) => { const P = [], K = [...L].slice(0, 6), own = e.textContent.trim(); /* نفس الكلمة فوق نفسها توهج أو صدى، مو تغطية */ for (const [n, r] of K.entries()) for (let i = .05; i < 1; i += .1) for (const j of [.4, .6, .76]) { const x = r.left + r.width * i, y = r.top + r.height * j; if (x >= o.left && y >= o.top && x < o.left + F.w && y < o.top + F.h) P.push([x, y, n]) } if (!P.length) return 0\n    const hit = new Set(); for (const q of all) { const b = q.box; if (!P.some(([x, y]) => x > b.left && x < b.right && y > b.top && y < b.bottom) || q.el === e || q.el.contains(e) || e.contains(q.el) || !above(q.el, e)) continue; q.on ||= covers(q.el, all.feet); P.forEach(([x, y], i) => { if (q.on.some(c => c.w !== own && x > c.l && x < c.x && y > c.t && y < c.y && !(c.img && seeThrough(c.img, (x - c.r.left) / c.r.width, (y - c.r.top) / c.r.height)))) hit.add(i) }) } return K.some((_, n) => { const l = P.flatMap((p, i) => p[2] === n ? [i] : []); return l.length && l.filter(i => hit.has(i)).length >= l.length / 5 }) ? 1 : 0 }\n  const read = m => {\n    const o = F.el.getBoundingClientRect(), R = [], A = [m[0], m[1], F.w - m[2], F.h - m[3]], on = [...F.scenes, ...F.overs].filter(s => s.on), all = on.flatMap(s => [s.el, ...s.el.querySelectorAll('*')]).filter(q => !q.closest('svg')).map(el => ({ el, box: el.getBoundingClientRect() })).filter(q => q.box.width && q.box.height); all.feet = new Set(on.flatMap(s => s.feet.map(f => f.el)))\n    for (const s of [...F.scenes, ...F.overs]) if (s.on) { const W = document.createTreeWalker(s.el, 4), one = new Map(); for (let t; (t = W.nextNode());) { if (!t.data.trim() || t.parentElement.closest('[aria-hidden=true]')) continue; const e = t.parentElement.closest('._cp') || t.parentElement; let k = 1; for (let p = e; p && p !== F.el; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden') { k = 0; break } k *= +c.opacity } if (k < .25) continue\n      const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (!r.width) continue; /* مكان الحرف أعرض من حبره، ويبان في الخط الكبير */ const L = g.getClientRects(), h = L[0].height * .2, v = L[0].height * .03, b = [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top], x = e.textContent.trim().replace(/\\s+/g, ' '), was = one.get(x), ex = Math.max(A[0] - b[0], A[1] - b[1] - h, b[2] - A[2], b[3] - A[3] - h); if (!was || ex < was[0]) { const co = under(e, L, o, all); one.set(x, [ex, was ? was[1] : e, L.length > 1 ? cut(g, t) : 0, co, v]) } } R.push([s, one]) } return R\n  }\n  F.note = (n, sig, m) => { if (!last || last.sig !== sig) last = { sig, R: read(m) }; for (const [s, one] of last.R) for (const [t, [ex, e, br, co, v]] of one) { /* العداد نص واحد مهما تغيّرت أرقامه */ const u = t.replace(/[\\d\\u0660-\\u0669]([.,\\u066b\\u066c]?[\\d\\u0660-\\u0669])*/g, '#'); const add = (k, c) => { let r = texts.get(k); if (!r) texts.set(k, r = { at: n, n: 0, out: 0, rest: 0, br: 0, co: 0, x: [] }); r.t = t; r.n++; r.br += br; r.co += co; if (c) r.c = c; if (ex > 8 + v) { /* w أول فريم برا، وrest كم فريم وقف فيه برا بدون ما يتحرك */ r.w ??= n; if (r.last === n - 1 && Math.abs(ex - r.x.at(-1)) < 1) r.rest++; r.last = n; r.out++; r.x.push(ex) } }; let c = null; if (u !== t) { c = ids.get(e); if (!c) ids.set(e, c = { id: ++id, t }); else if (c.t !== t) { c.runs = true; c.t = t } add('#' + c.id, c) } add((s.over ? 'o' : '') + (s.over ? F.overs : F.scenes).indexOf(s) + '\\n' + t, c) } }\n  F.texts = () => [...texts].filter(([k, r]) => !r.c || (k[0] === '#') === !!r.c.runs).map(([, { x, c, ...r }]) => ({ ...r, ex: x.sort((a, b) => a - b)[x.length >> 1] || 0 }))\n  // كل صوت في الفيلم، ومتى يبدأ بالملي ثانية\n  F.sounds = () => { F.lay(); const o = []; for (const s of F.scenes) { s.feet.forEach(f => { if (!f.m) o.push({ s: f.s, at: s.at * ms + f.o, a: f.a, b: f.b, sp: f.sp, v: f.v, in: f.o ? 0 : s.x * ms, out: f.u != null ? 0 : (F.scenes[F.scenes.indexOf(s) + 1]?.x || 0) * ms, foot: 1 }) }) } for (const k of F.tracks) { const s = k.in, at = (s ? s.at * ms : 0) + (k.at || 0); o.push({ s: k.s, at, a: k.a || 0, b: k.b ?? null, sp: 1, v: k.v, dk: k.dk, kind: k.kind, words: k.w }) } return o }\n  F.map = () => ({ size: [F.w, F.h], fps: F.fps, total: F.lay(), loud: F.loud ?? null, scenes: F.scenes.map(s => ({ at: s.at, len: s.len, x: s.x, why: s.why, via: s.via && s.via[0], feet: s.feet.map(f => ({ lay: f.lay, s: f.s, a: f.a, b: f.b, o: f.o, sp: f.sp, z: f.z, c: f.c, box: f.box, r: f.r, words: f.w || null, k: f.k })) })), sounds: F.sounds(), voice: F.tracks.filter(k => k.kind === 'voice').map(k => ({ ...k, in: undefined })) })\n  if (!E.ssr) window.$film = F\n}\nfunction $stage(p, c, f, o, over) {\n  const n = $el(p, 'div', c), F = E.film, s = { el: n, clock: $cell(0), feet: [], caps: [], over, ...o }, q = $C; (over ? F.overs : F.scenes).push(s); $C = s; try { f(n, s.clock) } finally { $C = q }\n  if (!over) n.style.setProperty('--sc', F.len(s) * 1000 / F.fps + 'ms'); return n\n}\nfunction $foot(p, c, o) { const n = $el(p, 'div', c), F = E.film, f = { el: n, a: 0, o: 0, sp: 1, v: 1, z: [1, 1], c: [.5, .5], ...o }; $C.feet.push(f); if (F.flat || E.ssr) return n; const v = f.video = $el(n, 'video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; f.src = '/_f/' + encodeURIComponent(f.s); // صفحة العرض تحمّلها لما يقرب وقتها\n   v.style.objectPosition = v.style.transformOrigin = `${f.c[0] * 100}% ${f.c[1] * 100}%`; return n }\nfunction $fit(n, w) { n.$w = w; if (!E.ssr) E.film.fits.add(n) }\nfunction $caps(p, c, max) { const n = $el(p, 'div', c); $C.caps.push({ el: n, max, i: -2 }); return n }\nfunction $sound(o) { E.film.tracks.push({ v: 1, ...o, in: $C && !$C.over ? $C : null }) }\n"};
(()=>{"use strict";const $m=[];$m[3]=(()=>{const $env={lang:'en',cur:'USD',f:100,now:null}
function $loc(){return $env.lang==='ar'?'ar-SA-u-ca-gregory-nu-latn':$env.lang}
function $now(){return $env.now??Date.now()}
function $own(a,b){return a!=null&&a===b}
function $s(v){return v==null?'':v}
const $OURS=Symbol.for('hariri.fail')
function $failed(e){return e!=null&&typeof e==='object'&&e[$OURS]===true}
function $seg(p){return p.split('/').map(s=>{try{s=decodeURIComponent(s)}catch{}try{return encodeURIComponent(s)}catch{return s}}).join('/')}
function $read(p){try{return decodeURI(p.replace(/%25/g,'%2525'))}catch{return p}}
function $coded(p){try{return encodeURI($read(p)).replace(/%25([0-9a-f]{2})/gi,'%$1')}catch{return p}}
const $made=new Map()
function $intl(k,f){const n=k+'|'+$loc()+'|'+$env.cur;let v=$made.get(n);if(!v)$made.set(n,v=f($loc()));return v}
function $num(v){return v==null?'':String(Math.round(v*1e10)/1e10)}
function $flag(v){return v==null?'':$env.lang==='ar'?(v?'نعم':'لا'):v?'yes':'no'}
function $eq(a,b){if(a===b)return true;if(a==null||b==null)return a==b;if(typeof a!=='object'||typeof b!=='object')return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>$eq(a[x],b[x]))}
function $same(a,b){return(a?a.id:null)===(b?b.id:null)}
function $cmp(a,b){return a==null?(b==null?0:-1):b==null?1:typeof a==='string'?(a<b?-1:a>b?1:0):a-b}
function $key(v){return v&&typeof v==='object'?v.id??JSON.stringify(v):v}
const $MOST=1e6
function $room(n){if(n>1e7)throw Error('A text of this length is too long to make')}
function $sync(v,n){if(v!=null&&typeof v.then==='function')throw Error(`${n}() answers later (it returned a promise), but here it has to answer at once`);return v}
function $range(a,b){if(b-a>=$MOST)throw Error(`A range holds at most ${$MOST} numbers`);const o=[];for(let i=a;i<=b;i++)o.push(i);return o}
function $q(list,w,by,lim,skip){let o=w?list.filter(w):list.slice();if(by){by=by.map(([f,d])=>[$once(f),d]);o.sort((a,b)=>{for(const[f,d]of by){const c=$cmp(f(a),f(b));if(c)return d?-c:c}return 0})}if(skip)o=o.slice(skip);return lim==null?o:o.slice(0,lim)}
function $has(b,a){return typeof b==='string'?b.includes(a):b.some(x=>x===a||$eq($key(x),$key(a)))}
const $no={}
function $holds(b,a){return a!=null&&$has(b,a)}
function $sel(f,v){return f?f(v):v}
function $once(f){const m=new Map();return x=>{if(m.has(x))return m.get(x);const v=f?f(x):x;m.set(x,v);return v}}
function $text_length(s){let n=s.length;for(let i=0;i<s.length-1;i++){const c=s.charCodeAt(i);if(c>55295&&c<56320){const d=s.charCodeAt(i+1);if(d>56319&&d<57344){n--;i++}}}return n}
function $text_upper(s){return s.toUpperCase()}
function $text_lower(s){return s.toLowerCase()}
function $text_trim(s){return s.trim()}
function $text_empty(s){return s.trim()===''}
function $text_has(s,a){return s.toLowerCase().includes(a.toLowerCase())}
function $text_starts(s,a){return s.startsWith(a)}
function $text_ends(s,a){return s.endsWith(a)}
function $text_split(s,a){return s.split(a)}
function $text_replace(s,a,b){const p=s.split(a);$room(s.length+(p.length-1)*(b.length-a.length));return p.join(b)}
function $text_slice(s,a,b){if(!/[\ud800-\udfff]/.test(s))return s.slice(a,b??undefined);$room(s.length);return[...s].slice(a,b??undefined).join('')}
function $text_lines(s){return s.split(/\r?\n/)}
function $text_words(s){return s.trim()?s.trim().split(/\s+/):[]}
function $text_repeat(s,n){$room(s.length*n);return s.repeat(Math.max(0,n))}
function $text_pad(s,n,c){$room(n);return s.padStart(n,c??' ')}
function $text_number(s){const t=s.trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace('٫','.');return t!==''&&isFinite(t)?Number(t):null}
function $text_int(s){const n=$text_number(s);return Number.isInteger(n)?n:null}
function $text_reverse(s){$room(s.length);return[...s].reverse().join('')}
function $text_capital(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function $text_slug(s){return s.trim().toLowerCase().replace(/[\u064b-\u065f\u0670]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'')}
function $text_index(s,a){return s.indexOf(a)}
function $num_round(n,d){const f=10**(d||0);return Math.round((n+(n<0?-1:1)*Number.EPSILON*Math.abs(n))*f)/f}
function $num_floor(n){return Math.floor(n)}
function $num_ceil(n){return Math.ceil(n)}
function $num_abs(n){return Math.abs(n)}
function $num_clamp(n,a,b){return Math.min(b,Math.max(a,n))}
function $num_format(n){return $intl('n',l=>new Intl.NumberFormat(l,{maximumFractionDigits:2})).format(n)}
function $num_text(n){return $num(n)}
function $num_percent(n){return $intl('p',l=>new Intl.NumberFormat(l,{style:'percent',maximumFractionDigits:1})).format(n)}
function $num_sqrt(n){return Math.sqrt(n)}
function $num_power(n,p){return n**p}
function $num_pad(n,w){$room(w);return String(n).padStart(w,'0')}
function $num_odd(n){return n%2!==0}
function $num_even(n){return n%2===0}
function $zero(){throw Object.assign(Error($env.lang==='ar'?'قسمة على صفر':'division by zero'),{[$OURS]:true})}
function $div(a,b){return b===0?$zero():a/b}
function $mod(a,b){return b===0?$zero():((a%b)+b)%b}
function $money(n){return Math.round(n*$env.f)}
function $money_format(m){const w=m%$env.f?undefined:0;return m==null?'':$intl('m'+w,l=>new Intl.NumberFormat(l,{style:'currency',currency:$env.cur,minimumFractionDigits:w})).format(m/$env.f)}
function $money_num(m){return m/$env.f}
function $money_abs(m){return Math.abs(m)}
function $time_date(t){return t==null?'':$intl('d',l=>new Intl.DateTimeFormat(l,{year:'numeric',month:'short',day:'numeric'})).format(t)}
function $time_clock(t){return $intl('c',l=>new Intl.DateTimeFormat(l,{hour:'2-digit',minute:'2-digit'})).format(t)}
function $time_ago(t){const s=(t-$now())/1000,a=Math.abs(s),f=$intl('a',l=>new Intl.RelativeTimeFormat(l,{numeric:'auto'}));for(const[u,n]of[['year',31536000],['month',2592000],['day',86400],['hour',3600],['minute',60]])if(a>=n)return f.format(Math.trunc(s/n),u);return f.format(0,'second')}
function $time_year(t){return new Date(t).getFullYear()}
function $time_month(t){return new Date(t).getMonth()+1}
function $time_day(t){return new Date(t).getDate()}
function $time_weekday(t){return new Date(t).getDay()}
function $time_hour(t){return new Date(t).getHours()}
function $time_minute(t){return new Date(t).getMinutes()}
function $time_iso(t){return new Date(t).toISOString()}
function $time_startofday(t){return new Date(t).setHours(0,0,0,0)}
function $time_monthname(t){return $intl('h',l=>new Intl.DateTimeFormat(l,{month:'long'})).format(t)}
function $time(y,m,d){return new Date(y,m-1,d).getTime()}
function $dur_seconds(d){return d/1000}
function $dur_minutes(d){return d/60000}
function $dur_hours(d){return d/3600000}
function $dur_days(d){return d/86400000}
function $dur_text(d){if(d==null)return'';const s=Math.floor(Math.abs(d)/1000),p=n=>String(n).padStart(2,'0'),h=Math.floor(s/3600);return(h?h+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)}
function $list_count(l){return l.length}
function $list_empty(l){return l.length===0}
function $list_first(l){return l[0]??null}
function $list_last(l){return l[l.length-1]??null}
function $list_map(l,f){return l.map(x=>f(x))}
function $list_keep(l,f){return l.filter(x=>f(x))}
function $list_drop(l,f){return l.filter(x=>!f(x))}
function $list_find(l,f){return l.find(x=>f(x))??null}
function $list_any(l,f){return l.some(x=>f(x))}
function $list_all(l,f){return l.every(x=>f(x))}
function $list_sum(l,f){return l.reduce((a,x)=>a+($sel(f,x)||0),0)}
function $list_avg(l,f){return l.length?$list_sum(l,f)/l.length:0}
function $list_min(l,f){return l.length?l.map(x=>$sel(f,x)).reduce((a,b)=>$cmp(a,b)<=0?a:b):null}
function $list_max(l,f){return l.length?l.map(x=>$sel(f,x)).reduce((a,b)=>$cmp(a,b)>=0?a:b):null}
function $list_sort(l,f){f=$once(f);return l.slice().sort((a,b)=>$cmp(f(a),f(b)))}
function $list_sortdesc(l,f){f=$once(f);return l.slice().sort((a,b)=>$cmp(f(b),f(a)))}
function $say(v){return v==null?'':typeof v==='number'?$num(v):typeof v==='object'?JSON.stringify(v):String(v)}
function $list_join(l,s,f=$say){if(l==null)return'';const p=l.map(x=>f(x));$room(p.reduce((n,x)=>n+(x.length||0)+s.length,0));return p.join(s)}
function $list_has(l,a){return $has(l,a)}
function $list_index(l,a){return l.findIndex(x=>$eq($key(x),$key(a)))}
function $list_take(l,n){return l.slice(0,Math.max(0,n))}
function $list_skip(l,n){return l.slice(Math.max(0,n))}
function $list_reverse(l){return l.slice().reverse()}
function $list_unique(l){const s=new Set();return l.filter(x=>{const k=$key(x);return s.has(k)?false:s.add(k)})}
function $list_group(l,f){const m=new Map();for(const x of l){const v=f(x),k=$key(v);if(!m.has(k))m.set(k,{key:v,items:[]});m.get(k).items.push(x)}return[...m.values()]}
function $list_plus(l,a){return[...l,a]}
function $list_at(l,i){return l[i]??null}
function $list_chunks(l,n){const o=[];for(let i=0;i<l.length;i+=Math.max(1,n))o.push(l.slice(i,i+Math.max(1,n)));return o}
function $list_reduce(l,a,f){return l.reduce((p,x)=>f(p,x),a)}
function $map_get(m,k){return Object.hasOwn(m,k)?m[k]:null}
function $map_has(m,k){return Object.hasOwn(m,k)}
function $map_keys(m){return Object.keys(m)}
function $map_values(m){return Object.values(m)}
function $map_count(m){return Object.keys(m).length}
function $mut_list_add(l,a){return[...l,a]}
function $mut_list_remove(l,a){const k=$key(a);return l.filter(x=>!$eq($key(x),k))}
function $mut_list_removeat(l,i){return l.filter((_,n)=>n!==i)}
function $mut_list_clear(){return[]}
function $mut_list_insert(l,i,a){return[...l.slice(0,i),a,...l.slice(i)]}
function $mut_list_toggle(l,a){return $has(l,a)?$mut_list_remove(l,a):[...l,a]}
function $mut_map_set(m,k,v){return{...m,[k]:v}}
function $mut_map_remove(m,k){const{[k]:_,...r}=m;return r}
function $mut_map_clear(){return{}}
function $knot(d,up=[]){if(!Array.isArray(d))return d;if(d[0]==='up')return up[d[1]];const deep=d[0]==='kind'||d[0]==='rec',all=o=>{for(const k in o)if(Array.isArray(o[k]))o[k]=$knot(o[k],up)}
if(deep){up.push(d);for(const k in d[1]){const v=d[1][k];if(Array.isArray(v))d[1][k]=$knot(v,up);else if(v)all(v)}up.pop()}else if(d[0]==='opt'||d[0]==='list'||d[0]==='map')d[1]=$knot(d[1],up);return d}
function $put(o,p,f,i=0){if(i===p.length)return f(o);const k=p[i],v=$put(o!=null&&Object.hasOwn(o,k)?o[k]:undefined,p,f,i+1);if(!Array.isArray(o))return{...o,[k]:v};const n=o.slice();n[k]=v;return n}
function $uid(){const a=crypto.getRandomValues(new Uint8Array(12));let s='';for(const b of a)s+='abcdefghijklmnopqrstuvwxyz234567'[b&31];return s}
function $random(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function $noise(a,b=0){let h=Math.imul(Math.round(a*4096)^0x9e3779b9,0x85ebca6b)^Math.imul(Math.round((b??0)*4096)+0x7f4a7c15,0xc2b2ae35);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return((h^h>>>15)>>>0)/4294967296}
function $min(a,b){return $cmp(a,b)<=0?a:b}
function $max(a,b){return $cmp(a,b)>=0?a:b}
const $RAD=Math.PI/180
function $sin(n){return Math.sin(n*$RAD)}
function $cos(n){return Math.cos(n*$RAD)}
function $atan(y,x){return Math.atan2(y,x)/$RAD}
function $lerp(a,b,k){return a+(b-a)*k}
function $percent(n){return $num(n)+'%'}
function $rem(n){return $num(n)+'rem'}
function $px(n){return $num(n)+'px'}
function $mix(a,b,n){return`color-mix(in oklab,${b} ${$num(n*100)}%,${a})`}
function $fade(c,n){return`color-mix(in oklab,${c} ${$num(n*100)}%,transparent)`}
function $rgb(r,g,b){return`rgb(${r} ${g} ${b})`}
function $maybe(f){try{return f()}catch(e){if(e instanceof TypeError)return null;throw e}}
function $json(v){return JSON.stringify(v)}
function $of(v,fs){const o={};if(v)for(const f of fs)if(v[f]!==undefined)o[f]=v[f];return o}
function $deep(s){if(s.length>1000)for(let i=0,d=0,str=false;i<s.length;i++){const c=s.charCodeAt(i);if(str){if(c===92)i++;else if(c===34)str=false}else if(c===34)str=true;else if(c===91||c===123){if(++d>500)return true}else if(c===93||c===125)d--}return false}
function $parse(s){if($deep(s))return null;try{return JSON.parse(s)}catch{return null}}
function $map(){return{}}
function $json_get(j,k){return j!=null&&typeof j==='object'&&Object.hasOwn(j,k)?j[k]:null}
function $json_text(j){return typeof j==='string'?j:null}
function $json_num(j){return typeof j==='number'?j:null}
function $json_list(j){return Array.isArray(j)?j:[]}
function $wait(ms){return new Promise(r=>setTimeout(r,ms))}
function $sz(op,a,b){const u=v=>typeof v==='number'?[v,'']:(/^(-?[\d.]+)([a-z%]+)$/.exec(v)||[]).slice(1).map((x,i)=>i?x:+x),[x,p]=u(a),[y,q]=u(b)
if(x!==undefined&&y!==undefined){if((op==='+'||op==='-')&&p===q)return $num(op==='+'?x+y:x-y)+p;if(op==='*')return $num(x*y)+(p||q);if(op==='/'&&!q&&!y)$zero();if(op==='/'&&!q)return $num(x/y)+p}
const z=v=>String(v).replace(/^calc/,'');return`calc(${z(a)} ${op} ${z(b)})`}
function $quote(v){return`"${$say(v).replace(/[\\"]/g,'\\$&').replace(/[\n\r\f<]/g,c=>`\\${c.codePointAt(0).toString(16)} `)}"`}
function $ident(v){return'v-'+$say(v).replace(/[^\p{L}\p{N}_-]/gu,c=>'_'+c.codePointAt(0).toString(36))}
function $urlcss(v){return`url(${$quote($url(v))})`}
function $dash(v){v=$say(v);return/^\s*\d*\.?\d+%?([\s,]+\d*\.?\d+%?)*\s*$/.test(v)?v.trim():'none'}
function $iscolor(v){return typeof v==='string'&&v.length<=200&&/^(#[0-9a-f]{3,8}|(var|rgb|color-mix)\([\w\s#%,.()/-]*\))$/i.test(v)&&!/url|expression/i.test(v)}
function $issize(v){return typeof v==='number'?Number.isFinite(v):typeof v==='string'&&v.length<=200&&/^(-?[\d.]+[a-z%]*|(calc|min|max|clamp)\([\w\s%,.()*/+-]*\))$/i.test(v)}
function $size(v){return typeof v==='number'?$num(v*.25)+'rem':v}
function $url(u){u=String(u??'');return/^(javascript|data|vbscript):/i.test(u.replace(/[\u0000-\u0020\u007f-\u00a0]+/g,''))&&!/^data:image\/(png|jpe?g|gif|webp);/i.test(u)?'#':u}
function $enc(v){return encodeURIComponent($s(v))}
function $esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function $markdown(src,href=$url){const codes=[],inl=s=>$esc(s).replace(/`([^`]+)`/g,(_,c)=>{codes.push(c);return'\u0001'+(codes.length-1)+'\u0001'}).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|\W)\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/\[([^[\]]{1,2000})\]\(([^)\s]{1,2000})\)/g,(_,t,u)=>`<a href="${$esc(href(u.replace(/&amp;/g,'&')))}">${t}</a>`).replace(/\u0001(\d+)\u0001/g,(_,i)=>`<code dir="ltr">${codes[i]}</code>`)
const L=src.replace(/\r/g,'').split('\n'),out=[];let i=0
const cells=l=>l.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(c=>c.trim().replace(/\\\|/g,'|'))
while(i<L.length){const l=L[i];let m
if(!l.trim()){i++;continue}
if((m=/^```(\w*)/.exec(l))){const b=[];i++;while(i<L.length&&!L[i].startsWith('```'))b.push(L[i++]);i++;out.push(`<pre dir="${/^\s*[\u0600-\u06ff]/.test(b.join('\n'))?'rtl':'ltr'}"><code class="lang-${m[1]||'text'}">${$hl(b.join('\n'),m[1])}</code></pre>`);continue}
if((m=/^(#{1,4}) (.*)/.exec(l))){out.push(`<h${m[1].length} id="${$esc($text_slug(m[2].replace(/[`*]/g,'')))}">${inl(m[2])}</h${m[1].length}>`);i++;continue}
if(/^\|/.test(l)&&/^\|?[\s:|-]+$/.test(L[i+1]||'')){const h=cells(l),rows=[];i+=2;while(i<L.length&&/^\|/.test(L[i]))rows.push(cells(L[i++]));out.push(`<div class="tw"><table><thead><tr>${h.map(c=>`<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue}
if((m=/^(\s*)([-*]|\d+\.) /.exec(l))){const ol=/\d/.test(m[2]),it=[];while(i<L.length&&/^\s*([-*]|\d+\.) /.test(L[i])){let t=L[i++].replace(/^\s*([-*]|\d+\.) /,'');while(i<L.length&&/^\s{2,}\S/.test(L[i])&&!/^\s*([-*]|\d+\.) /.test(L[i]))t+=' '+L[i++].trim();it.push(`<li>${inl(t)}</li>`)}out.push(`<${ol?'ol':'ul'}>${it.join('')}</${ol?'ol':'ul'}>`);continue}
if(/^> /.test(l)){const b=[];while(i<L.length&&/^> ?/.test(L[i]))b.push(L[i++].replace(/^> ?/,''));out.push(`<blockquote>${inl(b.join(' '))}</blockquote>`);continue}
if(/^---+$/.test(l)){out.push('<hr>');i++;continue}
const b=[];while(i<L.length&&L[i].trim()&&!/^(#{1,4} |```|\||> |\s*([-*]|\d+\.) )/.test(L[i]))b.push(L[i++]);if(!b.length)b.push(L[i++]);out.push(`<p>${inl(b.join('\n'))}</p>`)}
return out.join('\n')}
function $hl(s,lang){if(lang!=='hariri')return $esc(s)
return s.replace(/(--[^\n]*)|("(?:\\.|\{[^{}]*\}|[^"\\{])*")|(#[0-9a-fA-F]{3,8}\b)|(\b\d[\d_.]*(?:ms|rem|px|%|db|s|m|h|d|w|f)?(?![\w]))|([\p{L}_][\p{L}\p{M}\p{N}_]*)|([<>&]|[^\p{L}\p{N}"#<>&-]+|.)/gu,(m,c,t,h,n,w)=>c?`<i class="_hc">${$esc(c)}</i>`:t?`<i class="_hs">${$esc(t)}</i>`:h||n?`<i class="_hn">${m}</i>`:w?($HK.has(w)?`<i class="_hk">${w}</i>`:/^\p{Lu}/u.test(w)?`<i class="_ht">${w}</i>`:w):$esc(m))}
const $HK=new Set('app theme use from store shape kind fn view page layout look motion api every seed saved secret trusted needs test let var if then else for in while match return fail add delete go notice try catch together on expect where by desc limit and or not is yes no none me now read create change when everyone slot login languages currency تطبيق لغات عملة هوية تعبئة استخدم من مخزن شكل نوع دالة مكون صفحة إطار مظهر حركة اختبار سر موثوقة يتطلب ثابت متغير إذا ثم وإلا لكل في طالما طابق أرجع أضف احذف اذهب نبه حيث حسب تنازلي حد عند توقع معا و أو ليس نعم لا فارغ أنا الآن اقرأ أنشئ غير الجميع متى كل واجهة افشل حاول التقط اطبع خادم متصفح محل_المحتوى تخط توقف قف_هنا بالخلفية دخول بدون_إطار غير_موجود فريد مفهرس لا_أحد بصفة افتح يفشل print server client skip stop pause background bare missing unique index nobody as visit fails'.split(' '))
return{$env,$loc,$now,$own,$s,$OURS,$failed,$seg,$read,$coded,$num,$flag,$eq,$same,$cmp,$key,$sync,$range,$q,$has,$no,$holds,$sel,$once,$text_length,$text_upper,$text_lower,$text_trim,$text_empty,$text_has,$text_starts,$text_ends,$text_split,$text_replace,$text_slice,$text_lines,$text_words,$text_repeat,$text_pad,$text_number,$text_int,$text_reverse,$text_capital,$text_slug,$text_index,$num_round,$num_floor,$num_ceil,$num_abs,$num_clamp,$num_format,$num_text,$num_percent,$num_sqrt,$num_power,$num_pad,$num_odd,$num_even,$zero,$div,$mod,$money,$money_format,$money_num,$money_abs,$time_date,$time_clock,$time_ago,$time_year,$time_month,$time_day,$time_weekday,$time_hour,$time_minute,$time_iso,$time_startofday,$time_monthname,$time,$dur_seconds,$dur_minutes,$dur_hours,$dur_days,$dur_text,$list_count,$list_empty,$list_first,$list_last,$list_map,$list_keep,$list_drop,$list_find,$list_any,$list_all,$list_sum,$list_avg,$list_min,$list_max,$list_sort,$list_sortdesc,$say,$list_join,$list_has,$list_index,$list_take,$list_skip,$list_reverse,$list_unique,$list_group,$list_plus,$list_at,$list_chunks,$list_reduce,$map_get,$map_has,$map_keys,$map_values,$map_count,$mut_list_add,$mut_list_remove,$mut_list_removeat,$mut_list_clear,$mut_list_insert,$mut_list_toggle,$mut_map_set,$mut_map_remove,$mut_map_clear,$knot,$put,$uid,$random,$noise,$min,$max,$sin,$cos,$atan,$lerp,$percent,$rem,$px,$mix,$fade,$rgb,$maybe,$json,$of,$deep,$parse,$map,$json_get,$json_text,$json_num,$json_list,$wait,$sz,$quote,$ident,$urlcss,$dash,$iscolor,$issize,$size,$url,$enc,$esc,$markdown,$hl,$HK}})();$m[5]=(()=>{const bare=(...ts)=>{for(const t of ts)Object.setPrototypeOf(t,null);return ts[0]}
return{bare}})();$m[7]=(()=>{const{bare}=$m[5]
const AR={'تطبيق':'app','لغات':'languages','عملة':'currency','هوية':'theme','تعبئة':'seed','استخدم':'use','من':'from','مخزن':'store','شكل':'shape','نوع':'kind','دالة':'fn','مكون':'view','صفحة':'page','إطار':'layout','مظهر':'look','حركة':'motion','اختبار':'test','سر':'secret','موثوقة':'trusted','يتطلب':'needs','ثابت':'let','متغير':'var','إذا':'if','ثم':'then','وإلا':'else','لكل':'for','في':'in','طالما':'while','طابق':'match','أرجع':'return','أضف':'add','احذف':'delete','اذهب':'go','نبه':'notice','حيث':'where','حسب':'by','تنازلي':'desc','حد':'limit','عند':'on','توقع':'expect','معا':'together','و':'and','أو':'or','ليس':'not','نعم':'yes','لا':'no','فارغ':'none','أنا':'me','الآن':'now','اقرأ':'read','أنشئ':'create','غير':'change','امسح':'remove','الجميع':'everyone','متى':'when','عمود':'column','صف':'row','شبكة':'grid','بطاقة':'card','قسم':'section','عنوان':'h1','عنوان٢':'h2','عنوان٣':'h3','نص':'text','زر':'button','رابط':'link','إلى':'to','صورة':'image','حقل':'field','خانة':'check','نموذج':'form','إرسال':'submit','رئيسي':'primary','هادئ':'quiet','خطر':'danger','فجوة':'gap','حشوة':'pad','عرض':'width','خلفية':'bg','لون':'color','عريض':'bold','وسط':'center','مقاس':'size','عدد':'int','رقم':'num','مال':'money','علامة':'flag','وقت':'time','قائمة':'list','اليوم':'today','عنصر':'item','خيار':'choice','شارة':'badge','صغير':'little','خافت':'muted','ينمو':'grow','بين':'between','يظهر':'enter','يختفي':'exit','ضغطة':'click','كتابة':'input','مفتاح':'key','مرور':'hover','خروج':'leave','تركيز':'focus','بداية':'start','نهاية':'end','فوق':'top','تحت':'bottom','أفقي':'x','عمودي':'y','توقف':'stop','هبوط':'drop','تلاش':'fade','صعود':'rise','انزلاق':'slide','بروز':'pop','ضباب':'blur','انقلاب':'flip','رسم':'draw','طفو':'float','نبض':'pulse','دوران':'spin','تمايل':'sway','شريط':'marquee','وميض':'blink','هامش':'margin','ارتفاع':'height','بطول_الشاشة':'tall','سماكة':'weight','مائل':'italic','خط_الكود':'mono','خط_العناوين':'display','خط_الكتابة':'font','أحرف_كبيرة':'upper','مشطوب':'strike','مسطر':'underline','سادة':'plain','سطر_واحد':'nowrap','بأسطره':'prewrap','كما_هو':'asis','متوازن':'balance','تباعد':'track','تباعد_الأسطر':'lead','محاذاة':'align','برواز':'border','حافة':'edge','تدوير':'radius','دائري':'round','ظل':'shadow','شفافية':'opacity','مغبش':'blurred','بالنص':'middle','متوسط':'centered','العناصر':'items','دفع':'push','نفسه':'self','وسط_أفقي':'hcenter','متراص':'tight','ثابت_الحجم':'fixed','أدنى':'min','أعمدة':'columns','امتداد':'span','نسبة':'ratio','يغطي':'cover','يحتوي':'contain','ملتصق':'sticky','مثبت':'pin','نسبي':'relative','طبقة':'layer','تمرير':'scroll','قص':'clip','مخفي':'hide','لف':'rotate','تكبير':'scale','إزاحة':'shift','ارفع':'lift','ناعم':'smooth','يكشف':'reveal','باستمرار':'loop','بعد':'after','تسارع':'ease','تتابع':'stagger','ينتقل':'move','يتبع':'follow','كبير':'big','وصف':'alt','تلميح':'hint','مثال':'placeholder','معرف':'id','اسم':'name','منطوق':'spoken','معطل':'disabled','مطلوب':'required','جاهز':'autofocus','تبويب_جديد':'newtab','أسطر':'rows','ضمن':'within','تسمية_مخفية':'hidelabel','أزرار':'controls','تلقائي':'autoplay','غلاف':'poster','تنزيل':'download','يقبل':'accept','معلن':'live','يسار_يمين':'ltr','يمين_يسار':'rtl','زينة':'decorative','فورا':'eager','طبقات':'stack','صندوق':'box','فراغ':'spacer','رأس':'header','تذييل':'footer','محتوى':'main','تنقل':'nav','جانب':'aside','مقال':'article','عنوان٤':'h4','نص_صغير':'small','مهم':'strong','تشديد':'em','اقتباس':'quote','كود':'code','نص_خام':'pre','فاصل':'divider','فيديو':'video','صوت':'audio','أيقونة':'icon','جدول':'table','سطر':'tr','رأس_عمود':'th','خلية':'td','مساحة':'area','تبديل':'toggle','منزلق':'slider','انتقاء':'pick','نافذة':'dialog','طية':'fold','تقدم':'progress','ماركداون':'markdown','أصلي':'native','رسمة':'svg','مجموعة':'g','مسار':'path','دائرة':'circle','مستطيل':'rect','خط':'line','خط_منكسر':'polyline','تسمية':'label','عنوان_الصفحة':'title','وصف_الصفحة':'description','مدة':'duration','بريد':'email','عنوان_ويب':'url','كلمة_سر':'password','ملف':'file','بيانات_حرة':'json','قاموس':'map','ضغط':'press','جوال':'phone','شاشة_عريضة':'wide','داكن':'dark','خادم':'server','متصفح':'client','محل_المحتوى':'slot','كل':'every','واجهة':'api','افشل':'fail','حاول':'try','التقط':'catch','اطبع':'print','تخط':'skip','قف_هنا':'pause','بالخلفية':'background','يفشل':'fails','بصفة':'as','افتح':'visit','بدون_إطار':'bare','غير_موجود':'missing','فريد':'unique','مفهرس':'index','لا_أحد':'nobody','دخول':'login','هو':'it','اللغة':'lang','العنوان_الحالي':'route','باقي_القسمة':'mod','فيلم':'film','مشهد':'scene','فوق_المشاهد':'over','لقطة':'footage','كابشن':'captions','تعليق_صوتي':'voice','مؤثر_صوتي':'sound','شغل':'play','حتى':'until','موضع':'place','تداخل':'dissolve','تقريب':'zoom','توجيه':'aim','سرعة':'speed','مستوى_الصوت':'volume','صامت':'mute','كلمات':'words','لحظة':'at','تمييز':'mark','فريمات':'fps','جهارة':'loudness','لغة':'language','ساعة':'clock','إضاءة':'bright','تباين':'contrast','تشبع':'saturate','رمادي':'gray','معكوس':'invert','صبغة':'tint','منحنى':'curve','امزج':'blend','خلفه':'backdrop','تنعيم_الأطراف':'feather','اقتطع':'crop','لف_بعمق':'turn','ميلان':'skew','درجة_اللون':'hue','نقش':'pattern','تعتيم_الأطراف':'vignette','يسعه':'fit','عبر':'via','يقول':'says','قبلها':'early','اخفض':'duck','كلام_المشهد':'said','لحظة_قول':'moment','قبل_النهاية':'ending','رسم_توضيحي':'figure','قائمة_منبثقة':'menu','حقول':'fields','تعليق':'caption','زر_لوحة':'kbd','مظلل':'marked','منخفض':'sub','مرتفع':'sup','تاريخ':'datetime','عنوان_تواصل':'address','تضمين':'embed','لوحة':'canvas','قائمة_مرقمة':'numbered','مصطلحات':'terms','مصطلح':'term','شرح':'detail','رأس_الجدول':'thead','ذيل_الجدول':'tfoot','مقياس':'meter','مضلع':'polygon','بيضاوي':'ellipse','قناع':'mask','ظل_الكلام':'textshadow','إطار_خارجي':'outline','لون_الحقول':'inputcolor','لون_المؤشر':'caret','قص_بشكل':'cut','ترتيب':'order','ارتفاعات':'heights','موقع_الخلية':'cell','مناطق':'zones','منطقة':'zone','صفوف_الأب':'subgrid','معزول':'isolate','يلقط':'snap','أشرطة_التمرير':'bars','مؤشر':'cursor','يمر_الضغط':'through','بدون_تحديد':'noselect','يتغير_حجمه':'resizable','أقصى_أسطر':'lines','أنيق':'pretty','أرقام_متساوية':'tabular','كتابة_عمودية':'vertical','أعمدة_الكلام':'textcolumns','لا_ينقسم':'unbroken','حدود_الكلام':'textstroke','عائلة_الخط':'family','ميزات_الخط':'features','محور_الخط':'axis','يكتب':'say','منظور':'deep','مجسم':'solid','وجه_واحد':'oneside','عمق':'depth','الأب':'group','المكان':'room','قصة':'story','مع_التمرير':'scrub','كلمة_كلمة':'bywords','مشترك':'shared','تلميحة':'tip','عرضا':'across','للأسفل':'down','للأعلى':'up','يقترح':'suggest','تاريخ_فقط':'dateonly','مختار':'checked','غير_صالح':'invalid','مفتوح':'open','الحالي':'current','خال':'empty','الأول':'first','الأخير':'last','فردي':'odd','زوجي':'even','أعرض_من':'above','أضيق_من':'below','وضع_عرضي':'landscape','لمس':'touch','بلا_حركة':'still','وراء':'behind','أمام':'front','أول_حرف':'letter','علامة_البند':'marker','التحديد':'selection','إمساك':'grab','سحب':'drag','إفلات':'release','ضغطتان':'doubleclick','ضغطة_يمين':'rightclick','عجلة':'wheel','ظهر':'seen','غاب':'unseen','تغير_المقاس':'resize','انتهى':'finished','فريم':'frame','انتقال':'travel','تدرج':'linear','تدرج_دائري':'radial','تدرج_مخروطي':'conic','من_صورة':'picture','مكرر':'repeat','بلاط':'tile','للداخل':'inset','سداسي':'hexagon','مثمن':'octagon','معين':'diamond','مثلث':'triangle','نجمة':'star','قوس':'arch','منحرف':'slant','بيضة':'oval','يد':'hand','تصويب':'cross','أساسي':'brand','حبر':'ink','ورق':'paper','سطح':'surface','ناجح':'good','سيئ':'bad','تحذير':'warn','أبيض':'white','أسود':'black','تدقيق':'audit','أظهر':'show','صارم':'strict'}
const AR_REV=Object.fromEntries(Object.entries(AR).map(([a,b])=>[b,a]))
const LATER=new Set(`رسم_توضيحي قائمة_منبثقة حقول تعليق زر_لوحة مظلل منخفض مرتفع تاريخ عنوان_تواصل تضمين لوحة قائمة_مرقمة مصطلحات مصطلح شرح رأس_الجدول ذيل_الجدول مقياس مضلع بيضاوي قناع ظل_الكلام إطار_خارجي لون_الحقول لون_المؤشر قص_بشكل ترتيب ارتفاعات موقع_الخلية مناطق منطقة صفوف_الأب معزول يلقط أشرطة_التمرير مؤشر يمر_الضغط بدون_تحديد يتغير_حجمه أقصى_أسطر أنيق أرقام_متساوية كتابة_عمودية أعمدة_الكلام لا_ينقسم حدود_الكلام عائلة_الخط ميزات_الخط محور_الخط يكتب منظور مجسم وجه_واحد عمق الأب المكان قصة مع_التمرير كلمة_كلمة مشترك تلميحة عرضا للأسفل للأعلى يقترح تاريخ_فقط مختار غير_صالح مفتوح الحالي خال الأول الأخير فردي زوجي أعرض_من أضيق_من وضع_عرضي لمس بلا_حركة وراء أمام أول_حرف علامة_البند التحديد إمساك سحب إفلات ضغطتان ضغطة_يمين عجلة ظهر غاب تغير_المقاس انتهى فريم انتقال تدرج تدرج_دائري تدرج_مخروطي من_صورة مكرر بلاط للداخل سداسي مثمن معين مثلث نجمة قوس منحرف بيضة يد تصويب تدقيق أظهر صارم`.split(' '))
bare(AR)
return{AR,AR_REV,LATER}})();$m[6]=(()=>{const{AR,LATER}=$m[7]
const ID0=/[\p{L}_]/u
const ID=/[\p{L}\p{M}\p{N}_]/u
const UNITS=['ms','s','m','h','d','w','%','rem','px','em','vw','vh','vmin','vmax','ch','fr','deg','f','db']
const OPS=['...','<=','>=','==','!=','+=','-=','*=','->','=>','?.','??','..','|>','+','-','*','/','<','>','=','?','.',',',':','(',')','[',']','{','}','|','&']
const PATH_AFTER=new Set(['page','to','go','visit','else','GET','POST','PUT','DELETE','PATCH'])
const ALIEN=[['&&','and','id'],['||','or','id'],['===','==','op'],['!==','!=','op']]
function lex(src,diag,start=0,end=src.length,inline=false){const toks=[],comments=[]
const ind=[0]
let i=start,depth=0,lineStart=!inline
const push=(t,v,s,e,x)=>{const k={t,v,s,e,sb:s===start||/\s/.test(src[s-1]||' ')};if(x)Object.assign(k,x);toks.push(k);return k}
const last=()=>toks[toks.length-1]
const theirs=(word,use,put)=>{diag&&diag.err([i,i+word.length],'P021',{word,use});if(put){put();i+=word.length}}
while(i<end){if(lineStart){lineStart=false
let j=i,col=0
while(j<end&&(src[j]===' '||src[j]==='\t')){if(src[j]==='\t'){diag&&diag.warn([j,j+1],'L001',{});col+=2}else col++;j++}
if(j>=end){i=j;break}
if(src[j]==='\r'||src[j]==='\n'){i=src[j]==='\r'&&src[j+1]==='\n'?j+2:j+1;lineStart=true;continue}
if(src.startsWith('//',j)||/^#(?![\p{L}\p{N}_])/u.test(src.slice(j,j+2))){const w=src[j]==='#'?'#':'//';diag&&diag.err([j,j+w.length],'P021',{word:w,use:'--'});while(j<end&&src[j]!=='\n')j++;i=j+1;lineStart=true;continue}
if(src.startsWith('<!--',j)||src.startsWith('/*',j)){const w=src[j]==='<'?'<!--':'/*',z=src.indexOf(w==='/*'?'*/':'-->',j);diag&&diag.err([j,j+w.length],'P021',{word:w,use:'--'});j=z<0||z>end?end:z;while(j<end&&src[j]!=='\n')j++;i=j+1;lineStart=true;continue}
if(src.startsWith('--',j)){const s=j;while(j<end&&src[j]!=='\n')j++
comments.push({s,e:j,text:src.slice(s,j).trimEnd(),own:true,col});i=j+1;lineStart=true;continue}
if((src[j]==='~'||src.startsWith('|>',j))&&last()&&last().t!=='in'){while(last()&&(last().t==='nl'||last().t==='de')){if(last().t==='de')ind.push(last().v);toks.pop()}
i=src[j]==='~'?j+1:j
continue}
const cur=ind[ind.length-1]
if(col===cur+1)diag&&diag.err([j,j+1],'L002',{n:col,k:cur,m:cur+2})
else if(col>cur){ind.push(col);push('in',col,j,j)}
else while(col<ind[ind.length-1]){const was=ind.pop();push('de',was,j,j)
if(col>ind[ind.length-1]){diag&&diag.err([j,j+1],'L002',{n:col,m:was,k:ind[ind.length-1]});ind.push(col);break}}
i=j;continue}
const c=src[i]
if(c===' '||c==='\t'||c==='\r'){i++;continue}
if(c==='\n'){i++
if(!depth&&!inline){if(last()&&last().t!=='nl'&&last().t!=='in')push('nl',null,i-1,i-1);lineStart=true}
continue}
if((c==='-'&&src[i+1]==='-'||c==='+'&&src[i+1]==='+')&&last()?.t==='id'&&last().e===i&&/^\s*?(\n|$)/.test(src.slice(i+2,end))){theirs(c+c,c+'= 1',()=>{push('op',c+'=',i,i+2);push('num',1,i,i+2)});continue}
if(c==='-'&&src[i+1]==='-'){const s=i;while(i<end&&src[i]!=='\n')i++
comments.push({s,e:i,text:src.slice(s,i).trimEnd(),own:false});continue}
const pv=last()
if(c==='/'&&pv&&pv.t==='id'&&PATH_AFTER.has(pv.v)&&/\s/.test(src[i-1])){i=path(i);continue}
if(c==='"'){i=string(i);continue}
if((c>='0'&&c<='9')||(c>='٠'&&c<='٩')||(c==='.'&&/[0-9٠-٩]/.test(src[i+1]||'')&&!/[\p{L}\p{N}_)\]?.]/u.test(src[i-1]||''))){i=number(i);continue}
if(c==='؟'&&(src[i+1]==='؟'||src[i+1]==='.')){push('op',src[i+1]==='.'?'?.':'??',i,i+=2);continue}
if(c==='،'||c==='؟'){push('op',c==='،'?',':'?',i,++i);continue}
if(c==='#'){const m=/^#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\p{L}\p{N}_])/u.exec(src.slice(i,i+12))
if(m){push('color',m[0].toLowerCase(),i,i+m[0].length);i+=m[0].length;continue}
diag&&diag.err([i,i+1],'L003',{c});i++;continue}
const alien=ALIEN.find(([a])=>src.startsWith(a,i));if(alien){theirs(alien[0],alien[1],()=>push(alien[2],alien[1],i,i+alien[0].length));continue}
if(c==='!'&&src[i+1]!=='='){theirs('!','not',()=>push('id','not',i,i+1));continue}
if(c==='%'&&pv&&(pv.t==='id'||pv.t==='num'||pv.v===')')){theirs('%','mod',()=>push('id','mod',i,i+1));continue}
if(c==='/'&&src[i+1]==='/'&&/\s/.test(src[i-1]||' ')){theirs('//','--');while(i<end&&src[i]!=='\n')i++;continue}
if(c===';'){diag&&diag.err([i,i+1],'L008',{});i++;continue}
if(c==="'"||c==='`'){const z=src.indexOf(c,i+1),nl=src.indexOf('\n',i);if(z>0&&z<end&&(nl<0||z<nl)){diag&&diag.err([i,z+1],'L009',{c});push('str',[{text:src.slice(i+1,z),s:i+1,e:z}],i,z+1,{});i=z+1;continue}}
const cp=String.fromCodePoint(src.codePointAt(i))
if(ID0.test(cp)){let j=i
while(j<end){const q=String.fromCodePoint(src.codePointAt(j));if(!ID.test(q))break;j+=q.length}
const w=src.slice(i,j)
if(src[j]==='"'&&/^[a-z]{2,3}$/.test(w)){i=string(j,w,i);continue}
const v=Object.hasOwn(AR,w)?AR[w]:w
if(LATER.has(w))push('id',w,i,j,{kw:v});else push('id',v,i,j,v!==w?{raw:w}:null)
i=j;continue}
const op=OPS.find(o=>src.startsWith(o,i))
if(op){if('([{'.includes(op))depth++
if(')]}'.includes(op))depth=Math.max(0,depth-1)
push('op',op,i,i+op.length);i+=op.length;continue}
diag&&diag.err([i,i+cp.length],'L003',{c:cp});i+=cp.length}
if(!inline){if(last()&&last().t!=='nl'&&last().t!=='de')push('nl',null,end,end)
while(ind.length>1)push('de',ind.pop(),end,end)}
push('eof',null,end,end)
toks.comments=comments
return toks
function number(s){let j=s
while(/[0-9_٠-٩]/.test(src[j]||''))j++
if(src[j]==='.'&&/[0-9٠-٩]/.test(src[j+1]||'')){j++;while(/[0-9_٠-٩]/.test(src[j]||''))j++}
const v=Number(src.slice(s,j).replace(/_/g,'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660))
let u=''
const m=/^(%|[a-z]+)/.exec(src.slice(j,j+6))
if(m){if(UNITS.includes(m[1]))u=m[1]
else{diag&&diag.err([s,j+m[1].length],'L004',{unit:m[1],units:UNITS.join(' ')});push('num',v,s,j);return j+m[1].length}}
push('num',v,s,j+u.length,Number.isInteger(v)&&src.slice(s,j).includes('.')?{u,dec:1}:{u});return j+u.length}
function string(q,lang,s0=q){const triple=src.startsWith('"""',q),close=triple?'"""':'"'
let j=q+close.length,buf='',bs=j
const parts=[]
const flush=()=>{if(buf)parts.push({text:buf,s:bs,e:j});buf=''}
for(;;){if(j>=end||(!triple&&src[j]==='\n')){diag&&diag.err([s0,j],'L005',{});break}
if(src.startsWith(close,j)){flush();j+=close.length;break}
const c=src[j]
if(c==='\\'){const n=src[j+1]
const map={n:'\n',t:'\t','"':'"','\\':'\\','{':'{','}':'}'}
if(n==='u'&&src[j+2]==='{'){const z=src.indexOf('}',j);buf+=String.fromCodePoint(parseInt(src.slice(j+3,z),16)||0xfffd);j=z+1;continue}
if(map[n]===undefined)diag&&diag.err([j,j+2],'L006',{c:n})
buf+=map[n]??n;j+=2;continue}
if(c==='{'){flush()
const z=closeBrace(j+1)
if(z<0){diag&&diag.err([j,j+1],'L007',{});j=end;break}
parts.push({toks:lex(src,diag,j+1,z,true),s:j+1,e:z});j=z+1;bs=j;continue}
if(!buf)bs=j
if(c!=='\r')buf+=c
j++}
if(triple)dedent(parts)
push('str',parts,s0,j,{lang,triple});return j}
function closeBrace(j){let d=1
while(j<end){const c=src[j]
if(c==='"'){j++;while(j<end&&src[j]!=='"'){if(src[j]==='\\')j++;else if(src[j]==='{'){j=closeBrace(j+1);if(j<0)return-1}j++}}
else if(c==='{')d++
else if(c==='}'&&!--d)return j
else if(c==='\n')return-1
j++}
return-1}
function dedent(parts){const all=parts.map(p=>p.text??'\u0000').join('')
const lines=all.split('\n').slice(1).filter(l=>l.trim())
const n=lines.length?Math.min(...lines.map(l=>/^ */.exec(l)[0].length)):0
parts.forEach((p,k)=>{if(p.text===undefined)return
p.text=p.text.replace(new RegExp('\n {0,'+n+'}','g'),'\n')
if(k===0)p.text=p.text.replace(/^\s*\n/,'')
if(k===parts.length-1)p.text=p.text.replace(/\n[ ]*$/,'')})}
function path(s){const parts=[];let j=s,buf='',bs=s
while(j<end&&!/[\s(),]/.test(src[j])){if(src[j]==='{'){const z=closeBrace(j+1);if(z<0){diag&&diag.err([j,j+1],'L007',{});break}
if(buf)parts.push({text:buf,s:bs,e:j});buf=''
parts.push({toks:lex(src,diag,j+1,z,true),s:j+1,e:z});j=z+1;bs=j;continue}
buf+=src[j++]}
if(buf)parts.push({text:buf,s:bs,e:j})
push('path',parts,s,j);return j}}
return{lex}})();$m[8]=(()=>{const{bare}=$m[5]
const T=(h,x={})=>({h,need:0,opt:0,...x})
const TAGS={column:T('div'),row:T('div'),grid:T('div'),stack:T('div'),center:T('div'),box:T('div'),card:T('div'),spacer:T('div'),figure:T('figure'),menu:T('div',{need:1}),fields:T('fieldset',{need:1}),header:T('header'),footer:T('footer'),main:T('main'),nav:T('nav'),section:T('section'),aside:T('aside'),article:T('article'),h1:T('h1',{need:1}),h2:T('h2',{need:1}),h3:T('h3',{need:1}),h4:T('h4',{need:1}),text:T('p',{need:1}),span:T('span',{need:1}),small:T('small',{need:1}),strong:T('strong',{need:1}),em:T('em',{need:1}),quote:T('blockquote',{need:1}),code:T('code',{need:1}),pre:T('pre',{need:1}),badge:T('span',{need:1}),caption:T('figcaption',{need:1}),kbd:T('kbd',{need:1}),marked:T('mark',{need:1}),sub:T('sub',{need:1}),sup:T('sup',{need:1}),datetime:T('time',{need:1}),address:T('address',{opt:1}),link:T('a',{opt:1}),button:T('button',{opt:1}),divider:T('hr',{leaf:1}),image:T('img',{need:1,leaf:1}),video:T('video',{need:1,leaf:1}),audio:T('audio',{need:1,leaf:1}),icon:T('svg',{need:1,leaf:1}),embed:T('iframe',{need:1,leaf:1}),canvas:T('canvas',{need:2}),list:T('ul'),numbered:T('ol'),terms:T('dl'),term:T('dt',{need:1}),detail:T('dd',{opt:1}),thead:T('thead'),tfoot:T('tfoot'),item:T('li',{opt:1}),table:T('table'),tr:T('tr'),th:T('th',{opt:1}),td:T('td',{opt:1}),form:T('form'),field:T('input',{need:1,opt:1,leaf:1,input:1}),area:T('textarea',{need:1,opt:1,leaf:1,input:1}),check:T('input',{need:1,opt:1,leaf:1,input:1}),toggle:T('input',{need:1,opt:1,leaf:1,input:1}),choice:T('select',{need:1,opt:1,leaf:1,input:1}),slider:T('input',{need:1,opt:1,leaf:1,input:1}),pick:T('input',{need:1,opt:1,leaf:1,input:1}),dialog:T('dialog',{need:1,opt:1}),fold:T('details',{need:1}),progress:T('progress',{need:1,opt:1,leaf:1}),meter:T('meter',{need:1,leaf:1}),markdown:T('div',{need:1,leaf:1}),native:T('div',{need:1,leaf:1}),svg:T('svg',{svg:1}),g:T('g',{svg:1}),path:T('path',{svg:1,leaf:1}),circle:T('circle',{svg:1,leaf:1}),rect:T('rect',{svg:1,leaf:1}),line:T('line',{svg:1,leaf:1}),polyline:T('polyline',{svg:1,leaf:1}),polygon:T('polygon',{svg:1,leaf:1}),ellipse:T('ellipse',{svg:1,leaf:1}),label:T('text',{svg:1,need:1,leaf:1}),scene:T('div',{opt:1,film:1}),over:T('div',{film:1}),footage:T('div',{need:1,leaf:1,film:1}),captions:T('div',{opt:1,leaf:1,film:1}),voice:T('',{need:1,leaf:1,film:1}),sound:T('',{need:1,leaf:1,film:1}),title:T('',{need:1,leaf:1,meta:1}),description:T('',{need:1,leaf:1,meta:1})}
const MOTIONS=['fade','rise','drop','slide','pop','blur','flip','draw','float','pulse','spin','sway','marquee','blink','grow']
const kw=(...a)=>({kw:a})
const side={kw:['top','bottom','start','end','x','y'],opt:1}
const box=(p)=>(s,a,b)=>{const m={top:[p+'-block-start'],bottom:[p+'-block-end'],start:[p+'-inline-start'],end:[p+'-inline-end'],x:[p+'-inline'],y:[p+'-block']}
return s?{[m[s][0]]:a}:{[p]:b?`${a} ${b}`:a}}
const dim=(p)=>v=>typeof v==='object'?{...(v.lo?{['min-'+p]:v.lo}:{}),...(v.hi?{[p]:'100%',['max-'+p]:v.hi}:{})}:{[p]:v}
const image=a=>/^(repeating-)?(linear|radial|conic)-gradient\(|^url\(|^var\(--v\d+\) /.test(a||'')
const corner={top:['start-start','start-end'],bottom:['end-start','end-end'],start:['start-start','end-start'],end:['start-end','end-end']}
const CUT={circle:'circle(50%)',oval:'ellipse(50% 50%)',hexagon:'25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%',octagon:'30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%',diamond:'50% 0,100% 50%,50% 100%,0 50%',triangle:'50% 0,100% 100%,0 100%',star:'50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%',slant:'0 0,100% 0,100% 86%,0 100%',arch:'inset(0 round 50vmax 50vmax 0 0)'}
const CURSOR={hand:'pointer',grab:'grab',grabbing:'grabbing',text:'text',move:'move',cross:'crosshair',wait:'wait',no:'not-allowed',zoomin:'zoom-in',zoomout:'zoom-out',across:'ew-resize',updown:'ns-resize',hidden:'none',usual:'default'}
const tracks=a=>a.map(x=>x==='auto'?x:/^[\d.]+$/.test(x)?`minmax(0,${x}fr)`:x).join(' ')
const FL={start:'flex-start',end:'flex-end',center:'center',stretch:'stretch',baseline:'baseline'}
const soft=(dir,a)=>{const S=[[0,0],[.2,.1],[.4,.35],[.6,.65],[.8,.9],[1,1]],at=k=>k===0?'0%':k===1?a:`calc(${a}*${k})`;return`linear-gradient(${dir},${S.map(([k,o])=>`rgb(0 0 0/${o}) ${at(k)}`).join(',')},${S.reverse().map(([k,o])=>`rgb(0 0 0/${o}) ${k===0?'100%':`calc(100% - ${k===1?a:`${a}*${k}`})`}`).join(',')})`}
const EASE={hold:'step-end',spring:'cubic-bezier(.3,1.6,.5,1)',soft:'cubic-bezier(.2,.7,.2,1)',linear:'linear',sharp:'cubic-bezier(.7,0,.2,1)'}
const RANGE={enter:['view()','entry '],leave:['view()','exit '],cross:['view()','cover '],page:['scroll(root)',''],story:['--story','contain ']}
const none=a=>/^0[a-z%]*$/.test(a)
const PAT={dots:(s,t,c)=>[`radial-gradient(circle,${c} ${t},#0000 calc(${t} + .5px))`,`radial-gradient(circle,${c} ${t},#0000 calc(${t} + .5px))`],lines:(s,t,c)=>[`linear-gradient(${c} ${t},#0000 ${t})`],holes:(s,t,c)=>[`radial-gradient(circle,#0000 ${t},${c} calc(${t} + .5px))`],grid:(s,t,c)=>[`linear-gradient(${c} ${t},#0000 ${t})`,`linear-gradient(90deg,${c} ${t},#0000 ${t})`]}
const PROPS={gap:[['step','step?'],(a,b)=>({gap:b?`${a} ${b}`:a})],pad:[[side,'step','step?'],box('padding')],margin:[[side,'step','step?'],box('margin')],width:[['dim'],dim('inline-size')],height:[['dim'],dim('block-size')],tall:[[],()=>({'min-block-size':'100dvh'})],size:[['step'],a=>({'font-size':a})],weight:[['num'],a=>({'font-weight':a})],bold:[[],()=>({'font-weight':'700'})],italic:[[],()=>({'font-style':'italic'})],mono:[[],()=>({'font-family':'var(--f-mono)'})],display:[[],()=>({'font-family':'var(--f-display)'})],upper:[[],()=>({'text-transform':'uppercase'})],strike:[[],()=>({'text-decoration':'line-through'})],underline:[[],()=>({'text-decoration':'underline','text-underline-offset':'.2em'})],plain:[[],()=>({'text-decoration':'none',color:'inherit'})],nowrap:[[],()=>({'white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis','min-inline-size':'0'})],asis:[[],()=>({'white-space':'pre'})],prewrap:[[],()=>({'white-space':'pre-wrap','overflow-wrap':'anywhere'})],balance:[[],()=>({'text-wrap':'balance'})],track:[['em'],a=>({'letter-spacing':a})],lead:[['num'],a=>({'line-height':a})],align:[[kw('start','center','end','justify')],a=>({'text-align':a})],color:[['paint'],a=>image(a)?{background:a,'-webkit-background-clip':'text','background-clip':'text',color:'transparent'}:{color:a}],bg:[['paint',...Array(5).fill('paint?')],(...a)=>{a=a.filter(Boolean);return{background:a.map((x,i)=>i<a.length-1&&!image(x)?`linear-gradient(${x},${x})`:x).join(',')}}],mask:[['paint'],a=>({'-webkit-mask':a,mask:a})],border:[['step?','color?',{kw:['dashed','dotted'],opt:true}],(w,c,k)=>({border:`${w||'1px'} ${k||'solid'} ${c||'var(--c-line)'}`})],edge:[[kw('top','bottom','start','end'),'step?','color?'],(s,w,c)=>({['border-'+{top:'block-start',bottom:'block-end',start:'inline-start',end:'inline-end'}[s]]:`${w||'1px'} solid ${c||'var(--c-line)'}`})],radius:[[{kw:['top','bottom','start','end'],opt:1},'step','step?','step?','step?'],(s,a,...b)=>s?Object.fromEntries(corner[s].map(k=>[`border-${k}-radius`,a])):b.some(x=>x)?{'border-start-start-radius':a,'border-start-end-radius':b[0]||a,'border-end-end-radius':b[1]||a,'border-end-start-radius':b[2]||b[0]||a}:{'border-radius':a}],round:[[],()=>({'border-radius':'999px'})],shadow:[['level','step?','step?','step?','color?',{kw:['inset'],opt:1}],(x,y,b,s,c,i)=>y===undefined?{'box-shadow':['none','0 1px 2px rgb(0 0 0/.08)','0 4px 14px rgb(0 0 0/.10)','0 14px 40px rgb(0 0 0/.16)'][+x]||'none'}:{'@shadow':`${i?'inset ':''}${[x,y,b||'0',s||'0'].join(' ')} ${c||'rgb(0 0 0/.2)'}`}],textshadow:[['step','step','step?','color?'],(x,y,b,c)=>({'@textshadow':`${x} ${y} ${b||'0'} ${c||'rgb(0 0 0/.4)'}`})],outline:[['step?','color?','step?'],(w,c,o)=>({outline:`${w||'2px'} solid ${c||'var(--c-brand)'}`,...(o?{'outline-offset':o}:{})})],inputcolor:[['color'],a=>({'accent-color':a})],caret:[['color'],a=>({'caret-color':a})],cut:[[{kw:Object.keys(CUT),opt:1},'text?'],(k,t)=>{const v=k?CUT[k]:String(t||'').split(',').map(p=>p.trim().split(/\s+/).map(n=>/^[\d.]+$/.test(n)&&n!=='0'?n+'%':n).join(' ')).join(',');return{'clip-path':/^[a-z]+\(/.test(v)?v:`polygon(${v})`}}],opacity:[['num'],a=>({opacity:a})],blurred:[['step'],a=>({filter:`blur(${a})`})],...Object.fromEntries([['bright','brightness'],['contrast','contrast'],['saturate','saturate'],['gray','grayscale'],['invert','invert']].map(([k,f])=>[k,[['num'],a=>({'@filter':`${f}(${a})`})]])),hue:[['num'],a=>({'@filter':`hue-rotate(calc(${a}*1deg))`})],tint:[['color','color','num?'],null,'paint'],curve:[['num','num',...Array(15).fill('num?')],null,'paint'],blend:[[kw('add','screen','multiply','overlay','difference','lighten','darken','softlight','hardlight','exclude')],a=>({'mix-blend-mode':{add:'plus-lighter',softlight:'soft-light',hardlight:'hard-light',exclude:'exclusion'}[a]||a})],backdrop:[[kw('blur','bright','contrast','gray','saturate','hue','invert','shift','split'),'amount?'],(k,v)=>({'@backdrop':{blur:v=>`blur(${/^[\d.]+$/.test(v)?v*.25+'rem':v||'1rem'})`,bright:v=>`brightness(${v||1})`,contrast:v=>`contrast(${v||1})`,gray:v=>`grayscale(${v||1})`,saturate:v=>`saturate(${v||1})`,hue:v=>`hue-rotate(calc(${v||0}*1deg))`,invert:v=>`invert(${v||1})`}[k](v)})],feather:[['step','step?'],(a,b)=>{const m=[none(a)?'':soft('90deg',a),none(b||a)?'':soft('180deg',b||a)].filter(Boolean);return m.length?{mask:m.join(','),...(m[1]?{'mask-composite':'intersect'}:{})}:{}}],crop:[['step','step?','step?','step?'],(...a)=>({'clip-path':`inset(${a.filter(x=>x!==undefined).join(' ')})`})],turn:[['num','num','step?'],(x,y,p)=>({'@turn':`${/^0[a-z]*$/.test(p||'')?'':`perspective(${p||'1500px'}) `}rotateX(calc(${x}*1deg)) rotateY(calc(${y}*1deg))`})],skew:[['num'],a=>({'@turn':`skewX(calc(${a}*1deg))`})],pattern:[[kw('dots','lines','holes','grid'),'step','step?','color?'],(k,s,t,c)=>{const g=PAT[k](s,t||'1px',c||'currentColor');return{'background-image':g.join(','),'background-size':`${s} ${s}`,...(k==='dots'?{'background-position':`0 0,calc(${s}/2) calc(${s}/2)`}:{})}}],vignette:[['num','num?'],(a,b='.5')=>({'background-image':`radial-gradient(farthest-corner,${[0,.15,.3,.45,.6,.8,1].map(k=>`rgb(0 0 0/calc(${a}*${+(k**1.3).toFixed(3)})) calc((${b} + (1 - ${b})*${k})*100%)`).join(',')})`})],middle:[[],()=>({'align-items':'center'})],centered:[[],()=>({'align-items':'center','justify-content':'center','text-align':'center'})],items:[[kw('start','center','end','stretch','baseline')],a=>({'align-items':FL[a]})],between:[[],()=>({'justify-content':'space-between'})],push:[[kw('start','center','end')],a=>({'justify-content':FL[a]})],self:[[kw('start','center','end','stretch')],a=>({'align-self':FL[a]})],hcenter:[[],()=>({'margin-inline':'auto'})],tight:[[],()=>({'flex-wrap':'nowrap'})],order:[['num'],a=>({order:a})],grow:[['num?'],a=>({flex:`${a||1} 1 0%`,'min-inline-size':'0'})],fixed:[[],()=>({flex:'none'})],min:[['size'],a=>({'grid-template-columns':`repeat(auto-fit,minmax(min(100%,${a}),1fr))`})],columns:[['track',...Array(7).fill('track?')],(...a)=>{a=a.filter(x=>x);return{'grid-template-columns':a.length>1||!/^([\d.]+|var\(.*)$/.test(a[0])?tracks(a):`repeat(${a[0]},minmax(0,1fr))`}}],heights:[['track',...Array(7).fill('track?')],(...a)=>({'grid-template-rows':tracks(a.filter(x=>x))})],span:[['num','num?'],(a,b)=>({'grid-column':a==='100%'?'1/-1':`span ${a}`,...(b?{'grid-row':`span ${b}`}:{})})],cell:[['num','num?'],(a,b)=>({'grid-column-start':a,...(b?{'grid-row-start':b}:{})})],zones:[['text',...Array(7).fill('text?')],(...a)=>{a=a.filter(x=>x).map(s=>s.trim().split(/\s+/));return{'grid-template-areas':a.map(r=>`"${r.map(n=>n==='.'?n:'z-'+n).join(' ')}"`).join(' '),'@cols':`repeat(${a[0].length},minmax(0,1fr))`}}],zone:[['text'],a=>({'grid-area':'z-'+a.trim()})],subgrid:[['num'],a=>({display:'grid','grid-row':`span ${a}`,'grid-template-rows':'subgrid'})],ratio:[['num'],a=>({'aspect-ratio':a})],cover:[[],()=>({'object-fit':'cover','inline-size':'100%','block-size':'100%'})],contain:[[],()=>({'object-fit':'contain'})],sticky:[['step?'],a=>({position:'sticky','inset-block-start':a||'0','z-index':'10'})],pin:[[{kw:['screen'],opt:1},kw('top','bottom','start','end','cover'),{kw:['top','bottom','start','end'],opt:1},'step?'],(q,a,b,n)=>a==='cover'?{position:q?'fixed':'absolute',inset:'0'}:{position:q?'fixed':'absolute',...(q?{'z-index':'20'}:{}),[`inset-${{top:'block-start',bottom:'block-end',start:'inline-start',end:'inline-end'}[a]}`]:n||'0',...(b?{[`inset-${{top:'block-start',bottom:'block-end',start:'inline-start',end:'inline-end'}[b]}`]:n||'0'}:{})}],relative:[[],()=>({position:'relative'})],place:[['step','step'],(a,b)=>({position:'absolute',inset:`${b} auto auto ${a}`})],layer:[['num'],a=>({'z-index':a})],scroll:[[{kw:['x','y'],opt:1}],a=>({['overflow-'+(a||'y')]:'auto'})],clip:[[],()=>({'@clip':1})],isolate:[[],()=>({isolation:'isolate'})],snap:[[kw('x','y'),{kw:['start','center'],opt:1}],(a,b)=>({'scroll-snap-type':a+' mandatory','@kids':{'scroll-snap-align':b||'start'}})],bars:[[kw('none','thin','usual'),'color?'],(a,c)=>({'scrollbar-width':a==='usual'?'auto':a,...(c?{'scrollbar-color':c+' transparent'}:{})})],cursor:[[kw(...Object.keys(CURSOR))],a=>({cursor:CURSOR[a]})],through:[[],()=>({'pointer-events':'none'})],noselect:[[],()=>({'-webkit-user-select':'none','user-select':'none'})],resizable:[[],()=>({resize:'both',overflow:'auto'})],lines:[['num'],a=>({display:'-webkit-box','-webkit-line-clamp':a,'-webkit-box-orient':'vertical',overflow:'hidden'})],pretty:[[],()=>({'text-wrap':'pretty'})],tabular:[[],()=>({'font-variant-numeric':'tabular-nums'})],vertical:[[],()=>({'writing-mode':'vertical-rl'})],textcolumns:[['num','step?'],(a,g)=>({display:'block','column-count':a,'column-gap':g||'2rem','@kids':{'margin-block-end':'.75rem'}})],unbroken:[[],()=>({'break-inside':'avoid'})],textstroke:[['step','color?'],(a,c)=>({'-webkit-text-stroke':`${a} ${c||'currentColor'}`,'paint-order':'stroke fill'})],family:[['font'],a=>({'font-family':`var(--f-${a})`})],features:[['text'],a=>({'@features':a.trim().split(/\s+/).map(f=>`"${f}"`).join(',')})],axis:[['text','num'],(a,n)=>({'@axis':`"${a}" ${n}`})],say:[['quote'],a=>({content:a})],deep:[['step?'],a=>({perspective:a||'1200px'})],solid:[[],()=>({'transform-style':'preserve-3d'})],oneside:[[],()=>({'-webkit-backface-visibility':'hidden','backface-visibility':'hidden'})],depth:[['step'],a=>({'@turn':`translateZ(${a})`})],group:[[],null,'cls'],room:[[],()=>({'container-type':'inline-size'})],story:[[],()=>({'view-timeline-name':'--story'})],hide:[[],()=>({display:'none'})],rotate:[['num'],a=>({rotate:`${a}deg`}),'deg'],scale:[['num','num?'],(a,b)=>({scale:b?`${a} ${b}`:a})],shift:[['step','step?'],(a,b)=>({translate:`${a} ${b||'0'}`})],lift:[[],()=>({translate:'0 -3px'})],smooth:[['dur?',{kw:['spring','soft','linear','sharp'],opt:1}],(a,k)=>({transition:`all ${a||'200ms'} ${EASE[k||'soft']}`})],scrub:[['motion',{kw:['enter','leave','cross','page','story'],opt:1},'pct?','pct?'],(m,k,a,b)=>({'@scrub':[{m,k:k||'cross',a:a||'0%',b:b||'100%'}]})],bywords:[['dur?'],null],shared:[['name'],a=>({'view-transition-name':a})],enter:[['motion','dur?'],(m,d)=>({animation:`m-${m} ${d||'480ms'} cubic-bezier(.2,.7,.2,1) backwards`})],reveal:[['motion'],m=>({'@reveal':m})],loop:[['motion','dur?'],(m,d)=>({animation:`m-${m} ${d||'6s'} ${/spin|marquee/.test(m)?'linear':'ease-in-out'} infinite`})],play:[['motion','dur?'],(m,d)=>({animation:`m-${m} ${d||'480ms'} linear both`})],exit:[['motion','dur?'],null],until:[['dur'],a=>({'@until':a})],after:[['dur'],a=>({'animation-delay':a})],ease:[[kw('spring','soft','linear','sharp','hold','curve'),'num?','num?','num?','num?'],(a,...c)=>({'animation-timing-function':a==='curve'?`cubic-bezier(${c.map(x=>x??0).join(',')})`:EASE[a]})],stagger:[['dur'],a=>({'@stagger':a})],move:[[],null],follow:[[],null],fit:[['step'],()=>({'inline-size':'max-content','max-inline-size':'none','white-space':'nowrap'}),'fit'],dissolve:[['dur'],null,'film'],via:[[kw('push','blinds','blocks'),'dur',{kw:['up','down','left','right'],opt:true}],null,'film'],says:[['text'],null,'film'],early:[['dur'],null,'film'],duck:[['num'],null,'film'],zoom:[['num','num?'],null,'film'],aim:[['num','num'],null,'film'],speed:[['num'],null,'film'],volume:[['num'],null,'film'],mute:[[],null,'film'],words:[['text'],null,'film'],at:[['dur'],null,'film'],mark:[['color'],a=>({'--mark':a})],primary:[[],null,'cls'],quiet:[[],null,'cls'],danger:[[],null,'cls'],big:[[],null,'cls'],little:[[],null,'cls'],muted:[[],()=>({color:'var(--c-muted)'})],to:[['link'],null,'attr'],alt:[['text'],null,'attr'],hint:[['text'],null,'attr'],placeholder:[['text'],null,'attr'],id:[['text'],null,'attr'],name:[['text'],null,'attr'],spoken:[['text'],null,'attr'],disabled:[[],null,'attr'],required:[[],null,'attr'],autofocus:[[],null,'attr'],newtab:[[],null,'attr'],rows:[['num'],null,'attr'],from:[['any'],null,'attr'],within:[['any'],null,'attr'],hidelabel:[[],null,'attr'],controls:[[],null,'attr'],autoplay:[[],null,'attr'],poster:[['text'],null,'attr'],download:[['text'],null,'attr'],accept:[[kw('image','video','audio','any')],null,'attr'],live:[[],null,'attr'],ltr:[[],null,'attr'],rtl:[[],null,'attr'],decorative:[[],null,'attr'],eager:[[],null,'attr'],tip:[['text'],null,'attr','data-tip'],across:[['num'],null,'attr','colspan'],down:[['num'],null,'attr','rowspan'],suggest:[['any'],null,'attr'],dateonly:[[],null,'attr']}
const SVGPROPS={viewbox:[['text'],null,'svg','viewBox'],d:[['text'],null,'svg'],points:[['text'],null,'svg'],x:[['num'],null,'svg'],y:[['num'],null,'svg'],w:[['num'],null,'svg','width'],h:[['num'],null,'svg','height'],cx:[['num'],null,'svg'],cy:[['num'],null,'svg'],r:[['num'],null,'svg'],rx:[['num'],null,'svg'],ry:[['num'],null,'svg'],x1:[['num'],null,'svg'],y1:[['num'],null,'svg'],x2:[['num'],null,'svg'],y2:[['num'],null,'svg'],fill:[['color'],a=>({fill:a})],stroke:[['color'],a=>({stroke:a})],thick:[['num'],a=>({'stroke-width':a})],caps:[[],()=>({'stroke-linecap':'round','stroke-linejoin':'round'})],dash:[['text'],a=>({'stroke-dasharray':a}),'raw'],turn:[['num'],null,'svg'],anchor:[[kw('start','middle','end')],a=>({'text-anchor':a})]}
const both=s=>`:is(${s},:has(${s}))`
const WHEN={hover:{s:':hover',m:'@media(hover:hover)'},press:{s:':active'},focus:{s:':is(:focus-visible,:focus-within)'},phone:{m:'@media(max-width:40rem)'},wide:{m:'@media(min-width:64rem)'},dark:{dark:1},checked:{s:both(':checked')},disabled:{s:':disabled',i:both(':disabled')},invalid:{s:both(':user-invalid')},open:{s:':is([open],:has(>:popover-open))'},current:{s:'[aria-current=page]'},empty:{s:':empty'},first:{s:':first-child'},last:{s:':last-child'},odd:{s:':nth-child(odd)'},even:{s:':nth-child(even)'},not:{not:1},group:{group:1},above:{a:1,m:a=>`@media(min-width:${a})`},below:{a:1,m:a=>`@media(max-width:${a})`},room:{a:1,m:a=>`@container(min-width:${a})`},landscape:{m:'@media(orientation:landscape)'},touch:{m:'@media(hover:none)'},print:{m:'@media print'},still:{m:'@media(prefers-reduced-motion:reduce)'},rtl:{s:':dir(rtl)'},ltr:{s:':dir(ltr)'},behind:{p:'::before',d:{content:'""',position:'absolute','z-index':'-1','border-radius':'inherit'}},front:{p:'::after',d:{content:'""',position:'absolute','pointer-events':'none','border-radius':'inherit'}},letter:{p:'::first-letter'},marker:{p:'::marker'},placeholder:{p:'::placeholder'},selection:{p:'::selection'},backdrop:{p:'::backdrop'}}
const VARIANTS=new Set(Object.keys(WHEN))
const PAINTS=new Set(['linear','radial','conic','picture'])
const EVENTS={click:'click',submit:'submit',input:'input',change:'change',enter:'key',key:'key',hover:'pointerenter',leave:'pointerleave',focus:'focusin',blur:'focusout',start:'@start',stop:'@stop',drop:'drop',move:'pointermove',grab:'pointerdown',drag:'@drag',release:'@release',doubleclick:'dblclick',rightclick:'contextmenu',wheel:'wheel',scroll:'@scroll',seen:'@seen',unseen:'@unseen',resize:'@resize',draw:'@draw',finished:'ended'}
const GIVES={move:'point',grab:'point',drag:'point',release:'point',click:'point',doubleclick:'point',rightclick:'point',wheel:'turned',scroll:'scrolled',resize:'sized',draw:'pen'}
const COLORS=['brand','ink','paper','surface','muted','line','good','bad','warn','onbrand','white','black','clear','current']
const MOTION_NAMES=MOTIONS
const SOFT=new Set(`mask textshadow outline inputcolor caret cut order heights cell zones zone subgrid isolate snap bars cursor through noselect resizable lines pretty tabular vertical textcolumns unbroken textstroke family features axis say deep solid oneside depth group room story scrub bywords shared tip across down suggest dateonly checked invalid open current empty first last odd even above below landscape touch print still behind front letter marker placeholder selection backdrop`.split(' '))
const SOFTCALL=new Set('disabled rtl ltr figure menu fields caption kbd marked sub sup datetime address embed canvas numbered terms term detail thead tfoot meter polygon ellipse'.split(' '))
const propOf=(name,svg)=>(svg&&Object.hasOwn(SVGPROPS,name)&&!(svg===2&&name==='turn')?SVGPROPS[name]:Object.hasOwn(PROPS,name)?PROPS[name]:null)
bare(TAGS,PROPS,SVGPROPS,EVENTS,WHEN,GIVES)
return{TAGS,RANGE,PROPS,SVGPROPS,WHEN,VARIANTS,PAINTS,EVENTS,GIVES,COLORS,MOTION_NAMES,SOFT,SOFTCALL,propOf}})();$m[10]=(()=>{const RAW=`
L001|Tab used for indentation|Use two spaces per level. \`hariri format\` fixes this for you.|استخدمت Tab في بداية السطر|استخدم مسافتين لكل مستوى. الأمر \`hariri format\` يصلحها لك.
L002|This line starts with {n} spaces, and only {k} or {m} would fit here|Lines of one block start at the same place: two spaces for each level.|عدد المسافات في أول هالسطر {n}، والمكان ما يقبل إلا {k} أو {m}|أسطر الكتلة الوحدة تبدأ من نفس المكان: مسافتين لكل مستوى.
L003|"{c}" is not part of the language|Remove it, or put it inside quotes if it is text.|الرمز «{c}» مو من اللغة|احذفه، أو حطه بين علامتي تنصيص لو كان نص.
L004|Unknown unit "{unit}"|Known units: {units}|وحدة غير معروفة «{unit}»|الوحدات المتاحة: {units}
L005|This text is never closed|Add a closing quote ". For several lines use """ … """.|النص ما تقفل|أضف " في آخره. وللنص متعدد الأسطر استخدم """ … """.
L006|"\\{c}" is not a known escape|Known escapes: \\n \\t \\" \\\\ \\{ \\} \\u{…}|رمز الهروب «\\{c}» غير معروف|المتاح: \\n \\t \\" \\\\ \\{ \\} \\u{…}
L007|This "{" is never closed|Close it with "}", or write \\{ for a literal brace.|القوس «{» ما تقفل|اقفله بـ «}»، أو اكتب \\{ لو تبيه حرف عادي.
L008|";" is not needed|Delete it. The end of the line ends the statement.|ما نحتاج «;»|احذفها. نهاية السطر هي نهاية الجملة.
L009|Text goes between "double quotes"|Replace each {c} with "|النص ينكتب بين "علامتي تنصيص" مزدوجة|بدّل كل {c} بـ "
P001|Expected {want} but found {got}|Check the syntax just before this point.|كنت أتوقع {want} ولقيت {got}|راجع الكتابة قبل هالمكان مباشرة.
P002|Unexpected {got}|Each statement goes on its own line.|هنا شي زايد: {got}|كل جملة لها سطر لوحدها.
P003|Expected an indented block, found {got}|Put the contents on the next line, two spaces further in.|كنت أتوقع كتلة تحت هالسطر، ولقيت {got}|اكتب المحتوى في السطر اللي بعده، وادخل مسافتين.
P004|This line is indented but nothing above opens a block|Remove the spaces at the start.|السطر داخل بمسافة وما فيه شي فوقه يفتح كتلة|احذف المسافات من أول السطر.
P005|{got} cannot start a top-level declaration|Start with: app, theme, use, store, shape, kind, fn, view, page, layout, look, motion, film, api, every, seed, secret, test, let or var.|{got} ما يصلح بداية تعريف|ابدأ بوحدة من: app, theme, use, store, shape, kind, fn, view, page, layout, look, motion, film, api, every, seed, secret, test, let, var.
P006|"{word}" is not allowed here|Choose one of: {options}|«{word}» مو مسموحة هنا|اختر وحدة من: {options}
P007|Plain text is required here|Remove the {…} parts.|المطلوب هنا نص ثابت|احذف أجزاء {…}.
P008|"{word}" is an interface element and cannot appear inside an action|Move it to a page or view.|«{word}» عنصر واجهة وما ينكتب داخل أمر|انقله إلى page أو view.
P009|A page describes what is shown; it cannot assign directly|Put the assignment inside an event: button "…" -> x = 1|الصفحة توصف اللي ينعرض، وما تغيّر القيم مباشرة|حط التغيير داخل حدث: button "…" -> x = 1
P010|This is not something a page can show|Start the line with an element such as text, button or row.|هذا مو شي ينعرض في الصفحة|ابدأ السطر بعنصر مثل text أو button أو row.
P011|A block "if" does not use "then"|Write the condition, then the block on the next line. "then" is only for one-line values.|كتلة if ما تحتاج then|اكتب الشرط وبعده الكتلة في السطر اللي تحته. then للقيم في سطر واحد بس.
P012|This only works directly inside a page or view|Move it out of the action.|هذا يشتغل داخل page أو view مباشرة بس|طلّعه من الأمر.
P013|"if" must come right after the style it controls|Example: strike if done|كلمة if لازم تجي بعد الخاصية اللي تتحكم فيها|مثال: strike if done
P041|"{got}" does not go here in {prop}|The order is: {shape}. For more than one, write {prop} again.|«{got}» مو مكانها هنا في {prop}|الترتيب: {shape}. ولو تبي أكثر من وحدة، اكتب {prop} مرة ثانية.
P042|"{verb}" has to say for whom|For all visitors: {verb} everyone. For the owner of the row: {verb} when owner == me|«{verb}» لازم تقول لمين|لكل الزوار: {verb} everyone. ولصاحب الصف: {verb} when owner == me
P014|{tag} takes at most {max} value(s) here, then styles|A calculated value goes in brackets: (a ?? b). If this is a style, check its spelling.|{tag} يأخذ هنا {max} قيمة كحد أقصى وبعدها الخصائص|القيمة المحسوبة تنحط بين قوسين: (a ?? b). ولو هي تنسيق، تأكد من كتابته.
P015|{tag} cannot contain other elements|Put them next to it instead.|{tag} ما يحتوي عناصر داخله|حطها بجنبه.
P016|{prop} needs one of: {options} (found {got})|Example: {prop} {one}|{prop} تحتاج وحدة من: {options} (لقيت {got})|مثال: {prop} {one}
P017|{prop} needs a {kind} value after it|Example: gap 4, color brand, after 200ms|{prop} تحتاج قيمة بعدها ({kind})|مثال: gap 4 أو color brand أو after 200ms
P018|Comparisons cannot be chained|Write: a < b and b < c|ما تقدر تسلسل المقارنات|اكتب: a < b and b < c
P019|Give the fields in braces|Example: add {store} {title: "Milk"}|اكتب الحقول بين أقواس|مثال: add {store} {title: "Milk"}
P032|A block has no "{got}"|Delete it. The lines of a block go under this one, two spaces further in.|الكتلة ما لها «{got}»|احذفها. أسطر الكتلة تنكتب تحت هالسطر، داخلة مسافتين.
P033|"=" stores a value, it does not compare|Compare with "==".|«=» تحفظ قيمة، ما تقارن|المقارنة بـ «==».
P034|A choice between two values is written with if|For example: if n > 1 then "many" else "one"|الاختيار بين قيمتين ينكتب بـ if|مثال: if n > 1 then "كثير" else "واحد"
P035|The type comes right after the name, without ":"|For example: let count int = 1|النوع يجي بعد الاسم مباشرة بدون «:»|مثال: let count int = 1
P036|This "{word}" belongs to nothing|"else" goes right after the block of an "if" or a "for", and "catch" after the block of a "try", starting at the same place.|«{word}» هنا ما تتبع شي|else تجي بعد كتلة if أو for مباشرة، وcatch بعد كتلة try، ومن نفس المكان.
P020|Empty {} in text|Put a value inside, or write \\{\\} for literal braces.|القوسين {} فاضية داخل النص|حط قيمة داخلها، أو اكتب \\{\\} لو تبيها حروف.
P021|"{word}" is written "{use}" in Hariri|Replace it with {use}.|«{word}» في Hariri تنكتب «{use}»|بدّلها بـ {use}.
P022|Expected a value but found {got}|A value is text, a number, a name, a list […] or a record {…}.|كنت أتوقع قيمة ولقيت {got}|القيمة: نص، رقم، اسم، قائمة […] أو سجل {…}.
P023|"while" cannot be used to build a page|Use "for item in list".|ما تنفع while لبناء الصفحة|استخدم for item in list.
P024|"return" with a value is only for functions|Remove the value.|return مع قيمة للدوال بس|احذف القيمة.
P025|This is only available in tests|Put it inside: test "…"|هذا متاح داخل الاختبارات بس|حطه داخل: test "…"
P026|"together" may contain only "let" lines and calls|They all run at the same time, so none may depend on another.|together تحتوي أسطر let واستدعاءات بس|كلها تشتغل في نفس الوقت، فما يصير وحدة تعتمد على الثانية.
P027|"{word}" is only for loops|Use it inside "for" or "while".|«{word}» داخل الحلقات بس|استخدمها داخل for أو while.
P028|"slot" belongs in a view or layout|It marks where the caller's content goes.|slot مكانها view أو layout|تحدد وين ينحط المحتوى اللي يجي من برا.
P030|"{word}" is an action, and a page only describes what is shown|Put it inside an event, for example: button "Save" -> … or on start|«{word}» أمر، والصفحة توصف اللي ينعرض بس|حطه داخل حدث، مثل: button "حفظ" -> … أو on start
P031|{tag} needs a value|Write it after the name, for example: text "Hello" or field user.name "Name"|{tag} يحتاج قيمة|اكتبها بعد الاسم، مثل: text "أهلًا" أو field user.name "الاسم"
P037|"{name}" after "is" is a pattern, so it takes no value from here and gives none|To compare with a value write ==. To use what a case holds, write match. To skip it, write _.|«{name}» بعد is نمط، فما ياخذ قيمة ولا يعطي قيمة|للمقارنة بقيمة اكتب ==. ولو تبي اللي داخل الحالة استخدم match. ولو ما يهمك اكتب _.
P038|"{word}" is not needed|Delete it. Hariri waits by itself for what takes time, a record is written {{…}}, and other files can already use every name of a file.|«{word}» ما لها داعي|احذفها. Hariri تنتظر لحالها اللي ياخذ وقت، والسجل ينكتب {{…}}، والملفات الثانية تقدر تستخدم كل اسم في الملف أصلًا.
P039|An address is not an action|After "->" write: go /path. A link needs no "->": link "Name" to /path|العنوان مو فعل|بعد «->» اكتب: go /path. والرابط ما يحتاج «->»: link "الاسم" to /path
P040|"ease curve" takes four numbers, and nothing else does|Two points of the curve, the first and third from 0 to 1: ease curve .07 0 .12 1|«ease curve» تاخذ أربعة أرقام، وغيرها ما ياخذ أرقام|نقطتين على المنحنى، والأول والثالث من 0 إلى 1: ease curve .07 0 .12 1
P043|"{got}" in an address is plain text here, so nothing else would open this page|For a part that changes write {to}|«{got}» هنا نص ثابت في العنوان، والصفحة ما تفتح إلا عليه بالحرف|للجزء اللي يتغيّر اكتب {to}
P044|Hariri has no <tags>|Write the element by its name. What is inside it goes under it, two spaces further in: text "Hello" under column.|Hariri ما فيها <tags>|اكتب العنصر باسمه، واللي داخله تحته بعد مسافتين: text "أهلًا" تحت column.
P045|This is nested too deeply|Split it into steps, each with a name: let a = …|الكود متداخل أكثر من اللازم|قسّمه على خطوات، كل خطوة باسم: let a = …
P029|"saved" is only for a var at the top of the file|Move the var above the pages. Then it stays in the visitor's browser.|«saved» لمتغير في أعلى الملف بس|انقل المتغير فوق الصفحات، وبعدها يبقى محفوظ في متصفح الزائر.
N001|"{name}" is already defined here|Pick another name.|الاسم «{name}» معرّف من قبل|اختر اسم ثاني.
N002|There can be only one {what}|Merge the two declarations.|ما يصير أكثر من {what} واحد|ادمج التعريفين.
N003|{from} has no "{name}"|Check the name in that file.|الملف {from} ما فيه «{name}»|راجع الاسم في ذاك الملف.
N004|{on} has no field "{name}"|Check the spelling, or add the field to {on}.|{on} ما فيه حقل «{name}»|راجع الإملاء، أو أضف الحقل إلى {on}.
N005|{path} is written twice|Every page needs its own path, and under strict every api too.|المسار {path} مكتوب مرتين|كل صفحة لها مسارها، ومع strict كل api بعد.
N006|{kind} has no case "{name}"|Cases: {options}|{kind} ما فيه حالة «{name}»|الحالات: {options}
N007|No built-in icon called "{name}"|See the icon list in the reference, or use an image.|ما فيه أيقونة جاهزة باسم «{name}»|شوف قائمة الأيقونات في المرجع، أو استخدم صورة.
N008|No element or view called "{name}"|Define it with: view {name}|ما فيه عنصر أو view باسم «{name}»|عرّفه بـ: view {name}
N009|{on} has no parameter "{name}"|Check the parameter names.|{on} ما عنده معامل «{name}»|راجع أسماء المعاملات.
N010|No style or look called "{name}"|Define one with: look {name} = …|ما فيه خاصية أو look باسم «{name}»|عرّفها بـ: look {name} = …
N011|No motion called "{name}"|Define one with: motion {name}|ما فيه حركة باسم «{name}»|عرّفها بـ: motion {name}
N012|"{name}" means two things here: a field of {store}, and a variable outside|Rename the variable. Then "{name}" is clearly the field.|«{name}» هنا لها معنيين: حقل في {store}، ومتغير برا|غيّر اسم المتغير، عشان «{name}» تصير الحقل بوضوح.
N013|"{name}" is a {kind}, not a value|Use it in its own place.|«{name}» نوعها {kind}، مو قيمة|استخدمها في مكانها.
N014|"{name}" depends on itself|Break the loop.|«{name}» تعتمد على نفسها|اكسر الدائرة.
N015|"{name}" is a function|Call it with parentheses: {name}(…)|«{name}» دالة|نادِها بأقواس: {name}(…)
N016|"{name}" is not defined|Declare it with let or var, or check the spelling.|«{name}» غير معرّف|عرّفه بـ let أو var، أو راجع الإملاء.
N017|{type} has no "{name}"|Check the standard library reference.|{type} ما فيه «{name}»|شوف مرجع المكتبة القياسية.
N018|No store called "{name}"|Declare it with: store {name}|ما فيه مخزن باسم «{name}»|عرّفه بـ: store {name}
N020|"{name}" is a word of the language, so it cannot be a name|Pick another name.|«{name}» كلمة من اللغة، فما تصير اسم|اختر اسم ثاني.
N021|JavaScript gives every object a "{name}", so a field cannot have this name|Pick another name.|كل كائن في JavaScript فيه «{name}» جاهز، فما يصير اسم حقل|اختر اسم ثاني.
N019|No page answers {path}|Create the page, or fix the link. This would be a dead link for visitors.|ما فيه صفحة على {path}|سوّ الصفحة أو صلّح الرابط. الزائر بيلقاه رابط ميت.
T001|{name} takes {want} type(s), got {got}|Write them as {name}<…>|{name} يأخذ {want} نوع، وانت عطيته {got}|اكتبها كذا: {name}<…>
T002|No type called "{name}"|Types: text, num, int, money, flag, time, duration, email, url, password, image, file, list …, map …, or your own store, shape or kind.|ما فيه نوع باسم «{name}»|الأنواع: text, num, int, money, flag, time, duration, email, url, password, image, file, list …, map …، أو أي store أو shape أو kind عرّفته.
T003|A store cannot keep a {type}|Store plain data only.|المخزن ما يحفظ {type}|احفظ بيانات عادية بس.
T004|{name} promises {type} but some path returns nothing|Add a "return" at the end.|الدالة {name} تعد بـ {type}، وفيه مسار ما يرجّع شي|أضف return في آخرها.
T005|A path part cannot be a {type}|Use text, int or a kind.|جزء المسار ما يصير {type}|استخدم text أو int أو kind.
T006|Expected {want} but this is {got}|Change the value, or the declared type.|المطلوب {want} وهذا {got}|غيّر القيمة، أو النوع المعلن.
T007|This produces no value|Call it on its own line inside an action.|هذا ما يعطي قيمة|نادِه في سطر لوحده داخل أمر.
T008|After "else" the code must leave (return, fail or go)|Otherwise the name below would have no value.|بعد else لازم الكود يطلع (return أو fail أو go)|وإلا الاسم اللي تحت بيكون بدون قيمة.
T009|Only stored rows can be deleted, this is {got}|To remove from a list use list.remove(x).|الحذف لصفوف المخازن بس، وهذا {got}|عشان تشيل من قائمة استخدم list.remove(x).
T010|"{name}" was declared with let, so it never changes|Declare it with: var {name} = …|«{name}» معرّف بـ let، يعني ما يتغير|عرّفه بـ: var {name} = …
T011|"{name}" cannot be assigned|Only var names, their fields, and stored rows can change.|ما تقدر تغيّر «{name}»|اللي يتغير: متغيرات var وحقولها، وصفوف المخازن.
T012|"{name}" may be none, so .{field} may not exist|Use {name}?.{field}, or check first: if {name}|«{name}» ممكن يكون none، فـ .{field} ممكن ما يكون موجود|استخدم {name}?.{field}، أو تأكد أول: if {name}
T013|This pattern is {got} but the value is {want}|Match against values of the same type.|النمط {got} والقيمة {want}|طابق مع قيم من نفس النوع.
T014|{name} takes {want} value(s), got {got}|Check the parameters.|{name} يأخذ {want} قيمة، وانت عطيته {got}|راجع المعاملات.
T015|Not every case is handled: {miss}|Add the missing case(s), or a final _ => …|فيه حالات ناقصة: {miss}|أضفها، أو اكتب في الآخر _ => …
T016|{tag} edits {want}, but this is {got}|Pick the input that fits the type.|{tag} يعدّل {want}، وهذا {got}|اختر حقل يناسب النوع.
T017|choice needs the options|Example: choice city "City" from cities|choice تحتاج الخيارات|مثال: choice city "City" from cities
T018|native needs a call to a JavaScript function|Example: native drawMap(points)|native تحتاج استدعاء دالة JavaScript|مثال: native drawMap(points)
T019|A {type} cannot be shown as text|Show one of its fields, or join the list.|ما ينعرض {type} كنص|اعرض حقل منه، أو اجمع القائمة بـ join.
T020|{name} needs "{param}" ({type})|Add it, or give the parameter a default.|{name} تحتاج «{param}» ({type})|أضفه، أو عطه قيمة افتراضية.
T021|A condition must be yes or no, this is {type}|Compare it, for example: {src} > 0 or not {src}.empty|الشرط لازم يكون yes أو no، وهذا {type}|قارنه، مثلًا: {src} > 0 أو not {src}.empty
T022|"{src}" may be none, but {want} is required|Give a fallback: {src} ?? … or check first: if {src}|«{src}» ممكن يكون none، والمطلوب {want}|عطه بديل: {src} ?? … أو تأكد أول: if {src}
T023|{v} is outside the allowed range {lo}..{hi} {unit}|The type declares this limit.|القيمة {v} برا المدى المسموح {lo}..{hi} {unit}|النوع نفسه محدد هالمدى.
T024|These two do not fit together: {a} and {b}|Both sides must have the same type.|هذولي ما يجتمعون: {a} و{b}|لازم الطرفين من نفس النوع.
T025|{type} has no [ ]|Only lists and maps can be indexed.|{type} ما يقبل [ ]|القوائم وmap بس.
T026|A list range needs both ends|Example: 1..10|المدى يحتاج بداية ونهاية|مثال: 1..10
T027|The type of "{src}" is not known yet|Add a type to the parameter.|نوع «{src}» ما ينعرف لحد الآن|اكتب نوع المعامل.
T028|{name} needs values: {name}{sig}|Call it with parentheses.|{name} تحتاج قيم: {name}{sig}|نادِها بأقواس.
T029|{name} needs numbers, this is a list of {type}|Say which field: .{name}(.price)|{name} تحتاج أرقام، وهذي قائمة {type}|حدد الحقل: .{name}(.price)
T030|Text and {b} cannot be added with +|Put the value inside the text: "… {{src}}"|ما ينجمع نص مع قيمة ثانية بـ +|حط القيمة داخل النص: "… {{src}}"
T031|{a} {op} {b} has no meaning|Check the units on both sides.|العملية {a} {op} {b} ما لها معنى|راجع نوع الطرفين.
T032|{a} and {b} can never be equal or ordered|One of the sides is probably wrong.|ما تنقارن {a} مع {b}|الغالب إن واحد من الطرفين غلط.
T033|Division by zero|The result does not exist.|قسمة على صفر|ما لها ناتج.
T034|A list cannot be ordered by {type}|Order by text, a number, time or yes/no.|ما ينرتب حسب {type}|رتّب حسب نص أو رقم أو وقت أو yes/no.
T035|add {store} is missing: {miss}|These fields have no default and are not optional.|add {store} ناقصها: {miss}|هالحقول ما لها قيمة افتراضية ومو اختيارية.
T036|"{name}" calls itself, so its result type must be written|Example: fn {name}(…) int|الدالة «{name}» تنادي نفسها، فلازم تكتب نوع ناتجها|مثال: fn {name}(…) int
T039|A small function always gets every value, so "{name}" cannot have a default|Take the default out, or write a full fn.|الدالة الصغيرة توصلها كل القيم دايمًا، فما يصير لـ «{name}» قيمة افتراضية|شيل القيمة الافتراضية، أو اكتب fn كاملة.
T040|"unique" compares one value with another, and {type} has no fixed order|Keep the part that must not repeat in a field of its own, and make that one unique.|«unique» تقارن قيمة بقيمة، و{type} ما له ترتيب ثابت|حط الجزء اللي ما يتكرر في حقل لحاله، وخلّه هو unique.
T041|"..." cannot copy {got} here: its fields are not known while compiling, so all of them would be lost|Give it a shape first: j.as(Shape), or write the fields one by one: title: …|«...» ما تنسخ {got} هنا: حقوله ما تنعرف وقت الترجمة، فكانت بتضيع كلها|عطه shape أول: j.as(Shape)، أو اكتب الحقول وحدة وحدة: title: …
T038|{name} contains itself with a bigger type every time, so it never ends|Inside {name}, use it with the same types it was given.|{name} يحتوي نفسه بنوع أكبر كل مرة، فما له نهاية|داخل {name} استخدمه بنفس الأنواع اللي انعطت له.
T037|"{src}" is {type}, it cannot be called|Remove the parentheses.|«{src}» نوعه {type}، وما ينادى|احذف الأقواس.
S001|A secret would reach {what}|Secrets stay on the server. Send a result instead of the secret itself, for example hash(…) or same(…).|سر بيوصل إلى {what}|الأسرار تبقى على الخادم. أرسل نتيجة بدل السر نفسه، مثل hash(…) أو same(…).
S002|This needs a browser, but the code runs on the server|Return a value, and act on it from the page.|هذا يحتاج متصفح، والكود يشتغل على الخادم|رجّع قيمة، وتصرف فيها من الصفحة.
S003|Nobody is allowed to {verb} {store}|Add a rule to the store, for example: {verb} {rule}|ما فيه أحد مسموح له {verb} على {store}|أضف قاعدة في المخزن، مثل: {verb} {rule}
S004|{store} has "login by" but no password field|Add: password password|{store} فيه login by وما فيه حقل كلمة سر|أضف: password password
S005|"{name}" is a secret; pages run in the browser|A page cannot ask about it either, for example in if or where. Use it inside a server function and call that function.|«{name}» سر، والصفحات تشتغل في المتصفح|والصفحة ما تسأل عنه بعد، مثل if أو where. استخدمه داخل دالة خادم ونادِ الدالة.
S006|"{name}" lives in each visitor's browser; the server cannot see it|Pass it as a parameter.|«{name}» موجود في متصفح كل زائر، والخادم ما يشوفه|مرره كمعامل.
S007|There are no accounts in this app yet|Add "login by email" to the store that holds your users.|ما فيه حسابات في هالتطبيق|أضف login by email إلى مخزن المستخدمين.
S008|"{name}" works on the server only|Put it inside a function and call the function from here.|«{name}» يشتغل على الخادم بس|حطه داخل دالة ونادِ الدالة من هنا.
S009|Calls to other services go through the server|Put http inside a function: fn load() = http.get(…)|الاتصال بالخدمات الخارجية يمر على الخادم|حط http داخل دالة: fn load() = http.get(…)
S010|"{field}" is protected, a sign-up form cannot set it|Leave it out so the default is used. Change it later from an allowed account.|الحقل «{field}» محمي، ونموذج التسجيل ما يحدده|احذفه عشان تنطبق القيمة الافتراضية، وغيّره بعدين من حساب مسموح له.
S011|"{fn}" needs the server and the browser at once|Split it in two: one for the data, one for the page.|الدالة «{fn}» تحتاج الخادم والمتصفح مع بعض|قسمها ثنتين: وحدة للبيانات ووحدة للصفحة.
S012|"{name}" ignores the store rules, so it must say who may call it|Example: trusted fn {name}(…) needs me|الدالة «{name}» تتخطى قواعد المخازن، فلازم تحدد مين يناديها|مثال: trusted fn {name}(…) needs me
S013|"{name}" takes a value of any kind, so a secret could leak through it|Say that it takes a secret: {name} secret text|«{name}» يقبل أي نوع، فممكن يتسرب السر عن طريقه|صرّح إنه يستقبل سر: {name} secret text
S015|"{path}" looks like settings or keys, and include would copy it into the app|Keep keys in environment variables and read them with: secret NAME|«{path}» شكله ملف إعدادات أو مفاتيح، وinclude ينسخه داخل التطبيق|خلّ المفاتيح في متغيرات البيئة واقراها بـ: secret NAME
S014|"{name}" is set once, when the app starts, and is the same for everyone|Data, the visitor and the network change. Put this in a function: fn {name}() = …|«{name}» ينحسب مرة وحدة وقت التشغيل، وهو نفسه للكل|البيانات والزائر والشبكة تتغير. حطها في دالة: fn {name}() = …
S018|The default of "{name}" has to be a plain value|A default of {on} is filled in on the server and in the browser. Pass the value where you write {on}(…)|القيمة الافتراضية لـ «{name}» لازم تكون قيمة جاهزة|القيم الافتراضية في {on} تنكتب في الخادم وفي المتصفح. مرر القيمة مكان ما تكتب {on}(…)
S019|This waits for something outside the app, and a {what} has to answer at once|Get the answer before, and keep it with let or in the store.|هذا ينتظر شي من خارج التطبيق، و{what} لازم تجاوب فورًا|جيب الجواب قبل، واحفظه بـ let أو في المخزن.
S020|This changes data, and a rule only answers yes or no|A rule runs on every read. Make the change in the function that needs it.|هذا يغيّر البيانات، والقاعدة تجاوب بنعم أو لا بس|القاعدة تشتغل مع كل قراءة. خلّ التغيير في الدالة اللي تحتاجه.
S021|"needs" on a page is asked before any data arrives, and this needs data|Use what is known already, like me and the address. For a row, ask inside the page: let x = Post(id) else go /|شرط الصفحة needs ينسأل قبل ما توصل البيانات، وهذا يحتاج بيانات|استخدم المعروف من قبل، مثل me والعنوان. ولو تسأل عن صف، اسأل داخل الصفحة: let x = Post(id) else go /
S022|"{name}" is a shared style, and this needs data|Read the value in the page or the view, and choose the style there.|«{name}» شكل مشترك، وهذا يحتاج بيانات|اقرأ القيمة في الصفحة أو الـ view، واختر الشكل هناك.
S023|A GET address only reads, and this one changes something|Browsers, search engines and link previews open GET addresses on their own. Use api POST for a change.|عنوان GET يقرأ بس، وهذا يغيّر شي|المتصفحات ومحركات البحث ومعاينات الروابط تفتح عناوين GET لحالها. استخدم api POST للتغيير.
S017|"{name}" of {store} has its own read rule, and that rule is lost when the row is used as {type}|Take the row itself, or write out the fields you need, for example: {name}: row.{name} ?? ""|«{name}» في {store} له قاعدة قراءة لحاله، والقاعدة تضيع لو انستخدم الصف كـ {type}|استقبل الصف نفسه، أو اكتب الحقول اللي تحتاجها، مثل: {name}: row.{name} ?? ""
S016|"{name}" changes data, and a page is drawn again and again|Call it from an event, for example: on start, or button "Save" -> …|«{name}» يغيّر البيانات، والصفحة تنرسم مرات كثيرة|نادها من حدث، مثل: on start أو button "حفظ" -> …
S025|Anyone can reach this without signing in: {what}|Close it (a rule such as: when me, or: needs me), or write it in the list under strict: everyone {what}|هذا يوصل له أي أحد بدون دخول: {what}|اقفله (بقاعدة مثل when me أو needs me)، أو اكتبه في القائمة تحت strict: everyone {what}
S026|The audit log is only read, and only by people who are signed in|The app writes it by itself, and nobody can add to it, change it or delete from it. Say who may read it: read when me.role == admin|سجل التدقيق ينقرا بس، وللي مسجل دخوله بس|التطبيق يكتبه لحاله، وما أحد يضيف فيه ولا يغيّره ولا يحذف منه. حدد مين يقراه: read when me.role == admin
S027|JavaScript is outside the checks of the language, and strict does not list {what}|Read the file, then write it under strict: js "{what}"|كود JavaScript برا فحوص اللغة، و{what} مو في قائمة strict|اقرا الملف، وبعدها اكتبه تحت strict: js "{what}"
S028|strict does not list {at}|If the app has to use that site, write it under strict: {kind} "{at}"|الموقع {at} مو في قائمة strict|لو التطبيق يحتاجه فعلًا، اكتبه تحت strict: {kind} "{at}"
S029|Under strict a password is 12 letters or more|Write password alone, or a longer limit: password 14..100|كلمة السر مع strict ما تقل عن 12 حرف|اكتب password لحالها، أو حد أطول: password 14..100
S030|"{what}" is listed under strict, and the program has no use for it|Delete it. The list says exactly what is open, no more and no less.|«{what}» مكتوبة تحت strict والبرنامج ما يحتاجها|احذفها. القائمة تقول المفتوح بالضبط، بدون زيادة ولا نقص.
S031|This address is put together while the app runs, so strict needs to know where it may go|Write the sites under strict, and the server refuses all others: http "https://api.example.com"|هذا العنوان يتركب والتطبيق شغّال، فلازم strict يعرف وين مسموح له يروح|اكتب المواقع تحت strict، والخادم يرفض غيرها: http "https://api.example.com"
S032|{name} holds a file, and under strict json does not turn into a file|Nobody checked whose file it is. Take the file by itself, with its own type: fn keep(photo image)|{name} فيه ملف، ومع strict ما يصير json ملف|ما أحد تأكد الملف لمين. خذ الملف لحاله وبنوعه: fn keep(photo image)
S033|"{name}" works in the browser only, and a page is first drawn on the server|Call it from an event and keep the result in a var, for example: on start, or button "Show" -> …|«{name}» يشتغل في المتصفح بس، والصفحة أول رسمة لها في الخادم|نادها من حدث واحفظ الناتج في var، مثل: on start أو button "اعرض" -> …
S034|signup names every field, so that a visitor cannot send one more, such as a role|Write them one by one: signup({email: email, password: password})|signup تسمي كل حقل، عشان ما يرسل الزائر حقل زيادة، مثل الدور|اكتبها وحدة وحدة: signup({email: email, password: password})
S035|needs asks about {name}, and the value {name} takes when it is left out reaches outside the function|Nobody has been let in yet at that point. Give {name} a type with ? and no value, and work it out in the body: let v = {name} ?? …|needs يسأل عن {name}، وقيمة {name} الافتراضية تلمس شي برا الدالة|وقتها ما نعرف مين اللي يسأل. خل نوع {name} فيه ? وبدون قيمة، واحسبها داخل الدالة: let v = {name} ?? …
S036|What is inside this {name} is not known here, and under strict it could be a file|Write its type where the json is read, for example: let p {name}<int>? = j.as({name})|اللي داخل {name} ما ينعرف نوعه هنا، ومع strict ممكن يكون ملف|اكتب نوعه في المكان اللي ينقرا فيه json، مثل: let p {name}<int>? = j.as({name})
S024|A film shows the same thing every time, and this can change|"{name}" cannot read stores, the visitor, the network, the time or a random number. Give it the value as an input: film {name}(price num = 5)|الفيلم يطلع نفسه كل مرة، وهذا ممكن يتغير|«{name}» ما يقرأ المخازن ولا الزائر ولا الشبكة ولا الوقت ولا رقم عشوائي. عطه القيمة كمدخل: film {name}(price num = 5)
F001|"{tag}" only works inside a film|Start one with: film name|«{tag}» ما تشتغل إلا داخل فيلم|ابدأ واحد بـ: film name
F002|"{what}" does nothing in a film|A film has no visitor to click or scroll, and its time is exact. Move things with enter, exit, play, after, until and clock.|«{what}» ما لها شغل في الفيلم|الفيلم ما فيه زائر يضغط أو يمرر، ووقته محسوب. حرّك الأشياء بـ enter وexit وplay وafter وuntil وclock.
F003|"{what}" cannot be here|It belongs directly in: {where}|«{what}» مكانها مو هنا|مكانها مباشرة داخل: {where}
F004|No file "{path}" in the project|Write the path from the project folder, for example "footage/talk.mp4".|ما فيه ملف «{path}» في المشروع|اكتب المسار من مجلد المشروع، مثل "footage/talk.mp4".
F005|This scene has no length|Write it after the name: scene 3s. Or write from and to on its footage.|المشهد ما له مدة|اكتبها بعد الاسم: scene 3s. أو اكتب from وto على اللقطة اللي داخله.
F006|The cut at {at} falls inside the word "{word}"|The word runs from {start} to {end}. Cut before or after it.|القص عند {at} يقع في نص كلمة «{word}»|الكلمة من {start} إلى {end}. قص قبلها أو بعدها.
F007|"{path}" is not a list of word times|It is JSON: [{{"word": "hi", "start": 0.2, "end": 0.5}}] in seconds, or what Whisper writes.|«{path}» مو قائمة بتوقيت الكلمات|الملف JSON: [{{"word": "هلا", "start": 0.2, "end": 0.5}}] بالثواني، أو ناتج Whisper كما هو.
F008|This part ends before it starts|"to" has to come after "from".|الجزء ينتهي قبل ما يبدأ|«to» لازم تكون بعد «from».
F009|This number does not fit|{want}|الرقم ما يصلح هنا|{want}
F010|A film cannot take {type} as an input|Inputs are plain values: text, int, num, flag, duration, color, and lists or records of them.|الفيلم ما ياخذ {type} كمدخل|المدخلات قيم بسيطة: text وint وnum وflag وduration وcolor، وقوائم أو سجلات منها.
F011|The film "{name}" has no scene|Add one: scene 3s|الفيلم «{name}» ما فيه ولا مشهد|أضف واحد: scene 3s
F012|"{name}" does not belong to {tag}|It takes: {list}|«{name}» ما تنكتب مع {tag}|اللي ينكتب معها: {list}
F013|"{name}" cannot depend on an "if"|Put the whole scene inside the if.|«{name}» ما تعتمد على if|حط المشهد كامل داخل if.
F014|"{what}" counts from the start of the scene, but this part appears later|Leave the "if" out and write "after 2s" on the element.|«{what}» تنحسب من بداية المشهد، وهذا الجزء يظهر بعدها|شيل الـ if واكتب "after 2s" على العنصر.
F015|"{name}" changes how "{file}" looks, and this project keeps it as filmed|Remove it here, or take the file out of "keepLook" in hariri.json.|«{name}» تغيّر شكل «{file}»، وهذا المشروع يبقيها مثل ما انصورت|احذفها من هنا، أو شيل الملف من «keepLook» في hariri.json.
F016|The path of the word times has to be fixed|Write it in quotes: words "footage/talk.json"|مسار توقيت الكلمات لازم يكون ثابت|اكتبه بين علامات تنصيص: words "footage/talk.json"
F017|{tag} needs a file|Write its path after the name: {tag} "{file}"|{tag} يحتاج ملف|اكتب مساره بعد الاسم: {tag} "{file}"
F018|A page has no frames, so "{n}f" means nothing here|Write the time: 200ms. "f" counts frames inside a film.|الصفحة ما فيها فريمات، فـ«{n}f» ما لها معنى هنا|اكتب الوقت: 200ms. و«f» تعد الفريمات داخل الفيلم.
F019|"{name}" takes values written as they are|Write {want}. A calculated value does not work here.|«{name}» تاخذ قيم مكتوبة صريحة|اكتب {want}. القيمة المحسوبة ما تشتغل هنا.
F020|"says" needs the voice and its word times|Add to the film: voice "sound/voice.wav" words "sound/words.json"|«says» تحتاج الصوت وتوقيت كلماته|أضف للفيلم: voice "sound/voice.wav" words "sound/words.json"
F021|The voice does not say "{word}" here|From this point it says: {got}. Write the words the way the word times file has them, in the same order.|الصوت ما يقول «{word}» هنا|من هالنقطة يقول: {got}. اكتب الكلام مثل ما هو في ملف التوقيت وبنفس الترتيب.
F022|These words are in no scene: {text}|Add them to the "says" of the scene that shows them.|هذا الكلام مو مكتوب في ولا مشهد: {text}|أضفه إلى «says» في المشهد اللي ينقال فيه.
F023|This scene is between two scenes that follow the voice, so it needs a length|Write it: scene 1s, or write what is said in it: scene says "..."|هذا المشهد بين مشهدين يتبعون الصوت، فيحتاج طول|اكتبه: scene 1s، أو اكتب وش ينقال فيه: scene says "..."
F024|No time is left for this scene|The scenes after it start before it does. Shorten them, or their "early".|ما بقى وقت لهذا المشهد|المشاهد اللي بعده تبدأ قبله. قصّرها، أو قصّر «early» حقها.
F025|"{name}" reads the words of a scene that follows the voice|Write what is said in the scene: scene says "..."|«{name}» تقرأ كلمات مشهد يتبع الصوت|اكتب وش ينقال في المشهد: scene says "..."
F026|"{text}" is not said in this scene|It says: {got}|«{text}» ما تنقال في هذا المشهد|اللي ينقال فيه: {got}
F027|"ending" counts back from the end of a scene, and there is no scene with a known length here|Write it straight inside a scene: after ending(4f). To use it in a view, send it as a value|«ending» تحسب من نهاية المشهد، وما فيه هنا مشهد طوله معروف|اكتبها داخل المشهد مباشرة: after ending(4f). ولو تحتاجها في view مررها كقيمة
N022|No theme called "{name}"|Define one with: theme {name}|ما فيه هوية باسم «{name}»|عرّفها بـ: theme {name}
N023|The main theme has no colour "{name}"|Add it to "theme" first. "{theme}" can only change what is there.|الهوية الأساسية ما فيها لون «{name}»|أضفه في theme أول. «{theme}» تبدّل الموجود بس.
A001|{tag} has no label|Screen readers need one: {tag} value "Label". Or add: spoken "Label"|{tag} بدون وصف|قارئ الشاشة يحتاجه: {tag} value "الوصف". أو أضف: spoken "الوصف"
A002|image has no description|Add alt "what it shows", or decorative if it carries no meaning.|الصورة بدون وصف|أضف alt "وش فيها"، أو decorative لو ما لها معنى.
A003|{tag} has no readable name|Add text, or spoken "…" for an icon-only {tag}.|{tag} بدون اسم مقروء|أضف نص، أو spoken "…" لو فيه أيقونة بس.
A004|link goes nowhere|Add: to /path|الرابط ما يودي لمكان|أضف: to /path
A005|Heading {got} skips a level|Use {want} here, and size to change how it looks.|العنوان {got} نط مستوى|استخدم {want}، وغيّر الشكل بـ size.
A006|Hard to read: contrast is {ratio}, it needs {need}|{fg} on {bg} in {mode} mode. Change one of them, or name the colour in theme with a version for each mode: accent #a04000 dark #ffb27a|صعب القراءة: التباين {ratio} والمطلوب {need}|{fg} فوق {bg} في الوضع {mode}. غيّر واحد منهم، أو سمّ اللون في theme بنسختين: accent #a04000 dark #ffb27a
I001|This text has languages but the app declares none|Add to app: languages {langs}|النص له لغات والتطبيق ما حدد لغات|أضف في app: languages {langs}
I002|Missing translation: {miss}|Every text must cover all the app's languages.|ترجمة ناقصة: {miss}|كل نص لازم يغطي لغات التطبيق.
I003|"{lang}" is not one of the app's languages ({langs})|Add it to "languages", or remove this text.|«{lang}» مو من لغات التطبيق ({langs})|أضفها في languages، أو احذف النص.
M001|Cannot find "{path}"|Paths start with ./ and packages are added with: hariri add|ما لقيت «{path}»|المسارات تبدأ بـ ./ والحزم تنضاف بـ: hariri add
M003|"{path}" is outside the project folder|Move it inside the project, or name its folder in hariri.json: "include": ["../shared"]|«{path}» خارج مجلد المشروع|انقله داخل المشروع، أو اكتب مجلده في hariri.json: "include": ["../shared"]
M002|include needs a fixed path|Write it in quotes, for example include("./about.md"). Only {{lang}} may change, for one file a language.|include يحتاج مسار ثابت|اكتبه بين علامتين، مثل include("./about.md"). المتغير الوحيد المسموح {{lang}}، وله ملف لكل لغة.
Q001|A store cannot be read inside a small function|Read it first with "let", or use "for". Otherwise it would ask the server once per item.|ما ينقرأ المخزن داخل دالة صغيرة|اقرأه أول بـ let، أو استخدم for. وإلا بيسأل الخادم مرة لكل عنصر.
Q002|{name} has to wait, and small functions cannot wait|Use a "for" loop.|{name} يحتاج انتظار، والدوال الصغيرة ما تنتظر|استخدم حلقة for.
X001|This example is wrong: got {got}|Either the function or the example has a mistake.|المثال غلط: الناتج {got}|الخطأ في الدالة أو في المثال نفسه.
X003|The compiler failed on this line: {why}|This is a bug in Hariri, not in your program. Try writing the line another way, and report it with the code that caused it.|المترجم تعطل عند هالسطر: {why}|هذا عيب في Hariri نفسها، مو في برنامجك. جرّب تكتب السطر بطريقة ثانية، وبلّغ عنه مع الكود اللي سببه.
X002|This example cannot run while compiling: {why}|Examples use pure functions only.|ما يقدر المثال يشتغل وقت الترجمة: {why}|الأمثلة للدوال النقية بس.
P046|{name} needs at least two colours|For example: bg {name}(brand, paper). One colour alone is: bg brand|{name} يحتاج لونين على الأقل|مثال: bg {name}(brand, paper). ولون واحد: bg brand
P047|{prop} takes one plain colour|Gradients and pictures go in bg, color and mask.|{prop} ياخذ لون واحد|التدرجات والصور مكانها bg وcolor وmask.
P048|{prop} needs a value written out here|It goes into the stylesheet when the program is built. For example: {want}|{prop} يحتاج قيمة مكتوبة هنا|تدخل ملف الأنماط وقت البناء. مثال: {want}
P049|These zones do not make a grid|Every line has the same number of names, and each name covers one rectangle. A dot is an empty cell.|هالأماكن ما تكوّن شبكة|كل سطر فيه نفس عدد الأسماء، وكل اسم يغطي مستطيل واحد. والنقطة خانة فاضية.
P050|say only works in a layer|Write it inside behind(…), front(…) or marker(…): front(say "New")|say ما تشتغل إلا في طبقة|اكتبها داخل behind(…) أو front(…) أو marker(…): front(say "جديد")
P051|{name}(…) does not work here|group and not hold a state: group(hover(color brand)), not(first(edge top)). behind, front and other parts come last: hover(front(opacity 1)).|{name}(…) ما تشتغل هنا|group وnot داخلهم حالة: group(hover(color brand)) وnot(first(edge top)). وbehind وfront وباقي الأجزاء تجي آخر شي: hover(front(opacity 1)).
P052|{name} cannot change with {state}(…)|It is part of the element, not of its style. Use a condition: {name} if …|{name} ما تتغير بـ {state}(…)|هي من العنصر نفسه، مو من شكله. استخدم شرط: {name} if …
P053|reveal and scrub both follow the scroll|Keep one of them.|reveal وscrub الاثنين يمشون مع التمرير|خل واحد منهم.
P054|A condition does not go inside {state}(…)|Put it after the bracket: {state}(…) if …|الشرط ما ينحط داخل {state}(…)|حطه بعد القوس: {state}(…) if …
P055|tween goes in a let of a page or a view|let shown = tween(total, 600ms)|مكان tween في let داخل صفحة أو view|let shown = tween(total, 600ms)
P056|This address has to start with a fixed https site|The browser only opens frames from sites the program names: embed "https://www.youtube-nocookie.com/embed/{{id}}"|العنوان لازم يبدأ بموقع https ثابت|المتصفح ما يفتح إلا المواقع المكتوبة في البرنامج: embed "https://www.youtube-nocookie.com/embed/{{id}}"
P057|on {ev} works only inside {tag}|Write it under the element, two spaces in: canvas 600 300, then on draw pen ->|on {ev} تشتغل داخل {tag} بس|اكتبها تحت العنصر بمسافتين: canvas 600 300، وتحته on draw pen ->
P058|{tag} is not in its place|It goes straight inside a table: thead before the rows, tfoot after them.|{tag} مو في مكانه|مكانه داخل table مباشرة: thead قبل الصفوف، وtfoot بعدها.
P062|"{word}" does not fit here under strict|A line is one of these: everyone read Notice, signup, page /login, GET /api/health. Or a site, https and its name only: http, image, video, audio, embed or font "https://cdn.example.com". Or a file: js "./chart.js"|«{word}» ما تركب هنا تحت strict|السطر واحد من هذي: everyone read Notice, signup, page /login, GET /api/health. أو موقع، بـ https واسمه بس: http أو image أو video أو audio أو embed أو font وبعدها "https://cdn.example.com". أو ملف: js "./chart.js"
P063|"{word}" does not fit here in audit|A line is one of these: read when me.role == admin, skip Visit, Post.body, show Staff.salary|«{word}» ما تركب هنا داخل audit|السطر واحد من هذي: read when me.role == admin، أو skip Visit, Post.body، أو show Staff.salary
P061|{name} belongs on {tags}|Nothing else has a use for it. Move it there, or remove it.|{name} مكانها {tags}|ما لها شغل على غيرها. انقلها له، أو احذفها.
P060|dash takes numbers, not "{got}"|The length of each piece, then the space after it: dash "4 2"|dash تاخذ أرقام، مو «{got}»|طول القطعة ثم الفراغ بعدها: dash "4 2"
P059|{tag} takes its text before its styles|Write the text first: h1 "Hello" size 3rem. If its words are in elements under it, give it an empty text: h1 "" size 3rem|{tag} ياخذ نصه قبل التنسيقات|اكتب النص أول: h1 "أهلًا" size 3rem. ولو كلامه في عناصر تحته، عطه نص فاضي: h1 "" size 3rem
N024|No font called "{name}" in theme|Add it: theme, then {name} "Font name" from "/fonts/file.woff2"|ما فيه خط باسم «{name}» في theme|أضفه: theme، وتحته {name} "اسم الخط" from "/fonts/file.woff2"
W001|Views start with a capital letter|Rename it: {name}|أسماء view تبدأ بحرف كبير|غيّر الاسم: {name}
W002|This page has more than one title|Only the last one counts.|الصفحة لها أكثر من title|ينحسب الأخير بس.
W003|This line never runs|The line above always leaves.|السطر هذا ما يشتغل أبدًا|السطر اللي فوقه يطلع دايمًا.
W004|This always has a value, so the fallback is never used|Remove it.|هذا له قيمة دايمًا، فالبديل ما يستخدم|احذف البديل.
W005|This value is not used|Store it, show it, or remove the line.|القيمة ما انستخدمت|احفظها أو اعرضها أو احذف السطر.
W006|This can never be none, a plain dot is enough|Replace ?. with .|هذا ما يصير none، والنقطة العادية تكفي|بدّل ?. بـ .
W008|"{name}" is never used|Remove it, or start its name with _|«{name}» ما انستخدم|احذفه، أو ابدأ اسمه بـ _
W010|Visitors who ask for less motion will never see this|{name} does not run for them, so they see the style as it is: opacity 0. Leave opacity out, the motion hides it by itself. Or add still(opacity 1).|اللي يطلب حركة أقل ما راح يشوف هذا أبدًا|{name} ما تشتغل عنده، فيشوف الشكل مثل ما هو: opacity 0. احذف opacity، لأن الحركة تخفيه بنفسها. أو أضف still(opacity 1).
W009|"{name}" never changes|Declare it with let.|«{name}» ما يتغير|عرّفه بـ let.
`
const MESSAGES=Object.fromEntries(RAW.trim().split('\n').map(l=>{const[c,a,b,d,e]=l.split('|');return[c,{en:[a,b],ar:[d,e]}]}))
return{MESSAGES}})();$m[9]=(()=>{const{bare}=$m[5]
const{MESSAGES}=$m[10]
function near(w,pool){if(typeof w!=='string')return null
let best=null,bd=w.length<3?0.5:Math.max(1,Math.floor(w.length/3))+0.5
for(const p of new Set(pool)){if(p===w)continue;const d=p.toLowerCase()===w.toLowerCase()?0.1:dist(w,p);if(d<bd){bd=d;best=p}}
return best}
function dist(a,b){if(Math.abs(a.length-b.length)>3)return 9
let p2=[],p=Array.from({length:b.length+1},(_,i)=>i)
for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c}
return p[b.length]}
class Diag{constructor(file,src){this.file=file;this.src=src;this.list=[]}
add(sev,span,code,x){const s=Math.min(span[0],this.src.length),e=Math.max(s,Math.min(span[1],this.src.length));if(this.list.some(d=>d.code===code&&d.s===s&&d.e===e))return;this.list.push({sev,code,s,e,x:x||{},file:this.file})}
err(span,code,x){this.add('error',span,code,x)}
warn(span,code,x){this.add('warning',span,code,x)}}
const fill=(t,x)=>t.replace(/\{\{([^{}]*)\}\}/g,(_,k)=>'{'+(Object.hasOwn(x,k)?x[k]:k)+'}').replace(/\{(\w+)\}/g,(m,k)=>k in x?(Array.isArray(x[k])?x[k].join(', '):String(x[k]??'')):m)
const WHERE={log:['the log','السجل'],page:['the page','الصفحة'],api:['an API response','رد الـ API'],notice:['a notice','رسالة التنبيه'],json:['JSON text','نص JSON'],any:['a value of any kind','قيمة من أي نوع'],rule:['rule','القاعدة'],default:['default','القيمة الافتراضية']}
const NAMES={motion:'حركة','300ms':'300ms','font name':'اسم الخط','end of line':'نهاية السطر','indented block':'كتلة داخلة','end of block':'نهاية الكتلة','end of file':'نهاية الملف',text:'نص',number:'رقم',color:'لون',path:'مسار',name:'اسم',type:'نوع',pattern:'نمط',event:'حدث','field name':'اسم حقل','read, skip or show':'read أو skip أو show','everyone, http, image, video, audio, embed, font or js':'everyone أو http أو image أو video أو audio أو embed أو font أو js','parameter name':'اسم معامل','view name':'اسم view','store name':'اسم مخزن','theme name':'اسم هوية','film name':'اسم فيلم','motion name':'اسم حركة','item name':'اسم عنصر','index name':'اسم الترتيب','function name':'اسم دالة','case name':'اسم حالة','currency code':'رمز عملة','text in quotes':'نص بين علامتين','from, to or a percentage':'from أو to أو نسبة','color, font or number':'لون أو خط أو رقم','a path such as /about':'مسار مثل /about','")" or ","':'")" أو ","','"->" or an indented block':'"->" أو كتلة داخلة','language code':'رمز لغة مثل ar','a record':'سجل','GET, POST, PUT, PATCH or DELETE':'GET أو POST أو PUT أو PATCH أو DELETE'},SAYS=new Set(['P001','P002','P003','P005','P016','P022'])
function message(d,lang='en'){const m=MESSAGES[d.code];if(!m)return{title:d.code,fix:''}
let[title,fix]=(m[lang]||m.en).map(t=>fill(t,d.code==='S001'?{...d.x,what:WHERE[d.x.what]?.[lang==='ar'?1:0]||d.x.what}:d.x))
if(lang==='ar'&&SAYS.has(d.code)){const x={...d.x};for(const k of['got','want'])if(NAMES[x[k]])x[k]=NAMES[x[k]];title=fill(m.ar[0],x)}
if(d.x.near)fix=(lang==='ar'?`تقصد «${d.x.near}»؟ `:`Did you mean "${d.x.near}"? `)+fix
return{title,fix}}
function lineCol(src,i){const b=src.slice(0,i),l=b.split('\n').length;return{line:l,col:i-(b.lastIndexOf('\n')+1)+1}}
function render(d,src,{lang='en',color=false}={}){const c=(n,s)=>color?`\u001b[${n}m${s}\u001b[0m`:s,m=message(d,lang),{line,col}=lineCol(src,d.s)
const text=src.split('\n')[line-1]?.replace(/\r$/,'')??'',len=Math.max(1,Math.min(d.e-d.s,text.length-col+1)),g=String(line).length
const word=d.sev==='error'?(lang==='ar'?'خطأ':'error'):(lang==='ar'?'تنبيه':'warning')
return[`${c(d.sev==='error'?'1;31':'1;33',`${word} ${d.code}`)}  ${c(1,m.title)}`,`${' '.repeat(g)} ${c(2,'╭─')} ${d.file}:${line}:${col}`,`${c(2,line+' │')} ${text}`,`${' '.repeat(g)} ${c(2,'│')} ${' '.repeat(col-1)}${c(d.sev==='error'?31:33,'^'.repeat(len))}`,`${' '.repeat(g)} ${c(2,'╰─')} ${m.fix}`].join('\n')}
bare(NAMES)
return{near,Diag,NAMES,message,lineCol,render}})();$m[4]=(()=>{const{bare}=$m[5]
const{lex}=$m[6]
const{TAGS,propOf,VARIANTS,WHEN,PAINTS,COLORS,EVENTS,GIVES,SOFT,SOFTCALL}=$m[8]
const{near}=$m[9]
const FOREIGN={const:'let',function:'fn',def:'fn',func:'fn',fun:'fn',class:'shape',struct:'shape',interface:'shape',enum:'kind',import:'use',component:'view',model:'store',table:'store',schema:'store',elif:'else if',elseif:'else if',switch:'match',case:'match',foreach:'for',break:'stop',continue:'skip',throw:'fail',raise:'fail',remove:'delete',insert:'add',route:'page',state:'var'}
const HTMLISH={heading:'h1',div:'column',p:'text',a:'link',img:'image',input:'field',ul:'list',li:'item',textarea:'area',select:'choice',body:'page',paragraph:'text',hr:'divider',checkbox:'check',details:'fold',modal:'dialog',b:'strong',i:'em',label:'text'}
class Bail extends Error{}
const NEAR=/^[a-z0-9_-]+$|\.(internal|local|localhost|lan|intranet|corp|test|home\.arpa)$|^(127|10)(\.\d+){3}$|^192\.168(\.\d+){2}$|^172\.(1[6-9]|2\d|3[01])(\.\d+){2}$|^\[(::1|f[cd][0-9a-f:]+)\]$/
const siteName=(t,kind)=>{let u;try{u=new URL(t)}catch{return null}return/^https?:\/\/[^\/\\?#@\s]+\/?$/i.test(t)&&/^([a-z0-9_-]+\.)*[a-z0-9_-]+$|^\[[0-9a-f:]+\]$/.test(u.hostname)&&(u.protocol==='https:'||(kind==='http'&&NEAR.test(u.hostname)))?u.origin:null}
const W=k=>k.kw||k.v
function named(T){const o={any:new Set(),looks:new Set(),fns:new Set()};if(!T.some(k=>k.t==='id'&&(SOFT.has(W(k))||SOFTCALL.has(W(k)))))return o
const add=(k,s=o.any)=>{if(k?.t==='id'&&(SOFT.has(W(k))||(s===o.fns&&SOFTCALL.has(W(k)))))s.add(k.v)},params=i=>{for(let d=0;i<T.length&&T[i].t!=='nl';i++){const v=T[i].v;if(T[i].t!=='op')continue;if('([{'.includes(v)){if(++d===1)add(T[i+1])}else if(')]}'.includes(v)){if(!--d)return}else if(v===','&&d===1)add(T[i+1])}}
for(let i=0;i<T.length;i++){const k=T[i],n=T[i+1],first=!i||['nl','in','de'].includes(T[i-1].t);if(k.t==='op'&&k.v==='=>'){const p=T[i-1];if(p?.t==='id')add(p);else if(p?.v===')')for(let j=i-2;j>0&&T[j].v!=='(';j--)add(T[j])}if(k.t!=='id'||!n)continue
if(k.v==='let'||k.v==='var')add(n);else if(k.v==='look'&&first)add(n,o.looks)
else if(k.v==='for'){add(n);if(T[i+2]?.v===',')add(T[i+3])}else if(k.v==='on'&&first)add(T[i+2])
else if((k.v==='fn'||k.v==='view')&&n.t==='id'&&T[i+2]?.v==='('){add(n);add(n,o.fns);params(i+2)}else if(k.v==='is'&&n.t==='id'&&T[i+2]?.v==='(')params(i+2)
else if(k.v==='use'&&first)for(let j=i+1;T[j]&&T[j].t!=='nl'&&T[j].v!=='from';j++)for(const s of Object.values(o))add(T[j],s)
else if(k.v==='theme'&&first){let j=i+1;while(T[j]&&T[j].t!=='in')j++;for(;T[j]&&T[j].t!=='de';j++)if(T[j].t==='in'||T[j].t==='nl')add(T[j+1])}}
return o}
const AFTER=new Set(['or','and','in','is','mod','where','by','limit','skip','desc','then','else','fails','good','bad','saved','var','needs','bare','for'])
const BIN={or:1,and:2,'==':4,'!=':4,'<':4,'<=':4,'>':4,'>=':4,in:4,is:4,'..':5,'+':6,'-':6,'*':7,'/':7,mod:7}
const STMT_END=new Set(['nl','eof','de'])
const VERBS=['read','create','change','delete']
function parse(src,diag){let p;try{p=new Parser(lex(src,diag),diag,src);return p.program()}catch(e){if(!(e instanceof RangeError))throw e;const k=p?.k||{s:0,e:1};diag.err([k.s,Math.max(k.e,k.s+1)],'P045',{});return{k:'Program',s:0,e:src.length,decls:[],comments:p?.T.comments||[]}}}
const PART=/(?<=\/)(?::(\w+)\??|\[+(?:\.{3})?(\w+)\]+|<(?:\w+:)?(\w+)>|\$(\w+)|\*+)(?=\/|$)/
const WHOM=new Set(['public','all','any','anyone','anybody','everybody','private','owner','me','self','admin','authenticated'])
class Parser{constructor(toks,diag,src){this.mine=named(toks);this.T=toks;this.p=0;this.diag=diag;this.src=src}
get k(){return this.T[this.p]}
peek(n=1){return this.T[Math.min(this.p+n,this.T.length-1)]}
is(v){const k=this.k;return(k.t==='id'||k.t==='op')&&(k.v===v||(k.kw!==undefined&&k.kw===v))}
isT(t){return this.k.t===t}
next(){const k=this.k;if(this.p<this.T.length-1)this.p++;return k}
eat(v){if(this.is(v))return this.next();return null}
fail(code,x={},span){let k=this.k;if(k.t==='eof'&&this.p){let i=this.p;while(i&&['nl','de','in','eof'].includes(this.T[i].t))i--;k=this.T[i]}this.diag.err(span||[k.s,Math.max(k.e,k.s+1)],code,x);throw new Bail()}
show(k=this.k){return{nl:'end of line',in:'indented block',de:'end of block',eof:'end of file',str:'text',num:'number',color:'color',path:'path'}[k.t]||`"${k.raw||k.v}"`}
want(v){return this.eat(v)||this.fail('P001',{want:`"${v}"`,got:this.show()})}
ident(what='name'){if(this.isT('id')){const t=this.next();t.nm=1;return t}this.fail('P001',{want:what,got:this.show()})}
end(){if(this.isT('nl')){this.next();return}if(STMT_END.has(this.k.t))return;if(this.is('saved'))this.fail('P029',{});if(this.is('?'))this.fail('P034',{});if(this.is('='))this.fail('P033',{});this.fail('P002',{got:this.show()})}
n(k,s,x){return{k,s:s.s??s,e:this.T[Math.max(0,this.p-1)].e,...x}}
sync(){let d=0
while(!this.isT('eof')){if(this.isT('in'))d++
else if(this.isT('de')){if(!d)return;d--;this.next();if(!d)return;continue}
else if(this.isT('nl')&&!d){this.next();if(this.isT('in'))continue;return}
this.next()}}
guard(f){const at=this.p;try{return f()}catch(e){if(!(e instanceof Bail))throw e;if(this.p===at)this.next();this.sync();return null}}
block(f){if(this.isT('nl'))this.next()
if(this.is(':')&&this.peek().t==='nl'){const k=this.next();this.diag.err([k.s,k.e],'P032',{got:':'});this.next()}
if(this.is('{'))this.fail('P032',{got:'{'});if(this.is('='))this.fail('P033',{});if(!this.isT('in'))this.fail('P003',{got:this.show()})
this.next();const out=[]
while(!this.isT('de')&&!this.isT('eof')){if(this.isT('nl')){this.next();continue}const r=this.guard(f);if(r)Array.isArray(r)?out.push(...r):out.push(r)}
if(this.isT('de'))this.next()
return out}
hasBlock(){return this.isT('in')||(this.isT('nl')&&this.peek().t==='in')}
program(){const decls=[],s=this.k
while(!this.isT('eof')){if(this.isT('nl')||this.isT('de')){this.next();continue}
if(this.isT('in')){this.diag.err([this.k.s,this.k.s+1],'P004',{});this.next();this.sync();continue}
const d=this.guard(()=>this.decl());if(d)decls.push(d)}
return{k:'Program',s:s.s,e:this.k.e,decls,comments:this.T.comments}}
decl(){const k=this.k
if(k.t!=='id')this.fail('P005',{got:this.show()})
const m={app:'app',theme:'theme',use:'use',store:'store',shape:'shape',kind:'kind',fn:'fn',trusted:'fn',server:'fn',view:'view',page:'page',layout:'layout',look:'look',motion:'motion',film:'film',test:'test',every:'every',seed:'seed',api:'api',secret:'secret',audit:'audit',let:'topvar',var:'topvar'}[W(k)]
if(k.v==='import'&&this.peek().v==='{'){this.next();this.braced(k)}
if(!m&&Object.hasOwn(FOREIGN,k.v))this.fail('P021',{word:k.v,use:FOREIGN[k.v]})
if(k.v==='type')this.fail('P021',{word:k.v,use:'kind'});if(['async','export','public'].includes(k.v)){const d=this.peek(),two=d.v==='default';this.fail('P038',{word:two?'export default':k.v},[k.s,two?d.e:k.e])}
if(!m)this.fail('P005',{got:this.show(),word:k.v})
return this['d_'+m]()}
strv(){if(!this.isT('str'))this.fail('P001',{want:'text in quotes',got:this.show()});return this.primary()}
d_app(){const s=this.next(),name=this.strv(),props={}
if(this.hasBlock())this.block(()=>{const k=this.ident(),key=W(k);k.nm=0
if(key==='languages'){props.languages=[this.ident('language code').v];while(this.isT('id'))props.languages.push(this.next().v)}
else if(key==='theme'){const i=this.ident('theme name');i.nm=2;props.theme={name:i.v,s:i.s,e:i.e}}
else if(key==='currency')props.currency=this.ident('currency code').v
else if(['title','description','icon','url','image'].includes(key))props[key]=this.strv()
else if(key==='strict'){if(props.strict)this.diag.err([k.s,k.e],'N002',{what:'strict'});const at={s:k.s,e:k.e,items:[]};props.strict||=at;if(this.hasBlock()){this.listed(at.items);return}}
else this.fail('P006',{word:key,options:['languages','currency','theme','title','description','icon','url','image','strict']},[k.s,k.e])
this.end()})
else this.end()
return this.n('App',s,{name,props})}
listed(out){this.block(()=>{const k=this.ident('everyone, http, image, video, audio, embed, font or js'),w=W(k),bad=(s=k.s,e=k.e)=>this.fail('P062',{word:this.src.slice(s,e)},[s,e]),add=(kind,key,text,s)=>out.push({kind,key,text,s,e:this.T[this.p-1].e});k.nm=0
if(!['everyone','http','image','video','audio','embed','font','js'].includes(w))bad()
do{const q=this.k,v=W(q);if(w!=='everyone'){if(!this.isT('str'))bad();const t=this.strv(),x=t.k==='Str'&&t.parts.every(p=>p.x===undefined)?t.parts.map(p=>p.text).join(''):null,key=x&&(w==='js'?x:siteName(x,w));if(!key)bad(t.s,t.e);add(w,key,x,t.s);continue}
if(!this.isT('id'))bad();this.next();q.nm=0
if(this.isT('path')){if(!['page','GET','POST','PUT','PATCH','DELETE'].includes(v))bad(q.s,this.k.e);const p=this.next();this.parts(p);const at=p.v.map(z=>z.text??`{${new Parser(z.toks,this.diag,this.src).ident('parameter name').v}}`);add(w,v+' '+p.v.map(z=>z.text??'{}').join(''),v+' '+at.join(''),q.s)}
else if(VERBS.includes(v)&&this.isT('id')){const a=this.ident('store name'),f=this.eat('.')?this.ident('field name'):null,t=`${v} ${a.v}${f?'.'+f.v:''}`;add(w,t,t,q.s);Object.assign(out.at(-1),{store:a.v,ss:a.s,se:a.e})}
else{if(v!=='signup'||(this.is('from')&&this.peek().t==='str'))q.nm=1;let t=q.v,from;if(this.isT('id')&&this.eat('from')){if(!this.isT('str'))bad();const p=this.strv();from=p.k==='Str'&&p.parts.every(z=>z.x===undefined)?p.parts.map(z=>z.text).join(''):null;if(!from)bad(p.s,p.e);t+=` from ${JSON.stringify(from)}`}add(w,t,t,q.s);Object.assign(out.at(-1),{fn:q.v,...(from&&{from})})}}while(this.eat(','));if(!STMT_END.has(this.k.t))bad(this.k.s,this.k.e);this.end()})}
d_theme(){const s=this.next(),nm=this.isT('id')?this.ident('theme name'):null,items=[]
this.block(()=>{const k=this.ident(),it={name:k.v,s:k.s,e:k.e};k.nm=2
if(this.isT('color')){it.type='color';it.v=this.next().v;if(this.eat('dark')){if(!this.isT('color'))this.fail('P001',{want:'color',got:this.show()});it.dark=this.next().v}}
else if(this.isT('str')){const one=()=>{const v=this.strv();if(v.k!=='Str'||v.parts.some(p=>p.x))this.fail('P001',{want:'text in quotes',got:'a value that changes'},[v.s,v.e]);return v};it.type='font';it.v=one();if(this.eat('from')){it.from=[one()];while(this.eat(','))it.from.push(one())}}
else if(k.v==='travel'&&this.isT('id')){const m=this.ident('motion');it.type='travel';it.m={k:'Kw',motion:true,v:m.v,s:m.s,e:m.e};if(this.isT('num')){const d=this.next();if(!['ms','s'].includes(d.u))this.fail('P001',{want:'300ms',got:String(d.v)+(d.u||'')},[d.s,d.e]);it.dur=d.v*(d.u==='s'?1000:1)}}
else if(this.isT('num')){it.type='num';const n=this.next();it.v=n.v;it.u=n.u}
else this.fail('P001',{want:'color, font or number',got:this.show()})
items.push(it);this.end()})
return this.n('Theme',s,{items,...(nm&&{name:nm.v,ns:nm.s,ne:nm.e})})}
braced(imp){const a=this.k,names=[];let i=this.p+1;while(!['nl','eof','de'].includes(this.T[i].t)&&this.T[i].v!=='}'){if(this.T[i].t==='id')names.push(this.T[i].v);i++}const z=this.T[i].v==='}'?this.T[i]:a,s=imp?imp.s:a.s,use=names.join(', ')||'A';this.fail('P021',{word:this.src.slice(s,z.e),use:imp?'use '+use:use},[s,z.e])}
d_use(){const s=this.next(),names=[];if(this.is('{'))this.braced()
if(this.is('js')){this.next();const from=this.strv(),sigs=[]
this.block(()=>{const q=this.k,side=this.is('server')||this.is('client')?this.next().v:null
this.want('fn');const id=this.ident(),f=this.sig(true)
sigs.push(this.n('Extern',q,{name:id.v,ns:id.s,ne:id.e,side,...f}));this.end()})
return this.n('UseJs',s,{from,sigs})}
while(this.isT('id')&&!(this.is('from')&&this.peek().t==='str')){const i=this.ident();let as=null;if(this.eat('as'))as=this.ident().v;names.push({name:i.v,as:as||i.v,s:i.s,e:i.e});if(!this.eat(','))break}
if(names.length)this.want('from')
const from=this.strv();this.end()
return this.n('Use',s,{names,from})}
d_secret(){const s=this.next(),id=this.ident();let env=id.v
if(this.eat('from'))env=this.plain(this.strv())
this.end();return this.n('Secret',s,{name:id.v,ns:id.s,ne:id.e,env})}
plain(n){if(n.k!=='Str'||n.parts.some(p=>p.x)){this.diag.err([n.s,n.e],'P007',{});return''}return n.parts.map(p=>p.text).join('')}
fields(rules){const fields=[]
this.block(()=>{const k=this.ident('field name')
if(rules){if(VERBS.includes(k.v)&&(this.is(',')||this.is('when')||this.is('everyone')||this.is('nobody')||(this.isT('id')&&this.ruleAhead()))){this.p--;rules.push(this.rule());return}
if(VERBS.includes(k.v)&&(this.isT('nl')||(this.isT('id')&&WHOM.has(this.k.v))))this.fail('P042',{verb:k.v},[k.s,this.isT('nl')?k.e:this.k.e])
if(VERBS.includes(k.v)&&this.is(':'))this.fail('P021',{word:k.v+':',use:k.v},[k.s,this.k.e])
if(k.v==='login'&&this.is('by')){this.next();k.nm=0;rules.login={s:k.s,e:this.k.e,field:this.ident().v};this.end();return}}
const type=this.type(true),f={name:k.v,raw:k.raw,s:k.s,e:k.e,type,mods:{}}
for(;;){if(this.is('unique')||this.is('index')||this.is('secret'))f.mods[this.next().v]=true
else if(this.eat('='))f.init=this.expr()
else if(this.isT('str'))f.label=this.primary()
else break}
fields.push(f);this.end()})
return fields}
ruleAhead(){for(let i=this.p;!STMT_END.has(this.T[i].t);i++)if(['when','everyone','nobody'].includes(this.T[i].v))return true;return false}
rule(){const s=this.k,verbs=[],only=[]
do{const v=this.ident();v.nm=0;if(!VERBS.includes(v.v))this.fail('P006',{word:v.v,options:VERBS},[v.s,v.e]);verbs.push(v.v)}while(this.eat(','))
while(this.isT('id')&&!['when','everyone','nobody'].includes(this.k.v)){only.push(this.ident().v);this.eat(',')}
let cond,all=null
if(this.eat('everyone'))all=true;else if(this.eat('nobody'))all=false;else{if(STMT_END.has(this.k.t))this.fail('P042',{verb:verbs.at(-1)});this.want('when');cond=this.expr()}
const r=this.n('Rule',s,{verbs,only,cond,all});this.end();return r}
d_store(){const s=this.next(),id=this.ident(),rules=[],fields=this.fields(rules);return this.n('Store',s,{name:id.v,ns:id.s,ne:id.e,fields,rules,login:rules.login})}
d_audit(){const s=this.next(),o={skip:[],show:[],rules:[],w:s.e-s.s};s.nm=0
if(!this.hasBlock()){this.end();return this.n('Audit',s,{...o,e:s.e})}
this.block(()=>{const k=this.ident('read, skip or show'),w=W(k),bad=span=>this.fail('P063',{word:this.src.slice(k.s,k.e)},span||[k.s,k.e]);k.nm=0
if(w==='read'){this.p--;const r=this.rule();if(r.verbs.length>1||r.only.length)bad([r.s,r.e]);o.rules.push(r);return}
if(w!=='skip'&&w!=='show')bad()
do{const a=this.ident('store name'),f=this.eat('.')?this.ident('field name'):null;if(w==='show'&&!f)bad([k.s,a.e]);o[w].push({store:a.v,ss:a.s,se:a.e,field:f?.v||null,s:f?f.s:a.s,e:f?f.e:a.e})}while(this.eat(','))
this.end()})
return this.n('Audit',s,o)}
tparams(){const tps=[];if(this.is('<')){this.next();do tps.push(this.ident().v);while(this.eat(','));this.want('>')}return tps}
d_shape(){const s=this.next(),id=this.ident(),tps=this.tparams();return this.n('Shape',s,{name:id.v,ns:id.s,ne:id.e,tps,fields:this.fields()})}
plainText(){const v=this.primary(),still=q=>q.langs?Object.values(q.langs).every(still):q.k==='Str'&&!q.parts.some(p=>p.x!==undefined);if(!still(v))this.fail('P001',{want:'text in quotes',got:'a value that has to be worked out'},[v.s,v.e]);return v}
cases(){const cases=[]
do{const c=this.ident('case name'),fields=[]
if(this.is('(')&&!this.k.sb){this.next();while(!this.is(')')){const f=this.ident();fields.push({name:f.v,type:this.type(),s:f.s,e:f.e});if(!this.eat(','))break}this.want(')')}
cases.push({name:c.v,raw:c.raw,s:c.s,e:c.e,fields,label:this.isT('str')?this.plainText():null})}while(this.eat('|'))
return cases}
d_kind(){const s=this.next(),id=this.ident(),tps=this.tparams();let cases
if(this.eat('=')){cases=this.cases();this.end()}
else{cases=[];this.block(()=>{cases.push(...this.cases());this.end()})}
return this.n('Kind',s,{name:id.v,ns:id.s,ne:id.e,tps,cases})}
params(js){const ps=[];if(!this.eat('('))return ps
while(!this.is(')')){const v=this.is('var')&&this.peek().t==='id'?this.next():null,id=this.ident('parameter name'),p={name:id.v,s:id.s,e:id.e,var:!!v}
if(!this.is(',')&&!this.is(')')&&!this.is('='))p.type=this.type();else if(js)id.nm=0
if(this.eat('='))p.init=this.expr()
ps.push(p);if(!this.eat(','))break}
this.want(')');return ps}
sig(js){const tps=this.tparams(),params=this.params(js);let ret=null,needs=null
if(!this.is('=')&&!STMT_END.has(this.k.t)&&!this.is('needs'))ret=this.type()
if(this.eat('needs'))needs=this.needs()
return{tps,params,ret,needs}}
d_fn(){const s=this.k,trusted=!!this.eat('trusted'),server=!!this.eat('server');this.want('fn')
const id=this.ident('function name'),g=this.sig(),base={name:id.v,ns:id.s,ne:id.e,trusted,server,...g,expects:[]}
if(this.eat('=')){this.fnx=base.expects;const expr=this.exprEnd();this.fnx=null
if(this.hasBlock())this.block(()=>{const q=this.k;this.want('expect');base.expects.push(this.n('Expect',q,{x:this.expr()}));this.end()})
return this.n('Fn',s,{...base,expr})}
const body=this.block(()=>this.stmt('act'))
base.expects=body.filter(b=>b.k==='Expect');return this.n('Fn',s,{...base,body:body.filter(b=>b.k!=='Expect')})}
d_view(){const s=this.next(),id=this.ident('view name');const params=this.is('(')?this.params():[];return this.n('View',s,{name:id.v,ns:id.s,ne:id.e,params,body:this.block(()=>this.stmt('view'))})}
parts(pt){for(const p of pt.v){const m=p.text!==undefined&&PART.exec(p.text);if(m)this.fail('P043',{got:m[0],to:`{${m[1]||m[2]||m[3]||m[4]||'name'}}`},[p.s+m.index,p.s+m.index+m[0].length])}}
d_page(){const s=this.next();if(!this.isT('path'))this.fail('P001',{want:'a path such as /about',got:this.show()})
const pt=this.next(),path=[];this.parts(pt)
for(const p of pt.v){if(p.text!==undefined)path.push(p.text)
else{const q=new Parser(p.toks,this.diag,this.src),id=q.ident('parameter name');path.push({name:id.v,s:id.s,e:id.e,type:q.isT('eof')?null:q.type()})}}
const x={path,ps:pt.s,pe:pt.e}
for(;;){if(this.eat('needs')){x.needs=this.needing();if(this.eat('else')){this.eat('go');if(!this.isT('path')){if(this.isT('str'))x.redirect=this.primary();else this.fail('P001',{want:'path',got:this.show()})}else x.redirect=this.pathx()}}
else if(this.eat('bare'))x.bare=true
else if(this.eat('for'))x.each=this.expr(1)
else break}
return this.n('Page',s,{...x,body:this.block(()=>this.stmt('view'))})}
d_film(){const s=this.next(),id=this.ident('film name'),params=this.is('(')?this.params():[],set={},HEAD=['size','fps','language','theme','loudness'],num=()=>{const neg=this.eat('-');if(!this.isT('num')||(this.k.u&&this.k.u!=='px'))this.fail('P001',{want:'number',got:this.show()});const n=this.next().v;return neg?-n:n}
const body=this.block(()=>{const k=this.k;if(k.t!=='id'||!HEAD.includes(k.v))return this.stmt('view')
this.next();if(set[k.v])this.diag.err([k.s,k.e],'N002',{what:k.v});const at={s:this.k.s}
if(k.v==='size')at.v=[num(),num()];else if(k.v==='fps'||k.v==='loudness')at.v=num();else{const i=this.ident(k.v==='theme'?'theme name':'language code');i.nm=2;at.v=i.v}
at.e=this.T[this.p-1].e;set[k.v]=at;this.end()})
return this.n('Film',s,{name:id.v,ns:id.s,ne:id.e,params,set,body})}
d_layout(){const s=this.next();return this.n('Layout',s,{body:this.block(()=>this.stmt('view'))})}
d_look(){const s=this.next(),id=this.ident();this.want('=');const props=this.props(false);this.end();return this.n('Look',s,{name:id.v,ns:id.s,ne:id.e,props})}
d_motion(){const s=this.next(),id=this.ident(),steps=[]
this.block(()=>{const q=this.k;let at
if(this.eat('from'))at=0;else if(this.eat('to'))at=100
else if(this.isT('num')&&this.k.u==='%')at=this.next().v
else this.fail('P001',{want:'from, to or a percentage',got:this.show()})
steps.push({at,props:this.props(2),s:q.s,e:q.e});this.end()})
return this.n('Motion',s,{name:id.v,ns:id.s,ne:id.e,steps})}
d_test(){const s=this.next(),name=this.plain(this.strv());return this.n('Test',s,{name,body:this.block(()=>this.stmt('act'))})}
d_seed(){const s=this.next();return this.n('Seed',s,{body:this.block(()=>this.stmt('act'))})}
d_every(){const s=this.next(),dur=this.expr(6);return this.n('Every',s,{dur,body:this.block(()=>this.stmt('act'))})}
d_api(){const s=this.next(),m=this.ident('GET, POST, PUT, PATCH or DELETE')
if(!this.isT('path'))this.fail('P001',{want:'path',got:this.show()})
const pt=this.next();this.parts(pt);const path=pt.v.map(p=>{if(p.text!==undefined)return p.text;const q=new Parser(p.toks,this.diag,this.src),id=q.ident();return{name:id.v,s:id.s,e:id.e,type:q.isT('eof')?null:q.type()}})
const params=this.is('(')?this.params():[];let needs=null
if(this.eat('needs'))needs=this.needs()
if(this.eat('=')){const x=this.exprEnd();return this.n('Api',s,{method:m.v,path,params,needs,body:[{k:'Return',s:x.s,e:x.e,x}]})}
return this.n('Api',s,{method:m.v,path,params,needs,body:this.block(()=>this.stmt('act'))})}
needs(){if(this.is('everyone')){const k=this.next();return this.n('Flag',k,{v:true})}return this.needing()}
needing(){const x=this.expr(1),go=n=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(go);if(n.k==='Mem'&&n.o?.k==='Id'&&n.o.name==='me')n.safe=true;for(const k in n)if(typeof n[k]==='object')go(n[k])};go(x);return x}
d_topvar(){return this.binding(true)}
type(inline){if(this.is(':')){const k=this.next();this.diag.err([k.s,k.e],'P035',{})}
const s=this.k;let t
const par=this.is('(');if(par){this.next();t=this.type();this.want(')')}
else if(this.eat('{')){const fields=[];while(!this.is('}')){const f=this.ident();fields.push({name:f.v,s:f.s,e:f.e,type:this.type()});if(!this.eat(','))break}this.want('}');t={t:'rec',fields}}
else{const id=this.ident('type');id.nm=0
if(id.v==='list'||id.v==='map'||id.v==='secret')t={t:id.v,of:this.type()}
else if(id.v==='fn'){const ps=[];this.want('(');while(!this.is(')')){ps.push(this.type());if(!this.eat(','))break}this.want(')');t={t:'fn',params:ps,ret:this.typeAhead()?this.type():null}}
else if(inline&&this.inlineCases()){this.p--;t={t:'inline',cases:this.cases()}}
else{t={t:'name',name:id.v,s:id.s,e:id.e,args:[]};if(this.is('.')&&!this.k.sb&&this.peek().t==='id'){this.next();const f=this.next();t.field=f.v;t.e=f.e}if(this.is('<')&&!this.k.sb){this.next();do t.args.push(this.type());while(this.eat(','));this.want('>')}}}
if(t.t==='name'&&!par&&(this.isT('num')||(this.is('-')&&this.peek().t==='num')||this.is('..'))){const lim=()=>{const neg=this.eat('-');return this.isT('num')?this.next().v*(neg?-1:1):null}
t.lo=lim();if(this.eat('..')){t.hi=lim();if(t.lo===null&&t.hi===null)this.fail('P001',{want:'number',got:this.show()})}else t.hi=t.lo}
if(this.is('?')){this.next();t={t:'opt',of:t}}
t.s=s.s;t.e=this.T[this.p-1].e;return t}
inlineCases(){let i=0;while(this.peek(i).t==='str')i++;return this.peek(i).t==='op'&&this.peek(i).v==='|'}
typeAhead(){let i=0;while(this.peek(i).v==='secret')i++;const k=this.peek(i);return k.t==='op'?k.v==='('||k.v==='{':k.t==='id'&&!['needs','unique','index','saved'].includes(k.v)}
starts(i=0){const k=this.peek(i);if(k.v==='not'&&this.peek(i+1).v==='in')return false;return['num','str','color','path'].includes(k.t)||(k.t==='op'?['(','[','{','-','.','..'].includes(k.v):k.t==='id'&&!AFTER.has(k.v))}
body(mode){if(this.hasBlock())return this.block(()=>this.stmt(mode))
const r=this.stmt(mode);return r?[r]:[]}
stmt(mode){const s=this.k
if(this.is('else')||this.is('catch'))this.fail('P036',{word:s.v})
if(s.t==='id'){const h=this['s_'+s.v]
const nx=this.peek()
const assignLike=nx.t==='op'&&(['=','+=','-=','*='].includes(nx.v)||((nx.v==='.'||nx.v==='['||nx.v==='(')&&!nx.sb))
if(h&&Object.hasOwn(Parser.prototype,'s_'+s.v)&&!(assignLike&&!['if','for','match','return','go','delete','fail','print','on','while','notice','expect'].includes(s.v)))return h.call(this,mode)
if(mode==='view'){if(Object.hasOwn(TAGS,W(s))&&!assignLike&&!this.mine.fns.has(s.v))return this.element()
if(/^\p{Lu}/u.test(s.v)||(this.peek().v==='('&&!this.peek().sb)||STMT_END.has(this.peek().t))return this.viewcall()}else if(Object.hasOwn(TAGS,W(s))&&!assignLike&&(nx.t==='str'||STMT_END.has(nx.t)))this.fail('P008',{word:s.v},[s.s,s.e])}
if(s.t==='id'&&Object.hasOwn(FOREIGN,s.v)){const nx=this.peek();if(['id','str','num'].includes(nx.t)||(STMT_END.has(nx.t)&&['break','continue'].includes(s.v)))this.fail('P021',{word:s.v,use:FOREIGN[s.v]})}
const x=this.expr()
for(const op of['=','+=','-=','*='])if(this.is(op)){this.next();const v=this.exprEnd();if(mode==='view')this.diag.err([x.s,v.e],'P009',{})
return this.n('Assign',s,{target:x,op,x:v})}
if(mode==='view'){this.diag.err([x.s,x.e],'P010',{word:s.v,near:HTMLISH[s.v]||near(s.v,Object.keys(TAGS))});this.sync();return null}
this.end();return this.n('ExprStmt',s,{x})}
exprEnd(){const x=this.expr();if(x.k!=='Match'||!x.arms)this.end();return x}
binding(top){const s=this.next(),id=this.ident('name');let type=null
if(!this.is('='))type=this.type()
this.want('=');const x=this.expr();let orelse;const saved=!!top&&s.v==='var'&&this.eat('saved')
if(this.eat('else')){if(this.is('missing')||this.is('skip')){const m=this.next();orelse={[m.v]:true};this.end()}
else if(this.inView&&this.is('go')){this.next();orelse={go:this.isT('path')?this.pathx():this.expr()};this.end()}
else orelse={body:this.body(this.inView?'view':'act')}}else if(!(x.k==='Match'&&x.arms))this.end()
return this.n(s.v==='var'?'Var':'Let',s,{name:id.v,ns:id.s,ne:id.e,type,x,orelse,...(saved?{saved:true}:{})})}
s_let(mode){const o=this.inView;this.inView=mode==='view';try{return this.binding()}finally{this.inView=o}}
s_var(mode){return this.s_let(mode)}
s_if(mode){const s=this.next(),cond=this.expr()
if(this.is('then'))this.fail('P011',{})
const then=this.block(()=>this.stmt(mode));let els=null
if(this.is('else')){this.next();els=this.is('if')?[this.s_if(mode)]:this.block(()=>this.stmt(mode))}
return this.n('If',s,{cond,then,els})}
s_for(mode){const s=this.next(),id=this.ident('item name');let idx=null
if(this.eat(','))idx=this.ident('index name')
this.want('in');const list=this.expr(),body=this.block(()=>this.stmt(mode));let empty=null
if(this.is('else')){this.next();empty=this.block(()=>this.stmt(mode))}
return this.n('For',s,{item:{name:id.v,s:id.s,e:id.e},idx:idx&&{name:idx.v,s:idx.s,e:idx.e},list,body,empty})}
s_while(mode){const s=this.next(),cond=this.expr();return this.n('While',s,{cond,body:this.block(()=>this.stmt(mode))})}
s_match(mode){const s=this.next(),x=this.expr()
return this.n('MatchS',s,{x,arms:this.arms(()=>this.body(mode))})}
arms(f){const own=this.fnx;this.fnx=null;const out=this.block(()=>{const q=this.k;if(own&&q.v==='expect'&&this.peek().v!=='=>'&&this.peek().v!=='|'){this.next();own.push(this.n('Expect',q,{x:this.expr()}));this.end();return null}const pats=[this.pattern()];while(this.eat('|'))pats.push(this.pattern());let guard=null;if(this.eat('if'))guard=this.expr(1);this.want('=>');const body=f();return this.n('Arm',q,{pats,guard,body})});this.fnx=own;return out.filter(Boolean)}
pattern(){const s=this.k
if(s.t==='num'||s.t==='str'||this.is('-')){const x=this.expr(5);return x.k==='Range'?this.n('PRange',s,{lo:x.a,hi:x.b}):this.n('PLit',s,{x})}
const id=this.ident('pattern')
if(id.v==='_')return this.n('PAny',s)
if(['yes','no','none'].includes(id.v)){this.p--;id.nm=0;return this.n('PLit',s,{x:this.primary()})}
const binds=[]
if(this.is('(')&&!this.k.sb){this.next();while(!this.is(')')){const b=this.ident();binds.push({name:b.v,s:b.s,e:b.e});if(!this.eat(','))break}this.want(')')}
return this.n('PName',s,{name:id.v,binds})}
s_return(){const s=this.next(),x=STMT_END.has(this.k.t)?null:this.exprEnd();if(!x)this.end();return this.n('Return',s,{x})}
s_fail(){const s=this.next(),x=this.exprEnd();return this.n('Fail',s,{x})}
s_print(){const s=this.next(),x=this.exprEnd();return this.n('Print',s,{x})}
s_notice(){const s=this.next(),x=this.expr();let tone=null;if(this.is('good')||this.is('bad'))tone=this.next().v;this.end();return this.n('Notice',s,{x,tone})}
s_go(){const s=this.next(),x=this.isT('path')?this.pathx():this.expr();this.end();return this.n('Go',s,{x})}
s_delete(){const s=this.next(),x=this.expr();this.end();return this.n('Delete',s,{x})}
s_expect(){const s=this.next(),a=this.k;let x=null,act=null,fails=null
if(this.is('delete')){this.next();act=this.n('Delete',a,{x:this.expr()})}else{x=this.expr();const o=this.k;if(['=','+=','-=','*='].includes(o.v)&&o.t==='op'){this.next();const v=this.expr();if(!this.is('fails'))this.fail('P033',{},[o.s,o.e]);act=this.n('Assign',a,{target:x,op:o.v,x:v});x=null}}
if(act&&!this.is('fails'))this.want('fails');if(this.eat('fails'))fails=this.isT('str')?this.primary():true;this.end();return this.n('Expect',s,act?{act,fails}:{x,fails})}
s_try(mode){const s=this.next(),body=this.block(()=>this.stmt(mode));this.want('catch');const id=this.isT('id')?this.next():null;return this.n('Try',s,{body,name:id&&{name:id.v,s:id.s,e:id.e},handler:this.block(()=>this.stmt(mode))})}
s_together(){const s=this.next();return this.n('Together',s,{body:this.block(()=>this.stmt('act'))})}
s_background(){const s=this.next();return this.n('Background',s,{body:this.block(()=>this.stmt('act'))})}
s_stop(){const s=this.next();this.end();return this.n('Stop',s)}
s_skip(){const s=this.next();this.end();return this.n('Skip',s)}
s_pause(){const s=this.next();this.end();return this.n('Pause',s)}
s_as(mode){const s=this.next(),x=this.expr();return this.n('As',s,{x,body:this.block(()=>this.stmt(mode))})}
s_slot(){const s=this.next();this.end();return this.n('Slot',s)}
s_every(mode){if(mode!=='view')this.fail('P012',{});const s=this.next()
if(this.isT('id')&&W(this.k)==='frame'&&['->','id'].includes(this.peek().t==='id'?'id':this.peek().v)){this.next();let bind=null;if(this.isT('id')){bind=this.ident('name');bind.nm=1}return this.n('Frame',s,{name:bind&&{name:bind.v,s:bind.s,e:bind.e},body:this.evbody()})}
const dur=this.expr(6);return this.n('Tick',s,{dur,body:this.block(()=>this.stmt('act'))})}
s_on(mode){if(mode!=='view')this.fail('P012',{});const s=this.next(),id=this.ident('event'),ev=W(id);id.nm=0;let arg=null
if(ev==='change'&&this.is('of')){this.next();const x=this.expr();return this.n('Watch',s,{x,body:this.evbody()})}
if(!Object.hasOwn(EVENTS,ev))this.fail('P006',{word:id.v,options:Object.keys(EVENTS)},[id.s,id.e])
if(ev==='key')arg=this.strv();let bind=null
if(this.isT('id')&&Object.hasOwn(GIVES,ev)){bind=this.ident('name');bind.nm=1}
return this.n('On',s,{ev,arg,name:bind&&{name:bind.v,s:bind.s,e:bind.e},body:this.evbody()})}
arrow(){if(!this.eat('->'))return false;if(this.isT('path')||this.is('/'))this.fail('P039',{});return true}
evbody(){if(!this.arrow()&&!this.hasBlock())this.fail('P001',{want:'"->" or an indented block',got:this.show()});return this.body('act')}
element(){const t=this.next(),tag=W(t),def=TAGS[tag],args=[],props=[]
const more=()=>!STMT_END.has(this.k.t)&&!this.is('->')
while(more()){const k=this.k
const must=args.length<def.need
if(!must&&k.t==='id'&&!(this.peek().v==='.'&&!this.peek().sb)){const adj=this.peek().v==='('&&!this.peek().sb
if(k.v==='if'&&args.length>=def.need+(def.input?0:def.opt))this.fail('P013',{})
if(VARIANTS.has(W(k))&&adj&&!this.mine.fns.has(k.v)){props.push(this.variant(def.svg));continue}
const own=!adj&&(this.mine.looks.has(k.v)||(args.length<def.need+def.opt&&this.mine.any.has(k.v))),d=own?null:propOf(W(k),def.svg)
const z=this.peek(),bare=d&&d[0][0]==='text'&&args.length<def.need+def.opt&&(STMT_END.has(z.t)||z.v==='->'||(z.t==='id'&&(propOf(W(z),def.svg)||VARIANTS.has(W(z))||z.v==='if')))
if(d&&!adj&&!bare){this.open=args.length<def.need+def.opt;try{props.push(this.prop(d,def.svg))}finally{this.open=false}continue}
if(!d&&!adj&&args.length>=def.need+def.opt){if(z.t==='num')this.misplaced(props.at(-1),def.svg,k);this.next();if(own)k.nm=1;props.push(this.cond({k:'Prop',s:k.s,e:k.e,name:k.v,look:true,args:[]}));continue}}
if(def.need===1&&!def.input&&args.length===1&&args[0].k==='Id'&&propOf(args[0].name,def.svg))this.fail('P059',{tag:t.raw||t.v},[args[0].s,args[0].e])
if(args.length>=def.need+def.opt)this.fail('P014',{tag:t.raw||t.v,got:this.show(),max:def.need+def.opt})
args.push(this.expr());this.eat(',')}
let act=null,body=null
if(this.arrow())act=this.body('act')
else if(this.hasBlock()){if(def.leaf&&def.h!=='input')this.fail('P015',{tag},[t.s,t.e])
body=this.block(()=>this.stmt('view'))}else this.end()
if(act&&this.isT('in'))body=this.block(()=>this.stmt('view'))
return this.n('El',t,{tag,ts:t.s,te:t.e,args,props,act,body:body||[]})}
cond(p){if(this.eat('if')){p.cond=this.expr(1);p.e=p.cond.e}return p}
props(svg){const out=[];while(this.isT('id')){const k=this.k,adj=this.peek().v==='('&&!this.peek().sb;if(VARIANTS.has(W(k))&&adj){out.push(this.variant(svg));continue}const own=this.mine.looks.has(k.v),d=own?null:propOf(W(k),svg);if(!d){this.next();if(own)k.nm=1;out.push(this.cond({k:'Prop',s:k.s,e:k.e,name:k.v,look:true,args:[]}))}else out.push(this.prop(d,svg))}return out}
variant(svg){const k=this.next(),name=W(k);this.want('(');let size=null;if(WHEN[name].a){size=this.expr(5,true);this.want(',')}const props=this.props(svg);this.want(')');return this.cond({k:'Prop',s:k.s,e:this.T[this.p-1].e,name,group:props,size,args:[]})}
paintx(){const k=this.next(),fn=W(k),o={fn,rep:false,dir:null,ang:null,pos:null,rad:null,stops:[],src:null,how:null};k.nm=0;this.want('(')
const word=(...a)=>this.isT('id')&&a.includes(W(this.k))&&[',',')'].includes(this.peek().v)?W(this.next()):null,spot=()=>{if(!(this.isT('id')&&W(this.k)==='at'))return;this.next();o.pos=[this.expr(5,true),this.expr(5,true)]}
if(fn==='picture'){o.src=this.expr();while(this.eat(',')){if(this.isT('id')&&W(this.k)==='at')spot();else{const h=word('cover','contain','tile');if(!h)this.fail('P016',{prop:'picture',options:['cover','contain','tile','at'],one:'cover',got:this.show()});o.how=h}}}
else{const next=()=>this.want(',')
if(word('repeat')){o.rep=true;next()}
if(fn==='linear'){const d=word('up','down','start','end');if(d){o.dir=d;next()}else if(this.isT('num')){o.ang=this.expr(5,true);next()}}
if(fn==='conic'&&this.isT('num')){o.ang=this.expr(5,true);next()}
if(fn!=='linear'){if(this.isT('id')&&W(this.k)==='at'){spot();next()}if(fn==='radial'&&this.isT('num')){o.rad=this.expr(5,true);next()}}
const place=()=>!this.is(',')&&!this.is(')')?this.expr(5,true):null
do{const c=this.expr(5,true),a=place(),b=a&&place();o.stops.push({k:'Stop$',s:c.s,e:(b||a||c).e,c,a,b})}while(this.eat(','))
if(o.stops.length<2)this.fail('P046',{name:fn},[k.s,this.k.e])}
this.want(')');return this.n('Paint',k,o)}
layer(){const c=this.k,z=this.peek(),adj=z.v==='('&&!z.sb;if(!this.open&&((this.is('(')&&c.sb)||(c.t==='id'&&z.v==='.'&&!z.sb)))return true;return c.t==='color'||(c.t==='id'&&(adj?PAINTS.has(W(c))||['fade','mix','rgb'].includes(c.v):COLORS.includes(c.v)&&!propOf(c.v,false)))}
shape(name,def){return[name,...def[0].map(q=>{const t=q.kw?q.kw.join('|'):{dur:'300ms',color:'brand',num:'2',text:'"…"',size:'20px',dim:'20px'}[q.replace('?','')]||'4';return q.opt||(!q.kw&&q.endsWith('?'))?`[${t}]`:t})].join(' ')}
misplaced(p,svg,k){const def=p&&!p.look&&propOf(p.name,svg);if(def&&def[0].some(q=>q.kw?.includes(W(k))))this.fail('P041',{got:k.raw||k.v,prop:p.name,shape:this.shape(p.name,def)},[k.s,k.e])}
prop(def,svg){const k=this.next(),name=W(k),args=[]
for(const spec of def[0]){if(spec.kw){if(this.isT('id')&&spec.kw.includes(W(this.k))){args.push({k:'Kw',s:this.k.s,e:this.k.e,v:W(this.next())});continue}
if(spec.opt){args.push(null);continue}
this.fail('P016',{prop:name,options:spec.kw,one:spec.kw[0],got:this.show()})}
const opt=spec.endsWith('?'),kind=spec.replace('?','')
if(opt){const c=this.k,durT=c.t==='num'&&['ms','s','f'].includes(c.u)
const ok=kind==='paint'?this.layer():kind==='text'?c.t==='str':kind==='pct'?(c.t==='num'&&c.u==='%')||(this.is('(')&&c.sb):kind==='track'&&c.t==='id'?['auto','full','half','fit'].includes(c.v)&&!(this.peek().v==='('&&!this.peek().sb):kind==='color'&&name==='shadow'&&!args[1]?false:kind==='color'?c.t==='color'||(this.is('(')&&c.sb)||(c.t==='id'&&!this.mine.looks.has(c.v)&&(this.mine.any.has(c.v)||(!propOf(W(c),svg)&&!VARIANTS.has(W(c))))&&c.v!=='if'):kind==='dur'?durT||this.is('('):(c.t==='num'&&!durT)||(this.is('('))||(c.t==='op'&&c.v==='-'&&c.sb&&!this.peek().sb)
if(!ok){args.push(null);continue}}
if(STMT_END.has(this.k.t)||this.is(')'))this.fail('P017',{prop:name,kind})
if(this.isT('id'))this.misplaced({name},svg,this.k)
if(kind==='link'){args.push(this.isT('path')?this.pathx():this.expr(5));continue}
if((kind==='paint'||kind==='color')&&this.isT('id')&&PAINTS.has(W(this.k))&&this.peek().v==='('&&!this.peek().sb){if(kind==='color')this.fail('P047',{prop:name});args.push(this.paintx());continue}
if(kind==='font'){const m=this.ident('font name');m.nm=2;args.push({k:'Kw',font:true,s:m.s,e:m.e,v:m.v});continue}
if(kind==='motion'){const m=this.ident('motion name');m.nm=2;args.push({k:'Kw',motion:true,s:m.s,e:m.e,v:m.v});continue}
args.push(this.expr(kind==='text'?6:5,true))}
return this.cond({k:'Prop',s:k.s,e:this.T[this.p-1].e,name,args})}
viewcall(){const id=this.next();let args=[]
if(this.is('(')&&!this.k.sb)args=this.callArgs()
const props=this.props(false);let act=null
if(this.arrow())act=this.body('act')
let body=null
if(!act&&this.hasBlock())body=this.block(()=>this.stmt('view'));else if(!act)this.end()
return this.n('Use$',id,{name:id.v,ns:id.s,ne:id.e,args,props,act,body:body||[]})}
callArgs(){this.want('(');const args=[]
while(!this.is(')')){let name=null;if(this.isT('id')&&this.peek().v===':'){name=this.next().v;this.next()}const x=this.expr();args.push(name?{...x,argName:name}:x);if(!this.eat(','))break}
if(!this.is(')'))this.fail('P001',{want:'")" or ","',got:this.show()})
this.next();return args}
expr(min=0,tight=false){if(this.isT('id')&&(this.peek().v==='=>')&&!min){const a=this.ident();this.next();const x=this.expr();return this.n('Lam',a,{params:[{name:a.v,s:a.s,e:a.e}],x})}
if(min<=0&&this.is('(')){const l=this.lamParams();if(l)return l}
let l=this.unary(min,tight)
if(this.T[this.p-1].t==='de')return l
for(;;){const k=this.k
if(k.t!=='id'&&k.t!=='op')break
if(min<=4.5&&k.v==='??'){this.next();const r=this.expr(4.5);l=this.n('Or$',l,{a:l,b:r});continue}
if(min<=0){if(k.v==='where'||(k.v==='by')||k.v==='limit'||k.v==='skip'){l=this.clauses(l);continue}
if(k.v==='|>'){this.next();const r=this.unary(8);l=r.k==='Call'?this.n('Call',l,{f:r.f,args:[l,...r.args]}):this.n('Call',l,{f:r,args:[l]});continue}}
let op=k.v,neg=false,q=BIN[op]
if(op==='not'&&this.peek().v==='in'){q=4;neg=true}
if(op==='is'&&this.peek().v==='not')neg=true
if(!q||q<Math.max(1,min))break
if(tight&&op==='-'&&k.sb&&!this.peek().sb)break
this.next();if(neg){op=op==='not'?'in':op;this.next()}
if(op==='is'){const pat=this.pattern();l=this.n('Is',l,{a:l,pat,neg});continue}
if(op==='..'){const open=!this.starts()||(tight&&this.isT('id')&&propOf(W(this.k)));const r=open?null:this.expr(6,tight);l=this.n('Range',l,{a:l,b:r});continue}
const r=this.expr(q+1,tight);l=this.n('Bin',l,{op,a:l,b:r});if(neg)l=this.n('Not',l,{x:l})
if(q===4&&['<','<=','>','>='].includes(this.k.v)&&this.k.t==='op')this.fail('P018',{})}
return l}
lamParams(){let i=this.p+1,d=1
while(d&&this.T[i].t!=='eof'&&this.T[i].t!=='nl'){if(this.T[i].v==='('&&this.T[i].t==='op')d++;if(this.T[i].v===')'&&this.T[i].t==='op')d--;i++}
if(this.T[i].v!=='=>')return null
const s=this.k,params=this.params();this.want('=>');const x=this.expr();return this.n('Lam',s,{params,x})}
clauses(src){const q={k:'Query',s:src.s,src,where:null,by:[],limit:null,skip:null}
for(;;){if(this.eat('where')){const c=this.expr(1);q.where=q.where?{k:'Bin',op:'and',a:q.where,b:c,s:q.where.s,e:c.e}:c}
else if(this.eat('by'))do{const x=this.expr(1);q.by.push({x,desc:!!this.eat('desc')})}while(this.is(',')&&(this.starts(1)||this.peek().v==='desc')&&this.next())
else if(this.eat('limit'))q.limit=this.expr(5)
else if(this.eat('skip'))q.skip=this.expr(5)
else break}
q.e=this.T[this.p-1].e;return q}
unary(min,tight){const s=this.k
if(this.is('not')){this.next();return this.n('Not',s,{x:this.expr(3)})}
if(this.is('-')){this.next();const x=this.unary(8,tight);return x.k==='Num'?this.n('Num',s,{v:-x.v,u:x.u}):this.n('Neg',s,{x})}
if(this.is('..')){this.next();return this.n('Range',s,{a:null,b:this.expr(6,tight)})}
if(this.is('if')){this.next();const c=this.expr(1);this.want('then');const a=this.expr(1);this.want('else');return this.n('Cond',s,{c,a,b:this.expr(1)})}
if(this.is('try')){this.next();return this.n('Try$',s,{x:this.expr(6)})}
if(this.is('match')){this.next();const x=this.expr(1);return this.n('Match',s,{x,arms:this.arms(()=>{const v=this.exprEnd();return v})})}
if(this.is('add')&&this.peek().t==='id'&&!(this.peek().v==='.')){this.next();const id=this.ident('store name');const rec=this.is('{')?this.record():this.fail('P019',{store:id.v});return this.n('Add',s,{store:id.v,ss:id.s,se:id.e,rec})}
if(this.is('visit')){this.next();return this.n('Visit',s,{path:this.isT('path')?this.pathx():this.expr(5)})}
return this.postfix(this.primary())}
postfix(x){for(;;){const k=this.k
if(k.t!=='op')return x
if((k.v==='.'||k.v==='?.')&&(!k.sb||k.v==='?.'||x.e<k.s)){if(k.sb&&this.peek().sb)return x
this.next();const id=this.ident('field name');id.nm=2;x=this.n('Mem',x,{o:x,name:id.v,raw:id.raw,...(id.kw&&{kw:id.kw}),ns:id.s,ne:id.e,safe:k.v==='?.'});continue}
if(k.v==='('&&!k.sb){x=this.n('Call',x,{f:x,args:this.callArgs()});x.e=this.T[this.p-1].e;continue}
if(k.v==='['&&!k.sb){this.next();const i=this.expr();this.want(']');x=this.n('Idx',x,{o:x,i});continue}
return x}}
record(){const s=this.want('{'),items=[]
while(!this.is('}')){if(this.eat('...')){items.push({spread:this.expr()})}
else if(this.isT('str')){const q=this.next(),nm=this.plain(this.str(q));this.want(':');items.push({name:nm,s:q.s,e:q.e,x:this.expr()})}
else{const id=this.ident('field name');const x=this.eat(':')?this.expr():{k:'Id',name:id.v,s:id.s,e:id.e};items.push({name:id.v,s:id.s,e:id.e,x})}
if(!this.eat(','))break}
this.want('}');return this.n('Rec',s,{items})}
str(k){return{k:'Str',s:k.s,e:k.e,lang:k.lang,parts:k.v.map(p=>p.text!==undefined?{text:p.text}:{x:this.sub(p)})}}
sub(p){const q=new Parser(p.toks,this.diag,this.src);if(q.isT('eof')){this.diag.err([p.s-1,p.e+1],'P020',{});throw new Bail()}const x=q.expr();if(!q.isT('eof'))q.fail('P002',{got:q.show()});return x}
pathx(){const k=this.next();return{k:'Path',s:k.s,e:k.e,parts:k.v.map(p=>p.text!==undefined?{text:p.text}:{x:this.sub(p)})}}
primary(){const k=this.k
if(k.t==='num'){this.next();return this.n('Num',k,{v:k.v,u:k.u||'',...(k.dec&&{dec:1})})}
if(k.t==='color'){this.next();return this.n('Color',k,{v:k.v})}
if(k.t==='str'){this.next();const a=this.str(k)
if(!k.lang)return a
const langs={[k.lang]:a};while(this.isT('str')&&this.k.lang){const q=this.next();langs[q.lang]=this.str(q)}
return this.n('Lang',k,{langs})}
if(k.t==='op'){if(k.v==='('){this.next();const x=this.expr();this.want(')');return{...x,paren:true}}
if(k.v==='['){this.next();const items=[];while(!this.is(']')){items.push(this.eat('...')?{spread:this.expr()}:this.expr());if(!this.eat(','))break}this.want(']');return this.n('List',k,{items})}
if(k.v==='{')return this.record()
if(k.v==='.'&&this.peek().t==='id'){this.next();const id=this.ident();id.nm=2;return this.n('Lam',k,{params:[{name:'it',s:k.s,e:k.e}],x:this.postfix({k:'Mem',s:k.s,e:id.e,o:{k:'Id',name:'it',s:k.s,e:k.e},name:id.v,raw:id.raw,...(id.kw&&{kw:id.kw}),ns:id.s,ne:id.e})})}}
if(k.t==='id'){this.next()
if(k.v==='yes'||k.v==='no')return this.n('Flag',k,{v:k.v==='yes'})
if(k.v==='none')return this.n('None',k)
if(k.v==='new'&&this.is('Date'))this.fail('P021',{word:'new Date',use:'now'},[k.s,this.k.e])
if((k.v==='await'||k.v==='new')&&this.isT('id')&&['(','.'].includes(this.peek().v)&&!this.peek().sb)this.fail('P038',{word:k.v},[k.s,k.e])
if(['true','false','null','undefined'].includes(k.v)){this.diag.err([k.s,k.e],'P021',{word:k.v,use:{true:'yes',false:'no'}[k.v]||'none'});return k.v==='true'||k.v==='false'?this.n('Flag',k,{v:k.v==='true'}):this.n('None',k)}
k.nm=2;return this.n('Id',k,{name:k.v,raw:k.raw,...(k.kw&&{kw:k.kw})})}
if(k.v==='<'&&(this.peek().t==='id'||this.peek().v==='/'||this.peek().v==='>')&&!this.peek().sb)this.fail('P044',{})
this.fail('P022',{got:this.show()})}}
bare(FOREIGN,HTMLISH,BIN)
return{FOREIGN,HTMLISH,siteName,parse,WHOM,Parser}})();$m[12]=(()=>{const SKIP=new Set(['s','e','ns','ne','ss','se','sym','ty','uses','fx','ctx','mod','fmap','pt','rt','done','busy','scope','toks','ref','node','unit','from','qid','ds','de'])
const NOTES=new Set([...SKIP,'fnc','itsym','st','ext','given','gives','get','shape','ccase','kcase','kall','case','kd','pick','store','d','vt','at','argv','fill','signF','proj','diag','type','ret','cv','inits','gen','gate','rel','cast','n','bind','binds'])
function kids(n){const o=[];for(const k in n){const v=n[k];if(!v||typeof v!=='object'||NOTES.has(k))continue;if(Array.isArray(v)){for(const x of v)if(x&&typeof x==='object')o.push(x)}else if(k==='langs')o.push(...Object.values(v));else o.push(v)}return o}
function tree(n,pad='',name='',deep=0){if(n===null||n===undefined||deep>40)return'';if(Array.isArray(n))return n.length?`${pad}${name}\n${n.map(x=>tree(x,pad+'  ','',deep+1)).filter(Boolean).join('\n')}`:'';if(typeof n!=='object')return`${pad}${name?name+': ':''}${JSON.stringify(n)}`;if(n instanceof Map||n instanceof Set)return''
const flat=[],kids=[];for(const k in n){if(SKIP.has(k)||k==='k'||typeof n[k]==='function')continue;const v=n[k];if(v===null||v===undefined||v===false)continue;if(typeof v!=='object')flat.push(`${k}=${typeof v==='string'?JSON.stringify(v):v}`);else if(Array.isArray(v)&&v.every(x=>typeof x!=='object')){if(v.length)flat.push(`${k}=[${v.join(' ')}]`)}else{const t=tree(v,pad+'  ',k,deep+1);if(t)kids.push(t)}}
return`${pad}${name?name+' ':''}${n.k||''}${flat.length?' '+flat.join(' '):''}${kids.length?'\n'+kids.join('\n'):''}`}
return{SKIP,kids,tree}})();$m[13]=(()=>{const{kids}=$m[12]
const isMe=q=>q.k==='Id'&&q.sym?.kind==='me'
function needsMe(q){if(isMe(q))return true;const d=q.fnc||(q.k==='Id'&&q.sym?.kind==='fn'&&q.sym.d);if(d&&fnMe(d))return true
if(q.k==='Not'&&isMe(q.x))return false;if(q.k==='Bin'){if(['==','!='].includes(q.op)&&((isMe(q.a)&&q.b.k==='None')||(isMe(q.b)&&q.a.k==='None')))return false;if(q.op==='and'||q.op==='or')return[q.a,q.b].some(z=>!isMe(z)&&needsMe(z))}
return kids(q).some(z=>needsMe(z))}
function fnMe(d){if(!d.asksMe)return false;if(d.fnMe!==undefined)return d.fnMe;d.fnMe=true;return d.fnMe=!d.expr||needsMe(d.expr)||d.params.some(p=>p.init&&needsMe(p.init))}
const alts=q=>q.k==='Bin'&&q.op==='or'?[...alts(q.a),...alts(q.b)]:[q]
const none=(q,op)=>q.k==='Bin'&&q.op===op&&((isMe(q.a)&&q.b.k==='None')||(isMe(q.b)&&q.a.k==='None')),two=(q,f,any,all)=>q.k==='Bin'&&((q.op===any&&(f(q.a)||f(q.b)))||(q.op===all&&f(q.a)&&f(q.b)))
const inside=(q,f)=>{const d=q.fnc||(q.k==='Id'&&q.sym?.kind==='fn'&&q.sym.d);if(!d?.expr||d.proving)return false;d.proving=true;try{return f(d.expr)}finally{d.proving=false}}
const never=q=>isMe(q)||(q.k==='Flag'&&q.v===false)||none(q,'!=')||(q.k==='Not'&&always(q.x))||two(q,never,'and','or')||inside(q,never)
const always=q=>(q.k==='Flag'&&q.v===true)||none(q,'==')||(q.k==='Not'&&never(q.x))||two(q,always,'or','and')||inside(q,always)
const signed=q=>alts(q).every(z=>never(z)||needsMe(z)||(z.k==='Bin'&&z.op==='and'&&(signed(z.a)||signed(z.b))))
function asked(needs,params){const o=new Set(),says=(q,p)=>(q.k==='Id'&&q.sym===p.sym)||kids(q).some(z=>says(z,p)),add=q=>{for(const p of params)if(!o.has(p)&&says(q,p)){o.add(p);if(p.init)add(p.init)}};if(needs)add(needs);return o}
return{isMe,needsMe,fnMe,alts,signed,asked}})();$m[16]=(()=>{const{bare}=$m[5]
const{Parser}=$m[4]
const{lex}=$m[6]
const P=k=>({k})
const T={num:P('num'),int:P('int'),text:P('text'),flag:P('flag'),time:P('time'),dur:P('dur'),money:P('money'),color:P('color'),size:P('size'),none:P('none'),file:P('file'),json:P('json'),unit:P('unit'),err:P('err'),page:P('page'),pen:P('pen')}
const list=of=>({k:'list',of})
const opt=of=>of.k==='opt'||of.k==='none'||of.k==='err'?of:({k:'opt',of})
const map=of=>({k:'map',of})
const secret=of=>of.k==='secret'||of.k==='err'?of:of.k==='opt'?opt(secret(of.of)):({k:'secret',of})
const rec=f=>({k:'rec',f:bare(f)})
const inside=(t,seen)=>{if(seen.has(t.d))return false;seen.add(t.d)
return(t.k==='shape'?Object.values(t.d.ftypes()):t.d.cases.flatMap(c=>c.fields.map(f=>f.ty))).some(x=>x&&holds(x,seen))}
function holds(t,seen=new Set()){t=r(t)
switch(t.k){case'secret':return true;case'rec':return Object.values(t.f).some(x=>holds(x,seen));case'shape':case'kind':return(t.args||[]).some(x=>holds(x,seen))||inside(t,seen);case'fn':return holds(t.ret,seen)}
return!!t.of&&holds(t.of,seen)}
const flat=t=>{t=r(t);return t.k==='opt'||t.k==='secret'?flat(t.of):['text','int','num','flag','money','time','dur','size','color','unit'].includes(t.k)}
function funs(t,seen=new Set()){t=r(t);if(['fn','var','tp'].includes(t.k))return true;if(t.k==='rec')return Object.values(t.f).some(x=>funs(x,seen))
if(t.k==='shape'||t.k==='kind'){if((t.args||[]).some(x=>funs(x,seen)))return true;if(seen.has(t.d))return false;seen.add(t.d);return(t.k==='shape'?Object.values(t.d.ftypes()):t.d.cases.flatMap(c=>c.fields.map(f=>f.ty))).some(x=>x&&r(x).k!=='tp'&&funs(x,seen))}
return!!t.of&&funs(t.of,seen)}
function takes(t,seen=new Set()){t=r(t);if(['var','tp','json'].includes(t.k))return true;if(t.k==='fn')return t.params.some(p=>funs(p))||takes(t.ret,seen);if(t.k==='rec')return Object.values(t.f).some(x=>takes(x,seen))
return t.k==='shape'||t.k==='kind'?funs(t):!!t.of&&takes(t.of,seen)}
function quiet(want,t){want=r(want);t=r(t);if(want.k==='opt')want=r(want.of);if(t.k==='opt'){const q=quiet(want,t.of);return q&&{t:opt(q.t),d:q.d}}
if(want.k==='fn'&&t.k==='fn')return r(want.ret).k==='unit'&&!['unit','err'].includes(r(t.ret).k)?{t:fnT(t.params,T.unit),d:1}:null
if((want.k==='list'||want.k==='map')&&t.k===want.k){const q=quiet(want.of,t.of);return q&&{t:{...t,of:q.t},d:[q.d]}}
if(t.k!=='rec'||!['rec','shape','map'].includes(want.k))return null
const w=want.k==='map'?null:fieldsOf(want),f={},d={};for(const k in t.f){const x=w?w[k]:want.of,q=x&&quiet(x,t.f[k]);if(q){f[k]=q.t;d[k]=q.d}}return Object.keys(d).length?{t:{...t,f:bare({...t.f,...f})},d}:null}
function vague(t){t=r(t);return t.k==='var'||t.k==='tp'||(t.of?vague(t.of):false)||(t.args||[]).some(vague)||(t.k==='rec'&&Object.values(t.f).some(vague))}
function files(t,seen=new Set()){t=r(t);if(t.k==='file')return true;if(t.k==='row')return false;if(t.k==='rec')return Object.values(t.f).some(x=>files(x,seen))
if(t.k==='shape'||t.k==='kind'){if(seen.has(t.d))return false;seen.add(t.d);return(t.args||[]).some(x=>files(x,seen))||(t.k==='shape'?Object.values(fieldsOf(t)):t.d.cases.flatMap(c=>c.fields.map(f=>f.ty))).some(x=>files(x,seen))}
return!!t.of&&files(t.of,seen)}
function seal(t){if(holds(t))return false
const w=q=>{q=r(q);if(q.k==='var')q.sealed=true;else if(q.of)w(q.of);else if(q.k==='rec')Object.values(q.f).forEach(w);else if(q.k==='fn')w(q.ret);else q.args?.forEach(w)};w(t);return true}
const veil=t=>{t=r(t);return t.k==='list'||t.k==='map'||t.k==='opt'?{...t,of:veil(t.of)}:t.k==='rec'?rec(Object.fromEntries(Object.entries(t.f).map(([n,x])=>[n,veil(x)]))):['unit','none','fn'].includes(t.k)?t:secret(t)}
const fnT=(params,ret)=>({k:'fn',params,ret})
let vid=0
const tvar=(bound=null)=>({k:'var',id:++vid,ref:null,bound})
const resetIds=()=>{vid=0;oid=0}
const r=t=>{while(t.k==='var'&&t.ref)t=t.ref;return t}
let oid=0
class Origin{constructor(){this.id=++oid;this.f=new Set();this.rel=new Map();this.to=new Set();this.all=false}
child(n){if(!this.rel.has(n))this.rel.set(n,new Origin());return this.rel.get(n)}}
const flow=(a,b)=>{if(a&&b&&a!==b)a.to.add(b)}
function usage(o,seen=new Map()){if(seen.has(o))return seen.get(o)
const u={all:o.all,f:new Set(o.f),rel:{}};seen.set(o,u)
const reach=new Set([o]);for(const q of reach)for(const n of q.to)reach.add(n)
for(const q of reach){if(q.all)u.all=true;q.f.forEach(x=>u.f.add(x))}
const names=new Set();for(const q of reach)for(const n of q.rel.keys())names.add(n)
for(const n of[...names].sort()){const merged=new Origin();for(const q of reach)if(q.rel.has(n))merged.to.add(q.rel.get(n));u.rel[n]=usage(merged,seen)}
return u}
const rowLabel=t=>{const fs=t.k==='row'?t.st.fmap:t.k==='rec'?t.f:t.d.ftypes();return['name','title','label','email'].find(q=>q in fs)||Object.keys(fs)[0]}
const row=(st,o=new Origin())=>({k:'row',st,o})
const eachRow=(t,f,seen=new Set())=>{t=r(t);if(seen.has(t))return;seen.add(t);if(t.k==='row')f(t);else if(t.of)eachRow(t.of,f,seen);else if(t.k==='rec')Object.values(t.f).forEach(x=>eachRow(x,f,seen));else if(t.args)t.args.forEach(x=>eachRow(x,f,seen))}
function show(t){t=r(t)
switch(t.k){case'list':return'list '+show(t.of)
case'map':return'map '+show(t.of)
case'secret':return'secret '+show(t.of)
case'opt':return(['list','map','fn'].includes(r(t.of).k)?`(${show(t.of)})`:show(t.of))+'?'
case'rec':return'{'+Object.entries(t.f).map(([n,x])=>n+' '+show(x)).join(', ')+'}'
case'fn':return'fn('+t.params.map(show).join(', ')+')'+(r(t.ret).k==='unit'?'':' '+show(t.ret))
case'row':return t.st.name
case'shape':case'kind':return t.d.name+(t.args?.length?'<'+t.args.map(show).join(', ')+'>':'')
case'var':return t.name||(!t.bound?'any':bounds[t.bound].includes('text')?'number or text':'number')
case'unit':return'nothing';case'dur':return'duration';case'err':return'unknown'
case'text':return t.fmt||'text'}
return t.k}
const isNum=t=>['num','int','money','dur'].includes(r(t).k)
const bounds={add:['num','int','money','dur','text','list'],ord:['num','int','money','dur','text','time'],sub:['num','int','money','dur'],mul:['num','int'],say:['num','int','text','size','color','json']}
const meet=(a,b)=>{if(!a||!b||a===b)return a||b;const k=[...new Set([...a.split('&'),...b.split('&')])].sort().join('&');bounds[k]||=bounds[a].filter(t=>bounds[b].includes(t));return k}
const okBound=(b,t)=>!b||t.k==='err'||t.k==='var'||bounds[b].includes(t.k)
function subst(t,m){t=r(t)
if(t.k==='var')return m.get(t)||t
if(t.k==='tp')return m.get(t.name)||t
if(t.of)return{...t,of:subst(t.of,m)}
if(t.k==='rec')return{...t,f:Object.fromEntries(Object.entries(t.f).map(([n,x])=>[n,subst(x,m)]))}
if(t.k==='fn')return{...t,params:t.params.map(x=>subst(x,m)),ret:subst(t.ret,m)}
if(t.args)return{...t,args:t.args.map(x=>subst(x,m))}
return t}
const occurs=(v,t)=>{t=r(t);return t===v||(t.of?occurs(v,t.of):t.k==='rec'?Object.values(t.f).some(x=>occurs(v,x)):t.k==='fn'?t.params.some(x=>occurs(v,x))||occurs(v,t.ret):t.args?t.args.some(x=>occurs(v,x)):false)}
const hides=(st,n)=>!st.rec&&!!st.rules?.some(q=>q.verbs.includes('read')&&q.only.includes(n)&&!q.all)
function rowHides(to,from){to=r(to);from=r(from);if(from.k==='opt')return rowHides(to,from.of);if(to.k==='opt')return rowHides(to.of,from);if(to.k==='list'&&from.k==='list')return rowHides(to.of,from.of)
if(from.k!=='row'||(to.k!=='rec'&&to.k!=='shape'))return null;const f=Object.keys(fieldsOf(to)).find(n=>hides(from.st,n));return f?{f,st:from.st.name}:null}
function assign(to,from){to=r(to);from=r(from)
if(to===from||to.k==='err'||from.k==='err')return true
if(to.k==='var'){if(occurs(to,from))return false;if(from.k==='var'){from.bound=meet(from.bound,to.bound);from.sealed||=to.sealed;to.ref=from;return true}if(!okBound(to.bound,from)||(to.sealed&&!seal(from)))return false;to.ref=from;return true}
if(from.k==='var'){if(to.k==='opt')return assign(to.of,from);if(from.sealed&&to.k==='secret')return assign(to.of,from);if(!okBound(from.bound,to)||(from.sealed&&!seal(to)))return false;from.ref=to;return true}
if(to.k==='secret'){const v=from.k==='secret'?from.of:from;if(r(to.of).k==='json'){eachRow(v,x=>{x.o.all=true});return r(v).k!=='fn'}return assign(to.of,v)}
if(from.k==='secret')return false
if(to.k==='opt')return from.k==='none'||assign(to.of,from.k==='opt'?from.of:from)
if(to.k==='num'&&from.k==='int')return true
if(to.k==='size'&&(from.k==='int'||from.k==='num'))return true
if(to.k==='json'){eachRow(from,x=>{x.o.all=true});return from.k!=='fn'&&seal(from)}
if(to.k==='rec'||to.k==='shape'){const tf=fieldsOf(to)
if(from.k==='row')return false
if(from.k==='shape'&&to.k==='shape')return from.d===to.d&&to.args.every((a,i)=>assign(a,from.args[i]))
if(from.k==='rec'||from.k==='shape'){const ff=fieldsOf(from);return Object.entries(tf).every(([n,t])=>n in ff?assign(t,ff[n]):r(t).k==='opt')&&(to.open||Object.keys(ff).every(n=>n in tf))}
return false}
if(to.k==='map'&&from.k==='rec')return Object.values(from.f).every(x=>assign(to.of,x))
if(to.k!==from.k)return false
switch(to.k){case'list':case'map':return assign(to.of,from.of)
case'row':if(to.st!==from.st)return false;flow(from.o,to.o);return true
case'kind':return to.d===from.d&&to.args.every((a,i)=>assign(a,from.args[i]))
case'fn':return to.params.length>=from.params.length&&from.params.every((p,i)=>assign(p,to.params[i]))&&assign(to.ret,from.ret)}
return true}
const fieldsOf=t=>{t=r(t);if(t.k==='rec')return t.f;if(t.k==='shape'){const m=new Map(t.d.tps.map((n,i)=>[n,t.args[i]]));return bare(Object.fromEntries(Object.entries(t.d.ftypes()).map(([n,x])=>[n,subst(x,m)])))}return bare({})}
function join(a,b){a=r(a);b=r(b)
if(a.k==='none')return b.k==='none'?b:opt(b)
if(b.k==='none')return opt(a)
if(a.k==='secret'||b.k==='secret'){const j=join(a.k==='secret'?a.of:a,b.k==='secret'?b.of:b);return j&&secret(j)}
if(a.k==='opt'||b.k==='opt'){const j=join(a.k==='opt'?a.of:a,b.k==='opt'?b.of:b);return j&&opt(j)}
if(a.k==='row'&&b.k==='row'&&a.st===b.st){const t=row(a.st);flow(a.o,t.o);flow(b.o,t.o);return t}
if(a.k==='list'&&b.k==='list'){const j=join(a.of,b.of);return j&&list(j)}
const mix=(t,o)=>o.loose&&!t.loose&&(t.k==='rec'||t.k==='shape')?{...t,loose:o.loose}:t
if(assign(a,b))return a.lo!==undefined||a.hi!==undefined||a.fmt?{k:a.k}:mix(a,b)
if(assign(b,a))return mix(b,a)
return null}
const cache=new Map()
function sig(s){if(!cache.has(s)){const p=new Parser(lex(s,null,0,s.length,true),{err(sp,c){throw Error('sig '+s+' '+c)}},s)
const params=[];if(p.eat('(')){while(!p.is(')')){const t=p.type();const o=!!p.eat('=');params.push({t,o});if(!p.eat(','))break}p.want(')')}
cache.set(s,{params,ret:p.isT('eof')?null:p.type()})}
const vars={}
const conv=n=>{if(!n)return T.unit;switch(n.t){case'list':return list(conv(n.of));case'map':return map(conv(n.of));case'secret':return secret(conv(n.of));case'opt':return opt(conv(n.of));case'fn':return fnT(n.params.map(conv),conv(n.ret));case'rec':return rec(Object.fromEntries(n.fields.map(f=>[f.name,conv(f.type)])))}if(n.name.length===1)return vars[n.name]||=tvar();if(n.name==='duration')return T.dur;if(!T[n.name])throw Error('sig type '+n.name);return T[n.name]}
const c=cache.get(s);return{params:c.params.map(p=>({t:conv(p.t),o:p.o})),ret:conv(c.ret),vars}}
const S=o=>o
const METHODS={text:S({length:'int',upper:'text',lower:'text',trim:'text',empty:'flag',has:'(text) flag',starts:'(text) flag',ends:'(text) flag',split:'(text) list text',replace:'(text, text) text',slice:'(int, int=) text',lines:'list text',words:'list text',repeat:'(int) text',pad:'(int, text=) text',number:'num?',int:'int?',reverse:'text',capital:'text',slug:'text',index:'(text) int'}),num:S({round:'(int=) num',floor:'int',ceil:'int',abs:'num',clamp:'(num, num) num',format:'text',text:'text',percent:'text',sqrt:'num',power:'(num) num'}),int:S({round:'(int=) num',floor:'int',ceil:'int',abs:'int',clamp:'(int, int) int',format:'text',text:'text',percent:'text',pad:'(int) text',sqrt:'num',power:'(num) num',odd:'flag',even:'flag'}),money:S({format:'text',num:'num',abs:'money'}),time:S({ago:'text',date:'text',clock:'text',year:'int',month:'int',day:'int',weekday:'int',hour:'int',minute:'int',iso:'text',startofday:'time',monthname:'text'}),dur:S({seconds:'num',minutes:'num',hours:'num',days:'num',text:'text'}),list:S({count:'int',empty:'flag',first:'a?',last:'a?',map:'(fn(a) b) list b',keep:'(fn(a) flag) list a',drop:'(fn(a) flag) list a',find:'(fn(a) flag) a?',any:'(fn(a) flag) flag',all:'(fn(a) flag) flag',sum:'(fn(a) b=) b',avg:'(fn(a) b=) num',min:'(fn(a) b=) b?',max:'(fn(a) b=) b?',sort:'(fn(a) b=) list a',sortdesc:'(fn(a) b=) list a',join:'(text) text',has:'(a) flag',index:'(a) int',take:'(int) list a',skip:'(int) list a',reverse:'list a',unique:'list a',group:'(fn(a) b) list {key b, items list a}',plus:'(a) list a',at:'(int) a?',chunks:'(int) list list a',reduce:'(b, fn(b, a) b) b'}),map:S({get:'(text) a?',has:'(text) flag',keys:'list text',values:'list a',count:'int'}),kind:S({label:'text',name:'text'}),json:S({get:'(text) json?',text:'text?',num:'num?',list:'list json'}),file:S({url:'text',name:'text',size:'int',type:'text'}),pen:S({width:'num',height:'num',rect:'(num, num, num, num, color, num=)',circle:'(num, num, num, color)',ring:'(num, num, num, color, num=)',line:'(num, num, num, num, color, num=)',text:'(num, num, text, color, num=)',centered:'(num, num, text, color, num=)',path:'(list list num, color, num=)',area:'(list list num, color)',image:'(text, num, num, num, num)'}),flag:S({}),color:S({}),size:S({})}
const MUTS={list:{add:'(a)',remove:'(a)',removeat:'(int)',clear:'',insert:'(int, a)',toggle:'(a)'},map:{set:'(text, a)',remove:'(text)',clear:''}}
const FNS={uid:{sig:'() text'},include:{sig:'(text) text'},here:{sig:'(text) text'},random:{sig:'(int, int) int'},noise:{sig:'(num, num=) num'},said:{sig:'(text=) list {text text, at duration, until duration}'},moment:{sig:'(text) duration'},ending:{sig:'(duration=) duration'},min:{sig:'(a, a) a'},max:{sig:'(a, a) a'},percent:{sig:'(num) size'},rem:{sig:'(num) size'},px:{sig:'(num) size'},mix:{sig:'(color, color, num) color'},fade:{sig:'(color, num) color'},json:{sig:'(a) text'},parse:{sig:'(text) json?'},money:{sig:'(num) money'},map:{sig:'() map a'},rgb:{sig:'(int, int, int) color'},wait:{sig:'(duration)',fx:'wait'},hash:{sig:'(secret text) text',fx:'srv'},sign:{sig:'(text, secret text) text',fx:'srv'},same:{sig:'(secret text, secret text) flag',fx:'srv'},copy:{sig:'(text)',fx:'ui'},download:{sig:'(text, text)',fx:'ui'},scrollto:{sig:'(text)',fx:'ui'},focus:{sig:'(text)',fx:'ui'},confirm:{sig:'(text) flag',fx:'ui'},reload:{sig:'()',fx:'ui'},sin:{sig:'(num) num'},cos:{sig:'(num) num'},atan:{sig:'(num, num) num'},lerp:{sig:'(num, num, num) num'},tween:{sig:'(num, duration=) num'},playback:{sig:'(text, flag)',fx:'ui'},seek:{sig:'(text, duration)',fx:'ui'},fullscreen:{sig:'(text)',fx:'ui'},share:{sig:'(text, text)',fx:'ui'},login:{sig:'(text, text)',fx:'auth'},logout:{sig:'()',fx:'auth'},time:{sig:'(int, int, int) time'}}
const HTTP={get:'(text, {headers map secret text}=) {status int, ok flag, text text, json json}',post:'(text, secret json, {headers map secret text}=) {status int, ok flag, text text, json json}'}
bare(METHODS,MUTS,FNS,HTTP,...Object.values(METHODS),...Object.values(MUTS))
return{P,T,list,opt,map,secret,rec,holds,flat,funs,takes,quiet,vague,files,seal,veil,fnT,tvar,resetIds,r,Origin,flow,usage,rowLabel,row,eachRow,show,isNum,meet,okBound,subst,occurs,rowHides,assign,fieldsOf,join,sig,METHODS,MUTS,FNS,HTTP}})();$m[17]=(()=>{const{r}=$m[16]
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const vlq=v=>{let o='';v=v<0?(-v<<1)|1:v<<1;do{let d=v&31;v>>>=5;if(v)d|=32;o+=B64[d]}while(v);return o}
const mark=(m,n)=>`\u0002${m.idx}:${n.s}\u0003`
function finish(text,mods,file){const maps=[];let out='',line=0,col=0,seg=[],ps=0,pl=0,pc=0,pcol=0
const starts=mods.map(m=>{const a=[0];for(let i=0;i<m.src.length;i++)if(m.src[i]==='\n')a.push(i+1);return a})
const re=/\u0002(\d+):(\d+)\u0003|\n|[^\u0002\n]+/g;let m
while((m=re.exec(text))){if(m[1]!==undefined){const f=+m[1],p=+m[2],a=starts[f];let lo=0,hi=a.length-1;while(lo<hi){const q=(lo+hi+1)>>1;a[q]<=p?lo=q:hi=q-1}
const c=p-a[lo];if(seg.length&&seg.at(-1)[0]===col)seg.pop();seg.push([col,f,lo,c])}else if(m[0]==='\n'){maps.push(seg);seg=[];out+='\n';line++;col=0}else{out+=m[0];col+=m[0].length}}
maps.push(seg)
const mappings=maps.map(l=>{pcol=0;return l.map(([c,f,sl,sc])=>{const s=vlq(c-pcol)+vlq(f-ps)+vlq(sl-pl)+vlq(sc-pc);pcol=c;ps=f;pl=sl;pc=sc;return s}).join(',')}).join(';')
return{code:out,map:{version:3,file,sources:mods.map(m=>m.file),sourcesContent:mods.map(m=>m.src),names:[],mappings}}}
function showExpr(v,t){t=t?r(t):{};if(v===null||v===undefined)return'none';if(v===true)return'yes';if(v===false)return'no';if(typeof v==='string')return t.k==='kind'?v:JSON.stringify(v);if(Array.isArray(v))return'['+v.map(x=>showExpr(x,t.of)).join(', ')+']';if(typeof v==='object')return v.$?`${v.$}(${Object.entries(v).filter(([k])=>k!=='$').map(([,x])=>showExpr(x)).join(', ')})`:'{'+Object.entries(v).map(([k,x])=>k+': '+showExpr(x)).join(', ')+'}';return String(Math.round(v*1e10)/1e10)}
return{mark,finish,showExpr}})();$m[15]=(()=>{const std=$m[3]
const{r,isNum}=$m[16]
const{showExpr}=$m[17]
class NotPure extends Error{}
class Failed extends Error{}
class Ret{constructor(v){this.v=v}}
class Evaluator{constructor({max=200000,fold=false}={}){this.n=max;this.fold=fold;this.depth=0}
no(w){throw new NotPure(w)}
step(){if(--this.n<0)this.no('it takes too many steps')}
get(env,sym){for(let e=env;e;e=e.up)if(e.v.has(sym))return e.v.get(sym);return undefined}
set(env,sym,v){for(let e=env;e;e=e.up)if(e.v.has(sym)){e.v.set(sym,v);return}this.no('it changes outside state')}
sub(up){return{up,v:new Map()}}
callFn(d,args){if(d.place!=='any'||d.waitOn)this.no(`${d.name} is not a pure function`)
if(++this.depth>400)this.no('it recurses too deeply')
try{const e=this.sub(null);d.params.forEach((p,i)=>e.v.set(p.sym,args[i]!==undefined?args[i]:p.init?this.x(p.init,e):null))
if(d.expr)return this.x(d.expr,e)
const o=this.body(d.body,e);return o instanceof Ret?o.v:null}finally{this.depth--}}
body(b,up){const e=this.sub(up);for(const s of b){const o=this.s(s,e);if(o)return o}return null}
s(n,e){this.step()
switch(n.k){case'Let':case'Var':{let v=this.x(n.x,e);if(n.orelse&&v==null)return this.body(n.orelse.body||[],e);e.v.set(n.sym,v);return null}
case'Return':return new Ret(n.x?this.x(n.x,e):null)
case'Fail':throw new Failed(this.x(n.x,e))
case'If':return this.t(this.x(n.cond,e))?this.body(n.then,e):n.els?this.body(n.els,e):null
case'For':{const l=this.x(n.list,e);let i=0;for(const it of l){this.step();const q=this.sub(e);q.v.set(n.item.sym,it);if(n.idx)q.v.set(n.idx.sym,i);i++;const o=this.body(n.body,q);if(o==='stop')break;if(o==='skip')continue;if(o)return o}if(!l.length&&n.empty)return this.body(n.empty,e);return null}
case'While':while(this.t(this.x(n.cond,e))){this.step();const o=this.body(n.body,e);if(o==='stop')break;if(o==='skip')continue;if(o)return o}return null
case'MatchS':{const a=this.arm(n,e);return a?this.body(a.a.body,a.e):null}
case'Assign':{let v=this.x(n.x,e);if(n.op!=='=')v=this.arith(n.op[0],this.x(n.target,e),v,n.target.ty,n.x.ty);this.assign(n.target,v,e);return null}
case'ExprStmt':this.x(n.x,e);return null
case'Try':try{return this.body(n.body,e)}catch(x){if(!(x instanceof Failed))throw x;const q=this.sub(e);if(n.name)q.v.set(n.name.sym,{message:x.message});return this.body(n.handler,q)}
case'Stop':return'stop';case'Skip':return'skip';case'Print':case'Pause':if(this.fold)this.no('it prints');return null}
this.no(`"${n.k.toLowerCase()}" is not a pure step`)}
assign(t,v,e){if(t.k==='Id')return this.set(e,t.sym,v)
if(t.lv!=='path')this.no('it writes to a store')
const p=[];let o=t;while(o.k!=='Id'){p.unshift(o.k==='Mem'?o.name:this.x(o.i,e));o=o.o}this.set(e,o.sym,std.$put(this.get(e,o.sym),p,()=>v))}
t(v){return v!==null&&v!==undefined&&v!==false}
arm(n,e){const v=this.x(n.x,e);for(const a of n.arms){const q=this.sub(e);if(a.pats.some(p=>this.pat(p,v,q))&&(!a.guard||this.t(this.x(a.guard,q))))return{a,e:q}}return null}
pat(p,v,e){if(p.k==='PAny')return true
if(p.k==='PLit')return std.$eq(v,this.x(p.x,e))
if(p.k==='PRange')return v!=null&&(!p.lo||v>=this.x(p.lo,e))&&(!p.hi||v<=this.x(p.hi,e))
if(p.case){if(p.case.fields.length?v?.$!==p.case.name:v!==p.case.name)return false;p.binds.forEach((b,i)=>e.v.set(b.sym,v[p.case.fields[i].name]));return true}
if(p.bind){if(v==null)return false;e.v.set(p.bind,v);return true}return false}
arith(op,a,b,ta,tb){const m=t=>r(t||{}).k==='money';if('+-*/'.includes(op)&&[ta,tb].some(t=>r(t||{}).k==='size'))return std.$sz(op,a,b)
switch(op){case'+':return Array.isArray(a)?[...a,...b]:a+b;case'-':return a-b;case'*':{const v=a*b;return m(ta)||m(tb)?Math.round(v):v}case'/':case'mod':if(b===0)throw new Failed('division by zero');if(op==='mod')return std.$mod(a,b);return m(ta)&&!m(tb)?Math.round(a/b):a/b}}
lam(n,e){if(n.k!=='Lam'){const f=this.x(n,e);return f}return(...a)=>{this.step();const q=this.sub(e);n.params.forEach((p,i)=>q.v.set(p.sym,a[i]));return this.x(n.x,q)}}
x(n,e){this.step()
switch(n.k){case'Num':if(n.coerce==='money')return std.$money(n.v);if(n.u){const u={ms:1,s:1e3,m:6e4,h:36e5,d:864e5,w:6048e5}[n.u];return u?n.v*u:std.$num(n.v)+(n.u==='vh'?'dvh':n.u)}return n.v
case'Flag':case'Color':return n.v;case'None':return null;case'Kw':return n.v
case'Str':return n.parts.map(p=>p.text??this.show(this.x(p.x,e),p.x.ty)).join('')
case'List':return n.items.flatMap(i=>i.spread?this.x(i.spread,e):[this.x(i,e)])
case'Rec':{const o={};for(const q of n.fill||[])o[q.name]=q.init?this.x(q.init,e):null;for(const i of n.items)if(i.spread)Object.assign(o,this.x(i.spread,e));else o[i.name]=this.x(i.x,e);return o}
case'Id':{if(n.field){const it=this.get(e,n.itsym);if(it===undefined)throw new NotPure('row');return it[n.name]}
if(n.theme)return({clear:'transparent',current:'currentColor',white:'#fff',black:'#000'})[n.name]||`var(--c-${n.name})`
const s=n.pick||n.sym;if(!s)this.no('unknown name')
if(s.kind==='case')return s.c.name
if(s.kind==='fn')return(...a)=>this.callFn(s.d,a)
const v=this.get(e,s);if(v!==undefined)return v
if(s.top&&s.kind==='let')return this.x(s.d.x,null)
this.no(`"${n.name}" is only known at run time`)}
case'Mem':{if(n.kall)return n.kall.cases.filter(c=>!c.fields.length).map(c=>c.name);if(n.kcase)return n.kcase.c.name;const o=this.x(n.o,e);if(o==null)return null;if(n.meth)return this.meth(n,o,[]);return o[n.name]??null}
case'Idx':{return std.$json_get(this.x(n.o,e),this.x(n.i,e))??null}
case'Not':return!this.t(this.x(n.x,e));case'Neg':return-this.x(n.x,e)
case'Bin':{if(n.op==='and')return this.t(this.x(n.a,e))&&this.t(this.x(n.b,e));if(n.op==='or')return this.t(this.x(n.a,e))||this.t(this.x(n.b,e))
const a=this.x(n.a,e),b=this.x(n.b,e)
switch(n.op){case'==':return std.$eq(a,b);case'!=':return!std.$eq(a,b);case'<':return a<b;case'<=':return a<=b;case'>':return a>b;case'>=':return a>=b;case'in':return std.$has(b,a)}
return this.arith(n.op,a,b,n.a.ty,n.b.ty)}
case'Range':{const a=this.x(n.a,e),b=this.x(n.b,e);if(b-a>1e5)this.no('the range is too large');return std.$range(a,b)}
case'Cond':return this.t(this.x(n.c,e))?this.x(n.a,e):this.x(n.b,e)
case'Match':{const a=this.arm(n,e);return a?this.x(a.a.body,a.e):null}
case'Is':{const v=this.pat(n.pat,this.x(n.a,e),this.sub(e));return n.neg?!v:v}
case'Or$':return this.x(n.a,e)??this.x(n.b,e)
case'Try$':try{return this.x(n.x,e)}catch(q){if(q instanceof Failed)return null;throw q}
case'Lam':return this.lam(n,e)
case'Query':{const l=this.x(n.src,e),on=f=>x=>{const q=this.sub(e);q.v.set(this.itOf(n),x);return f(q)};return std.$q(l,n.where&&on(q=>this.t(this.x(n.where,q))),n.by.length?n.by.map(b=>[on(q=>this.x(b.x,q)),b.desc]):null,n.limit&&this.x(n.limit,e),n.skip&&this.x(n.skip,e))}
case'Call':return this.call(n,e)
case'Paint':for(const q of[n.ang,n.rad,n.src,...(n.pos||[]),...n.stops.flatMap(s=>[s.c,s.a,s.b])])if(q)this.x(q,e);return'paint'}
this.no('it is not a pure value')}
itOf(n){let s=null;const w=q=>{if(s||!q||typeof q!=='object')return;if(q.itsym){s=q.itsym;return}if(q.k==='Id'&&q.sym?.kind==='it'){s=q.sym;return}for(const k of['a','b','c','x','o','i','f','args','parts','items']){const v=q[k];Array.isArray(v)?v.forEach(z=>w(z?.x&&!z.k?z.x:z)):w(v)}};w(n.where);n.by.forEach(b=>w(b.x));return s||{}}
meth(n,o,a){const k=n.meth,f=std[`$${k==='int'?'num':k}_${n.name}`];if(k==='kind')return n.name==='name'?(o.$||o):this.label(o,n.o.ty);if(!f)this.no(`.${n.name} runs at run time`);if(k==='list'&&n.name==='join'){let t=r(n.o.ty);while(t.k!=='list')t=r(t.of);return f(o,a[0],x=>this.show(x,t.of))}if(n.name==='ago')this.no('it depends on the clock');if(this.fold&&['format','percent','date','clock','monthname','year','month','day','weekday','hour','minute','startofday'].includes(n.name))this.no('it depends on the visitor');return f(o,...a)}
label(v,t){t=r(t);const d=(t.k==='opt'?r(t.of):t).d,c=d.cases.find(c=>c.name===(v?.$||v));return c?.label?.k==='Str'?this.x(c.label,null):c?.label?this.no('the label depends on the language'):std.$text_capital(c.raw||c.name)}
call(n,e){const A=()=>n.args.map(a=>a.k==='Lam'?this.lam(a,e):this.x(a,e))
if(n.shape)return Object.fromEntries(n.shape.fields.map((q,i)=>[q.name,n.argv[i]?this.x(n.argv[i],e):q.init?this.x(q.init,e):null]))
if(n.ccase){const o={$:n.ccase.c.name};n.ccase.c.fields.forEach((f,i)=>{o[f.name]=n.argv[i]?this.x(n.argv[i],e):null});return o}
if(n.fnc)return this.callFn(n.fnc,n.argv.map(a=>a?(a.k==='Lam'?this.lam(a,e):this.x(a,e)):undefined))
if(n.std){if(['uid','random','wait','hash','sign','same','copy','download','scrollto','focus','playback','seek','fullscreen','share','tween','here','confirm','reload','login','logout','signup','said','moment','ending'].includes(n.std))this.no(`${n.std} runs at run time`);return std['$'+n.std](...A())}
if(n.http||n.ext||n.get||n.cast)this.no('it needs the outside world')
if(n.mut){const v=std[`$mut_${n.mk}_${n.mut}`](this.x(n.f.o,e),...A());this.assign(n.f.o,v,e);return null}
if(n.meth){const o=this.x(n.f.o,e);if(o==null)return null;return this.meth(n.f,o,A())}
if(n.prop)return this.x(n.f,e)
const f=this.x(n.f,e);return f(...A())}
show(v,t){if(v==null)return'';t=r(t);if(this.fold&&['money','time','flag','kind'].includes((t.k==='opt'?r(t.of):t).k))this.no('it depends on the visitor');while(t.k==='opt'||t.k==='secret')t=r(t.of)
switch(t.k){case'list':return std.$list_join(v,', ',x=>this.show(x,t.of));case'num':case'int':return std.$num(v);case'money':return std.$money_format(v);case'time':return std.$time_date(v);case'dur':return std.$dur_text(v);case'flag':return std.$flag(v);case'kind':return this.label(v,t)}
return std.$say(v)}}
function runExamples(ck){for(const{d,q}of ck.exprs){const ev=new Evaluator(),dg=d.mod.diag,sp=[q.x.s,q.x.e]
try{if(ev.t(ev.x(q.x,ev.sub(null))))continue
const got=q.x.k==='Bin'&&['==','!=','<','>','<=','>='].includes(q.x.op)?showExpr(ev.x(q.x.a,ev.sub(null)),q.x.a.ty):'no'
dg.err(sp,'X001',{got})}catch(x){if(x instanceof NotPure)dg.err(sp,'X002',{why:x.message});else if(x instanceof Failed)dg.err(sp,'X001',{got:`failure "${x.message}"`});else throw x}}}
function constant(n){if(!n||n.rx||!n.ty)return undefined
try{return new Evaluator({max:5000,fold:true}).x(n,{up:null,v:new Map()})}catch(e){if(e instanceof NotPure||e instanceof Failed)return undefined;throw e}}
return{isNum,NotPure,Failed,Evaluator,runExamples,constant}})();$m[14]=(()=>{const{signed}=$m[13]
const{kids}=$m[12]
const{constant}=$m[15]
const flat=d=>d.path.map(p=>typeof p==='string'?p:'{}').join(''),named=d=>d.path.map(p=>typeof p==='string'?p:`{${p.name}}`).join('')
const shut=q=>!!q&&signed(q)
function siteOf(n){const v=constant(n),all=typeof v==='string',t=all?v:n?.k==='Str'?n.parts[0]?.text:undefined;if(v!==undefined&&!all)return'';if(t===undefined)return null
const m=/^[\s\x00-\x1f]*(?:(https?):[\/\\]*|[\/\\]{2,})([^\/\\?#]*)([\/\\?#])?/i.exec(t);if(!m)return all||/^\s*\/[^\/\\]/.test(t)?'':null
if(!all&&!m[3])return null;try{return new URL(`${(m[1]||'https').toLowerCase()}://${m[2]}`).origin}catch{return null}}
const rel=(ck,f)=>{const a=ck.app.mod.file.split('/').slice(0,-1),b=f.split('/');while(a.length&&a[0]===b[0]){a.shift();b.shift()}return(a.length?'../'.repeat(a.length):'./')+b.join('/')}
const jsName=(ck,d)=>{const spec=d.from.parts?.map(p=>p.text??'').join('')??'';return!/^\.\.?\//.test(spec)||!d.js?spec:rel(ck,d.js)}
const modName=(ck,m)=>{const f=m.file.replace(/\.hariri$/,''),p=/^hariri_modules\/(.+?)(\/main)?$/.exec(f);return p?p[1]:rel(ck,f)}
const fnName=(ck,d)=>d.name==='signup'||(d.mod!==ck.app.mod&&ck.fns.some(q=>q!==d&&q.name===d.name))?`${d.name} from ${JSON.stringify(modName(ck,d.mod))}`:d.name
const fnFrom=(ck,i)=>ck.fns.find(d=>d.name===i.fn&&modName(ck,d.mod)===i.from.replace(/\.hariri$/,''))
function reach(ck){const open=new Map(),sites=[],js=new Map(),put=(key,text,n,diag)=>{if(!open.has(key))open.set(key,{text,s:n.s,e:n.e,diag})}
for(const d of ck.pages)if(!shut(d.needs))put('page '+flat(d),'page '+named(d),{s:d.ps,e:d.pe},d.mod.diag)
for(const d of ck.stores)if(!d.built)for(const q of d.rules)if(q.all===true||(q.cond&&!signed(q.cond)))for(const v of q.verbs)for(const f of q.only.length?q.only:['']){const t=`${v} ${d.name}${f&&'.'+f}`;put(t,t,q,d.mod.diag)}
for(const d of ck.fns)if(d.wire&&d.place==='server'&&!shut(d.needs)){const t=fnName(ck,d);put(t,t,{s:d.ns,e:d.ne},d.mod.diag)}
for(const d of ck.apis)if(!shut(d.needs))put(`${d.method} ${flat(d)}`,`${d.method} ${named(d)}`,d,d.mod.diag)
const site=(kind,n,diag)=>{const at=n&&siteOf(n);if(n&&at!=='')sites.push({kind,at,s:n.s,e:n.e,diag})}
const walk=(n,diag,client)=>{if(n.k==='Call'){if(n.http)site('http',n.args[0],diag);if(n.std==='signup'&&client)put('signup','signup',n.f,diag)}
else if(n.k==='El'&&['image','video','audio','embed'].includes(n.tag))site(n.tag,n.args[0],diag)
else if(n.k==='Prop'&&n.name==='poster')site('image',n.args[0],diag)
if(n.fn==='picture'&&n.src)site('image',n.src,diag)
for(const q of kids(n))walk(q,diag,client)}
for(const m of ck.mods)for(const d of m.ast.decls){if(d.k==='UseJs'){if(!js.has(d.js))js.set(d.js,{text:jsName(ck,d),s:d.from.s,e:d.from.e,diag:m.diag})}else if(d.k==='Theme'){for(const i of d.items)for(const f of i.from||[])site('font',f,m.diag);walk({items:d.items.map(i=>({...i,from:null}))},m.diag)}
else if(d.k==='App')site('image',d.props.icon,m.diag);else if(!['Use','Test','Audit','Film'].includes(d.k))walk(d,m.diag,['Page','View','Layout'].includes(d.k)||(d.k==='Fn'&&d.place!=='server'))}
return{open,sites,js}}
function strict(ck){const L=ck.strict.items,at=ck.app.mod.diag,{open,sites,js}=reach(ck),say=(d,n,code,x)=>d.err([n.s,n.e],code,x),seen=new Set(),used=new Set()
for(const i of L)if(i.from!==undefined){const d=fnFrom(ck,i);if(d)i.key=fnName(ck,d)}
for(const d of ck.apis)if(ck.apis.some(q=>q!==d&&q.method===d.method&&flat(q)===flat(d)))say(d.mod.diag,d,'N005',{path:`${d.method} ${named(d)}`})
for(const i of L){const k=i.kind+' '+i.key;if(seen.has(k))say(at,i,'N002',{what:i.text});seen.add(k)}
const miss=new Map();for(const[k,o]of open)if(!seen.has('everyone '+k)){const at=o.diag.file+':'+o.s,m=miss.get(at);m?m.what+=', '+o.text:miss.set(at,{...o,what:o.text})}
for(const o of miss.values())say(o.diag,o,'S025',{what:o.what})
const file=i=>ck.opts.host?.resolve?.(i.key,ck.app.mod.file,true)??null,files=new Map(L.filter(i=>i.kind==='js').map(i=>[file(i)??i.key,i]));for(const[f,o]of js)if(!files.has(f))say(o.diag,o,'S027',{what:o.text})
for(const q of sites){if(q.at===null){if(L.some(i=>i.kind===q.kind))for(const i of L){if(i.kind===q.kind)used.add(i)}else if(q.kind==='http')say(q.diag,q,'S031',{});continue}const i=L.find(i=>i.kind===q.kind&&i.key===q.at);if(i)used.add(i);else say(q.diag,q,'S028',{kind:q.kind,at:q.at})}
for(const i of L)if(i.kind==='everyone'?!open.has(i.key):i.kind==='js'?!js.has(file(i)??i.key):!used.has(i))say(at,i,'S030',{what:i.text})}
const allow=ck=>{const of=(...k)=>[...new Set(ck.strict.items.filter(i=>k.includes(i.kind)).map(i=>i.key))].sort();return{http:of('http'),image:of('image'),media:of('video','audio'),font:of('font')}}
return{siteOf,jsName,fnFrom,reach,strict,allow}})();$m[18]=(()=>{const{bare}=$m[5]
const THEME={brand:{v:'#1f5c4d',dark:'#7fd1b9'},onbrand:{v:'#ffffff',dark:'#0d1f1a'},ink:{v:'#1b1f1d',dark:'#e9eeeb'},paper:{v:'#ffffff',dark:'#121614'},surface:{v:'#f4f6f5',dark:'#1b211e'},muted:{v:'#5b6661',dark:'#9aa6a0'},line:{v:'#dbe1de',dark:'#2e3733'},good:{v:'#1a7f4b',dark:'#5fd39a'},bad:{v:'#b3261e',dark:'#ff9a92'},warn:{v:'#8a5a00',dark:'#f0c060'},white:{v:'#ffffff',dark:'#ffffff'},black:{v:'#000000',dark:'#000000'}}
function rgb(h){if(!/^#/.test(h||''))return null;let s=h.slice(1);if(s.length<6)s=[...s].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(s.slice(i,i+2),16))}
function lum(h){const c=rgb(h);if(!c)return null;const[r,g,b]=c.map(v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4});return 0.2126*r+0.7152*g+0.0722*b}
function contrast(a,b){const x=lum(a),y=lum(b);if(x===null||y===null)return null;return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
const onColor=h=>{const w=contrast('#ffffff',h),k=contrast('#111111',h);return w>=4.5||w>=k?'#ffffff':'#111111'}
bare(THEME)
return{THEME,rgb,lum,contrast,onColor}})();$m[11]=(()=>{const{HTMLISH}=$m[4]
const{kids}=$m[12]
const{asked,signed}=$m[13]
const{strict,fnFrom}=$m[14]
const{parse}=$m[4]
const{T,r,list,opt,map,secret,rec,fnT,tvar,row,Origin,flow,show,isNum,okBound,subst,assign,fieldsOf,join,sig,METHODS,MUTS,FNS,HTTP,eachRow,rowLabel,holds,seal,veil,occurs,rowHides,meet,files,vague,flat,funs,quiet}=$m[16]
const{TAGS,propOf,VARIANTS,WHEN,GIVES,COLORS,MOTION_NAMES}=$m[8]
const{near}=$m[9]
const{contrast,THEME}=$m[18]
const{constant}=$m[15]
const{$dash}=$m[3]
const secs=ms=>+(ms/1000).toFixed(3)+'s'
const plainPath=f=>{const o=[];for(const x of String(f).normalize('NFC').replace(/\\/g,'/').split('/'))if(x==='..'&&o.length&&o.at(-1)!=='..')o.pop();else if(x&&x!=='.')o.push(x);return o.join('/').toLowerCase()}
const keeps=(list,f)=>list.some(g=>new RegExp('^'+plainPath(g).split('*').map(x=>x.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$').test(plainPath(f)))
const ALIEN={Math:'n.round, n.floor, n.ceil, n.abs',Date:'now',fetch:'http.get(…)',axios:'http.get(…)',parseInt:'x.int',parseFloat:'x.num',Number:'x.num',int:'x.int',float:'x.num',str:'"{x}"',String:'"{x}"',JSON:'json(…), parse(…)',localStorage:'var x = … saved',sessionStorage:'var x = … saved',setTimeout:'wait(2s)',sleep:'wait(2s)',setInterval:'every 2s',alert:'notice',useState:'var',useEffect:'on change',Promise:'together',require:'use',None:'none',nil:'none',NULL:'none',Null:'none',True:'yes',TRUE:'yes',False:'no',FALSE:'no',range:'0..n',len:'.count',console:'print'}
const AUDIT='store Audit\n  n int unique\n  at time\n  who text\n  person text\n  ip text\n  via text\n  verb text\n  store text\n  row text index\n  changes list {field text, before text?, after text?, hidden flag}\n  seal text\n'
const WORDS=new Set(['yes','no','none','not','if','match','true','false','null','undefined'])
const JSRES=new Set('p v E ev break case catch class const continue debugger default delete do else enum export extends finally for function if import in instanceof new return super switch this throw try typeof var void while with yield let static await async eval arguments implements interface package private protected public undefined NaN Infinity Object Array String Number Math Date JSON Promise Map Set Symbol Error'.split(' '))
const EXITS=new Set(['Return','Fail','Go','Stop','Skip'])
const SLOW=new Set(['wait','net','ext','auth'])
const AUTH=new Set(['login','logout','signup']),KNOWN=new Set([...Object.values(METHODS),...Object.values(MUTS),HTTP].flatMap(o=>Object.keys(o)))
const loose=(t,seen=new Set())=>{t=r(t);if(t.k==='json'||t.k==='map')return true;if(seen.has(t.d||t))return false;seen.add(t.d||t);return!!(t.of&&loose(t.of,seen))||(t.k==='rec'||t.k==='shape'?Object.values(fieldsOf(t)||{}).some(x=>loose(x,seen)):t.k==='kind'&&t.d.cases.some(c=>c.fields.some(f=>f.ty&&loose(f.ty,seen))))}
const ACTS={Return:'return',Fail:'fail',Print:'print',Notice:'notice',Go:'go',Delete:'delete',Expect:'expect',Try:'try',Together:'together',Background:'background',As:'as',Stop:'stop',Skip:'skip',Pause:'debug'}
const plain=t=>String(t).normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]/gu,'')
const seek=(W,k,c)=>{for(let i=c;i+k.length<=W.length;i++)if(k.every((t,j)=>W[i+j].t===t))return i;return-1}
function boxOf(sym){const seen=new Set(),found=new Set(),go=(s,same)=>{if(!s||seen.has(s))return;seen.add(s);for(const to of s.goes||[])if(typeof to==='string'){if(!same||to==='password')found.add(to)}else go(to.same||to.sym,same||!!to.same)}
go(sym);return['password','email','url'].find(k=>found.has(k))}
class Checker{constructor(mods,opts={}){this.casts=[]
this.mods=mods;this.opts=opts;this.stores=[];this.pages=[];this.fns=[];this.views=[];this.tests=[];this.apis=[];this.jobs=[];this.externs=[];this.tops=[];this.motions=[];this.looks=[];this.kinds=[];this.films=[];this.themes=new Map()
this.app=null;this.theme=[];this.colors=new Map();this.queries=[];this.ops=new Map();this.names=new Map();this.links=[];this.exprs=[];this.uses=new Set();this.narrow=new Map();this.rx=false;this.meO=new Origin()}
err(n,code,x){const s=n.s??n.ns,e=n.e??n.ne;if(code==='S005')this.told=[this.diag,s,e];if(code==='S001'&&this.told?.[0]===this.diag&&this.told[1]>=s&&this.told[2]<=e)return;this.diag.err([n.s??n.ns,n.e??n.ne],code,x)}
warn(n,code,x){this.diag.warn([n.s??n.ns,n.e??n.ne],code,x)}
js(name){let b=JSRES.has(name)?name+'$':name,c=b,i=2;while(this.names.has(c))c=b+'$'+i++;this.names.set(c,1);return c}
run(){this.mk=new Map();this.odd=new Set()
const fnT=t=>!!t&&(t.t==='fn'||fnT(t.of)),odd=n=>{if(n.name&&fnT(n.type))this.odd.add(n.name);if(n.k==='Rec')for(const i of n.items)if(i.name&&['Lam','Id','Mem'].includes(i.x?.k))this.odd.add(i.name);for(const k in n){const v=n[k];if(v&&typeof v==='object')Array.isArray(v)?v.forEach(x=>x&&typeof x==='object'&&odd(x)):odd(v)}}
for(const m of this.mods)m.ast.decls.forEach(odd)
for(const m of this.mods)this.declare(m)
this.strict=this.app?.props.strict;if(this.strict&&!this.audit){const m=this.app.mod,{s,e}=this.strict;this.enter(m);this.logOf({k:'Audit',s,e,w:e-s,mod:m,skip:[],show:[],rules:[]},m.put)}
this.wear();for(const m of this.mods)this.imports(m)
if(this.app?.props.languages)this.langs=this.app.props.languages
for(const m of this.mods){this.enter(m);this.shapes(m)}
this.user=this.stores.find(s=>s.login)||null
for(const m of this.mods){this.enter(m);this.storesOf(m)}
this.auditOf();for(const m of this.mods){this.enter(m);for(const d of m.ast.decls)if(d.k==='Let'||d.k==='Var')this.top(d)}
for(const f of this.fns)this.fn(f)
for(const m of this.mods){this.enter(m);for(const d of m.ast.decls)this.decl(d)}
this.place();this.linkcheck();this.unused();this.shut()
return this}
enter(m){this.mod=m;this.diag=m.diag;this.scope=m.scope;this.ctx={side:'any',fx:null};this.narrow=new Map()}
field(n){if(n.name&&Object.hasOwn(Object.prototype,n.name)){this.err({s:n.ns??n.s,e:n.ne??n.e},'N021',{name:n.name});return false}return true}
word(n){if(WORDS.has(n.name))this.err({s:n.ns??n.s,e:n.ne??n.e},'N020',{name:n.name})}
declare(m){m.scope={up:null,v:new Map(),top:true};this.mod=m;this.diag=m.diag
const put=(d,kind,x={})=>{this.word(d)
const old=m.scope.v.get(d.name);if(old){this.err({s:d.ns,e:d.ne},'N001',{name:d.name});d.sym={name:d.name,kind,d,mod:m,top:true,js:this.js(d.name),s:d.ns,e:d.ne,uses:[],...x};return null}
const sym={name:d.name,kind,d,mod:m,top:true,js:this.js(d.name),s:d.ns,e:d.ne,uses:[],...x};d.sym=sym;m.scope.v.set(d.name,sym);return sym}
m.put=put;for(const d of m.ast.decls){d.mod=m
switch(d.k){case'App':if(this.app)this.err(d,'N002',{what:'app'});this.app=d;break
case'Theme':if(d.name){if(this.themes.has(d.name))this.err({s:d.ns,e:d.ne},'N001',{name:d.name});this.themes.set(d.name,d);break}for(const i of d.items){this.theme.push(i);if(i.type==='color')this.colors.set(i.name,i)}break
case'Store':if(put(d,'store')){if(this.stores.some(s=>s.name===d.name))this.err({s:d.ns,e:d.ne},'N001',{name:d.name});this.stores.push(d)}break
case'Shape':put(d,'shape');break
case'Kind':if(put(d,'kind')){this.kinds.push(d);for(const c of d.cases){this.word(c);if(d.cases.find(x=>x.name===c.name)!==c){this.err(c,'N001',{name:c.name});continue}const o=m.scope.v.get(c.name);if(o&&o.kind!=='case')this.err(c,'N001',{name:c.name});else if(o)(o.more||=[o]).push({name:c.name,kind:'case',d,c,top:true,mod:m,uses:[]});else m.scope.v.set(c.name,{name:c.name,kind:'case',d,c,top:true,mod:m,s:c.s,e:c.e,uses:[]})}}break
case'Fn':if(put(d,'fn'))this.fns.push(d);break
case'View':if(!/^\p{Lu}/u.test(d.name)&&!/^\p{Lo}/u.test(d.name))this.warn({s:d.ns,e:d.ne},'W001',{name:d.name[0].toUpperCase()+d.name.slice(1)});if(put(d,'view'))this.views.push(d);break
case'Page':this.pages.push(d);break
case'Film':if(put(d,'film'))this.films.push(d);break
case'Layout':if(this.layout)this.err(d,'N002',{what:'layout'});this.layout=d;break
case'Look':put(d,'look');break
case'Motion':if(put(d,'motion'))this.motions.push(d);break
case'Secret':put(d,'secret');this.secrets=(this.secrets||[]);this.secrets.push(d);break
case'Test':this.tests.push(d);break
case'Every':this.jobs.push(d);break
case'Audit':if(this.audit){this.err({s:d.s,e:d.s+1},'N002',{what:'audit'});break}this.logOf(d,put);break
case'Seed':if(this.seed)this.err(d,'N002',{what:'seed'});this.seed=d;break
case'Api':this.apis.push(d);break
case'UseJs':for(const x of d.sigs){x.from=d;if(put(x,'extern'))this.externs.push(x)}break
case'Let':case'Var':put(d,d.k==='Var'?'var':'let',{reactive:d.k==='Var'});this.tops.push(d);break}}}
logOf(d,put){this.audit=d;const st=parse(AUDIT,{err(){},warn(){}}).decls[0],at={s:d.s,e:d.s+(d.w||5)},go=n=>{for(const k in n){const v=n[k];if(k==='s'||k==='ns')n[k]=at.s;else if(k==='e'||k==='ne')n[k]=at.e;else if(v&&typeof v==='object')go(v)}}
go(st);st.built=1;st.rules=d.rules;st.mod=d.mod;d.store$=st;const old=this.stores.find(q=>q.name===st.name);if(old)old.mod.diag.err([old.ns,old.ne],'N001',{name:st.name});else if(put(st,'store'))this.stores.push(st)}
auditOf(){const A=this.audit;if(!A)return;this.enter(A.mod);for(const w of['skip','show'])for(const q of A[w]){const s=this.look(q.store),d=s?.kind==='store'&&!s.d.built?s.d:null;if(!d){this.err({s:q.ss,e:q.se},'N018',{name:q.store,near:near(q.store,this.stores.filter(x=>!x.built).map(x=>x.name))});continue}this.ref(s,{s:q.ss,e:q.se});if(!q.field)continue
const f=d.fmap[q.field];if(!f)this.err(q,'N004',{name:q.field,on:d.name,near:near(q.field,Object.keys(d.fmap))});else if(w==='show'&&holds(f.ty))this.err(q,'S001',{what:'the audit log'})}}
wear(){const base=new Set([...Object.keys(THEME),...this.theme.map(i=>i.name)]),from=this.app?.props.theme,film=this.opts.film&&this.films.find(d=>d.name===this.opts.film)?.set.theme,near$=n=>near(n,[...this.themes.keys()])
for(const d of this.themes.values())for(const i of d.items)if(i.type==='color'&&!base.has(i.name))d.mod.diag.err([i.s,i.e],'N023',{name:i.name,theme:d.name})
if(from&&!this.themes.has(from.name))this.app.mod.diag.err([from.s,from.e],'N022',{name:from.name,near:near$(from.name)})
for(const d of this.films){const t=d.set.theme;if(t&&!this.themes.has(t.v))d.mod.diag.err([t.s,t.e],'N022',{name:t.v,near:near$(t.v)})}
this.film=this.opts.film?this.films.find(d=>d.name===this.opts.film):null;this.worn=this.opts.theme||film?.v||from?.name;const d=this.themes.get(this.worn);if(d)for(const i of d.items){this.theme=this.theme.filter(x=>x.name!==i.name);this.theme.push(i);if(i.type==='color')this.colors.set(i.name,i)}
for(const i of this.theme)if(i.type==='travel'&&!MOTION_NAMES.includes(i.m.v)){const m=this.motions.find(q=>q.name===i.m.v);if(m)i.m.sym=m.sym;else(m0=>m0.err([i.m.s,i.m.e],'N011',{name:i.m.v,near:near(i.m.v,[...MOTION_NAMES,...this.motions.map(q=>q.name)])}))(this.mods.find(q=>q.ast?.some?.(d=>d.k==='Theme'&&d.items.includes(i)))?.diag||this.mods.at(-1).diag)}}
imports(m){this.enter(m)
for(const d of m.ast.decls)if(d.k==='Use'&&d.target){if(!d.names.length){for(const[n,s]of d.target.scope.v)if(!m.scope.v.has(n)&&!s.imported)m.scope.v.set(n,s)}
else for(const n of d.names){const s=d.target.scope.v.get(n.name)
if(!s){this.err(n,'N003',{name:n.name,from:d.target.file,near:near(n.name,[...d.target.scope.v.keys()])});continue}
if(m.scope.v.has(n.as)&&m.scope.v.get(n.as)!==s){this.err(n,'N001',{name:n.as});continue}
m.scope.v.set(n.as,s);this.ref(s,n)
if(s.kind==='kind')for(const c of s.d.cases)if(!m.scope.v.has(c.name))m.scope.v.set(c.name,d.target.scope.v.get(c.name))}}}
ty(n,tps){if(!n)return null
switch(n.t){case'opt':return opt(this.ty(n.of,tps));case'list':return{...list(this.ty(n.of,tps)),...(n.lo!==undefined&&{lo:n.lo,hi:n.hi})};case'map':return map(this.ty(n.of,tps));case'secret':return secret(this.ty(n.of,tps))
case'fn':return fnT(n.params.map(p=>this.ty(p,tps)),n.ret?this.ty(n.ret,tps):T.unit)
case'rec':n.fields.forEach(f=>this.field(f));return rec(Object.fromEntries(n.fields.map(f=>[f.name,this.ty(f.type,tps)])))
case'inline':{const d={k:'Kind',name:n.nm||'kind',tps:[],cases:n.cases,s:n.s,e:n.e,inline:true};d.sym={js:this.js('K$'+(n.nm||'kind').replace('.','_')),kind:'kind',d};this.kinds.push(d);for(const c of n.cases)if(!this.scope.v.has(c.name))this.scope.v.set(c.name,{name:c.name,kind:'case',d,c,top:true,mod:this.mod,s:c.s,e:c.e,uses:[]});else{const o=this.scope.v.get(c.name);if(o.kind==='case')(o.more||=[o]).push({name:c.name,kind:'case',d,c,top:true,uses:[]})}for(const c of n.cases)for(const f of c.fields||[]){this.field(f);if(c.fields.find(x=>x.name===f.name)!==f)this.err({s:f.ns??f.s,e:f.ne??f.e},'N001',{name:f.name});f.ty||=this.ty(f.type)}return{k:'kind',d,args:[]}}}
const b={...(n.lo!==undefined&&n.lo!==null?{lo:n.lo}:{}),...(n.hi!==undefined&&n.hi!==null?{hi:n.hi}:{})}
if(tps?.includes(n.name))return tps.map?.get?.(n.name)||{k:'tp',name:n.name}
if(['email','url'].includes(n.name))return{k:'text',fmt:n.name,hi:320,...b}
if(n.name==='password'){if(this.strict&&!n.weak&&[n.lo,n.hi].some(x=>x!==undefined&&x!==null&&x<12)){n.weak=1;this.err(n,'S029',{})}return secret({k:'text',fmt:'password',lo:this.strict?12:8,hi:200,...b})}
if(['image','video','file'].includes(n.name))this.takesFiles=true
if(n.name==='image'||n.name==='video')return{k:'file',media:n.name}
if(n.name==='duration')return T.dur
if(n.name!=='err'&&n.name!=='none'&&n.name!=='unit'&&n.name!=='page'&&T[n.name])return Object.keys(b).length?{k:n.name,...b}:T[n.name]
const s=this.look(n.name)
if(s){this.ref(s,n)
if(s.kind==='store'&&n.field){const f=s.d.fmap?.[n.field]||s.d.fields.find(x=>x.name===n.field);if(f&&!f.ty){if(f.type.t==='inline')f.type.nm=s.d.name+'.'+f.name;f.ty=this.ty(f.type)}if(f){const t=r(f.ty);return t.k==='secret'?t.of:t.k==='opt'&&r(t.of).k==='secret'?opt(r(t.of).of):f.ty}this.err(n,'N004',{name:n.field,on:s.d.name,near:near(n.field,s.d.fields.map(x=>x.name))});return T.err}
if(s.kind==='store')return row(s.d)
if(s.kind==='shape'||s.kind==='kind'){if(n.args.length!==s.d.tps.length)this.err(n,'T001',{name:n.name,want:s.d.tps.length,got:n.args.length});return{k:s.kind,d:s.d,args:s.d.tps.map((_,i)=>n.args[i]?this.ty(n.args[i],tps):T.err)}}}
const pool=['num','int','text','flag','time','duration','money','color','email','url','password','image','video','file','json',...this.typeNames()]
this.err(n,'T002',{name:n.name,near:{string:'text',str:'text',boolean:'flag',bool:'flag',number:'num',float:'num',integer:'int',date:'time',array:'list'}[n.name.toLowerCase()]||near(n.name,pool)});return T.err}
typeNames(){const o=[];for(let s=this.scope;s;s=s.up)for(const[n,x]of s.v)if(['store','shape','kind'].includes(x.kind))o.push(n);return o}
shapes(m){for(const d of m.ast.decls){if(d.k==='Shape'){let c;d.ftypes=()=>{if(!c){const sv=[this.mod,this.diag,this.scope];this.enter(m);c=Object.fromEntries(d.fields.map(f=>[f.name,this.ty(f.type,d.tps)]));[this.mod,this.diag,this.scope]=sv}return c}}if(d.k==='Kind')for(const c of d.cases)for(const f of c.fields)f.node=d}}
storesOf(m){const once=fs=>fs.forEach(f=>{this.field(f);if(fs.find(x=>x.name===f.name)!==f)this.err({s:f.ns??f.s,e:f.ne??f.e},'N001',{name:f.name})})
for(const d of m.ast.decls)if(d.k==='Shape'){once(d.fields);d.ftypes()}else if(d.k==='Kind')for(const c of d.cases){once(c.fields);for(const f of c.fields)f.ty=this.ty(f.type,d.tps)}
for(const d of m.ast.decls)if((d.k==='Shape'||d.k==='Kind')&&d.tps.length){const seen=new Set(),todo=[{k:d.k.toLowerCase(),d,args:d.tps.map(n=>({k:'tp',name:n}))}],walk=t=>{t=r(t);if(t.k==='kind'||t.k==='shape')todo.push(t);else if(t.of)walk(t.of);else if(t.k==='rec')Object.values(t.f).forEach(walk)}
for(let t;(t=todo.pop())&&seen.size<60;){const k=show(t);if(seen.has(k))continue;seen.add(k);const mp=new Map(t.d.tps.map((n,i)=>[n,t.args[i]]));for(const x of t.k==='shape'?Object.values(t.d.ftypes()):t.d.cases.flatMap(c=>c.fields.map(f=>f.ty||=this.ty(f.type,t.d.tps))))walk(subst(x,mp))}
if(seen.size>=60)this.err({s:d.ns??d.s,e:d.ne??d.e},'T038',{name:d.name})}
const stores=[...m.ast.decls.filter(d=>d.k==='Store'),...(this.audit?.mod===m?[this.audit.store$]:[])]
for(const d of stores){d.fmap=Object.create(null)
for(const f of d.fields){this.word(f);this.field(f);if(d.fmap[f.name]||f.name==='id'){this.err(f,'N001',{name:f.name});f.ty=T.err;continue}
if(f.type.t==='inline')f.type.nm=d.name+'.'+f.name
let t=f.ty||this.ty(f.type);if(f.mods.secret)t=secret(t);f.ty=t;d.fmap[f.name]=f
const b=r(t.k==='opt'?t.of:t);if(b.k==='row'&&b.st.k!=='Store')f.ty=T.err
if(b.k==='fn')this.err(f,'T003',{type:show(t)});if(f.mods.unique&&loose(t))this.err(f,'T040',{name:f.name,type:show(t)})}}
for(const d of m.ast.decls)if(d.k==='Shape'){const t=d.ftypes();for(const f of d.fields)if(f.init){f.ctx=this.ctx={side:'any',fx:new Map(),calls:new Map()};this.fit(f.init,t[f.name],'default')}}
for(const d of stores){for(const f of d.fields)if(f.init){f.ctx=this.ctx={side:'server',fx:new Map(),calls:new Map(),trusted:true};this.withFacts(this.user?[['me',row(this.user,this.meO)]]:[],()=>this.fit(f.init,f.ty,'default'))}
for(const ru of d.rules){for(const o of ru.only)if(!d.fmap[o])this.err(ru,'N004',{name:o,on:d.name,near:near(o,Object.keys(d.fmap))})
if(ru.cond){ru.ctx=this.ctx={side:'server',fx:new Map(),calls:new Map(),trusted:true,rule:true};this.withFacts(this.user?[['me',row(this.user,this.meO)]]:[],()=>this.fieldScope(row(d),()=>this.cond(ru.cond)));const c=ru.cond;if(c.k==='Flag')ru.all=c.v}}
if(d.login){const f=d.fmap[d.login.field];if(!f)this.err(d.login,'N004',{name:d.login.field,on:d.name,near:near(d.login.field,Object.keys(d.fmap))});else f.mods.unique=true;if(!d.fields.some(x=>r(x.ty).k==='secret'&&r(x.ty).of.fmt==='password'))this.err(d.login,'S004',{store:d.name})}}}
aRule(st){if(st.built)return this.user?.fields.some(f=>f.name==='role')?'when me.role == admin':'when me';if(st===this.user)return'when it == me';const f=Object.values(st.fmap||{}).find(f=>{let t=f.ty&&r(f.ty);if(t?.k==='opt')t=r(t.of);return this.user&&t?.k==='row'&&t.st===this.user});return f?`when ${f.name} == me`:this.user?'when me':'everyone'}
rulesFor(st,verb,field){const all=st.rules.filter(x=>x.verbs.includes(verb));const sp=field?all.filter(x=>x.only.includes(field)):[];return sp.length?sp:all.filter(x=>!x.only.length)}
open(st,verb){return this.rulesFor(st,verb).some(x=>x.all===true)}
top(d){this.at=d;this.top_(d)}
top_(d){d.ctx=this.ctx={side:'any',fx:new Map(),calls:new Map(),top:true};const t=d.type?this.ty(d.type):null;const x=t?(this.fit(d.x,t,'value'),t):this.x(d.x);d.sym.type=this.settle(x);this.leak(d.x,d.sym.type,'page');d.sym.reactive=d.k==='Var'||!!d.x.rx;d.fx=this.ctx.fx;d.done=true}
settle(t){t=r(t);if(t.k==='none')return opt(tvar());if(t.lo!==undefined||t.fmt)return t.k==='text'&&!t.fmt?T.text:t;return t}
deft(p,t,js){const c=this.ctx,{fx,calls}=c;p.fx=c.fx=new Map();p.calls=c.calls=new Map();this.fit(p.init,t,'default');if(js)this.whole(p.init);c.fx=fx;c.calls=calls;for(const k of['fx','calls'])for(const[a,b]of p[k])if(!c[k].has(a))c[k].set(a,b)}
fn(d){if(d.done)return;if(d.busy)return;d.busy=true
const sv=this.save();this.enter(d.mod)
const tps=[...d.tps];tps.map=new Map(d.tps.map(n=>{const v=tvar();v.name=n;v.rigid=true;return[n,v]}))
this.scope={up:d.mod.scope,v:new Map()}
d.ctx=this.ctx={side:d.trusted||d.server||d.needs?'server':'any',fx:new Map(),calls:new Map(),fn:d,trusted:d.trusted,ret:d.ret?this.ty(d.ret,tps):null}
d.pt=d.params.map(p=>{const t=p.type?this.ty(p.type,tps):tvar();if(p.init)this.deft(p,t);return t});d.params.forEach((p,i)=>this.def(p,'param',d.pt[i]))
if(d.needs)this.cond(d.needs)
const nf=d.needs?this.facts(d.needs).yes:[]
this.withFacts(nf,()=>{if(d.expr){if(d.ctx.ret)this.fit(d.expr,d.ctx.ret,'result');else d.ctx.ret=this.x(d.expr)}
else{d.rets=0;const ends=this.stmts(d.body,'act');if(!d.ctx.ret)d.ctx.ret=T.unit;else if(r(d.ctx.ret).k!=='unit'&&!ends&&r(d.ctx.ret).k!=='opt')this.err({s:d.ns,e:d.ne},'T004',{name:d.name,type:show(d.ctx.ret)})}})
d.rt=d.ctx.ret;d.done=true
for(const q of d.expects){this.ctx={side:'any',fx:new Map(),calls:new Map()};this.scope={up:d.mod.scope,v:new Map()};this.cond(q.x);this.exprs.push({d,q})}
this.restore(sv)}
save(){const o=[this.mod,this.diag,this.scope,this.ctx,this.narrow,this.rx,this.bg];this.bg=false;return o}
restore(s){[this.mod,this.diag,this.scope,this.ctx,this.narrow,this.rx,this.bg]=s}
decl(d){this.enter(d.mod)
const cli=x=>{this.ctx={side:'client',fx:new Map(),calls:new Map(),...x};d.ctx=this.ctx}
switch(d.k){case'View':{cli({view:d});this.scope={up:d.mod.scope,v:new Map()};this.viewSig(d);for(const p of d.params)this.def(p,'vparam',p.ty,{reactive:true,bind:p.var})
this.vstmts(d.body);for(const c of d.inits||[]){for(const[f,at]of c.calls)if(!d.ctx.calls.has(f))d.ctx.calls.set(f,at);for(const[f,at]of c.shown||[])(d.ctx.shown||=new Map()).set(f,at)}break}
case'Page':{cli({page:d});this.scope={up:d.mod.scope,v:new Map()}
for(const p of d.path)if(typeof p==='object'){p.ty=p.type?this.ty(p.type):T.text;this.def(p,'param',p.ty);if(!['text','int','num','kind'].includes(r(p.ty).k))this.err(p,'T005',{type:show(p.ty)})}
if(d.needs){const c=this.ctx,fx=c.fx,calls=c.calls;d.gate={ctx:{fx:c.fx=new Map(),calls:c.calls=new Map()},mod:d.mod};this.cond(d.needs);if(d.redirect)this.x(d.redirect);for(const[k,v]of c.fx)if(!fx.has(k))fx.set(k,v);for(const[k,v]of c.calls)if(!calls.has(k))calls.set(k,v);c.fx=fx;c.calls=calls}
if(d.each){const t=this.x(d.each);if(r(t).k!=='list')this.err(d.each,'T006',{want:'list',got:show(t)})}
this.withFacts(d.needs?this.facts(d.needs).yes:[],()=>this.vstmts(d.body))
const h=d.body.filter(b=>b.k==='El'&&b.tag==='title');if(h.length>1)this.warn(h.at(-1),'W002',{})
const pat=d.path.map(p=>typeof p==='string'?p:'{}').join('');if(this.pages.some(q=>q!==d&&q.pat===pat))this.err({s:d.ps,e:d.pe},'N005',{path:pat});d.pat=pat;break}
case'Film':{const uses=this.uses;if(this.film!==d)this.uses=new Set(uses);cli({film:d});this.scope={up:d.mod.scope,v:new Map()};const q=d.set,bad=(n,want)=>this.err(n,'F009',{want}),int=Number.isInteger
if(q.size&&!q.size.v.every(n=>int(n)&&n>=16&&n<=7680&&!(n%2)))bad(q.size,'size: two even whole numbers, for example 1080 1920');if(q.fps&&!(int(q.fps.v)&&q.fps.v>=1&&q.fps.v<=120))bad(q.fps,'fps: a whole number from 1 to 120');if(q.loudness&&!(q.loudness.v>=-40&&q.loudness.v<=-5))bad(q.loudness,'loudness: a number from -40 to -5')
const plain=(t,up=[])=>{t=r(t);return['text','int','num','flag','dur','color','err'].includes(t.k)||(['opt','list'].includes(t.k)&&plain(t.of,up))||(['rec','shape'].includes(t.k)&&!(t.k==='shape'&&up.includes(t.decl??t.name))&&Object.values(fieldsOf(t)).every(f=>plain(f,t.k==='shape'?[...up,t.decl??t.name]:up)))}
for(const p of d.params){p.ty=p.type?this.ty(p.type):p.init?this.settle(this.x(p.init)):T.text;if(p.init&&p.type)this.fit(p.init,p.ty,'default');if(!plain(p.ty))this.err(p,'F010',{type:show(p.ty)});this.def(p,'param',p.ty)}
const top=l=>{for(const b of l){if(b.k==='El'&&(!TAGS[b.tag].film||['footage','captions'].includes(b.tag)))this.err({s:b.ts,e:b.te},'F003',{what:b.tag,where:b.tag==='footage'?'scene':'scene, over'});else for(const x of[b.k==='El'?null:b.body,b.then,b.els,b.empty,...(b.arms||[]).map(a=>a.body)])if(x)top(x)}};top(d.body)
this.follow(d);this.vstmts(d.body);if(this.opts.rules?.keepLook)this.keepLook(d,[this.opts.rules.keepLook].flat());if(!this.has$(d.body,'scene'))this.err({s:d.ns,e:d.ne},'F011',{name:d.name});this.uses=uses;break}
case'Layout':cli({layout:d});this.scope={up:d.mod.scope,v:new Map()};this.vstmts(d.body);break
case'Look':cli({look:d});this.looks.push(d);for(const p of d.props)this.prop(p,null);break
case'Motion':cli({look:d});this.looks.push(d);for(const st of d.steps)for(const p of st.props)this.prop(p,{svg:2});break
case'Test':this.ctx=d.ctx={side:'server',fx:new Map(),calls:new Map(),trusted:true,test:true};this.scope={up:d.mod.scope,v:new Map()};this.stmts(d.body,'act');break
case'Seed':this.ctx=d.ctx={side:'server',fx:new Map(),calls:new Map(),trusted:true,noone:true};this.scope={up:d.mod.scope,v:new Map()};this.stmts(d.body,'act');break
case'Every':this.ctx=d.ctx={side:'server',fx:new Map(),calls:new Map(),trusted:true,noone:true};this.fit(d.dur,T.dur,'interval');this.scope={up:d.mod.scope,v:new Map()};this.stmts(d.body,'act');break
case'Api':{this.ctx=d.ctx={side:'server',fx:new Map(),calls:new Map(),api:d,trusted:false,ret:null};this.scope={up:d.mod.scope,v:new Map()}
for(const p of d.path)if(typeof p==='object'){p.ty=p.type?this.ty(p.type):T.text;this.def(p,'param',p.ty)}
for(const p of d.params){p.ty=p.type?this.ty(p.type):T.json;if(p.init)this.deft(p,p.ty);this.def(p,'param',p.ty)}
if(d.needs)this.cond(d.needs)
this.withFacts(d.needs?this.facts(d.needs).yes:[],()=>this.stmts(d.body,'act'))
eachRow(d.ctx.ret||T.unit,t=>{t.o.all=true});break}}}
viewSig(d){if(d.sigd)return;d.sigd=true;const sv=this.save();this.enter(d.mod);for(const p of d.params){p.ty=p.type?this.ty(p.type):tvar();if(p.init){const c=this.ctx={side:'client',fx:new Map(),calls:new Map(),view:d};this.fit(p.init,p.ty,'default');(d.inits||=[]).push(c)}}this.restore(sv)}
def(n,kind,type,x={}){if(n.name==='_')return null
this.word(n)
const s={name:n.name,kind,type,file:this.diag?.file,s:n.ns??n.s,e:n.ne??n.e,uses:[],js:JSRES.has(n.name)?n.name+'$':n.name,...x}
if(this.scope.v.has(n.name))this.err({s:s.s,e:s.e},'N001',{name:n.name})
this.scope.v.set(n.name,s);n.sym=s;(this.locals||=[]).push({s,diag:this.diag});return s}
ref(s,n){if(!s?.uses)return;s.uses.push(n);(this.refs||=[]).push({file:this.diag?.file,s:n.s,e:n.e,sym:s})}
look(name){for(let s=this.scope;s;s=s.up){if(s.fields&&(name in s.fields.st.fmap||name==='id'))return{field:s,name};const x=s.v.get(name);if(x)return x}return null}
push(f,x={}){const o=this.scope;this.scope={up:o,v:new Map(),...x};try{return f()}finally{this.scope=o}}
fieldScope(t,f){return this.push(()=>{this.def({name:'it',s:0,e:0},'it',t);return this.push(f,{fields:r(t)})})}
recScope(t,f){return this.push(()=>{this.def({name:'it',s:0,e:0},'it',t);return this.push(f,{recf:t})})}
num(s){if(!s)return 0;if(!s.uid){s.uid=this.uid=(this.uid||0)+1;(this.syms||=[])[s.uid]=s}return s.uid}
lasting(){const m=new Map();for(const[k,t]of this.narrow){const q=/^#(\d+)$/.exec(k),s=q&&this.syms[q[1]];if(k==='me'||(s&&s.kind!=='var'&&!s.bind&&!s.reactive))m.set(k,t)}return m}
marks(body,look,own=new Set()){const t={f:new Set(),v:new Set(),del:false,me:0,any:false,fns:[]},w=q=>{if((q.k==='Let'||q.k==='Var')&&q.name)own.add(q.name);if(q.k==='Delete')t.del=true
if(q.k==='Assign'){if(q.target.k==='Mem')t.f.add(q.target.name);else if(q.target.k==='Id')t.v.add(q.target.name)}
if(q.k==='Id'){const s=look(q.name);if(s?.kind==='fn')t.fns.push(s.d);else if(!s&&AUTH.has(q.name))t.me=Math.max(t.me,q.name==='logout'?2:1)}
if(q.k==='Call'){const f=q.f,s=f.k==='Id'&&look(f.name);if(f.k==='Id'?own.has(f.name)||['param','vparam','let','var','item'].includes(s?.kind):f.k!=='Mem'||this.odd.has(f.name)||!(KNOWN.has(f.name)||(f.o.k==='Id'&&look(f.o.name)?.kind==='store')))t.any=true}
kids(q).forEach(w)};(Array.isArray(body)?body:[body]).forEach(q=>q&&w(q));own.forEach(n=>t.v.delete(n));return t}
own(d){let m=this.mk.get(d);if(!m)this.mk.set(d,m=this.marks(d.expr||d.body,n=>d.mod.scope.v.get(n),new Set(d.params.map(p=>p.name))));return m}
reach(t){const o={f:new Set(),v:new Set(),del:false,me:0},seen=new Set(),go=q=>{q.f.forEach(x=>o.f.add(x));q.v.forEach(x=>o.v.add(x));o.del||=q.del;o.me=Math.max(o.me,q.any?2:q.me);for(const d of q.any?this.fns:q.fns)if(!seen.has(d)){seen.add(d);go(this.own(d))}};go(t);return o}
spoilt(k,ty,t){const p=k.split('.'),s=k[0]==='#'&&this.syms[p[0].slice(1)];if(p[0]==='me'&&(t.me===2||(t.me&&p.length>1)))return true
if(s&&t.v.size&&(s.bind||(s.top&&t.v.has(s.name))))return true;if(p.slice(1).some(x=>t.f.has(x)))return true
return!!t.del&&p.length>1&&r(ty).k==='row'&&(t.del===true||r(ty).st===t.del)}
spoil(t){for(let m=this.narrow;m;m=m.up)for(const[k,ty]of[...m])if(this.spoilt(k,ty,t))for(const q of[...m.keys()])if(q===k||q.startsWith(k+'.'))m.delete(q)}
here(n){return this.reach(this.marks(n,x=>this.look(x)))}
key(n){if(n.k==='Cut')return this.key(n.x);if(n.k==='Id')return n.name==='me'?'me':n.field?`#${this.num(n.itsym)}.${n.name}`:n.sym?'#'+this.num(n.sym):null;if(n.k==='Mem'){const k=this.key(n.o);return k&&k+'.'+n.name}return null}
facts(c){const o={yes:[],no:[]},add=(n,side)=>{const k=this.key(n);if(k&&n.ty&&r(n.ty).k==='opt')o[side].push([k,r(n.ty).of])}
if(c.k==='Id'||c.k==='Mem'){add(c,'yes');if(c.k==='Mem'&&c.safe)add(c.o,'yes')}
else if(c.k==='Not'){const f=this.facts(c.x);return{yes:f.no,no:f.yes}}
else if(c.k==='Bin'&&c.op==='and'){const a=this.facts(c.a),b=this.facts(c.b);return{yes:[...this.kept(a.yes,c.b),...b.yes],no:[]}}
else if(c.k==='Bin'&&c.op==='or'){const a=this.facts(c.a),b=this.facts(c.b);return{yes:[],no:[...this.kept(a.no,c.b),...b.no]}}
else if(c.k==='Bin'&&(c.op==='!='||c.op==='==')){const n=c.b.k==='None'?c.a:c.a.k==='None'?c.b:null;if(n)add(n,c.op==='!='?'yes':'no')
else if(c.op==='==')for(const[p,q]of[[c.a,c.b],[c.b,c.a]])if(r(q.ty||T.err).k!=='opt'){add(p,'yes');if(p.k==='Mem'&&p.safe)add(p.o,'yes')}}
return o}
kept(fs,n){if(!fs.length)return fs;const t=this.here(n);return fs.filter(([k,ty])=>!this.spoilt(k,ty,t))}
nw(n){const k=this.key(n),t=k&&this.narrow.get(k);if(t&&this.qn&&this.qn.get(k)!==t)n.nar=1;return t}
withFacts(fs,f,own){if(!fs.length&&!own)return f();const o=this.narrow;this.narrow=new Map(o);this.narrow.up=own==='later'?null:o;for(const[k,t]of fs)this.narrow.set(k,t);try{return f()}finally{this.narrow=o}}
forget(k,row){const s=row&&'.'+row;for(let m=this.narrow;m;m=m.up)for(const q of[...m.keys()])if((k&&(q===k||q.startsWith(k+'.')))||(s&&(q+'.').includes(s+'.')))m.delete(q)}
loops(body){const w=q=>{if(!q||typeof q!=='object')return;if(Array.isArray(q))return q.forEach(w);if(q.k==='Assign'){let t=q.target,p='';if(t.k==='Mem')this.forget(null,t.name);while(t.k==='Mem'){p='.'+t.name+p;t=t.o}const s=t.k==='Id'&&this.look(t.name);if(s&&!s.field)this.forget('#'+this.num(s)+p)}for(const[k,v]of Object.entries(q))if(k!=='ty'&&k!=='sym'&&v&&typeof v==='object')w(v)};w(body);this.spoil(this.here(body))}
stmts(body,mode){return this.push(()=>this.withFacts([],()=>this.run_(body,0,mode),true))}
run_(body,i,mode){for(;i<body.length;i++){const b=body[i],ends=this.stmt(b,mode)
if(ends){if(i<body.length-1){this.warn(body[i+1],'W003',{});body.length=i+1}return true}
let fs=[]
if(b.k==='If'&&!b.els&&b.exits)fs=this.facts(b.cond).no
if(b.k==='Expect'&&b.x&&!this.ctx.fn)fs=this.facts(b.x).yes
if(fs.length){const at=i+1;return this.withFacts(fs,()=>this.run_(body,at,mode))}}
this.fin=new Map(this.narrow);return false}
vstmts(body){return this.stmts(body,'view')}
has$(l,tag){return l.some(b=>(b.k==='El'&&b.tag===tag)||[b.k==='El'?null:b.body,b.then,b.els,...(b.arms||[]).map(a=>a.body)].some(x=>x&&this.has$(x,tag)))}
feet$(l){return l.flatMap(b=>b.k==='El'&&b.tag==='footage'?[b]:[b.body,b.then,b.els,b.empty,...(b.arms||[]).map(a=>a.body)].flatMap(x=>x?this.feet$(x):[]))}
filmEl(b,d){const c=this.ctx,A=b.args,tag=b.tag,at={s:b.ts,e:b.te},val=n=>{const p=b.props.find(p=>p.name===n&&!p.look);return p&&p.args[0]?constant(p.args[0]):undefined},bad=(n,want)=>this.err(n,'F009',{want}),stage=tag==='scene'||tag==='over'
if(!c.film){this.err(at,'F001',{tag});return}if(stage?c.scene:['footage','captions'].includes(tag)&&!c.scene)this.err(at,'F003',{what:tag,where:stage?'film':'scene'})
if(!A[0]&&['footage','voice','sound'].includes(tag)){this.err(at,'F017',{tag,file:tag==='footage'?'footage/clip.mp4':tag==='voice'?'sound/voice.wav':'sound/click.wav'});return}
if(b.act)this.err(at,'F002',{what:'->'});if(c.later)this.err(at,'F014',{what:tag})
if(A[0]){if(tag==='scene')this.fit(A[0],T.dur,'length');else if(tag==='captions')this.fit(A[0],T.int,'words');else this.fit(A[0],T.text,'file')}
const DUR=['from','to','at','dissolve','via','early'],NUM={duck:[0,1],speed:[.1,10],volume:[0,4],zoom:[1,8],aim:[0,1]},own={scene:['dissolve','via','says','early'],footage:['from','to','speed','volume','zoom','aim','mute','words'],voice:['at','from','to','volume','words'],sound:['at','from','to','volume','duck']}[tag]||[]
for(const p of b.props){const def=!p.look&&!p.group&&propOf(p.name,false),film=def&&(def[2]==='film'||(['from','to'].includes(p.name)&&tag!=='scene'&&tag!=='over'))
if(film&&!own.includes(p.name)){this.err(p,'F012',{name:p.name,tag,list:own.join(', ')||'none'});continue}
if(!film){if(['voice','sound'].includes(tag)){this.err(p,'F012',{name:p.name,tag,list:own.join(', ')});continue}this.prop(p,d,b);continue}
if(p.cond)this.err(p,'F013',{name:p.name})
for(const a of p.args){if(!a||a.k==='Kw')continue;if(p.name==='says'){this.x(a);continue}if(p.name==='words'){this.wordsOf(b,a);continue}this.fit(a,DUR.includes(p.name)?T.dur:T.num,p.name);const v=constant(a),q=NUM[p.name];if(v!==undefined&&q&&!(v>=q[0]&&v<=q[1]))bad(a,`${p.name}: ${q[0]} to ${q[1]}`);if(v!==undefined&&!q&&v<0)bad(a,`${p.name}: 0s or more`)}}
if(['footage','voice','sound'].includes(tag)){const f=constant(A[0]),h=this.opts.host;if(f!==undefined&&h?.media){const m=h.media(f,this.mod.file);if(m==='outside')this.err(A[0],'M003',{path:f});else if(!m)this.err(A[0],'F004',{path:f})}
const a=val('from')??0,z=val('to');if(z!==undefined&&z<=a)this.err(b.props.find(p=>p.name==='to'),'F008',{})
else if(b.words&&f!==undefined)for(const[n,t]of[['from',val('from')],['to',z]]){const w=t!==undefined&&b.words.find(w=>w[1]+30<t&&t<w[2]-30);if(w)this[this.opts.rules?.wholeWords?'err':'warn'](b.props.find(p=>p.name===n),'F006',{word:w[0],at:secs(t),start:secs(w[1]),end:secs(w[2])})}
return}
if(tag==='captions')return;{const v=b.props.find(p=>p.name==='via'),q=v&&b.props.find(p=>p.name==='dissolve');if(q)this.err(q,'F012',{name:'dissolve',tag:'a scene with via',list:'one of the two'})}
const feet=this.feet$(b.body),len=A[0]&&constant(A[0]);if(len!==undefined&&A[0]&&len<=0)bad(A[0],'length: more than 0s');if(tag==='scene'&&!A[0]&&!b.heard&&!feet.some(f=>f.props.some(p=>p.name==='to')))this.err(at,'F005',{})
if(tag==='scene'&&b.ms===undefined){const q=feet.find(f=>f.props.some(p=>p.name==='to')),g=(n,or)=>{const a=q.props.find(p=>p.name===n)?.args[0];return a?constant(a):or},t=len??(q&&!A[0]?(g('to')-g('from',0))/g('speed',1)+g('after',0):NaN);if(t>0)b.ms=t}
const bg0=c.bg,fg0=c.fg,h0=c.lastH;if(feet.length||tag==='over')c.bg=null;else this.contrastOf(b);c.scene=b;c.lastH=0
this.push(()=>{b.clock=this.def({name:'clock',s:0,e:0},'item',T.num,{reactive:true,auto:1});this.vstmts(b.body)});c.scene=null;c.bg=bg0;c.fg=fg0;c.lastH=h0}
follow(d){const T$=d.body.filter(b=>b.k==='El'&&b.tag==='scene'),says=b=>b.props.find(p=>p.name==='says'&&!p.look),S=T$.filter(says);if(!S.length)return;for(const b of S){b.heard={w:[]};this.x(says(b).args[0])}
const v=d.body.find(b=>b.k==='El'&&b.tag==='voice'&&b.props.some(p=>p.name==='words')),P=(b,n)=>b.props.find(p=>p.name===n)?.args,K=(b,n,or)=>{const a=P(b,n)?.at(n==='via'?1:0);if(!a)return or;this.x(a);return constant(a)??or}
if(!v){this.err(says(S[0]),'F020',{});return}const w=P(v,'words')[0];if(!v.words)this.quiet(()=>this.wordsOf(v,w));if(!v.words)return
const fps=d.set.fps?.v||30,ms=1000/fps,fr=t=>Math.round(t/ms),a0=K(v,'from',0),at0=K(v,'at',0),W=v.words.filter(x=>x[2]>a0).map(x=>({t:plain(x[0]),a:x[1]-a0+at0,b:x[2]-a0+at0,raw:x[0]})).filter(x=>x.t);let c=0
for(const b of S){const p=says(b),text=constant(p.args[0]),L=text===undefined?[]:text.split(/\s+/).filter(x=>plain(x));if(!L.length){this.err(p,'F019',{name:'says',want:'the words in quotes'});return}
const i=seek(W,L.map(plain),c);if(i<0){const k=L.findIndex((x,j)=>plain(x)!==W[c+j]?.t);this.err(p.args[0],'F021',{word:L[Math.max(0,k)],got:W.slice(c,c+Math.max(4,k+2)).map(x=>x.raw).join(' ')||'-'});return}
if(i>c)this.warn(p.args[0],'F022',{text:W.slice(c,i).map(x=>x.raw).join(' ')});c=i+L.length;const x=fr(K(b,'via',K(b,'dissolve',0)));b.heard={x,w:W.slice(i,c).map((q,j)=>({...q,text:L[j]})),at:b===T$[0]?0:Math.max(0,fr(W[i].a)-fr(K(b,'early',x?x*ms:2*ms)))}}
if(c<W.length)this.warn(says(S.at(-1)).args[0],'F022',{text:W.slice(c).map(x=>x.raw).join(' ')})
S.forEach((b,i)=>{const q=S[i+1],h=b.heard;let gap=0;for(let j=T$.indexOf(b)+1;j<(q?T$.indexOf(q):0);j++){const m=T$[j],len=m.args[0]&&(this.x(m.args[0]),constant(m.args[0]));if(len===undefined||!m.args[0]){this.err({s:m.ts,e:m.te},'F023',{});return}gap+=fr(len)-fr(K(m,'via',K(m,'dissolve',0)))}
const own=b.args[0]&&(this.x(b.args[0]),constant(b.args[0]));h.len=q?q.heard.at+q.heard.x-h.at-gap:own?fr(own):fr(h.w.at(-1).b+500)-h.at;h.len<=0?this.err({s:b.ts,e:b.te},'F024',{}):b.ms=h.len*ms;h.off=h.at*ms})}
keepLook(d,list){const as=(p,l)=>l.map(q=>({...q,s:p.s,e:p.e})),flat=ps=>(ps||[]).flatMap(p=>p.look?(p.sym?as(p,flat(p.sym.d.props)):[]):p.group?flat(p.group):[p,...(p.args||[]).flatMap(a=>a?.sym?.kind==='motion'?as(p,flat(a.sym.d.steps.flatMap(s=>s.props))):[])])
const file=(x,up)=>{const v=constant(x);if(v!==undefined||x?.k!=='Id')return v;for(let i=up.length;i--;)if(up[i].view){const k=up[i].view.params.findIndex(p=>p.name===x.name);return k<0||!up[i].argv?.[k]?undefined:file(up[i].argv[k],up.slice(0,i))}}
const all=(l,up=[],env=[],give=[])=>l.flatMap(b=>{if(up.includes(b))return[];const U=[...up,b],g=give.at(-1);return[{b,up,env},...all(kids(b),U,env,give),...b.view?all(b.view.body,U,[...env,b],[...give,{l:b.body||[],env}]):[],...b.k==='Slot'&&g?all(g.l,U,g.env,give.slice(0,-1)):[]]})
const ON=['bright','contrast','saturate','gray','hue','invert','tint','curve','blend','vignette','backdrop'],kids=b=>[b.body,b.then,b.els,b.empty,...(b.arms||[]).map(a=>a.body)].filter(Boolean).flat(),S=[],O=[],told=new Set()
for(const{b}of all(d.body))if(b.k==='El'&&b.tag==='scene')S.push(b);else if(b.k==='El'&&b.tag==='over')O.push(b);const top=O.flatMap(o=>all([o]))
for(const s of S){const L=all([s]),F=L.filter(x=>x.b.k==='El'&&x.b.tag==='footage'&&x.b.args[0]);for(const{b,up,env}of F){const f=file(b.args[0],env);if(f!==undefined&&!keeps(list,f))continue;const say=p=>{if(f===undefined){b.painted||=p.name;return}const at=p.s+':'+p.name;if(told.has(at))return;told.add(at);this.err(p,'F015',{name:p.name,file:f})};for(const x of[b,...up])flat(x.props).filter(p=>ON.includes(p.name)).forEach(say);for(const x of[...L,...top])if(x.b!==b&&!up.includes(x.b))flat(x.b.props).filter(p=>p.name==='backdrop'||p.name==='vignette'||(p.name==='blend'&&!(x.b.args||[]).length)).forEach(say)}}}
quiet(f){const d=this.mod.diag.list,n=d.length;f();d.length=n}
heardAt(n,A){const h=this.ctx.scene?.heard;if(!h){this.err(n,'F025',{name:n.std});return}const text=A[0]?constant(A[0]):h.w.map(x=>x.text).join(' ');if(!h.w.length){n.heard=n.std==='said'?[]:0;return}
if(text===undefined){this.err(A[0],'F019',{name:n.std,want:'the words in quotes'});return}const L=text.split(/\s+/).filter(x=>plain(x)),k=L.map(plain),i0=L.length?seek(h.w,k,A[0]?h.c||0:0):-1,i=i0<0&&L.length?seek(h.w,k,0):i0
if(i<0){this.err(A[0],'F026',{text,got:h.w.map(x=>x.text).join(' ')});return}if(A[0]&&n.std==='said')h.c=i+L.length;const l=h.w.slice(i,i+L.length).map((x,j)=>({text:L[j],at:Math.max(0,Math.round(x.a-h.off)),until:Math.round(x.b-h.off)}));n.heard=n.std==='said'?l:l[0].at}
wordsOf(b,a){this.fit(a,T.text,'words');const f=constant(a),h=this.opts.host,to=f!==undefined&&h?.media?.(f,this.mod.file);if(f===undefined){this.err(a,'F016',{});return}if(to==='outside'){this.err(a,'M003',{path:f});return}if(h?.media&&!to){this.err(a,'F004',{path:f});return}if(!to)return
let w=null;try{const j=JSON.parse(h.read(to));w=(Array.isArray(j)?j:j.words||j.segments.flatMap(s=>s.words||[])).map(x=>[String(x.word??x.text??x.w).trim(),Math.round((x.start??x.s)*1000),Math.round((x.end??x.e)*1000)])}catch{}
if(!w||w.some(x=>!Number.isFinite(x[1])||!Number.isFinite(x[2])||x[2]<x[1])){this.err(a,'F007',{path:f});return}b.words=w.filter(x=>x[0]).sort((x,y)=>x[1]-y[1])}
goes(x){if(x.k==='Path')this.links.push({n:x,diag:this.diag});this.fit(x,T.text,'path')}
bind(b,mode){const want=b.type?this.ty(b.type):null;this.tweens=mode==='view'&&b.k==='Let'&&b.x.k==='Call'?b.x:null
let t=want?(this.fit(b.x,want,'value'),want):this.x(b.x)
if(!want&&r(t).k==='unit')this.err(b.x,'T007',{})
if(b.orelse){if(r(t).k!=='opt'&&r(t).k!=='err')this.warn(b.x,'W004',{})
if(b.orelse.body){const ex=mode==='view'?this.vstmts(b.orelse.body):this.stmts(b.orelse.body,mode);if(mode!=='view'&&!ex)this.err(b,'T008',{})}
else if(b.orelse.go)this.goes(b.orelse.go)
else if(b.orelse.missing&&mode!=='view')this.err(b,'P012',{})
t=r(t).k==='opt'?r(t).of:t}
t=this.settle(t)
const isVar=b.k==='Var'
this.def(b,isVar?'var':'let',t,{reactive:mode==='view'&&(isVar||!!b.x.rx||!!b.x.remote||!!b.orelse),view:mode==='view',act:mode!=='view',d:b})}
stmt(b,mode){b.mode=mode;this.at=b;if(this.ctx.film&&['On','Tick','Frame','Watch','Var','Slot'].includes(b.k)){this.err(b,'F002',{what:{On:'on',Tick:'every',Frame:'every',Watch:'on change',Var:'var',Slot:'slot'}[b.k]});return false}if(mode==='view'&&Object.hasOwn(ACTS,b.k)){this.err(b,'P030',{word:ACTS[b.k]});return false}
switch(b.k){case'Let':case'Var':this.bind(b,mode);return false
case'If':{this.cond(b.cond);const f=this.facts(b.cond),late0=this.ctx.later;if(this.ctx.film&&b.cond.rx)this.ctx.later=true
const a=this.withFacts(f.yes,()=>this.stmts(b.then,mode)),te=a?null:this.fin,c=b.els?this.withFacts(f.no,()=>this.stmts(b.els,mode)):false,ce=b.els?(c?null:this.fin):te&&new Map(f.no)
for(const[k,t]of te||ce||[])if(!this.narrow.has(k)&&(te&&ce?ce.has(k):b.els))this.narrow.set(k,t)
this.ctx.later=late0;b.exits=a;return!!(a&&c)}
case'For':{const t=r(this.x(b.list));let of=T.err
if(t.k==='list')of=t.of;else if(t.k!=='err')this.err(b.list,'T006',{want:'list',got:show(t)})
this.push(()=>{this.def(b.item,'item',of,{reactive:mode==='view'});if(b.idx)this.def(b.idx,'idx',T.int,{reactive:mode==='view'});this.ctx.loop=(this.ctx.loop||0)+1;if(mode!=='view')this.loops(b.body);this.stmts(b.body,mode);this.ctx.loop--})
if(b.empty)this.stmts(b.empty,mode);return false}
case'While':if(mode==='view')this.err(b,'P023',{});this.loops(b.body);this.cond(b.cond);this.ctx.loop=(this.ctx.loop||0)+1;this.withFacts(this.facts(b.cond).yes,()=>this.stmts(b.body,mode));this.ctx.loop--;return false
case'MatchS':{const t=this.x(b.x);let all=b.arms.length>0;for(const a of b.arms)if(!this.arm(a,t,b.x,()=>this.stmts(a.body,mode),mode==='view'))all=false;this.exhaust(b,t);return all}
case'Return':{const c=this.ctx;if(!c.fn&&!c.api){if(b.x)this.err(b,'P024',{});return true}
if(c.ret){if(b.x)this.fit(b.x,c.ret,'result');else if(r(c.ret).k!=='unit')this.err(b,'T006',{want:show(c.ret),got:'nothing'})}else c.ret=b.x?this.settle(this.x(b.x)):T.unit
if(c.api&&b.x)eachRow(b.x.ty,t=>{t.o.all=true});if(c.api&&b.x)this.leak(b.x,b.x.ty,'api');return true}
case'Fail':this.fit(b.x,T.text,'message');return true
case'Print':this.leak(b.x,this.x(b.x),'log');this.whole(b.x);return false
case'Notice':this.eff('ui',b);this.leak(b.x,this.x(b.x),'notice');return false
case'Go':this.eff('ui',b);this.goes(b.x);return true
case'Delete':{const t=r(this.x(b.x));if(t.k==='row'||(t.k==='list'&&r(t.of).k==='row')){const st=t.k==='row'?t.st:r(t.of).st;b.store=st;this.op(b,st,'delete');this.spoil({f:new Set(),v:new Set(),del:st})}else if(t.k!=='err')this.err(b.x,'T009',{got:show(t)});return false}
case'Assign':this.assignS(b);return false
case'Expect':if(!this.ctx.test)this.err(b,'P025',{});if(b.fails){this.ctx.failing=true;if(b.act)this.stmt(b.act,'act');else this.x(b.x);this.ctx.failing=false}else this.cond(b.x);if(b.fails?.k)this.fit(b.fails,T.text,'message');return false
case'Try':{this.eff('open',b);const a=this.stmts(b.body,mode);const c=this.push(()=>{if(b.name)this.def(b.name,'let',rec({message:T.text}));return this.stmts(b.handler,mode)});return a&&c}
case'Together':this.eff('wait',b);for(const s of b.body)this.stmt(s,mode);if(!b.body.every(s=>['Let','ExprStmt'].includes(s.k)))this.err(b,'P026',{});return false
case'Background':{this.eff('open',b);const o=this.bg,nr=this.narrow;this.loops(b.body);this.narrow=this.lasting();this.bg=true;try{this.stmts(b.body,mode)}finally{this.bg=o;this.narrow=nr}return false}
case'As':if(!this.ctx.test)this.err(b,'P025',{});{const t=r(this.x(b.x));if(t.k!=='none'&&t.k!=='err'&&!(t.k==='row'&&t.st===this.user))this.err(b.x,'T006',{want:this.user?.name||'user',got:show(t)})}{const o=this.ctx.trusted;this.ctx.trusted=false;this.withFacts(this.user&&r(b.x.ty).k==='row'?[['me',row(this.user,this.meO)]]:[],()=>this.stmts(b.body,mode));this.ctx.trusted=o}return false
case'Stop':case'Skip':if(!this.ctx.loop)this.err(b,'P027',{word:b.k.toLowerCase()});return true
case'Pause':return false
case'ExprStmt':{const t=this.x(b.x);if(!['Call','Add'].includes(b.x.k)&&r(t).k!=='err')this.warn(b,'W005',{});return false}
case'El':this.el(b);return false
case'Use$':this.useView(b);return false
case'Slot':if(!this.ctx.view&&!this.ctx.layout)this.err(b,'P028',{});else if(this.ctx.view)this.ctx.view.slot=true;return false
case'On':{const only={draw:['canvas'],finished:['video','audio']}[b.ev];if(only&&!only.includes(this.ctx.inside))this.err(b,'P057',{ev:b.ev,tag:only.join(' / ')})}b.arg&&this.x(b.arg);this.push(()=>{if(b.name)this.def(b.name,'let',GAVE[GIVES[b.ev]]);this.handler(b.body,b)});return false
case'Frame':this.push(()=>{if(b.name)this.def(b.name,'let',T.dur);this.handler(b.body,b)});return false
case'Watch':this.x(b.x);this.handler(b.body,b);return false
case'Tick':this.fit(b.dur,T.dur,'interval');this.handler(b.body,b);return false}
throw Error('stmt '+b.k)}
whole(n){let who=false,open=false;const w=t=>{t=r(t);if(t.k==='row'){t.o.all=true;who=true}else if(['var','json','tp'].includes(t.k))open=true;else if(t.k==='fn'){w(t.ret);if(t.params.some(p=>funs(p)))open=true}else if(t.of)w(t.of);else if(t.k==='rec')Object.values(t.f).forEach(w);else t.args?.forEach(w);if(t.k==='shape'||t.k==='kind')open=true};w(n.ty||T.err);if(who||open){n.whole=true;this.eff(who?'who':'open',n)}}
handler(body,at){const o=this.ctx.inAct;this.ctx.inAct=true;const rx=this.rx;at.live=true;this.withFacts([],()=>this.stmts(body,'act'),'later');this.rx=rx;this.ctx.inAct=o}
link(d,n){const m=this.ctx.calls,o=m?.get(d),bg=!!this.bg,stored=!!this.ctx.stored;if(m&&(!o||(o.bg&&!bg)||(o.stored&&!stored)))m.set(d,{n,diag:this.diag,bg:bg&&(!o||o.bg),stored:stored&&(!o||o.stored)});const p=this.ctx.giving;if(p)(p.gives||=[]).push({c:d,n,diag:this.diag,stored});else if(this.ctx.side==='client'&&!this.ctx.inAct&&!this.ctx.fn){const h=this.ctx.shown||=new Map(),w=h.get(d);if(!w||(w.stored&&!stored))h.set(d,{n,diag:this.diag,stored})}}
screen(n,name){if(n===this.boxed||this.ctx.stored)return;this.eff('screen',n);if(this.ctx.side!=='client'||this.ctx.inAct||this.ctx.fn)return;const p=this.ctx.giving;if(p)(p.gives||=[]).push({c:{k:'Fn',screen:true,name},n,diag:this.diag});else this.err(n,'S033',{name})}
eff(e,n){const c=this.ctx;if(SLOW.has(e)&&!this.bg&&c.fx&&!c.fx.has('slow'))c.fx.set('slow',{n,diag:this.diag});if((e==='ui'||e==='here')&&c.side==='server'&&!c.test)this.err(n,'S002',{});if(c.fx&&!c.fx.has(e))c.fx.set(e,{n,diag:this.diag})}
op(n,st,verb,fields=[]){if(st.built)return this.err(n,'S026',{})
this.eff('db',n);this.eff('write',n);if(verb==='create'&&this.ctx.side==='client'&&!this.ctx.inAct&&!this.ctx.fn){const p=this.ctx.giving;if(p)(p.gives||=[]).push({c:{k:'Fn',writes:true,name:'add'},n,diag:this.diag});else this.err(n,'S016',{name:'add'})}if(this.ctx.trusted)return
for(const f of verb==='change'?fields:[null])if(!(this.ctx.failing&&this.ctx.test)&&!this.rulesFor(st,verb,f).some(x=>x.all!==false))this.err(n,'S003',{verb,store:st.name,field:f,rule:this.aRule(st)})
if(this.ctx.side==='client'){const o=this.ops.get(st)||this.ops.set(st,{create:new Set(),change:new Set(),delete:false}).get(st);if(verb==='delete')o.delete=true;else fields.forEach(f=>o[verb].add(f));if(verb==='create')o.canCreate=true}}
lval(n){if(n.k==='Id'){this.x(n);const s=n.sym;if(!s)return n.ty;if(s.kind==='var'||s.bind){s.assigned=true;n.lv='cell';return s.type}if(s.kind==='builtin'&&s.rw){this.eff('ui',n);n.lv='sys';return s.type}if(r(n.ty).k!=='err')this.err(n,s.kind==='let'?'T010':'T011',{name:n.name,kind:s.kind});return T.err}
if(n.k==='Mem'){const ot=r(this.lvObj(n.o));const q=ot.k==='opt'?r(ot.of):ot;if(ot.k==='opt')this.err(n,'T012',{name:this.src(n.o),field:n.name,type:show(ot)})
if(q.k==='row'){const f=q.st.fmap[n.name];n.lv='row';n.st=q.st;n.o.ty||=q;if(!f){this.err({s:n.ns,e:n.ne},'N004',{name:n.name,on:q.st.name,near:near(n.name,Object.keys(q.st.fmap))});return T.err}this.op(n,q.st,'change',[n.name]);if(this.ctx.side!=='server')q.o.f.add(n.name);n.ty=f.ty;return f.ty}
const fs=fieldsOf(q);if(n.name in fs){n.lv='path';n.ty=fs[n.name];return n.ty}if(q.k!=='err')this.err({s:n.ns,e:n.ne},'N004',{name:n.name,on:show(q),near:near(n.name,Object.keys(fs))});return T.err}
if(n.k==='Idx'){const t=r(this.lvObj(n.o));n.lv='path';if(t.k==='list'){this.fit(n.i,T.int,'index');n.ty=t.of;return t.of}if(t.k==='map'){this.fit(n.i,T.text,'key');n.ty=t.of;return t.of}}
if(n.k!=='Id')this.x(n);this.err(n,'T011',{name:this.src(n),kind:'value'});return T.err}
lvObj(n){const t=r(this.x(n));if(t.k==='row'||(t.k==='err'&&n.k!=='Id'))return t;const q=this.lval(n);return r(q).k==='opt'&&t.k!=='opt'?t:q}
src(n){return this.mod.src.slice(n.s,n.e)}
assignS(b){let t=this.lval(b.target);if(b.op!=='='&&r(t).k==='opt')t=this.narrow.get(this.key(b.target))||t;if(r(t).k==='list'&&b.op==='+='){this.fit(b.x,t,'value');return}
if(b.op!=='='&&this.ctx.side==='client'&&b.target.lv==='row'&&holds(t))this.err(b.target,'S005',{name:b.target.name})
if(b.op!=='='){const vt=this.x(b.x),o=this.arith(b.op[0],t,vt,b,b.target,b.x);if(r(o).k!=='err'&&!assign(t,o))this.err(b.x,'T006',{want:show(t),got:show(o)});b.at=t;return}
this.fit(b.x,t,'value');const g=b.target,k=this.key(g);this.forget(k,g.lv==='row'?g.name:null)
if(k&&r(t).k==='opt'&&!['opt','none','err','var','json'].includes(r(b.x.ty).k))this.narrow.set(k,r(t).of)}
arm(a,t,subj,f,rxv=false){return this.push(()=>{t=r(t);const inner=t.k==='opt'?r(t.of):t
for(const p of a.pats)this.pat(p,t)
if(rxv)for(const p of a.pats)for(const y of[p.bind,...(p.binds||[]).map(q=>q.sym)])if(y)y.rxv=true
if(a.guard)this.cond(a.guard)
const nn=t.k==='opt'&&a.pats.every(p=>!(p.k==='PLit'&&p.x.k==='None')&&p.k!=='PAny'),k=this.key(subj)
return this.withFacts(nn&&k?[[k,inner]]:[],f)})}
pat(p,t){t=r(t);let inner=t.k==='opt'?r(t.of):t;const sec=inner.k==='secret',hide=q=>sec?veil(q):q;if(sec)inner=r(inner.of)
if(p.k==='PLit'){const q=this.x(p.x);if(p.x.k==='None'?t.k!=='opt'&&t.k!=='err':!join(inner,q))this.err(p,'T013',{want:show(t),got:show(q)})}
else if(p.k==='PRange'){if(p.lo)this.x(p.lo);if(p.hi)this.x(p.hi);if(!isNum(inner)&&inner.k!=='err')this.err(p,'T013',{want:show(t),got:'number'})}
else if(p.k==='PName'){if(inner.k==='kind'){const c=inner.d.cases.find(x=>x.name===p.name);if(!c){if(inner.d.cases.length)this.err(p,'N006',{name:p.name,kind:inner.d.name,near:near(p.name,inner.d.cases.map(x=>x.name)),options:inner.d.cases.map(x=>x.name)});return}
p.case=c;p.kd=inner.d;this.look(p.name)?.uses?.push(p);if(p.binds.length>c.fields.length)this.err(p,'T014',{name:c.name,want:c.fields.length,got:p.binds.length})
const m=new Map(inner.d.tps.map((n,i)=>[n,inner.args[i]]));p.binds.forEach((b,i)=>c.fields[i]&&this.def(b,'let',hide(subst(c.fields[i].ty,m))))}else{if(p.binds.length)this.err(p,'N006',{name:p.name,kind:show(t),options:[]});p.bind=this.def(p,'let',hide(inner))}}}
exhaust(b,t){t=r(t);if(t.k==='err')return
const inner=this.un(t.k==='opt'?t.of:t),plain=b.arms.filter(a=>!a.guard).flatMap(a=>a.pats)
if(plain.some(p=>p.k==='PAny'||p.bind)&&(t.k!=='opt'||plain.some(p=>p.k==='PAny'||(p.k==='PLit'&&p.x.k==='None'))))return
const miss=[];if(t.k==='opt'&&!plain.some(p=>p.k==='PLit'&&p.x.k==='None'))miss.push('none')
if(inner.k==='kind')miss.push(...inner.d.cases.filter(c=>!plain.some(p=>p.case===c)).map(c=>c.name+(c.fields.length?`(${c.fields.map(f=>f.name).join(', ')})`:'')))
else if(inner.k==='flag'){for(const v of[true,false])if(!plain.some(p=>p.k==='PLit'&&p.x.v===v))miss.push(v?'yes':'no')}else miss.push('_')
if(miss.length)this.err({s:b.s,e:b.x.e},'T015',{miss})}
el(b){const d=TAGS[b.tag],c=this.ctx;this.uses.add(b.tag);const A=b.args;if(d.film)return this.filmEl(b,d)
if(c.film&&(d.input||b.act||d.meta||['dialog','form','native','video','audio','embed','canvas','menu'].includes(b.tag))){this.err({s:b.ts,e:b.te},'F002',{what:b.act?'->':b.tag});return}if(['embed','canvas','menu'].includes(b.tag))this.webby(b.tag)
if(A.length<d.need){this.err(b,'P031',{tag:b.tag});return}
if(d.need===1&&!d.input&&A[0].k==='Id')A[0].alone=b.tag
if(d.input||b.tag==='dialog'){const t=this.lval(A[0]),q=r(r(t).k==='opt'?r(t).of:r(t)),b0=q.k==='secret'?r(q.of):q;b.vt=t;b.live=true
if(A[0].lv==='cell'||A[0].lv==='path')this.mark(A[0])
const okk={check:['flag'],toggle:['flag'],dialog:['flag'],slider:['num','int'],area:['text'],pick:['file','text','kind','row','int','num'],choice:['text','kind','row','int','num'],field:['text','num','int','money','time']}[b.tag]
if(!okk.includes(b0.k)&&b0.k!=='err'&&b0.k!=='var')this.err(A[0],'T016',{tag:b.tag,want:okk,got:show(t)})
if((b.tag==='choice'||(b.tag==='pick'&&b0.k!=='file'))&&!b.props.some(p=>p.name==='from')&&b0.k!=='kind')this.err(b,'T017',{})
if(A[1])this.leak(A[1],this.x(A[1]),'page');else if(b.tag!=='dialog'&&!b.props.some(p=>p.name==='spoken'))this.err({s:b.ts,e:b.te},'A001',{tag:b.tag})
if(b.tag==='dialog'&&!A[1]&&!b.props.some(p=>p.name==='spoken'))this.err({s:b.ts,e:b.te},'A001',{tag:b.tag})}else if(b.tag==='native'){if(A[0].k!=='Call')this.err(A[0],'T018',{});else{this.nativeOk=true;this.boxed=A[0];this.x(A[0]);this.nativeOk=false}b.live=true}else A.forEach((a,i)=>{if(a.k==='Id'&&!this.look(a.name)&&this.isLook(a.name)){}
if(a.k==='Id'){const s=this.look(a.name);if(s?.kind==='look'){b.props.unshift({k:'Prop',s:a.s,e:a.e,name:a.name,look:true,args:[]});A.splice(i,1);return}}
const t=this.leak(a,this.x(a),'page');if(r(t).k==='unit')this.err(a,'T007',{})
if(['list','rec','map','fn','row','shape'].includes(r(t).k)&&!['image','video','audio'].includes(b.tag))this.err(a,'T019',{type:show(t)})
if(['progress','meter','canvas'].includes(b.tag)&&!isNum(t)&&r(t).k!=='err')this.err(a,'T006',{want:'num',got:show(t)})})
if(b.tag==='icon'){const n=A[0];if(n&&n.k==='Str'&&n.parts.length===1&&n.parts[0].text!==undefined&&!this.opts.icons?.includes(n.parts[0].text))this.err(n,'N007',{name:n.parts[0].text,near:near(n.parts[0].text,this.opts.icons||[])})}
const bg0=c.bg,col0=c.fg;for(const p of b.props)this.prop(p,d,b);this.contrastOf(b)
const gone=b.props.find(p=>p.name==='opacity'&&!p.cond&&p.args[0]&&constant(p.args[0])===0),moves=gone&&b.props.find(p=>!p.group&&['scrub','reveal'].includes(p.name));if(moves&&!b.props.some(p=>p.name==='still'&&p.group))this.warn({s:gone.s,e:gone.e},'W010',{name:moves.name})
if(b.act)this.handler(b.act,b)
if(b.tag==='embed'){const u=A[0],at=u.k==='Str'?/^https:\/\/[a-z0-9.-]+(?=\/|$)/i.exec(u.parts[0]?.text||''):null;if(!at||(at[0].length===u.parts[0].text.length&&u.parts.length>1))this.err(u,'P056',{});else(this.frames||=new Set()).add(at[0].toLowerCase())}
if((b.tag==='embed'||b.tag==='canvas'||b.tag==='meter')&&!b.props.some(p=>p.name==='spoken'||p.name==='decorative'))this.err({s:b.ts,e:b.te},'A003',{tag:b.tag})
if(b.tag==='datetime'&&!['time','err','var'].includes(this.un(A[0].ty).k))this.err(A[0],'T006',{want:'time',got:show(A[0].ty)})
if(b.tag==='image'&&!b.props.some(p=>p.name==='alt'||p.name==='decorative'))this.err({s:b.ts,e:b.te},'A002',{})
if((b.tag==='button'||b.tag==='link')&&!A.length&&!b.props.some(p=>p.name==='spoken')&&!this.hasText(b.body))this.err({s:b.ts,e:b.te},'A003',{tag:b.tag})
if(b.tag==='link'&&!b.props.some(p=>p.name==='to')&&!b.act)this.err({s:b.ts,e:b.te},'A004',{})
const h=/^h([1-4])$/.exec(b.tag);if(h){if(c.lastH&&+h[1]>c.lastH+1)this.warn({s:b.ts,e:b.te},'A005',{got:b.tag,want:'h'+(c.lastH+1)});c.lastH=+h[1]}
if(d.meta)return
if(['thead','tfoot'].includes(b.tag)&&c.inside!=='table')this.err({s:b.ts,e:b.te},'P058',{tag:b.tag});const in0=c.inside;c.inside=b.tag;if(b.tag==='table'){const l=b.body,at=l.findIndex(q=>!(q.k==='El'&&['caption','thead'].includes(q.tag))),z=l.findLastIndex(q=>!(q.k==='El'&&q.tag==='tfoot'));l.forEach((q,i)=>{if(q.k==='El'&&((q.tag==='thead'&&at>=0&&i>at)||(q.tag==='tfoot'&&i<z)))this.err({s:q.ts,e:q.te},'P058',{tag:q.tag})})}
this.vstmts(b.body);c.inside=in0;c.bg=bg0;c.fg=col0}
isLook(){return false}
mark(n){while(n.k==='Mem'||n.k==='Idx')n=n.o;if(n.sym)n.sym.assigned=true}
hasText(b){return b.some(x=>x.k==='Use$'||x.k==='Slot'||(x.k==='El'&&(x.props.some(p=>p.name==='alt')||(x.args.length&&!['icon','image','canvas','embed','meter'].includes(x.tag))||this.hasText(x.body)))||(x.then&&(this.hasText(x.then)||this.hasText(x.els||[])))||(x.k==='For'&&this.hasText(x.body))||(x.k==='MatchS'&&x.arms.some(a=>this.hasText(a.body))))}
filmy(n,name){const v=this.ctx.view||this.ctx.look;if(this.ctx.film)return true;if(v){v.filmy||=name;return true}this.err(n,'F001',{tag:name});return false}
webby(name){const v=this.ctx.view||this.ctx.look;if(v)v.webby||=name}
useView(b){(this.vuses||=[]).push({b,by:this.ctx.film?null:this.ctx.view||this.ctx.look||'page',diag:this.diag})
const s=this.look(b.name)
if(!s||s.kind!=='view'){const pool=[...Object.keys(TAGS),...this.views.map(v=>v.name)];this.err({s:b.ns,e:b.ne},'N008',{name:b.name,near:HTMLISH[b.name]||near(b.name,pool)});b.args.forEach(a=>this.x(a));this.vstmts(b.body);return}
this.ref(s,{s:b.ns,e:b.ne});b.view=s.d;this.viewSig(s.d);this.args(b,s.d.params,s.d.params.map(p=>p.ty),b.args,b.name,true)
for(const p of b.props)this.prop(p,null,b)
if(b.act)this.handler(b.act,b);if(b.body.length){this.vstmts(b.body);b.hasSlot=true}
this.link(s.d,b)}
args(call,params,types,args,name,viewArgs){const out=new Array(params.length).fill(null);let i=0
for(const a of args){let k;if(a.argName){k=params.findIndex(p=>p.name===a.argName);if(k<0){this.err(a,'N009',{name:a.argName,on:name,near:near(a.argName,params.map(p=>p.name))});this.x(a);continue}}else{while(out[i])i++;k=i}
if(k>=params.length){this.err(a,'T014',{name,want:params.length,got:args.length});this.x(a);continue}
out[k]=a
if(viewArgs&&params[k].var){const t=this.lval(a);if(a.lv)this.mark(a);if(!assign(types[k],t))this.err(a,'T006',{want:show(types[k]),got:show(t)})}else{const c=this.ctx,o=c.giving;if((viewArgs||this.nativeOk)&&!c.inAct&&(a.k==='Id'||a.k==='Lam'))c.giving=a.given=viewArgs?params[k]:{};this.fit(a,types[k],'argument',params[k].name);this.goesTo(a,params[k]);c.giving=o}}
params.forEach((p,k)=>{if(!out[k]&&!p.init&&r(types[k]).k!=='opt')this.err({s:call.ns??call.s,e:call.ne??call.e},'T020',{name,param:p.name,type:show(types[k])})})
params.forEach((p,k)=>{if(out[k]||!p.calls)return;for(const[f]of p.calls)this.link(f,call);if(this.ctx.side==='client'&&(p.fx.has('srv')||p.fx.has('net')))this.err(call,'S008',{name:`${name}: ${p.name}`});else if(this.ctx.fx)for(const[e,at]of p.fx)if(!this.ctx.fx.has(e))this.ctx.fx.set(e,at)})
call.argv=out}
prop(p,tag,el){if(this.ctx.film&&!p.look&&(p.group?!['behind','front'].includes(p.name):['reveal','smooth','follow','sticky','move','scrub','story','tip','snap','shared'].includes(p.name)))this.err(p,'F002',{what:p.name});else if(!p.look&&['scrub','story','tip','snap','shared'].includes(p.name))this.webby(p.name)
if(this.ctx.film&&!p.look&&['enter','exit','play','loop','after','until'].includes(p.name)){if(p.cond)this.err(p,'F013',{name:p.name});if(this.ctx.later)this.err(p,'F014',{what:p.name})}else if(p.name==='until'&&!p.look&&!this.filmy(p,p.name))return
if(p.cond)this.cond(p.cond)
if(p.group){this.state(p,tag,el,[]);return}
if(p.look){const s=this.look(p.name);if(s?.kind==='look'){p.sym=s;this.ref(s,p);(this.vuses||=[]).push({b:{ns:p.s,ne:p.e,name:p.name,view:s.d},by:this.ctx.film?null:this.ctx.view||this.ctx.look||'page',diag:this.diag})}else this.err(p,'N010',{name:p.name,near:near(p.name,[...this.lookNames(),...PNAMES])});return}
const def=propOf(p.name,tag?.svg);if(def[2]==='film'){this.err(p,'F001',{tag:p.name});return}
if(p.name==='ease'&&p.args[0]?.v==='curve'&&(p.args.slice(1).some(a=>!a)||[1,3].some(i=>{const v=constant(p.args[i]);return v!==undefined&&!(v>=0&&v<=1)}))){this.err(p,'P040',{});return}if(p.name==='ease'&&p.args[0]?.v!=='curve'&&p.args[1]){this.err(p.args[1],'P040',{});return}
if(def[2]==='fit'&&!this.filmy(p,'fit'))return;if(el&&Object.hasOwn(ONLY,p.name)&&!ONLY[p.name].includes(el.tag)){this.err(p,'P061',{name:p.name,tags:ONLY[p.name]});return}
if(def[2]==='paint'||(p.name==='backdrop'&&['shift','split'].includes(p.args[0]?.v))){this.paint(p);return}
if(p.name==='backdrop'&&p.args[1]){const a=p.args[1],q=r(this.x(a)).k,size=p.args[0].v==='blur';if(!['err','var'].includes(q)&&!(size?['size','num','int']:['num','int']).includes(q))this.err(a,'T006',{want:size?'size':'num',got:show(a.ty)});return}
if(p.name==='say'&&!this.part){this.err(p,'P050',{});return}if(['scrub','reveal','group','story','bywords','tip'].includes(p.name))this.uses.add('.'+p.name)
if(p.name==='scrub'&&el?.props?.some(q=>q.name==='reveal')){this.err(p,'P053',{});return}
p.args.forEach((a,i)=>{if(!a)return;const spec=def[0][i],kind=typeof spec==='string'?spec.replace('?',''):'kw'
if(a.font){if(!['display','mono','body',...this.theme.filter(t=>t.type==='font').map(t=>t.name)].includes(a.v))this.err(a,'N024',{name:a.v,near:near(a.v,['display','mono','body',...this.theme.filter(t=>t.type==='font').map(t=>t.name)])});return}
if(['quote','name'].includes(kind)||(kind==='text'&&FIXED.has(p.name))){this.leak(a,this.x(a),'page');if(['fn','unit','list','rec','map','row','shape'].includes(r(a.ty).k)){this.err(a,'T019',{type:show(a.ty)});return}if(kind==='text')this.written(p,a,i);return}
if(a.k==='Kw'){if(a.motion&&!MOTION_NAMES.includes(a.v)){const s=this.look(a.v);if(s?.kind==='motion'){a.sym=s;this.ref(s,a)}else this.err(a,'N011',{name:a.v,near:near(a.v,[...MOTION_NAMES,...this.motions.map(m=>m.name)])})}return}
if(kind==='link'){if(a.k==='Path')this.links.push({n:a,diag:this.diag});else if(a.k==='Str'&&a.parts.length&&a.parts[0].text?.startsWith('/'))this.links.push({n:a,diag:this.diag});this.fit(a,T.text,'link');return}
if(kind==='any'){if(p.name==='within'&&a.k==='Range'){for(const q of[a.a,a.b])if(q)this.fit(q,T.num,'range');a.ty=list(T.num);return}this.x(a);if(p.name==='from'&&r(a.ty).k==='list'){let of=this.un(r(a.ty).of);if(of.k==='opt')of=r(of.of);if(of.k==='row')of.o.f.add(rowLabel(of))}if(p.name==='from'&&r(a.ty).k!=='list'&&r(a.ty).k!=='err')this.err(a,'T006',{want:'list',got:show(a.ty)});return}
if(a.k==='Range'){if(a.a)this.x(a.a);if(a.b)this.x(a.b);a.ty=T.size;return}
if(kind==='color'||kind==='paint'){const o=this.colorCtx;this.colorCtx=true;this.fit(a,T.color,p.name);this.colorCtx=o;return}
if(kind==='dur')return this.fit(a,T.dur,p.name)
if(kind==='text'){this.leak(a,this.x(a),'page');const v=p.name==='dash'?constant(a):undefined;if(typeof v==='string'&&$dash(v)==='none')this.err(a,'P060',{got:v});return}
if(a.k==='Id'&&(a.name==='full'||a.name==='half'||a.name==='auto'||a.name==='fit')&&!this.look(a.name)){a.k='Kw';a.v={full:'100%',half:'50%',auto:'auto',fit:'fit-content'}[a.name];return}
const t=this.x(a),q=r(t).k;if(!['num','int','size','err','var'].includes(q))this.err(a,'T006',{want:kind==='num'||kind==='int'?'num':'size',got:show(t)});else if(kind==='level'?p.args[1]?false:q==='size':q==='size'&&(kind==='num'||kind==='int'))this.err(a,'T006',{want:'num',got:'size'})})}
state(p,tag,el,up){const w=WHEN[p.name],fail=why=>this.err({s:p.s,e:p.s+p.name.length},'P051',{name:p.name,why}),out=up.at(-1)
if(out&&WHEN[out].p){fail('part');return}if(out==='group'&&!w.s&&!w.not){fail('group');return}if(out==='not'&&!w.s){fail('not');return}
if(p.size){this.x(p.size);if(!/^[\d.]+(px|rem|em)$/.test(constant(p.size))){this.err(p.size,'P048',{prop:p.name,want:'900px'});return}}
if((p.name==='group'||p.name==='not')&&p.group.some(q=>!q.group)){fail(p.name);return}
const was=this.part;if(w.p)this.part=p.name
for(const q of p.group)if(q.group){this.uses.add('.'+p.name);this.state(q,tag,el,[...up,p.name])}else{const d=!q.look&&propOf(q.name,tag?.svg);if(d&&!d[1]&&d[2]!=='paint'&&q.name!=='bywords')this.err(q,'P052',{name:q.name,state:p.name});else this.prop(q,tag,el)
if(q.cond)this.err(q.cond,'P054',{state:p.name})}
this.part=was}
written(p,a,i){const v=constant(a),bad=want=>this.err(a,'P048',{prop:p.name,want});if(typeof v!=='string')return bad(FIXED.get(p.name)[1]);if(!FIXED.get(p.name)[0].test(v))return bad(FIXED.get(p.name)[1])
if(p.name==='zones'&&i===p.args.findLastIndex(q=>q)){const rows=p.args.filter(Boolean).map(q=>String(constant(q)).trim().split(/\s+/)),at={};if(rows.some(q=>q.length!==rows[0].length))return this.err(p,'P049',{why:'rows'});rows.forEach((q,y)=>q.forEach((n,x)=>{if(n!=='.'){const b=at[n]||={x0:x,x1:x,y0:y,y1:y,n:0};b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y1=y;b.n++}}));const odd=Object.entries(at).find(([,b])=>b.n!==(b.x1-b.x0+1)*(b.y1-b.y0+1));if(odd)this.err(p,'P049',{why:'box',name:odd[0]})}}
paint(p){const sh=p.name==='backdrop';if(!this.filmy(p,sh?`backdrop ${p.args[0].v}`:p.name))return;const A=sh?p.args.slice(1):p.args.filter(Boolean),was=this.colorCtx
for(const a of A){if(!a){this.err(p,'F019',{name:`${p.name} ${p.args[0].v}`,want:'a distance, for example 24px'});return}const hue=p.name==='tint'&&a!==p.args[2];this.colorCtx=hue;this.fit(a,hue?T.color:sh?T.size:T.num,p.name);this.colorCtx=was;if(hue?!this.hex(a):constant(a)===undefined||(sh&&!/^-?[\d.]+(px|rem)$/.test(constant(a)))){this.err(a,'F019',{name:p.name,want:hue?'two colours, for example tint #080001 #ff1a1a':p.name==='tint'?'how much, from 0 to 1, for example tint #000509 #dbf5ff .45':sh?'a distance, for example 24px':'plain numbers, for example curve 0 .2 .6 1'});return}}}
lookNames(){const o=[];for(let s=this.scope;s;s=s.up)for(const[n,x]of s.v)if(x.kind==='look')o.push(n);return o}
hex(a){if(!a)return null;if(a.k==='Color')return[a.v,a.v];if(a.k==='Id'&&a.theme){const c=this.colors.get(a.name)||THEME[a.name];return c?[c.v,c.dark||(THEME[a.name]&&!this.colors.has(a.name)?THEME[a.name].dark:c.v)]:null}return null}
contrastOf(b){const g=n=>{const p=b.props.find(p=>p.name===n&&!p.group&&!p.cond);return p&&{h:this.hex(p.args[0]),p}},bg=g('bg'),fg=g('color'),c=this.ctx
const looks=b.props.some(p=>p.look)
if(bg)c.bg=bg.h;else if(looks||b.props.some(p=>['primary','danger'].includes(p.name)))c.bg=null
if(fg)c.fg=fg.h;else if(looks)c.fg=null
const under=c.bg===undefined?(this.colors.has('paper')?[this.colors.get('paper').v,this.colors.get('paper').dark||this.colors.get('paper').v]:[THEME.paper.v,THEME.paper.dark]):c.bg
const ink=c.fg===undefined?this.hex({k:'Id',theme:1,name:'ink'}):c.fg
if(!under||!ink||(!bg&&!fg))return
if(!['h1','h2','h3','h4','text','span','small','strong','em','quote','badge','link','button','code','td','th','item'].includes(b.tag)&&!(bg&&fg))return
const big=['h1','h2','h3'].includes(b.tag),need=big?3:4.5
for(let i=0;i<2;i++){const q=contrast(ink[i],under[i]);if(q!==null&&q<need){this.warn((fg||bg).p,'A006',{ratio:q.toFixed(2),need,fg:ink[i],bg:under[i],mode:i?'dark':'light'});return}}}
leak(n,t,where){if(!seal(t))this.err(n,'S001',{what:where});return t}
asText(n,t){let q=this.un(t);while(q.k==='opt'||q.k==='list'||q.k==='secret')q=r(q.of);if(q.k==='json')this.whole(n);if(q.k==='var')q.bound=meet(q.bound,'say')
if(['fn','unit','rec','row','shape','map'].includes(q.k))this.err(n,'T019',{type:show(t)})}
carry(name,g,ret,own,lam){if(['count','length','empty','index'].includes(name)||['flag','unit','meth'].includes(r(ret).k))return ret;let sec=own
for(const[k,v]of Object.entries(g.vars))if(!(lam&&k==='a')&&!occurs(v,ret)&&!seal(v))sec=true
return sec&&!holds(ret)?veil(ret):ret}
cond(n){let t=r(this.x(n));if(n.k==='Id'&&n.name==='me'&&this.ctx.rule&&t.k==='row')t=n.ty=opt(t);if(!['flag','opt','err','none','var'].includes(t.k)&&this.narrow.has(this.key(n)))t=n.ty=opt(t);if(t.k==='secret'&&r(t.of).k==='flag')return t
if(!['flag','opt','err','none','var'].includes(t.k))this.err(n,'T021',{type:show(t),k:t.k,src:this.src(n)});if(t.k==='var')assign(t,T.flag);return t}
fit(n,want,what,param){let w=r(want);const t=this.x(n,want),q=r(t)
if(want.k==='var'&&w.k==='int'&&q.k==='num'){let v=want,wide=v.wide;while(v.ref.k==='var'){v=v.ref;wide&&=v.wide}if(wide)v.ref=w=T.num}
if((w.k==='money'||(w.k==='opt'&&r(w.of).k==='money'))&&['num','int'].includes(q.k)&&['Num','Neg'].includes(n.k)){n.coerce='money';n.ty=T.money;return w}
if(n.k==='List'&&w.k==='list'&&r(w.of).k==='money')for(const i of n.items)if(i.k==='Num'){i.coerce='money';i.ty=T.money}
if(this.cut(n,w,q))return w
if(w.k==='fn'&&q.k==='fn'&&n.k==='Id'&&n.sym?.kind==='fn'&&q.params.some((p,i)=>{const g=w.params[i]&&this.un(w.params[i]),t=this.un(p);return g?.k==='row'&&(t.k==='rec'||t.k==='shape')})){const f={...n},at={s:n.s,e:n.e},ps=q.params.map((_,i)=>({name:'$'+i,...at}));for(const k of Object.keys(n))delete n[k]
Object.assign(n,{k:'Lam',argName:f.argName,...at,params:ps,x:{k:'Call',...at,f,args:ps.map(p=>({k:'Id',name:p.name,...at}))}});return this.fit(n,want,what,param)}
if(!assign(want,t)){const leak=holds(t)&&!holds(w)
const shut=rowHides(want,t);if(shut)this.err(n,'S017',{name:shut.f,store:shut.st,type:show(want)});else if(leak&&param)this.err(n,'S013',{name:param});else if(leak)this.err(n,'S001',{what:this.ctx.side==='client'?'page':show(w)})
else this.err(n,q.k==='opt'&&assign(want,q.of)?'T022':'T006',{want:show(want),got:show(t),what,src:this.src(n),k:q.k,w:w.k})}else{this.range(n,w);let f=w;while(f.k==='opt'||f.k==='secret')f=r(f.of);this.goesTo(n,f.fmt)}
return w}
goesTo(n,to){if(n.k==='Id'&&n.sym&&to)(n.sym.goes||=new Set()).add(to)}
cut(n,w,q){const o=q.k==='opt',t=w.k==='opt'?r(w.of):w,s=o?r(q.of):q;if(s.k!=='row'||(t.k!=='rec'&&t.k!=='shape')||(o&&w.k!=='opt')||rowHides(t,s))return false
const tf=fieldsOf(t),fs=Object.keys(tf).filter(f=>f==='id'||f in s.st.fmap);if(!Object.entries(tf).every(([f,x])=>f==='id'?assign(x,T.text):f in s.st.fmap?(s.o.f.add(f),assign(x,this.fieldTy(s,f))):r(x).k==='opt'))return false
const x={...n};for(const k of Object.keys(n))delete n[k];Object.assign(n,{k:'Cut',argName:x.argName,s:x.s,e:x.e,x,fs,o,ty:w,rx:x.rx});return true}
range(n,w){if(w.k==='opt')w=r(w.of);if(w.k==='secret')w=r(w.of);if(w.lo===undefined&&w.hi===undefined)return
let v;if(n.k==='Num'&&isNum(w))v=n.v;else if(n.k==='Str'&&w.k==='text'&&n.parts.every(p=>p.text!==undefined))v=[...n.parts.map(p=>p.text).join('')].length;else return
if((w.lo!==undefined&&v<w.lo)||(w.hi!==undefined&&v>w.hi))this.ctx.failing||this.err(n,'T023',{v,lo:w.lo??'',hi:w.hi??'',unit:w.k==='text'?'characters':''})}
x(n,want){const o=this.rx;this.rx=false;let t=this.x_(n,want)||T.err;const q=want&&quiet(want,t);n.hush=q&&q.d;if(q)t=q.t;n.ty=t;n.rx=this.rx;this.rx=o||this.rx;return t}
secretOf(...ts){return ts.some(t=>r(t).k==='secret')}
un(t){t=r(t);return t.k==='secret'?r(t.of):t}
x_(n,want){switch(n.k){case'Num':if(n.u==='f'){const fps=(this.ctx.film||this.film)?.set.fps?.v||30;if(this.ctx.page||this.ctx.layout)this.err(n,'F018',{n:n.v});else this.filmy(n,`${n.v}f`);n.v=n.v*1000/fps;n.u='ms'}else if(n.u==='db'){n.v=10**(n.v/20);n.u=undefined;return T.num}if(['ms','s','m','h','d','w'].includes(n.u))return T.dur;if(n.u)return T.size;return Number.isInteger(n.v)&&!(n.dec&&!want)?T.int:T.num
case'Flag':return T.flag;case'None':return T.none;case'Color':return T.color;case'Kw':return T.text
case'Paint':{const o=this.colorCtx,size=q=>{const t=r(this.x(q));if(!['size','num','int','err','var'].includes(t.k))this.err(q,'T006',{want:'size',got:show(t)})}
for(const s of n.stops){this.colorCtx=true;this.fit(s.c,T.color,n.fn);this.colorCtx=o;for(const q of[s.a,s.b])if(q)size(q)}
if(n.ang){this.x(n.ang);if(n.ang.k!=='Num'||n.ang.u!=='deg')this.err(n.ang,'P048',{prop:n.fn,want:'45deg'})}if(n.pos)n.pos.forEach(size);if(n.rad)size(n.rad)
if(n.src){const t=this.leak(n.src,this.x(n.src),'page');if(!['text','file','err','var'].includes(this.un(t).k))this.err(n.src,'T006',{want:'text',got:show(t)})}return T.color}
case'Str':case'Path':{let sec=false;for(const p of n.parts)if(p.x){const t=r(this.x(p.x));if(!seal(t))sec=true;if(n.k==='Str')this.asText(p.x,t);else if(['fn','unit'].includes(t.k))this.err(p.x,'T019',{type:show(t)});if(n.k==='Path'&&t.k==='opt')this.err(p.x,'T022',{want:'text',got:show(t),what:'path',src:this.src(p.x),k:'opt'})}return sec?secret(T.text):T.text}
case'Lang':{this.rx=true;const L=this.langs||[];let sec=false;for(const l of Object.values(n.langs))if(r(this.x(l)).k==='secret')sec=true;const miss=L.filter(l=>!n.langs[l]);if(!L.length)this.err(n,'I001',{langs:Object.keys(n.langs).join(' ')});else if(miss.length)this.err(n,'I002',{miss:miss.join(', ')});for(const l of Object.keys(n.langs))if(L.length&&!L.includes(l))this.err(n.langs[l],'I003',{lang:l,langs:L.join(' ')});return sec?secret(T.text):T.text}
case'List':{let w=want&&r(want).k==='list'?r(want).of:null;if(w&&r(w).k==='var')w=null;let t=w||null;for(const i of n.items){if(i.spread){const s=r(this.x(i.spread));if(s.k!=='list'&&s.k!=='err'){this.err(i.spread,'T006',{want:'list',got:show(s)});continue}if(s.k==='list'){const j=t?join(t,s.of):s.of;if(!j)this.err(i.spread,'T024',{a:show(t),b:show(s.of)});t=j||t}continue}if(w)this.fit(i,w,'item');else{const q=this.x(i);if(!t)t=q;else{const j=join(t,q);if(!j)this.err(i,'T024',{a:show(t),b:show(q)});else t=j}}}return list(t?this.settle(t):tvar())}
case'Rec':{const w=want?r(r(want).k==='opt'?r(want).of:want):null,wf=w&&['rec','shape'].includes(w.k)?fieldsOf(w):w?.k==='map'?new Proxy({},{has:()=>true,get:()=>w.of}):{}
let loose=null;const f={};for(const i of n.items){if((w?.k!=='map'||i.name==='__proto__')&&!this.field(i)){this.x(i.x);continue}if(i.spread){const s=r(this.x(i.spread));if(s.k==='row'){Object.assign(f,this.rowFields(i,s))}else{if(s.k==='opt')this.err(i.spread,'T022',{want:'a record',got:show(s),src:this.src(i.spread)});if(!['rec','shape','opt','err'].includes(s.k))loose=s;else loose||=s.loose;Object.assign(f,fieldsOf(s))}continue}f[i.name]=i.name in wf?(this.fit(i.x,wf[i.name],'field'),r(wf[i.name]).k==='var'||r(wf[i.name]).k==='tp'?i.x.ty:wf[i.name]):this.settle(this.x(i.x))}
if(w?.k==='shape'){n.fill=[];for(const i of n.items)if(i.name&&!(i.name in wf))this.err(i,'N004',{name:i.name,on:show(w),near:near(i.name,Object.keys(wf))})
for(const q of w.d.fields)if(!(q.name in f)){if(!q.init&&r(wf[q.name]).k!=='opt')this.err(n,'T020',{name:w.d.name,param:q.name,type:show(wf[q.name])});n.fill.push(q)}
for(const i of n.items)if(i.spread)this.known(i,r(i.spread.ty));for(const i of n.items)if(i.spread)i.pick=(i.pick||Object.keys(fieldsOf(r(i.spread.ty)))).filter(k=>k in wf)
for(const k in f)if(!(k in wf))delete f[k];else if(!n.items.some(i=>i.name===k)&&!assign(wf[k],f[k]))this.err(n,'T006',{want:show(wf[k]),got:show(f[k])})
return w}
const t=rec(f);if(loose)t.loose=loose;return t}
case'Id':return this.id(n,want)
case'Cut':this.x(n.x);return n.ty
case'Mem':return this.mem(n)
case'Idx':{let o=r(this.x(n.o));if(o.k==='secret')o=r(veil(o.of));const q=o.k==='opt'?(this.err(n.o,'T012',{name:this.src(n.o),field:'[…]',type:show(o)}),r(o.of)):o;if(q.k==='list'){this.fit(n.i,T.int,'index');return opt(q.of)}if(q.k==='map'){this.fit(n.i,T.text,'key');return opt(q.of)}if(q.k==='json'){this.eff('open',n);this.x(n.i);return opt(T.json)}this.x(n.i);if(q.k!=='err')this.err(n,'T025',{type:show(q)});return T.err}
case'Not':this.cond(n.x);return T.flag
case'Neg':{if(n.x.k==='Num'&&n.x.u==='db'){n.v=10**(-n.x.v/20);n.k='Num';n.u=undefined;return T.num}const t=this.x(n.x);if(!isNum(t)&&r(t).k!=='err'&&r(t).k!=='var')this.err(n.x,'T006',{want:'num',got:show(t)});return t}
case'Bin':return this.bin(n)
case'Range':{if(n.a)this.fit(n.a,T.int,'range');if(n.b)this.fit(n.b,T.int,'range');if(!n.a||!n.b)this.err(n,'T026',{});return list(T.int)}
case'Cond':{this.cond(n.c);const f=this.facts(n.c),a=this.withFacts(f.yes,()=>this.x(n.a,want)),b=this.withFacts(f.no,()=>this.x(n.b,want)),j=join(a,b);if(!j){this.err(n.b,'T024',{a:show(a),b:show(b)});return T.err}return j}
case'Match':{const t=this.x(n.x);let o=null;for(const a of n.arms)this.arm(a,t,n.x,()=>{const q=this.x(a.body,want);const j=o?join(o,q):q;if(!j)this.err(a.body,'T024',{a:show(o),b:show(q)});else o=j});this.exhaust(n,t);return o||T.err}
case'Is':{const t=this.x(n.a);this.push(()=>this.pat(n.pat,t));const b=n.pat.bind?n.pat:n.pat.binds?.find(q=>q.name!=='_');if(b)this.err(b,'P037',{name:b.name});return T.flag}
case'Or$':{const a=r(this.x(n.a,want));if(a.k==='opt'||a.k==='none'){const b=this.x(n.b,a.k==='opt'?a.of:want),j=join(a.k==='opt'?a.of:b,b);if(!j){this.err(n.b,'T024',{a:show(a),b:show(b)});return T.err}return j}this.x(n.b);if(a.k!=='err'&&a.k!=='var')this.warn(n.b,'W004',{});return a}
case'Try$':this.eff('open',n);return opt(this.x(n.x))
case'Lam':return this.lam(n,want)
case'Query':return this.query(n)
case'Add':return this.add(n)
case'Call':return this.call(n,want)
case'Visit':if(!this.ctx.test)this.err(n,'P025',{});this.fit(n.path,T.text,'path');if(n.path.k==='Path')this.links.push({n:n.path,diag:this.diag,soft:1});return T.page}
throw Error('expr '+n.k)}
ownWord(n){if(n.kw&&!this.look(n.name)&&!this.colors.has(n.name)){n.name=n.kw;n.kw=null}}
id(n,want){this.ownWord(n);const s=this.look(n.name)
if(s?.field){let q=s.field.up;let clash=null;for(let z=q;z;z=z.up){const o=z.v?.get(n.name);if(o&&!o.top&&o.kind!=='it'){clash=o;break}}
if(clash&&!this.ctx.by)this.err(n,'N012',{name:n.name,store:s.field.fields.st.name})
const it=s.field.up.v.get('it');n.field=true;n.itsym=it;return this.fieldOf(n,it.type,n.name)}
if(s){n.sym=s;this.ref(s,n)
switch(s.kind){case'store':this.reads(n,s.d);return list(row(s.d))
case'fn':{this.fn(s.d);this.link(s.d,n);this.spoil(this.reach(this.own(s.d)));if(!s.d.done&&!s.d.ret){this.err(n,'T036',{name:n.name});return T.err}return this.inst(s.d).t}
case'extern':{this.extSig(s.d);if(s.d.side==='server')this.eff('srv',n);if(s.d.side==='client')this.eff('ui',n);else{this.eff('js',n);this.whole({ty:{k:'rec',f:{...s.d.pt}}});if(![...s.d.pt,s.d.rt].every(flat))this.eff('open',n)}return fnT(s.d.pt,s.d.rt)}
case'case':{const m=this.which(s,want)||n.pick||s;if(s.more)n.pick=m;if(m!==s)this.ref(m,n);if(m.c.fields.length){this.err(n,'T014',{name:m.c.name,want:m.c.fields.length,got:0});return T.err}return{k:'kind',d:m.d,args:m.d.tps.map(()=>tvar())}}
case'kind':case'shape':case'view':case'look':case'motion':case'film':this.err(n,'N013',{name:n.name,kind:s.kind});return T.err
case'secret':this.eff('srv',n);if(this.ctx.side==='client')this.err(n,'S005',{name:n.name});return secret(T.text)}
if(s.top&&!s.type){if(s.busy){this.err(n,'N014',{name:n.name});return T.err}s.busy=true;const sv=this.save();this.enter(s.mod);this.top(s.d);this.restore(sv);s.busy=false}
if(s.top){this.link(s.d,n);if(s.kind==='var'){if(this.ctx.side==='server'&&!this.ctx.test)this.err(n,'S006',{name:n.name});this.eff('state',n)}}
if(s.reactive||s.rxv)this.rx=true
if(s.kind==='vparam'&&!this.ctx.fn){const c=this.ctx,wait=n.given||(n.callee&&!c.inLam);if(c.giving){(c.giving.from||=[]).push(s);if(!wait)s.sync=true}else if(!c.inAct)s.drawn=true;else if(!wait)s.sync=true}
return this.nw(n)||s.type}
if(n.name==='me'){this.rx=true;n.sym={kind:'me',js:'me'};if(!this.user){this.err(n,'S007',{});return T.err}this.eff('me',n);return this.nw(n)||opt(row(this.user,this.meO))}
if(n.name==='now'||n.name==='today'){this.eff('luck',n);n.sym={kind:'builtin',js:n.name};return T.time}
if(n.name==='lang'||n.name==='dark'){if(n.name==='dark')this.eff('here',n);this.rx=true;n.sym={kind:'builtin',js:n.name,rw:true,type:n.name==='dark'?T.flag:T.text};return n.sym.type}
if(n.name==='route'){this.eff('here',n);this.rx=true;n.sym={kind:'builtin',js:'route'};return T.text}
if(n.name==='request'&&this.ctx.api){n.sym={kind:'builtin',js:'request'};return rec({path:T.text,body:T.text,headers:map(T.text),query:map(T.text)})}
if(this.colors.has(n.name)||COLORS.includes(n.name)){n.theme=true;return T.color}
if(n.name in FNS||n.name==='http'||n.name==='signup'){this.err(n,'N015',{name:n.name});return T.err}
if(n.alone&&propOf(n.name,false))this.err(n,'P059',{tag:n.alone});else if(Object.hasOwn(ALIEN,n.name))this.err(n,'P021',{word:n.name,use:ALIEN[n.name]});else this.err(n,'N016',{name:n.name,near:near(n.name,this.visible()),quote:this.colorCtx});return T.err}
visible(){const o=[...(this.user?['me']:[]),'now','today','lang','dark',...Object.keys(FNS)];for(let s=this.scope;s;s=s.up){o.push(...s.v.keys());if(s.fields)o.push(...Object.keys(s.fields.st.fmap))}return o}
reads(n,st){this.eff('db',n);this.rx=true;if(!this.ctx.trusted&&!this.ctx.rule&&!this.rulesFor(st,'read').some(x=>x.all!==false))this.err(n,'S003',{verb:'read',store:st.name,rule:this.aRule(st)})}
extSig(d){if(d.pt)return;const sv=this.save();this.enter(d.from.mod);this.ctx={side:'any',fx:new Map(),calls:new Map(),fn:d};d.pt=d.params.map(p=>{const t=p.type?this.ty(p.type):T.json;if(p.init)this.deft(p,t,d.side!=='client');return t});d.rt=d.ret?this.ty(d.ret):T.unit;this.restore(sv)}
inst(d){if(!d.done)return{p:d.pt||d.params.map(()=>T.err),t:fnT(d.pt||[],d.ctx?.ret||T.err)}
if(!d.gen){d.gen=[];const w=t=>{t=r(t);if(t.k==='var'){if(!d.gen.includes(t))d.gen.push(t)}else if(t.of)w(t.of);else if(t.k==='rec')Object.values(t.f).forEach(w);else if(t.k==='fn'){t.params.forEach(w);w(t.ret)}else t.args?.forEach(w)};d.pt.forEach(w);w(d.rt)}
if(!d.gen.length)return{p:d.pt,t:fnT(d.pt,d.rt)}
const m=new Map(d.gen.map(v=>[v,Object.assign(tvar(v.bound),v.sealed&&{sealed:true},{wide:d.pt.every(t=>r(t)===v||!occurs(v,t))})])),p=d.pt.map(t=>subst(t,m));return{p,t:fnT(p,subst(d.rt,m))}}
fieldOf(n,rt,name){const q=r(rt),st=q.st;const f=st.fmap[name];const k=this.key(n),nar=k&&this.narrow.get(k)
if(this.ctx.side!=='server')q.o.f.add(name)
if(name==='id')return T.text
if(!st.rec&&(r(f.ty.k==='opt'?f.ty.of:f.ty).k==='row'||st.rules.some(z=>z.verbs.includes('read')&&z.only.includes(name))))this.eff('open',n)
if(holds(f.ty)){if(this.ctx.side==='client')this.err(n.k==='Mem'?{s:n.ns,e:n.ne}:n,'S005',{name});else this.eff('srv',n)}
const t=this.fieldTy(q,name);return nar||t}
rowFields(i,q){q.o.all=true;this.eff('who',i.spread);const f={};for(const x of q.st.fields)if(!holds(x.ty))f[x.name]=this.fieldTy(q,x.name);i.pick=Object.keys(f);return f}
fieldTy(q,name){const st=q.st,f=st.fmap[name];let t=f.ty;const b=r(t.k==='opt'?t.of:t)
if(b.k==='row'){t=row(b.st,q.o.child(name));if(f.ty.k==='opt'||(!this.ctx.trusted&&!this.ctx.rule&&!this.open(b.st,'read')))t=opt(t);f.ref=b.st}
if(!this.ctx.trusted&&!this.ctx.rule){const fr=st.rules.filter(x=>x.verbs.includes('read')&&x.only.includes(name));if(fr.length&&!fr.some(x=>x.all))t=opt(t)}
return t}
mem(n){if(n.o.k==='Id'){const s=this.look(n.o.name);if(s?.kind==='kind'){n.o.sym=s;this.ref(s,n.o);if(n.name==='all'){n.kall=s.d;return list({k:'kind',d:s.d,args:[]})}const c=s.d.cases.find(x=>x.name===n.name);if(c){if(c.fields.length){this.err(n,'T014',{name:c.name,want:c.fields.length,got:0});return T.err}n.kcase={d:s.d,c};return{k:'kind',d:s.d,args:s.d.tps.map(()=>tvar())}}this.err({s:n.ns,e:n.ne},'N006',{name:n.name,kind:s.d.name,near:near(n.name,s.d.cases.map(c=>c.name)),options:s.d.cases.map(c=>c.name)});return T.err}}
const ot=r(this.x(n.o));let q=ot,op=false
if(ot.k==='opt'&&!n.safe&&n.o.chain&&!this.narrow.get(this.key(n.o)))n.safe=true
if(ot.k==='opt'){q=r(ot.of);op=true;if(!n.safe){this.err({s:n.ns,e:n.ne},'T012',{name:this.src(n.o),field:n.name,type:show(ot)})}}else if(n.safe&&ot.k!=='err'&&ot.k!=='var')this.warn({s:n.ns,e:n.ne},'W006',{})
const wrap=t=>{if(!(op&&n.safe))return t;n.chain=r(t).k!=='opt';return this.nw(n)||opt(t)}
if(q.k==='err')return T.err
if(q.k==='secret'){const t=this.memOf(n,r(q.of));return t.k==='meth'?{...t,sec:true}:t.k==='err'||['length','count','empty'].includes(n.name)?t:veil(t)}
const t=this.memOf(n,q);return wrap(t)}
memOf(n,q){if(n.kw&&!(q.k==='row'?q.st.fmap[n.name]:['rec','shape'].includes(q.k)&&n.name in fieldsOf(q))){n.name=n.kw;n.kw=null}
if(q.k==='row'){if(n.name==='id'||q.st.fmap[n.name])return this.fieldOf(n,q,n.name);this.err({s:n.ns,e:n.ne},'N004',{name:n.name,on:q.st.name,near:near(n.name,Object.keys(q.st.fmap))});return T.err}
if(q.k==='rec'||q.k==='shape'){const f=fieldsOf(q);if(n.name in f)return this.nw(n)||f[n.name];this.err({s:n.ns,e:n.ne},'N004',{name:n.name,on:show(q),near:near(n.name,Object.keys(f))});return T.err}
if(q.k==='page'){n.meth='page';if(n.name==='text'||n.name==='path'||n.name==='title')return T.text;if(n.name==='status')return T.int}
if(q.k==='var'){this.err(n.o,'T027',{src:this.src(n.o)});return T.err}
if(q.k==='json')this.eff('open',n);const M=METHODS[q.k];const s=M&&Object.hasOwn(M,n.name)?M[n.name]:null
if(!s){this.err({s:n.ns,e:n.ne},'N017',{name:n.name,type:show(q),near:{__proto__:null,size:'count',len:'count',length:'count',filter:'keep',push:'add',toUpperCase:'upper',toLowerCase:'lower',includes:'has',forEach:'map'}[n.name]||near(n.name,Object.keys(M||{})),mut:Object.hasOwn(MUTS[q.k]||{},n.name)});return T.err}
const g=sig(s);if(q.of){if(g.vars.a)assign(g.vars.a,q.of);else g.vars.$=q.of}n.meth=q.k
if(g.params.some(p=>!p.o)){if(n.called)return{k:'meth',g};this.err({s:n.ns,e:n.ne},'T028',{name:n.name,sig:s});return T.err}
if(n.called)return{k:'meth',g}
return this.zeroArg(n,g,q)}
include(n,A){const a=A[0],ps=a?.k==='Str'?a.parts:null,host=this.opts.host,per=ps?.some(p=>p.x);if(A.length!==1||!ps||!ps.every(p=>!p.x||(p.x.k==='Id'&&p.x.name==='lang'))){this.err(a||n,'M002',{});return T.text}
const get=l=>{const f=ps.map(p=>p.x?l:p.text).join(''),to=/^\.\.?\//.test(f)?host?.resolve(f,this.mod.file,true):null;if(!to){this.err(a,'M001',{path:f});return''}if(/(^|\/)\.(?!\.?(\/|$))|\.(env|pem|key|p12|pfx|ppk|jks|keystore|kdbx|db|sqlite3?)$|(^|\/)(id_(rsa|dsa|ecdsa|ed25519)|(credentials?|secrets?)(\.(json|ya?ml|toml|ini|txt))?)$/i.test(f)){this.err(a,'S015',{path:f});return''}if(host.outside?.(to,this.mod.file)){this.err(a,'M003',{path:f});return''}return host.read(to).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')},str=t=>({k:'Str',s:n.s,e:n.e,parts:[{text:t}],ty:T.text}),L=this.langs||[]
const o=per&&L.length?{k:'Lang',langs:Object.fromEntries(L.map(l=>[l,str(get(l))]))}:{k:'Str',parts:[{text:get(L[0]||this.app?.props?.lang||'en')}]};delete n.f;delete n.args;Object.assign(n,o);return this.x(n)}
zeroArg(n,g,q){if(['sum','min','max','avg'].includes(n.name)&&g.vars.b){const ok=isNum(q.of)||['var','err'].includes(r(q.of).k)||(n.name!=='sum'&&n.name!=='avg'&&['text','time'].includes(r(q.of).k));if(!ok){this.err({s:n.ns,e:n.ne},'T029',{name:n.name,type:show(q.of)});return T.err}assign(g.vars.b,q.of)}return this.carry(n.name,g,g.ret)}
lam(n,want){const w=want&&r(want).k==='fn'?r(want):null,c=this.ctx,il=c.inLam,st=c.stored,nr=this.narrow;if(!n.given)c.inLam=true;if(!n.given&&!n.now)c.stored=true;if(!n.given&&!n.now)this.narrow=this.lasting();else this.spoil(this.here(n.x))
try{return this.push(()=>{for(const p of n.params)if(p.init)this.err(p.init,'T039',{name:p.name})
const ps=n.params.map((p,i)=>{const t=p.type?this.ty(p.type):w?.params[i]||tvar();this.def(p,n.params.length===1&&p.name==='it'?'it':'param',t);return t})
if(w&&n.params.length>w.params.length)this.err(n,'T014',{name:'this function',want:w.params.length,got:n.params.length})
const t=this.x(n.x,w&&r(w.ret).k!=='var'?w.ret:undefined);if(w&&this.cut(n.x,r(w.ret),r(t)))return fnT(ps,w.ret);if(w&&r(w.ret).k==='flag'&&r(t).k==='opt'){n.truthy=true;return fnT(ps,T.flag)}return fnT(ps,t)})}finally{c.inLam=il;c.stored=st;this.narrow=nr}}
arith(op,a,b,n,na,nb){const t=this.arith_(op,this.un(a),this.un(b),n,na,nb);return this.secretOf(a,b)&&t.k!=='err'&&!holds(t)?veil(t):t}
arith_(op,a,b,n,na,nb){if(a.k==='err'||b.k==='err')return T.err
if(a.k==='opt'||b.k==='opt'){const[q,z]=a.k==='opt'?[a,na]:[b,nb];this.err(z,'T022',{want:show(q.of),got:show(q),what:'operand',src:this.src(z),k:'opt'});return T.err}
if(a.k==='var'||b.k==='var'){const bd={'+':'add','-':'sub'}[op]||'mul';if(a.k==='var'&&b.k==='var'){a.bound=meet(a.bound,bd);assign(a,b);return r(a)}const[v,o]=a.k==='var'?[a,b]:[b,a];if(op==='*'||op==='/'){assign(v,T.num);return o.k==='int'?T.num:o}assign(v,o.k==='int'?T.num:{k:o.k,of:o.of});return o.k==='int'?T.num:o}
const k=a.k+op+b.k,num=x=>x==='num'||x==='int'
if(num(a.k)&&num(b.k))return op==='/'?T.num:a.k==='int'&&b.k==='int'?T.int:T.num
const tbl={'text+text':T.text,'money+money':T.money,'money-money':T.money,'money/money':T.num,'time-time':T.dur,'time+dur':T.time,'dur+time':T.time,'time-dur':T.time,'dur+dur':T.dur,'dur-dur':T.dur,'dur/dur':T.num,'size+size':T.size,'size-size':T.size}
if(tbl[k])return tbl[k]
if(['money','dur'].includes(a.k)&&num(b.k)&&(op==='*'||op==='/'))return a.k==='money'?T.money:T.dur
if((a.k==='size'&&num(b.k)&&(op==='*'||op==='/'))||(num(a.k)&&b.k==='size'&&op==='*'))return T.size
if(num(a.k)&&['money','dur'].includes(b.k)&&op==='*')return b.k==='money'?T.money:T.dur
if(op==='+'&&a.k==='list'&&b.k==='list'){const j=join(a.of,b.of);if(j)return list(j)}
if(op==='+'&&(a.k==='text'||b.k==='text')){this.err(n,'T030',{b:show(a.k==='text'?b:a),src:this.src(a.k==='text'?nb:na),other:this.src(a.k==='text'?na:nb),first:a.k==='text'});return T.err}
if(['money','num','int'].includes(a.k)&&['money','num','int'].includes(b.k)&&(op==='+'||op==='-')){const z=a.k==='money'?nb:na;if(z.k==='Num'){z.coerce='money';z.ty=T.money;return T.money}}
for(const[x,t]of[[na,a],[nb,b]])if(t.k==='fn'&&x?.k==='Id'){this.err(x,'N015',{name:x.name});return T.err}
this.err(n,'T031',{op,a:show(a),b:show(b)});return T.err}
bin(n){const{op}=n
if(op==='and'||op==='or'){this.cond(n.a);const f=this.facts(n.a);this.withFacts(op==='and'?f.yes:f.no,()=>this.cond(n.b));return T.flag}
let a=this.x(n.a),b
if(op==='in'){const of=this.kindOf(a);b=r(this.x(n.b,of&&!this.shared(n.a)?list(of):null));if(b.k==='list'){if(this.shared(n.a)&&this.kindOf(b.of))a=this.x(n.a,b.of);if(!join(b.of,a))this.err(n,'T032',{a:show(a),b:show(b.of)})}else if(b.k==='text'){if(this.un(a).k!=='text'&&this.un(a).k!=='err')this.err(n.a,'T006',{want:'text',got:show(a)})}else if(b.k!=='err')this.err(n.b,'T006',{want:'list or text',got:show(b)});return T.flag}
b=this.x(n.b,this.kindOf(a));if(this.shared(n.a)&&this.kindOf(b))a=this.x(n.a,this.kindOf(b))
if(['==','!='].includes(op)){if(n.a.k==='Id'&&n.b.k==='Id'){this.goesTo(n.a,{same:n.b.sym});this.goesTo(n.b,{same:n.a.sym})}const sa=this.un(a),sb=this.un(b);this.money(n,sa,sb);if(!join(this.un(n.a.ty),this.un(n.b.ty)))this.err(n,'T032',{a:show(a),b:show(b)});if(r(sa.k==='opt'?sa.of:sa).k==='row')n.byId=true;if(r(sa).k==='rec'||r(sa).k==='list'||r(sa).k==='kind')n.deep=true;else if(r(sa).k==='none'||r(sb).k==='none'){}return T.flag}
if(['<','<=','>','>='].includes(op)){const sa=this.un(a),sb=this.un(b);if(sa.k==='opt'||sb.k==='opt'){const[q,z]=sa.k==='opt'?[sa,n.a]:[sb,n.b];this.err(z,'T022',{want:show(q.of),got:show(q),what:'operand',src:this.src(z),k:'opt'});return T.flag}this.money(n,sa,sb);const ta=this.un(n.a.ty),tb=this.un(n.b.ty);if(ta.k==='var')ta.bound=meet(ta.bound,'ord');if(tb.k==='var')tb.bound=meet(tb.bound,'ord');if(!join(ta,tb)||!okBound('ord',ta))this.err(n,'T032',{a:show(a),b:show(b)});return T.flag}
if(op==='mod'){this.fit(n.b,T.num,'divisor');if(n.b.k==='Num'&&n.b.v===0)this.err(n.b,'T033',{});const t=this.un(a).k==='int'&&this.un(b).k==='int'?T.int:T.num;return this.secretOf(a,b)?secret(t):t}
if(op==='/'&&n.b.k==='Num'&&n.b.v===0)this.err(n.b,'T033',{})
return this.arith(op,a,b,n,n.a,n.b)}
money(n,a,b){const m=x=>r(x.k==='opt'?x.of:x).k==='money';if(m(a)&&n.b.k==='Num'){n.b.coerce='money';n.b.ty=T.money}if(m(b)&&n.a.k==='Num'){n.a.coerce='money';n.a.ty=T.money}}
kindOf(t){t=this.un(t);if(t.k==='opt')t=this.un(t.of);return t.k==='kind'?t:null}
which(s,want){const w=s.more&&want&&this.kindOf(want);return w&&s.more.find(x=>x.d===w.d)}
shared(n){const f=n.k==='Call'?n.f:n,s=f?.k==='Id'&&this.look(f.name);return s&&s.kind==='case'&&!!s.more}
query(n){const s=r(this.x(n.src));if(s.k==='err')return T.err
if(s.k!=='list'){this.err(n.src,'T006',{want:'list',got:show(s)});return T.err}
let q=r(s.of);const keep=q;n.onst=n.src.k==='Id'?n.src.sym?.kind==='store':n.src.k==='Query'&&n.src.onst&&!n.src.limit&&!n.src.skip;if(n.onst&&q.k==='row')q=row(q.st)
const run=f=>q.k==='row'?this.fieldScope(q,f):['rec','shape'].includes(q.k)?this.recFields(q,f):this.push(()=>{this.def({name:'it',s:0,e:0},'it',q);return f()})
run(()=>{if(n.where){const o=this.qn;this.qn=this.narrow;this.cond(n.where);this.qn=o}for(const b of n.by){const by=this.ctx.by;this.ctx.by=true;const t=this.un(this.x(b.x)),o=t.k==='opt'?r(t.of):t;this.ctx.by=by;if(!okBound('ord',o)&&o.k!=='kind'&&o.k!=='flag')this.err(b.x,'T034',{type:show(t)})}})
if(n.limit)this.fit(n.limit,T.int,'limit');if(n.skip)this.fit(n.skip,T.int,'skip')
return list(keep)}
recFields(q,f){const fs=fieldsOf(q);return this.fieldScope({k:'row',st:{name:'item',fmap:Object.fromEntries(Object.entries(fs).map(([k,t])=>[k,{name:k,ty:t}])),rules:[],fields:[],rec:true},o:new Origin()},f)}
known(i,s){if(s.loose||!['row','rec','shape','opt','err'].includes(s.k))this.err(i.spread,'T041',{got:show(s.loose||s)})}
add(n){const s=this.look(n.store);if(!s||s.kind!=='store'){this.err({s:n.ss,e:n.se},'N018',{name:n.store,near:near(n.store,this.stores.map(x=>x.name))});this.x(n.rec);return T.err}if(s.d.built){this.err(n,'S026',{});return T.err}
this.ref(s,n);const st=s.d;n.st=st;const have=new Set()
for(const i of n.rec.items){if(i.spread){const s=r(this.x(i.spread)),f=s.k==='row'?this.rowFields(i,s):fieldsOf(s);if(s.k==='opt')this.err(i.spread,'T022',{want:'a record',got:show(s),src:this.src(i.spread)});this.known(i,s);for(const k in f)if(st.fmap[k]){have.add(k);if(!assign(st.fmap[k].ty,f[k]))this.err(i.spread,'T006',{want:`${k} ${show(st.fmap[k].ty)}`,got:show(f[k])})}i.pick=Object.keys(f).filter(k=>st.fmap[k]);n.spreadF=[...(n.spreadF||[]),...i.pick];continue}
const f=st.fmap[i.name];if(!f){this.err(i,'N004',{name:i.name,on:st.name,near:near(i.name,Object.keys(st.fmap))});this.x(i.x);continue}have.add(i.name);this.fit(i.x,f.ty,'field')}
const byMe=f=>{let y=false;const w=q=>{if(!y&&q&&typeof q==='object'){if(q.k==='Id'&&q.name==='me')y=true;else for(const k of['a','b','c','x','o','f','args','items'])if(q[k]&&typeof q[k]==='object')Array.isArray(q[k])?q[k].forEach(w):w(q[k])}};w(f.init);return y}
const miss=st.fields.filter(f=>!have.has(f.name)&&r(f.ty).k!=='opt'&&(!f.init||(this.ctx.noone&&byMe(f))));if(miss.length)this.err({s:n.s,e:n.se},'T035',{store:st.name,miss:miss.map(f=>f.name)})
this.op(n,st,'create',[...have]);n.rec.ty=T.unit;return row(st)}
made(n,d,c,A){const mp=new Map(d.tps.map(p=>[p,tvar()]));n.ccase={c,d};if(A.length>c.fields.length){this.err(n,'T014',{name:c.name,want:c.fields.length,got:A.length});A.forEach(a=>this.x(a))}else this.args(n,c.fields,c.fields.map(f=>subst(f.ty,mp)),A,c.name);return{k:'kind',d,args:d.tps.map(p=>mp.get(p))}}
call(n,want){const f=n.f,A=n.args;if(f.k==='Id')this.ownWord(f)
if(f.k==='Mem'&&f.o.k==='Id'){const s=this.look(f.o.name),c=s?.kind==='kind'&&s.d.cases.find(x=>x.name===f.name);if(c){f.o.sym=s;this.ref(s,f.o);return this.made(n,s.d,c,A)}}
if(f.k==='Id'){let s=this.look(f.name);if(s?.kind==='film')s=null
if(s?.kind==='store'){f.sym=s;this.ref(s,f);this.reads(f,s.d);n.get=s.d;if(A.length!==1){this.err(n,'T014',{name:f.name,want:1,got:A.length});return T.err}this.fit(A[0],T.text,'id');return opt(row(s.d))}
if(s?.kind==='case'){const m=this.which(s,want)||f.pick||s;f.sym=m;this.ref(s,f);return this.made(n,m.d,m.c,A)}
if(s?.kind==='shape'){const d=s.d,mp=new Map(d.tps.map(p=>[p,tvar()])),ft=d.ftypes(),q={ns:f.s,ne:f.e};f.sym=s;this.ref(s,f);this.args(q,d.fields,d.fields.map(x=>subst(ft[x.name],mp)),A,f.name);n.shape=d;n.argv=q.argv;return{k:'shape',d,args:d.tps.map(p=>mp.get(p))}}
if(s?.kind==='fn'){f.sym=s;this.ref(s,f);this.fn(s.d);this.link(s.d,n);const g=this.inst(s.d);this.args({...f,s:f.s,e:f.e},s.d.params,g.p,A,f.name);const o={...f};this.argvOf(n,s.d,A);n.fnc=s.d;this.spoil(this.reach(this.own(s.d)))
if(!s.d.done&&!s.d.ret){this.err(f,'T036',{name:f.name});return T.err}if(s.d.hasFx===undefined)n.maybeRemote=true;this.rx=this.rx||this.ctx.side==='client';return g.t.ret}
if(s?.kind==='extern'){f.sym=s;this.ref(s,f);this.extSig(s.d);this.eff('ext',n);if(s.d.side==='server'){this.eff('srv',n);if(this.ctx.side==='client')this.err(n,'S008',{name:f.name})}if(s.d.side==='client'){this.eff('ui',n);this.screen(n,f.name)}this.args(f,s.d.params,s.d.pt,A,f.name);if(this.ctx.side!=='client')A.forEach(a=>this.whole(a));if(this.ctx.side!=='client'&&!flat(s.d.rt))this.eff('open',n);n.argv=this.reorder(s.d.params,A);n.ext=s.d;return s.d.rt}
if(!s&&f.name==='signup')return this.signup(n)
if(!s&&f.name==='include')return this.include(n,A)
if(!s&&Object.hasOwn(FNS,f.name)){const g=sig(FNS[f.name].sig),fx=FNS[f.name].fx;n.std=f.name;if(f.name==='tween'){if(this.tweens!==n)this.err(n,'P055',{});this.rx=true}if(fx==='auth'){if(!this.user)this.err(f,'S007',{});this.eff('auth',n)}else if(fx==='srv'){this.eff('srv',n);if(this.ctx.side==='client')this.err(n,'S008',{name:f.name})}else if(fx)this.eff(fx,n);if(f.name==='uid'||f.name==='random')this.eff('luck',n)
if(fx==='ui'&&f.name!=='here')this.screen(n,f.name);if(f.name==='here'){this.rx=true;if(this.ctx.side!=='client')this.eff('ui',n)}this.sigArgs(n,g,A,f.name);if(f.name==='said'||f.name==='moment')this.heardAt(n,A);else if(f.name==='ending'){const t=A[0]&&constant(A[0]),l=this.ctx.scene?.ms;if(l===undefined||!this.ctx.film)this.err(n,'F027',{});else if(t===undefined||!(t>=0&&t<=l))this.err(A[0]||n,'F019',{name:'ending',want:`a time that fits in the scene, from 0s to ${+(l/1000).toFixed(2)}s`});else n.heard=Math.round(l-t)}if(fx==='auth'&&this.user){this.signed(f.name);if(f.name==='login'&&A[1]){this.goesTo(A[0],this.un(this.user.fmap[this.user.login?.field]?.ty||T.text).fmt);this.goesTo(A[1],'password')}}if(f.name==='json'&&A[0]){this.leak(A[0],A[0].ty,'json');this.whole(A[0])}return this.carry(f.name,g,g.ret)}}
if(f.k==='Mem'){if(f.o.k==='Id'&&f.o.name==='http'&&!this.look('http')){const h=HTTP[f.name];if(!h){this.err({s:f.ns,e:f.ne},'N017',{name:f.name,type:'http',near:near(f.name,Object.keys(HTTP))});return T.err}
this.eff('net',n);n.http=f.name;if(this.ctx.side==='client')this.err(n,'S009',{});const g=sig(h);for(const a of A)delete a.argName;if(A.length===(f.name==='get'?2:3)&&A.at(-1).k!=='Rec'){}this.sigArgs(n,g,A,'http.'+f.name);return g.ret}
const mut=MUTS.list[f.name]!==undefined||MUTS.map[f.name]!==undefined
if(mut){const ot=r(this.x(f.o));if(ot.k==='list'||ot.k==='map'){const M=MUTS[ot.k];if(M[f.name]!==undefined){const t=this.lval(f.o);this.mark(f.o);n.mut=f.name;n.mk=ot.k;const g=sig(M[f.name]);if(g.vars.a)assign(g.vars.a,r(t).k===ot.k?r(t).of:ot.of);this.sigArgs(n,g,A,f.name);return T.unit}}}
if(f.name==='as'&&A.length===1&&A[0].k==='Id'){const t=r(this.x(f.o)),s=this.look(A[0].name);if(t.k==='json'||(t.k==='opt'&&r(t.of).k==='json')){if(s?.kind==='shape'){this.eff('open',n);n.cast={k:'shape',d:s.d,args:s.d.tps.map(()=>tvar())};if(this.strict)this.casts.push({n,t:n.cast,name:s.d.name,diag:this.diag});s.uses.push(A[0]);return opt(n.cast)}this.err(A[0],'T002',{name:A[0].name});return T.err}}
if(f.o.k==='Visit'||(f.o.k==='Id'&&this.look(f.o.name)?.type&&r(this.look(f.o.name).type).k==='page')){this.x(f.o);return this.pageCall(n,f.name,A)}
f.called=true;const t=this.x(f)
const q=r(t.k==='opt'?t.of:t)
if(q.k==='meth'){if(f.name==='join'&&f.meth==='list')this.asText(f.o,f.o.ty);const g=q.g;n.meth=f.name;n.chain=f.chain&&r(g.ret).k!=='opt';if(!A.length){const ret=this.carry(f.name,g,this.zeroArg(f,g,r(r(f.o.ty).k==='opt'?r(f.o.ty).of:f.o.ty)),q.sec);return t.k==='opt'?opt(ret):ret}
this.sigArgs(n,g,A,f.name);if(f.name==='sum'&&g.vars.b&&!isNum(g.vars.b)&&!['var','err'].includes(r(g.vars.b).k))this.err(A[0],'T029',{name:'sum',type:show(g.vars.b)});const ret=this.carry(f.name,g,g.ret,q.sec,A.some(a=>r(a.ty||T.err).k==='fn'));return t.k==='opt'?opt(ret):ret}
if(r(f.o.ty||T.err).k==='page')return this.pageCall(n,f.name,A)
if(q.k==='fn')return this.callVal(n,q,A)
if(q.k!=='err'){this.err(n,'T037',{src:this.src(f),type:show(q)})}A.forEach(a=>a.ty||this.x(a));return T.err}
f.callee=true;const t=r(this.x(f));if(t.k==='fn')return this.callVal(n,t,A)
A.forEach(a=>this.x(a));if(t.k==='var'){const ret=tvar();assign(t,fnT(A.map(a=>a.ty),ret));return ret}
if(t.k!=='err')this.err(n,'T037',{src:this.src(f),type:show(t)});return T.err}
reorder(params,A){const out=new Array(params.length).fill(null);let i=0;for(const a of A){if(a.argName){const k=params.findIndex(p=>p.name===a.argName);if(k>=0)out[k]=a}else{while(out[i])i++;if(i<params.length)out[i]=a}}return out}
argvOf(n,d,A){n.argv=this.reorder(d.params,A)}
callVal(n,t,A){if(A.length!==t.params.length)this.err(n,'T014',{name:this.src(n.f),want:t.params.length,got:A.length});A.forEach((a,i)=>t.params[i]?this.fit(a,t.params[i],'argument'):this.x(a));n.val=true;if(n.f.sym?.kind==='vparam')this.eff('ui',n);this.spoil(this.reach({f:new Set(),v:new Set(),any:true,fns:[]}));return t.ret}
sigArgs(n,g,A,name){if(A.length>g.params.length||A.length<g.params.filter(p=>!p.o).length){this.err(n,'T014',{name,want:g.params.filter(p=>!p.o).length,got:A.length})}
A.forEach((a,i)=>{if(a.k==='Lam'&&g.params[i]?.t.k==='fn')a.now=true;g.params[i]?this.fit(a,g.params[i].t,'argument'):this.x(a)})}
signup(n){const u=this.signup_(n);if(this.user)this.signed('signup');return u}
signed(w){this.spoil({f:new Set(),v:new Set(),me:w==='logout'?2:1});if(w!=='logout')this.narrow.set('me',row(this.user,this.meO))}
signup_(n){this.eff('auth',n);if(!this.user){this.err(n,'S007',{});return T.err}n.std='signup';const a=n.args[0]
if(!a||a.k!=='Rec'||n.args.length!==1){this.err(n,'P019',{store:'signup'});return T.err}const all=a.items.find(i=>i.spread);if(all){this.x(all.spread);this.err(all.spread,'S034',{});return T.err}
const q={k:'Add',s:n.s,e:n.e,store:this.user.name,ss:n.f.s,se:n.f.e,rec:a};const sc=this.scope;const tr=this.ctx.trusted;this.ctx.trusted=true;const o=this.look(this.user.name);if(!o)this.scope=this.user.mod.scope;this.addAuth(q,sc);this.scope=sc;this.ctx.trusted=tr;n.st=this.user;n.signF=a.items.map(i=>i.name)
const self=q=>q.k==='Bin'&&q.op==='or'?self(q.a)||self(q.b):q.k==='Bin'&&q.op==='and'?self(q.a)&&self(q.b):q.k==='Bin'&&q.op==='=='&&[q.a,q.b].some(z=>z.k==='Id'&&z.name==='it')&&[q.a,q.b].some(z=>z.k==='Id'&&z.name==='me'),may=x=>x.all===true||(x.cond&&self(x.cond))
if(!this.ctx.trusted)for(const i of a.items){const f=this.user.fmap[i.name],own=this.user.rules.filter(x=>x.verbs.includes('change')&&x.only.includes(i.name)),gen=this.user.rules.filter(x=>x.verbs.includes('change')&&!x.only.length);if(own.length?!own.some(may):f?.init&&!gen.some(may))this.err(i,'S010',{field:i.name,store:this.user.name})}
return T.unit}
addAuth(q,sc){const st=this.user,have=new Set();this.scope=sc;for(const i of q.rec.items){const f=st.fmap[i.name];if(!f){this.err(i,'N004',{name:i.name,on:st.name,near:near(i.name,Object.keys(st.fmap))});this.x(i.x);continue}have.add(i.name);this.fit(i.x,f.ty,'field')}const miss=st.fields.filter(f=>!have.has(f.name)&&!f.init&&r(f.ty).k!=='opt');if(miss.length)this.err({s:q.s,e:q.se},'T035',{store:st.name,miss:miss.map(f=>f.name)});this.eff('db',q)}
pageCall(n,name,A){const S={__proto__:null,click:'(text)',fill:'(text, a)',sees:'(text) flag',submit:'()',press:'(text)',count:'(text) int',go:'(text)',check:'(text)',pick:'(text, text)'};if(!S[name]){this.err(n,'N017',{name,type:'page',near:near(name,Object.keys(S))});return T.err}
const g=sig(S[name]);n.pagem=name;this.sigArgs(n,g,A,name);return g.ret}
filmViews(){const V=this.vuses||[];for(let go=1;go;){go=0;for(const{b,by}of V)if(b.view?.filmy&&typeof by==='object'&&by&&!by.filmy){by.filmy=b.view.filmy;go=1}else if(b.view?.webby&&by&&typeof by==='object'&&!by.webby){by.webby=b.view.webby;go=1}}
for(const{b,by,diag}of V)if(by===null&&b.view?.webby)diag.err([b.ns,b.ne],'F002',{what:`${b.name} (${b.view.webby})`})
for(const{b,by,diag}of V)if(by==='page'&&b.view?.filmy)diag.err([b.ns,b.ne],'F001',{tag:`${b.name} (${b.view.filmy})`})}
place(){this.filmViews()
const all=[...this.fns,...this.views,...this.tops]
const calls=d=>d.ctx?.calls?[...d.ctx.calls]:[]
const has=(d,e,seen=new Set())=>{if(seen.has(d))return null;seen.add(d);const own=(d.ctx?.fx||d.fx)?.get(e);if(own)return{...own,via:[]};for(const[c,at]of calls(d)){if((e==='slow'&&at.bg)||(e==='screen'&&at.stored))continue;const q=has(c,e,seen);if(q)return{n:at.n||at,diag:at.diag||d.mod.diag,via:[c.name,...q.via]}}return null}
const page=d=>has(d,'ui')||has(d,'state')||has(d,'here')
for(const d of this.fns){const srv=d.trusted||d.server||d.needs?{n:d,via:[]}:has(d,'db')||has(d,'srv')||has(d,'net'),ui=page(d)
if(srv&&ui&&!d.trusted&&!d.server&&!d.needs){ui.diag.err([ui.n.s,ui.n.e],'S011',{fn:d.name,server:srv.via.concat('').join(' → '),})}
else if(srv&&ui)ui.diag.err([ui.n.s,ui.n.e],'S002',{})
d.place=srv?'server':ui?'client':'any';d.auth=!!has(d,'auth');d.asksMe=!!has(d,'me');d.usesMe=d.asksMe||!!has(d,'who');d.opens=!!has(d,'open');d.waitOn=!!(has(d,'wait')||has(d,'net')||has(d,'ext'))}
const wraps=(d,seen=new Set())=>{if(seen.has(d))return false;seen.add(d);return d.place==='server'||calls(d).some(([c])=>c.k==='Fn'&&wraps(c,seen))}
for(const d of this.fns){d.asyncS=d.place!=='client'&&!!has(d,'slow');d.writes=!!has(d,'write')||d.auth;d.screen=!!has(d,'screen');d.asyncC=d.place==='server'||d.waitOn||d.auth||wraps(d)}
const OUT=['db','srv','who','me','auth','net','wait','ext','ui'],server=(d,seen=new Set())=>{for(const[c,at]of calls(d))if(c.k==='Fn'&&!seen.has(c)){seen.add(c);if(c.place==='server'||server(c,seen))return{n:at.n||at,diag:at.diag||d.mod.diag}}},first=(d,es)=>{for(const e of es){const q=has(d,e);if(q)return q}return server(d)}
for(const d of this.tests){const q=page(d);if(q)q.diag.err([q.n.s,q.n.e],'S002',{})}for(const d of[...this.apis,...this.jobs,...(this.seed?[this.seed]:[])]){const q=page(d);if(q?.via.length)q.diag.err([q.n.s,q.n.e],'S002',{})}
for(const d of this.looks){const q=first(d,['db','srv','net','wait','ext','auth','write']);if(q)q.diag.err([q.n.s,q.n.e],'S022',{name:d.name})}
for(const d of this.films){const q=first(d,[...OUT,'luck']);if(q)q.diag.err([q.n.s,q.n.e],'S024',{name:d.name})}
for(const d of this.pages)if(d.gate){const q=first(d.gate,['db','srv','net','wait','ext','auth','write']);if(q)q.diag.err([q.n.s,q.n.e],'S021',{})}
for(const d of this.tops){const q=first(d,d.k==='Var'?OUT:[...OUT,'luck']);if(q)q.diag.err([q.n.s,q.n.e],'S014',{name:d.name})}
for(const m of this.mods)for(const d of m.ast.decls){if(d.k==='Shape')for(const f of d.fields){const q=f.ctx&&first(f,[...OUT,'state','here']);if(q)q.diag.err([q.n.s,q.n.e],'S018',{name:f.name,on:d.name})}
if(d.k==='Store'){for(const f of d.fields){if(!f.ctx)continue;const q=has(f,'slow'),p=page(f);if(q)q.diag.err([q.n.s,q.n.e],'S019',{what:'default'});else if(p?.via.length)p.diag.err([p.n.s,p.n.e],'S002',{})}for(const ru of d.rules)if(ru.ctx){const w=has(ru,'write'),q=has(ru,'slow'),p=page(ru);if(w)w.diag.err([w.n.s,w.n.e],'S020',{});else if(q)q.diag.err([q.n.s,q.n.e],'S019',{what:'rule'});else if(p?.via.length)p.diag.err([p.n.s,p.n.e],'S002',{})}}}
for(const d of[...this.apis,...this.jobs,...(this.seed?[this.seed]:[])])d.waits=!!has(d,'slow')
for(const d of this.apis)if(d.method==='GET'){const q=has(d,'write')||has(d,'auth');if(q)q.diag.err([q.n.s,q.n.e],'S023',{})}
for(const d of[...this.fns,...this.apis])if(d.needs)for(const p of asked(d.needs,d.params.filter(q=>q.init)))if(['db','srv','net','ext','js','auth','wait','write','who'].some(e=>has({ctx:p,mod:d.mod},e)))d.mod.diag.err([p.init.s,p.init.e],'S035',{name:p.name})
const wire=(d,diag)=>{for(const[c,at]of calls(d))if(c.k==='Fn'&&c.place==='server'&&!c.wire){c.wire=true;const a=at.n||at;if(c.trusted&&!c.needs)(at.diag||c.mod.diag).err([c.ns,c.ne],'S012',{name:c.name});if(!seal(c.rt))(at.diag||c.mod.diag).err([a.s,a.e],'S001',{what:'page'})}else if(c.k==='Fn'&&c.place!=='server'&&!c.seenC){c.seenC=true;wire(c)}}
for(const d of[...this.views,...this.pages,...(this.layout?[this.layout]:[])]){wire(d);for(const[c,at]of d.ctx?.shown||[])if(c.k==='Fn'&&(c.writes||(c.screen&&!at.stored)))at.diag.err([at.n.s,at.n.e],c.writes?'S016':'S033',{name:c.name})}
const ps=this.views.flatMap(v=>v.params);for(let go=true;go;){go=false;for(const p of ps)if(p.sym?.drawn)for(const s of p.from||[])if(!s.drawn)s.drawn=go=true;for(const p of ps)if(p.sym?.sync)for(const s of p.from||[])if(!s.sync)s.sync=go=true}
for(const p of ps)if(p.sym?.drawn)for(const g of p.gives||[])if(g.c.k==='Fn'&&(g.c.writes||(g.c.screen&&!g.stored)))g.diag.err([g.n.s,g.n.e],g.c.writes?'S016':'S033',{name:g.c.name})}
shut(){if(this.strict){const m=this.app.mod;this.enter(m);for(const i of this.strict.items){const s=i.from!==undefined?fnFrom(this,i)?.sym:this.look(i.store||i.fn),n=i.store?{s:i.ss,e:i.se}:i;if(s&&s.kind===(i.store?'store':'fn'))this.ref(s,n)}strict(this);for(const q of this.casts)if(files(q.t))q.diag.err([q.n.s,q.n.e],'S032',{name:q.name});else if(vague(q.t))q.diag.err([q.n.s,q.n.e],'S036',{name:q.name})}
if(this.audit)for(const ru of this.audit.rules)if(ru.all===true||(ru.cond&&!signed(ru.cond)))this.audit.mod.diag.err([ru.s,ru.e],'S026',{})}
linkcheck(){const pats=this.pages.map(p=>new RegExp('^'+p.path.map(q=>typeof q==='string'?q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'):'[^/]+').join('')+'$'))
for(const{n,diag,soft}of this.links){const s=n.parts.map(p=>p.text??'\u0001').join('').split(/[?#]/)[0]
if(!s.startsWith('/')||s.startsWith('//'))continue
if(pats.some(p=>p.test(s))||this.opts.files?.has(s)||this.apis.some(a=>s===a.path.map(q=>typeof q==='string'?q:'\u0001').join('')))continue
if(/\.[a-z0-9]+$/i.test(s)&&!this.opts.files)continue
if(!soft&&this.pages.length)diag.err([n.s,n.e],'N019',{path:s.replace(/\u0001/g,'{…}'),near:near(s,this.pages.map(p=>p.pat))})}}
unused(){for(const{s,diag}of this.locals||[]){if(s.kind==='it'||s.name.startsWith('_')||!s.s)continue;const real=s.uses.length-(s.assigned&&!s.view?1:0);if(real<=0&&['let','var','item'].includes(s.kind))diag.warn([s.s,s.e],'W008',{name:s.name});else if(s.kind==='var'&&!s.assigned)diag.warn([s.s,s.e],'W009',{name:s.name})}}}
const POINT=rec({x:T.num,y:T.num,dx:T.num,dy:T.num,along:T.num,down:T.num,width:T.num,height:T.num})
const GAVE={point:POINT,turned:rec({dx:T.num,dy:T.num}),scrolled:rec({x:T.num,y:T.num,along:T.num,down:T.num}),sized:rec({width:T.num,height:T.num}),pen:T.pen}
const NAMED=/^[\p{L}_][\p{L}\p{M}\p{N}_-]*$/u
const ONLY={__proto__:null,dateonly:['field'],suggest:['field'],across:['td','th'],down:['td','th']}
const FIXED=new Map([['cut',[/^\s*(-?[\d.]+(px|rem|%)?\s+-?[\d.]+(px|rem|%)?\s*,\s*){2,}-?[\d.]+(px|rem|%)?\s+-?[\d.]+(px|rem|%)?\s*$/,'"0 0, 100 0, 50 100"']],['zones',[/^\s*([\p{L}_][\p{L}\p{M}\p{N}_-]*|\.)(\s+([\p{L}_][\p{L}\p{M}\p{N}_-]*|\.))*\s*$/u,'"side main"']],['zone',[NAMED,'"main"']],['features',[/^\s*[a-z0-9]{4}(\s+[a-z0-9]{4})*\s*$/i,'"ss01 tnum"']],['axis',[/^[a-zA-Z]{4}$/,'"wdth"']]])
const PNAMES=['gap','pad','bold','center','primary','quiet','danger','width','size','color','bg','radius','border','shadow','middle','between','grow','muted','align','round','sticky','cover']
return{keeps,boxOf,Checker}})();$m[20]=(()=>{const{bare}=$m[5]
const{propOf,VARIANTS,WHEN,RANGE}=$m[8]
const{constant}=$m[15]
const{THEME,onColor}=$m[18]
const std=$m[3]
const colorVar=n=>({clear:'transparent',current:'currentColor',white:'#fff',black:'#000'})[n]||`var(--c-${n})`
const DEFDUR=480
const MOTION={fade:'from{opacity:0}',rise:'from{opacity:0;translate:0 24px}',drop:'from{opacity:0;translate:0 -24px}',slide:'from{opacity:0;translate:calc(32px*var(--dir,1)) 0}',pop:'from{opacity:0;scale:.86}',blur:'from{opacity:0;filter:blur(12px)}',flip:'from{opacity:0;transform:perspective(800px) rotateX(-60deg)}',draw:'from{stroke-dashoffset:var(--len,1000)}to{stroke-dashoffset:0}',grow:'from{transform:scaleX(0)}',float:'50%{translate:0 -10px}',pulse:'50%{opacity:.45}',spin:'to{rotate:360deg}',sway:'50%{rotate:4deg}',marquee:'to{translate:calc(-50%*var(--dir,1)) 0}',blink:'50%{opacity:0}'}
const CALM='@media(prefers-reduced-motion:no-preference)',LIVE='@supports(animation-timeline:view())',NOLIVE='@supports not (animation-timeline:view())'
const PATH=p=>p.map(s=>s.a?s.n+':'+s.a:s.n).join('>')
const px=a=>{const u=a.u||a.x?.u,v=parseFloat(constant(a));return u==='rem'?v*45:v}
class Styles{constructor(ck){this.ck=ck;this.map=new Map();this.out=[];this.n=0;this.motions=new Set();this.v=0}
name(){let n=this.n++,s='abcdefghijklmnopqrstuvwxyz'[n%26];n=Math.floor(n/26);while(n){s+=(n%36).toString(36);n=Math.floor(n/36)}return s==='ad'?this.name():s}
arg(a,spec,vars){if(!a)return undefined;const kind=typeof spec==='string'?spec.replace('?',''):'kw'
if(a.k==='Kw'){if(a.motion){const n=a.sym?a.sym.js:a.v;this.motions.add(a.sym||a.v);return n}return a.v}
if(a.k==='Range')return this.fluid(a,kind)
if(a.k==='Paint')return this.brush(a,vars)
let v=constant(a)
if(v===undefined){const n='--v'+this.v++;vars.push({n,a,kind});return`var(${n})`}
if(kind==='quote')return std.$quote(v);if(kind==='name')return std.$ident(v);if(kind==='dash')return std.$dash(v)
return Styles.fmt(v,kind)}
static fmt(v,kind){if(kind==='step'||kind==='size'||kind==='dim')return std.$size(v);if(kind==='track'&&typeof v==='number')return std.$num(v)
if(kind==='em')return typeof v==='number'?v+'em':v
if(kind==='dur')return v+'ms'
return typeof v==='number'?std.$num(v):String(v)}
fluid(a,kind){const lo=a.a&&Styles.fmt(constant(a.a),'step'),hi=a.b&&Styles.fmt(constant(a.b),'step')
if(kind==='dim')return{lo,hi}
const n=s=>{const m=/^(-?[\d.]+)(rem|px)$/.exec(s||'');return m?(m[2]==='px'?m[1]/16:+m[1]):null},x=n(lo),y=n(hi)
if(x===null||y===null)return lo||hi
const sl=(y-x)/(80-22.5),k=z=>+z.toFixed(4);return`clamp(${k(Math.min(x,y))}rem,${k(x-sl*22.5)}rem + ${k(sl*100)}vw,${k(Math.max(x,y))}rem)`}
brush(a,vars){const f=(x,k='step')=>this.arg(x,k,vars),at=a.pos?`at ${f(a.pos[0])} ${f(a.pos[1])}`:''
if(a.fn==='picture'){const v=constant(a.src),u=v===undefined?f(a.src,'url'):std.$urlcss(v),p=a.pos?`${f(a.pos[0])} ${f(a.pos[1])}`:'center';return a.how==='tile'?`${u} ${p}`:`${u} ${p}/${a.how||'cover'} no-repeat`}
const dir=a.fn==='linear'?a.ang?f(a.ang,'num'):{up:'to top',down:'',start:'calc(-90deg*var(--dir,1))',end:'calc(90deg*var(--dir,1))'}[a.dir||'down']:a.fn==='conic'?[a.ang&&'from '+f(a.ang,'num'),at].filter(Boolean).join(' '):[a.rad?'circle '+f(a.rad):'circle',at].filter(Boolean).join(' ')
const hard=a.stops.some((s,i)=>i&&s.a&&a.stops[i-1].a&&constant(s.a)===constant(a.stops[i-1].b||a.stops[i-1].a))
return`${a.rep?'repeating-':''}${a.fn}-gradient(${[[hard?'':'in oklab',dir].filter(Boolean).join(' '),...a.stops.map(s=>[f(s.c,'color'),s.a&&f(s.a),s.b&&f(s.b)].filter(Boolean).join(' '))].filter(Boolean).join(',')})`}
paintOf(p){const sh=p.name==='backdrop'&&['shift','split'].includes(p.args[0]?.v);if(!sh&&p.name!=='tint'&&p.name!=='curve')return null
const f$=x=>+x.toFixed(4),fn=t=>['R','G','B'].map((c,i)=>`<feFunc${c} type="table" tableValues="${t[i].map(f$).join(' ')}"/>`).join(''),hex=a=>{const h=this.ck.hex(a)[0].slice(1),l=h.length<6?[...h].map(c=>c+c).join(''):h;return[0,2,4].map(i=>parseInt(l.slice(i,i+2),16)/255)};let m
if(p.name==='curve'){const t=p.args.filter(Boolean).map(a=>constant(a));m=`<feComponentTransfer>${fn([t,t,t])}</feComponentTransfer>`}
else if(p.name==='tint'){const[a,b]=p.args.slice(0,2).map(hex),k=p.args[2]?constant(p.args[2]):1,W=[.2126,.7152,.0722];m=k===1?`<feColorMatrix values="${('.2126 .7152 .0722 0 0 ').repeat(3)}0 0 0 1 0"/><feComponentTransfer>${fn([0,1,2].map(i=>[a[i],b[i]]))}</feComponentTransfer>`:`<feColorMatrix values="${[0,1,2].map(i=>W.map((w,j)=>f$(k*w*(b[i]-a[i])+(i===j?1-k:0))).join(' ')+` 0 ${f$(k*a[i])}`).join(' ')} 0 0 0 1 0"/>`}
else{const x=f$(px(p.args[1]));m=p.args[0].v==='shift'?`<feOffset dx="${x}"/>`:`<feOffset in="SourceGraphic" dx="${-x}" result="a"/><feOffset in="SourceGraphic" dx="${x}" result="b"/><feColorMatrix in="a" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/><feColorMatrix in="b" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="g"/><feBlend in="r" in2="g" mode="screen"/>`}
const map=this.paints||=new Map();if(!map.has(m))map.set(m,'_q'+(map.size+1));return{[sh?'@backdrop':'@filter']:`url(#${map.get(m)})`}}
paintSvg(){return this.paints?[...this.paints].map(([m,id])=>`<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">${m}</filter>`).join(''):''}
decls(props,svg,vars){const d={},spec=(p,def,i)=>def[0][i]==='level'&&p.args[1]?'step':p.name==='dash'?'dash':def[0][i];for(const p of props){const def=propOf(p.name,svg),pt=this.paintOf(p);if(p.name==='bywords')d['@words']=p.args[0]?this.arg(p.args[0],'dur',vars):'45ms';else if(pt)Object.assign(d,pt);else if(this.ck.film&&p.name==='nowrap')d['white-space']='nowrap';else if(!def||!def[1])continue;else{const o=def[1](...p.args.map((a,i)=>this.arg(a,spec(p,def,i),vars)));if(o['@scrub']&&d['@scrub'])o['@scrub']=[...d['@scrub'],...o['@scrub']];Object.assign(d,o)}for(const[k,to]of[['@backdrop','backdrop-filter'],['@turn','transform'],['@filter','filter']])if(k in d){d[to]=d[to]?d[to]+' '+d[k]:d[k];delete d[k]}for(const[k,to]of[['@shadow','box-shadow'],['@textshadow','text-shadow'],['@features','font-feature-settings'],['@axis','font-variation-settings']])if(k in d){const was=k==='@shadow'&&d['@sh']===undefined?'':d[to];d[to]=was?was+','+d[k]:d[k];if(k==='@shadow')d['@sh']=1;delete d[k]}
if(d.position==='absolute'&&d['margin-inline']==='auto'&&!Object.keys(d).some(k=>/^inset(-inline.*)?$/.test(k))){d['inset-inline']='0';d['inline-size']??='fit-content'}}
delete d['@sh'];if('@clip'in d){delete d['@clip'];d.overflow=['.scrub','.reveal'].some(x=>this.ck.uses.has(x))?'clip':'hidden'}if('@cols'in d){d['grid-template-columns']??=d['@cols'];delete d['@cols']}
if(this.ck.film&&d.filter)if(svg===2)d.filter=`var(--q,) ${d.filter}`;else d['--q']=d.filter
if('background'in d&&'background-image'in d)for(const k of['background-image','background-size','background-position'])if(k in d){const v=d[k];delete d[k];d[k]=v}
if('rotate'in d&&/^var/.test(d.rotate))d.rotate=`calc(${d.rotate.replace(/deg$/,'')} * 1deg)`
return d}
rule(path,sel,body,tail=''){if(path.length===1&&path[0].n==='focus'&&!tail)return`${sel}:focus-visible,${sel}:focus-within${body}`
const open=[];let pre='',own='',part='',up=false,not=false,dark=false
for(const q of path){const w=WHEN[q.n];if(w.group){up=true;pre='._group';continue}if(w.not){not=true;continue}if(w.dark){dark=true;continue}
if(w.m&&!not)open.push(w.a?w.m(q.a):w.m);if(w.s){const s=not?`:not(${w.s})`:w.s;up?pre+=s:own+=s;not=false}if(w.p)part=w.p}
const at=`${pre?pre+' ':''}${sel}${own}${part}${tail}`,css=dark?`@media(prefers-color-scheme:dark){:root:not([data-mode=light]) ${at}${body}}:root[data-mode=dark] ${at}${body}`:at+body
const wrap=l=>l.reduceRight((c,o)=>`${o}{${c}}`,css),alt=open.map(o=>o===WHEN.still.m?NOLIVE:o)
return wrap(open)+(alt.includes(NOLIVE)&&['.scrub','.reveal'].some(x=>this.ck.uses.has(x))?'\n'+wrap(alt):'')}
scrubbed(l,base,words){const at=q=>{const[,r]=RANGE[q.k];if(!words)return`${r}${q.a} ${r}${q.b}`;const p=(k0,k1)=>`calc(${q.a} + (${q.b} - ${q.a})*(${k0} + ${k1}*var(--i)/var(--n)))`;return`${r}${p(0,.6)} ${r}${p(.4,.6)}`}
return`{animation:${[...(base?[base]:[]),...l.map(q=>`m-${q.m} linear both`)].join(',')};animation-timeline:${[...(base?['auto']:[]),...l.map(q=>RANGE[q.k][0])].join(',')};animation-range:${[...(base?['normal']:[]),...l.map(at)].join(',')}}`}
cls(groups){groups=groups.filter(([,d])=>Object.keys(d).length);if(!groups.length)return''
const key=JSON.stringify(groups.map(([p,d])=>[p&&PATH(p),d]));if(this.map.has(key))return this.map.get(key)
const c=this.name(),sel='.'+c;this.map.set(key,c)
for(const[p,d]of groups){const path=p||[],b=[],x=[],words=d['@words'],put=(body,tail='')=>this.rule(path,sel,body,tail),kid=words?'>._wd':''
if(words&&d.animation)x.push(put(`{animation:${d.animation};animation-delay:calc(${d['animation-delay']||'0ms'} + var(--i)*${words})}`,kid))
for(const[k,val]of Object.entries(d)){if(k==='@words'||(words&&(k==='animation'||k==='animation-delay')))continue
if(k==='@reveal')x.push(`${LIVE}{${CALM}{${words?put(this.scrubbed([{m:val,k:'enter',a:'0%',b:'90%'}],'',1),kid):put(`{animation:m-${val} linear both;animation-timeline:view();animation-range:entry 0% entry 55%}`)}}}`)
else if(k==='@scrub')x.push(`${LIVE}{${CALM}{${put(this.scrubbed(val,words?'':d.animation||'',words),kid)}}}`)
else if(k==='@kids')x.push(put(`{${Object.entries(val).map(([a,v])=>a+':'+v).join(';')}}`,'>*'))
else if(k==='@stagger'&&this.ck.film)for(let i=2;i<=16;i++)x.push(`${sel}>:nth-child(${i}${i===16?'n+16':''}){--st:${(i-1)*parseFloat(val)}ms}`)
else if(k==='@stagger')for(let i=2;i<=16;i++)x.push(put(`{animation-delay:${(i-1)*parseFloat(val)}ms}`,`>:nth-child(${i}${i===16?'n+16':''})`))
else b.push(k+':'+val)}
if(b.length)this.out.push(put(`{${b.join(';')}}`));this.out.push(...x)}
return c}
anim(ps,vars,film){const f=n=>ps.findLast(p=>p.name===n&&!p.cond),en=f('enter'),ex=f('exit'),lo=f('loop'),pl=f('play'),af=f('after'),un=f('until'),es=f('ease');if(!film&&!(pl&&(en||lo)))return null;if(!en&&!ex&&!lo&&!pl&&!af&&!un)return null
const m=p=>this.arg(p.args[0],'motion',vars),t=(p,i,d)=>p?.args[i]?this.arg(p.args[i],'dur',vars):d,w0=t(af,0,'0ms'),wait=film?`calc(${w0} + var(--st))`:w0,ez=es?propOf('ease')[1](...es.args.map(a=>a?this.arg(a,'num',vars):undefined))['animation-timing-function']:null,o=[]
if(film&&af)o.push(`_hid ${wait} linear`)
if(en)o.push(`m-${m(en)} ${t(en,1,'480ms')} ${ez||'cubic-bezier(.2,.7,.2,1)'} ${wait} backwards`)
if(pl)o.push(`m-${m(pl)} ${t(pl,1,'480ms')} ${ez||'linear'} ${wait} both`)
if(lo){const n=m(lo);o.push(`m-${n} ${t(lo,1,'6s')} ${ez||(/spin|marquee/.test(n)?'linear':'ease-in-out')} ${film&&en?`calc(${w0} + var(--st) + ${t(en,1,'480ms')})`:wait} infinite`)}
if(un||(ex&&film)){const u=t(un,0,'var(--sc)'),d=t(ex,1,'240ms');if(ex)o.push(`m-${m(ex)} ${d} ease-in calc(${u} - ${d}) reverse forwards`);if(un)o.push(`_hid 1ms linear ${u} forwards`)}
if(o.some(x=>x.startsWith('_hid')))this.hid=true;return{animation:o.join(',')}}
resolve(props,tag){const svg=tag?.svg,r={cls:[],cond:[],vars:[],attrs:[],flags:{}},base=[],groups=new Map(),late=[];let layers=0
const expand=(ps,cond)=>ps.flatMap(p=>p.look?(p.sym?expand(p.sym.d.props,p.cond||cond):[]):[{...p,cond:p.cond||cond}])
for(const p of expand(props,null)){if(p.group){const each=(p,up,vs,put)=>{const path=[...up,{n:p.name,a:p.size?Styles.fmt(constant(p.size),'step'):''}],ps=expand(p.group),own=ps.filter(q=>!q.group),w=WHEN[p.name];if(own.length||w.p){const d=this.decls(own,svg,vs);if(w.d){const e={...w.d,...d};if(!Object.keys(d).some(k=>/^inset/.test(k)))e.inset='0';put(path,e)}else put(path,d);if(w.d)layers||=p.name==='behind'||layers||1;if(p.name==='behind')layers=true}for(const q of ps)if(q.group)each(q,path,vs,put)}
if(p.cond){const vs=[],g=[];each(p,[],vs,(path,d)=>g.push([path,d]));r.cond.push({cls:this.cls(g),cond:p.cond});r.vars.push(...vs)}else each(p,[],r.vars,(path,d)=>{const k=PATH(path),g=groups.get(k)||[path,{}];Object.assign(g[1],d);groups.set(k,g)});continue}
const def=propOf(p.name,svg),type=def[2]
if(type==='cls'){p.cond?r.cond.push({cls:'_'+p.name,cond:p.cond}):r.cls.push('_'+p.name);this.ck.uses.add('.'+p.name);r.flags[p.name]=true;continue}
if(type==='attr'||type==='svg'){r.attrs.push({...p,attr:def[3]||p.name});continue}
if(p.name==='exit'&&this.ck.film){base.push(p);continue}if(type==='film'){r.film={...r.film,[p.name]:p.args};continue}
if(p.name==='exit'){r.exit={m:this.arg(p.args[0],'motion',[]),d:p.args[1]?constant(p.args[1]):240};continue}
if(p.name==='bywords')r.words=true;if(p.name==='fit')r.fit=p.args[0]
if(p.name==='move'||p.name==='follow'){r.flags[p.name]=true;continue}
if(p.cond)late.push(p);else base.push(p)}
const an=this.anim(base,r.vars,this.ck.film),d=this.decls(an?base.filter(p=>!['enter','exit','loop','play','after','until','ease'].includes(p.name)):base,svg,r.vars);if(an)Object.assign(d,an);if(base.some(p=>p.name==='loop'&&p.args[0]?.v==='draw')||base.some(p=>p.args?.[0]?.v==='draw'))d['stroke-dasharray']??='var(--len,1000)'
if(layers){d.position??='relative';if(layers===true)d.isolation??='isolate'}
const c=this.cls([[null,d],...groups.values()]);if(c)r.cls.push(c)
for(const p of late){const vs=[],q=this.cls([[null,this.decls([p],svg,vs)]]);r.vars.push(...vs);if(q)r.cond.push({cls:q,cond:p.cond})}
return r}
finish(text){const ck=this.ck,u=ck.uses,B=[],th={},dk={},fonts=[]
for(const[n,c]of Object.entries(THEME)){th[n]=c.v;dk[n]=c.dark}
let radius='.625rem',fam={body:'system-ui,"Segoe UI",sans-serif',display:'var(--f-body)',mono:'ui-monospace,"Cascadia Mono",Consolas,var(--f-body),monospace'}
for(const i of ck.theme){if(i.type==='color'){th[i.name]=i.v;dk[i.name]=i.dark||(THEME[i.name]&&i.name!=='brand'?i.v:i.v)}
else if(i.type==='font'){const n=i.name==='font'?'body':i.name,v=i.v.parts.map(p=>p.text).join('');for(const q of i.from||[]){const u=q.parts.map(p=>p.text).join(''),w=/-([1-9]00)\b/.exec(u)?.[1]||'100 900',sc=/arabic/i.test(u)?'U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF':/latin/i.test(u)?'U+0000-02FF,U+2000-206F,U+2190-21FF':'';fonts.push(`@font-face{font-family:"${v}";src:url("${u}");font-display:swap;font-weight:${w}${sc?';unicode-range:'+sc:''}}`)}fam[n]=`"${v}",`+(n==='mono'?'ui-monospace,Consolas,var(--f-body),monospace':'system-ui,sans-serif')}
else if(i.name==='radius')radius=std.$size(i.u?i.v+i.u:i.v)}
const has=n=>ck.theme.some(i=>i.name===n);if(has('brand')&&!has('onbrand')){th.onbrand=onColor(th.brand);dk.onbrand=onColor(dk.brand)}
if(ck.theme.some(i=>i.type==='color')&&!ck.theme.some(i=>i.dark))for(const n in dk)if(has('paper')||has('ink'))dk[n]=th[n]
const on=(...t)=>t.some(x=>u.has(x)),btn=on('button','.primary','.quiet','.danger')
B.push('*,::before,::after{box-sizing:border-box}:root{color-scheme:light dark;--dir:1}[dir=rtl]{--dir:-1}:root[data-mode=light]{color-scheme:light}:root[data-mode=dark]{color-scheme:dark}')
B.push('body{margin:0;background:var(--c-paper);color:var(--c-ink);font-family:var(--f-body);line-height:1.6;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}#app{min-block-size:100dvh}#app,._c,._w{display:flex;flex-direction:column}#app>:is(._w,._p){flex:1 0 auto}._w{inline-size:100%;min-inline-size:0}._c{gap:.75rem;min-inline-size:0}:where(h1,h2,h3,h4,p,ul,ol,pre,blockquote,figure,table){margin:0;padding:0}:where(:focus-visible){outline:2px solid var(--c-brand);outline-offset:2px}')
if(ck.film){const[w,h]=ck.film.set.size?.v||[1080,1920];B.push(`@property --q{syntax:"*";inherits:false}@property --st{syntax:"<time>";inherits:false;initial-value:0ms}html{font-size:${+(Math.min(w,h)/24).toFixed(3)}px}*,::before,::after{transition:none!important}body{overflow:hidden;background:none}#app{min-block-size:0}._fl{position:relative;inline-size:${w}px;block-size:${h}px;overflow:hidden;background:#000;isolation:isolate}._sc{position:absolute;inset:0;isolation:isolate;display:flex;flex-direction:column;justify-content:center;gap:.75rem;padding:2rem;overflow:hidden;background:var(--c-paper)}._ov{background:none}._ft{position:absolute;inline-size:100%;block-size:100%;overflow:hidden;z-index:-1}._dr>._ft,._sc :not(._sc)>._ft{z-index:auto}._fu{inset-block-start:0;inset-inline-start:0}._fg{position:absolute;inset:0;z-index:-2}:where(._sc *){position:relative}:where(:has(>._ft)):not(._sc){isolation:isolate;overflow:hidden}._ft>:is(video,canvas){position:absolute;inline-size:100%;block-size:100%;max-inline-size:none;object-fit:cover}._cp{position:absolute;inset-inline:6%;inset-block-end:18%;font-size:1.75rem;align-content:flex-start;display:flex;flex-wrap:wrap;justify-content:center;gap:0 .28em;font-weight:700;line-height:1.35;text-align:center}._cf{color:#fff;text-shadow:0 .05em .3em rgb(0 0 0/.55)}._cp>._on{color:var(--mark,inherit)}`)}
if(this.hid)B.push('@keyframes _hid{from,to{visibility:hidden}}')
if(on('page$'))B.push('._p{inline-size:min(100%,48rem);margin-inline:auto;padding:clamp(1rem,4vw,2.5rem)}')
if(on('row','nav','tr$'))B.push('._r{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;min-inline-size:0}')
if(on('grid'))B.push('._g{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))}');if(on('stack'))B.push('._k{display:grid;position:relative}._k>*{grid-area:1/1}')
if(on('center'))B.push('._x{align-items:center;justify-content:center;text-align:center}');if(on('spacer'))B.push('._sp{flex:1}')
if(on('main'))B.push('._m{inline-size:min(100%,64rem);margin-inline:auto;padding:clamp(1rem,4vw,2.5rem)}')
if(on('card'))B.push('._cd{padding:1.25rem;background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius)}')
if(on('h1','h2','h3','h4'))B.push('h1,h2,h3,h4{line-height:1.2;text-wrap:balance;font-family:var(--f-display);font-weight:700}h1{font-size:clamp(2rem,1.45rem + 2.4vw,3.25rem)}h2{font-size:clamp(1.5rem,1.25rem + 1.1vw,2.1rem)}h3{font-size:1.25rem}h4{font-size:1.05rem}')
if(on('link'))B.push('a{color:var(--c-brand);text-underline-offset:.2em}nav a[aria-current=page]{font-weight:700}');if(on('text'))B.push('p{max-inline-size:68ch}')
if(on('list'))B.push('ul._c{list-style:none}');if(on('quote'))B.push('blockquote{border-inline-start:3px solid var(--c-brand);padding-inline-start:1rem}')
if(on('divider'))B.push('hr{inline-size:100%;border:0;border-block-start:1px solid var(--c-line);margin:0}');if(on('badge'))B.push('._bg{align-self:center;padding:.1rem .6rem;border-radius:99px;background:var(--c-surface);border:1px solid var(--c-line);font-size:.8rem;white-space:nowrap}._c>._bg{align-self:flex-start}')
if(on('image','video'))B.push(`img,video{max-inline-size:${ck.film?'none':'100%'};block-size:auto;display:block}`);if(on('icon'))B.push('._i{inline-size:1.25em;block-size:1.25em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}[dir=rtl] ._if{scale:-1 1}')
if(on('table'))B.push('table{inline-size:100%;border-collapse:collapse}th,td{padding:.6rem .75rem;text-align:start;border-block-end:1px solid var(--c-line)}th{font-size:.85rem;color:var(--c-muted);font-weight:600}')
if(on('code','pre','markdown'))B.push('code,pre{font-family:var(--f-mono);font-size:.92em}:where(code){background:var(--c-surface);padding:.1em .35em;border-radius:.3em}pre{background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius);padding:1rem;overflow:auto;line-height:1.55}pre code{background:none;padding:0}')
if(on('markdown'))B.push('._md{display:flex;flex-direction:column;gap:1rem;min-inline-size:0}._md h2{margin-block-start:1.5rem}._md ul,._md ol{padding-inline-start:1.4rem}._md table{inline-size:100%;border-collapse:collapse}._md th,._md td{padding:.5rem .75rem;text-align:start;border-block-end:1px solid var(--c-line);vertical-align:top}._md .tw{overflow:auto}._md a{color:var(--c-brand)}._md blockquote{border-inline-start:3px solid var(--c-brand);padding-inline-start:1rem;color:var(--c-muted)}pre i{font-style:normal;unicode-bidi:isolate}pre ._hk{color:var(--c-brand);font-weight:600}pre ._hs,pre ._hn{color:var(--c-warn)}pre ._hc{color:var(--c-muted)}')
if(btn)B.push('._b{font:inherit;font-weight:600;color:var(--c-ink);background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius);padding:.5rem 1rem;min-block-size:2.5rem;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;cursor:pointer;text-decoration:none;transition:filter .15s,background .15s,transform .1s}._b:active{transform:translateY(1px)}@media(hover:hover){._b:hover{filter:brightness(.96)}}._b:disabled{opacity:.5;cursor:not-allowed}._c>._b,._c>a{align-self:flex-start}._x>._b,._x>a{align-self:center}')
if(on('.primary'))B.push('._primary{background:var(--c-brand);border-color:transparent;color:var(--c-onbrand)}');if(on('.quiet'))B.push('._quiet{background:transparent;border-color:transparent}@media(hover:hover){._quiet:hover{background:var(--c-surface)}}');if(on('.danger'))B.push('._danger{background:transparent;border-color:var(--c-bad);color:var(--c-bad)}')
if(on('.big'))B.push('._big{font-size:1.1rem}:where(._b)._big{padding:.75rem 1.5rem;min-block-size:3rem}');if(on('.little'))B.push('._little{font-size:.875rem}:where(._b)._little{padding:.25rem .6rem;min-block-size:2rem}')
if(on('pick'))B.push('._fr{border:0;margin:0;padding:0}._fr>div{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid var(--c-line);border-radius:var(--radius);max-inline-size:100%}._fr legend{padding:0;margin-block-end:.35rem}._fr label{position:relative;font-weight:400;font-size:.9rem;cursor:pointer}._fr label input{position:absolute;inset:0;opacity:0;margin:0;cursor:inherit}._fr label span{display:block;padding:.3rem .7rem;border-radius:calc(var(--radius) - 3px)}._fr label:hover span{background:var(--c-line)}._fr label :checked+span{background:var(--c-brand);color:var(--c-onbrand)}._fr label :focus-visible+span{outline:2px solid var(--c-brand);outline-offset:2px}._fr:disabled{opacity:.55}._fr:disabled label{cursor:not-allowed}')
if(on('field','area','choice','pick','slider','check','toggle'))B.push('._f{display:flex;flex-direction:column;gap:.35rem;min-inline-size:0;font-weight:600;font-size:.95rem}._f>:is(input,textarea,select):not([type=checkbox],[type=range]){font:inherit;font-weight:400;font-size:1rem;color:inherit;background:var(--c-paper);border:1px solid var(--c-line);border-radius:var(--radius);padding:.55rem .75rem;min-block-size:2.5rem;inline-size:100%;min-inline-size:0}._f textarea{min-block-size:6rem;resize:vertical}._f small{font-weight:400;color:var(--c-muted)}._f [aria-invalid=true]{border-color:var(--c-bad)}._f ._e{color:var(--c-bad)}._f input[type=range]{accent-color:var(--c-brand)}')
if(on('check','toggle'))B.push('._fk{flex-direction:row;align-items:center;gap:.6rem;font-weight:400;cursor:pointer}._fk input{inline-size:1.2rem;block-size:1.2rem;margin:0;accent-color:var(--c-brand);flex:none}');if(on('toggle'))B.push('._ft input{appearance:none;inline-size:2.5rem;block-size:1.4rem;border-radius:99px;background:var(--c-line);position:relative;transition:background .2s}._ft input::after{content:"";position:absolute;inset-block-start:.2rem;inset-inline-start:.2rem;inline-size:1rem;block-size:1rem;border-radius:50%;background:#fff;transition:inset-inline-start .2s}._ft input:checked{background:var(--c-brand)}._ft input:checked::after{inset-inline-start:1.3rem}')
if(on('dialog'))B.push('dialog{border:1px solid var(--c-line);border-radius:var(--radius);background:var(--c-paper);color:inherit;padding:1.5rem;inline-size:min(92vw,32rem)}dialog::backdrop{background:rgb(0 0 0/.45)}');if(on('fold'))B.push('summary{cursor:pointer;font-weight:600}');if(on('progress'))B.push('progress{inline-size:100%;accent-color:var(--c-brand)}')
if(on('figure'))B.push(':where(figure)._c{gap:.5rem}');if(on('caption'))B.push('figcaption,caption{font-size:.875rem;color:var(--c-muted)}caption{text-align:start;padding-block-end:.5rem}')
if(on('numbered'))B.push('._ol{margin:0;padding-inline-start:1.6em}._ol>li{padding-inline-start:.25em}._ol>li+li{margin-block-start:.5rem}._ol>li::marker{color:var(--c-muted)}')
if(on('terms'))B.push('._dl{margin:0;display:grid;gap:.25rem}');if(on('term'))B.push('dt{font-weight:600}');if(on('detail'))B.push('dd{margin:0}dd+dt{margin-block-start:.75rem}')
if(on('kbd'))B.push('kbd{font-family:var(--f-mono);font-size:.85em;padding:.1em .45em;border:1px solid var(--c-line);border-block-end-width:2px;border-radius:.35em;background:var(--c-surface);white-space:nowrap}');if(on('marked'))B.push('mark{background:color-mix(in oklab,var(--c-warn) 28%,transparent);color:inherit;border-radius:.2em;padding:0 .15em}')
if(on('sub','sup'))B.push('sub,sup{line-height:0;font-size:.72em}');if(on('address'))B.push('address{font-style:normal}');if(on('tfoot'))B.push('tfoot td,tfoot th{border-block-end:0;border-block-start:1px solid var(--c-line)}')
if(on('fields'))B.push('._fs{margin:0;min-inline-size:0;padding:1rem;border:1px solid var(--c-line);border-radius:var(--radius);display:flex;flex-direction:column;gap:.75rem}._fs>legend{padding-inline:.4rem;font-weight:600}')
if(on('embed'))B.push('._em{border:0;inline-size:100%;aspect-ratio:16/9;border-radius:var(--radius);display:block}');if(on('canvas'))B.push('canvas{display:block;inline-size:calc(var(--cw)*1px);max-inline-size:100%;block-size:auto;aspect-ratio:var(--cw)/var(--ch)}');if(on('meter'))B.push('meter{inline-size:100%}meter::-webkit-meter-optimum-value{background:var(--c-brand)}meter::-moz-meter-bar{background:var(--c-brand)}')
if(on('menu'))B.push('._mn{position:relative;display:inline-block}._mp{margin:0;border:1px solid var(--c-line);border-radius:var(--radius);background:var(--c-paper);color:inherit;padding:.35rem;gap:.1rem;min-inline-size:11rem;max-block-size:min(24rem,80dvh);overflow:auto}._mp:not(:popover-open){display:none}._mp>:is(a,button){display:flex;align-items:center;justify-content:flex-start;gap:.5rem;text-align:start;align-self:stretch;padding:.45rem .7rem;border:0;border-radius:calc(var(--radius) - 3px);background:none;color:inherit;font-weight:400;text-decoration:none}._mp>:is(a,button):is(:hover,:focus-visible){background:var(--c-surface)}@supports(position-area:block-end){._mp{inset:auto;margin-block:.3rem;position-area:block-end span-inline-end;position-try-fallbacks:flip-block,flip-inline,flip-block flip-inline}}@supports not (position-area:block-end){._mp{inset:0;margin:auto;block-size:fit-content;inline-size:fit-content}}')
if(on('.tip'))B.push(':where([data-tip]){position:relative}[data-tip]::after{content:attr(data-tip);position:absolute;z-index:9;inset-block-end:calc(100% + .4rem);inset-inline-start:50%;translate:calc(-50%*var(--dir,1)) 0;inline-size:max-content;max-inline-size:16rem;padding:.3rem .6rem;border-radius:calc(var(--radius)*.6);background:var(--c-ink);color:var(--c-paper);font-size:.8rem;font-weight:400;line-height:1.45;white-space:normal;text-align:start;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s}[data-tip]:is(:hover,:focus-visible)::after{opacity:1;visibility:visible}')
if(on('.bywords'))B.push('._wd{display:inline-block}')
const tr=ck.theme.find(i=>i.type==='travel');if(tr){const m=tr.m.sym?tr.m.sym.js:tr.m.v,ms=tr.dur||220;this.motions.add(tr.m.sym||tr.m.v);B.push(`${CALM}{@view-transition{navigation:auto}::view-transition-old(root){animation:m-fade ${Math.round(ms*.6)}ms ease-in reverse both}::view-transition-new(root){animation:m-${m} ${ms}ms cubic-bezier(.2,.7,.2,1) both}}`);if(m!=='fade')this.motions.add('fade')}
B.push('._vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}');if(/\$notice/.test(text))B.push('#toasts{position:fixed;inset-block-end:1rem;inset-inline:1rem;display:flex;flex-direction:column;align-items:center;gap:.5rem;pointer-events:none;z-index:99}#toasts>div{background:var(--c-ink);color:var(--c-paper);padding:.6rem 1.1rem;border-radius:var(--radius);animation:m-rise .3s;max-inline-size:min(100%,30rem)}#toasts>.bad{background:var(--c-bad);color:var(--c-paper)}#toasts>.good{background:var(--c-good);color:var(--c-paper)}')
const body=B.join('')+this.out.join('\n'),kf=[]
for(const[n,k]of Object.entries(MOTION))if(this.motions.has(n)||body.includes(`m-${n}.`)||body.includes(`m-${n} `))kf.push(`@keyframes m-${n}{${k}}`)
for(const m of ck.motions)kf.push(`@keyframes m-${m.sym.js}{${m.steps.map(s=>`${s.at}%{${Object.entries(this.decls(s.props,2,[])).map(([a,b])=>a+':'+b).join(';')}}`).join('')}}`)
if(!ck.film&&(kf.length||/transition/.test(body)))kf.push('@media(prefers-reduced-motion:reduce){*,::before,::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}')
const all=body+text,used=o=>Object.entries(o).filter(([n])=>all.includes(`--c-${n})`)||['brand','paper','ink'].includes(n)),vars=o=>used(o).map(([n,v])=>`--c-${n}:${v}`).join(';'),diff=!ck.film&&used(dk).some(([n,v])=>v!==th[n])
return[...fonts,`:root{${vars(th)};--f-body:${fam.body};--f-display:${fam.display};--f-mono:${fam.mono};${Object.keys(fam).filter(n=>!['body','display','mono'].includes(n)).map(n=>`--f-${n}:${fam[n]};`).join('')}--radius:${radius}}`,...(diff?[`@media(prefers-color-scheme:dark){:root:not([data-mode=light]){${vars(dk)}}}:root[data-mode=dark]{${vars(dk)}}`]:[':root{color-scheme:light}']),body,...kf].join('\n')}}
bare(MOTION)
return{VARIANTS,DEFDUR,colorVar,MOTION,Styles}})();$m[21]=(()=>{const{bare}=$m[5]
const ICONS={plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',check:'<path d="m5 13 4.5 4.5L19 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',home:'<path d="m4 11 8-7 8 7v9h-5v-6H9v6H4v-9Z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.500c.8-3.5 3.3-5.2 6.5-5.200s5.7 1.7 6.5 5.200M15.5 5.300a3.5 3.5 0 0 1 0 6.400M18 14.800c2 .7 3.2 2.3 3.7 4.7"/>',cart:'<path d="M3 4h2.500l2.3 11h10l2-8H6.2"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>',heart:'<path d="M12 20S4 15 4 9.300A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.300C20 15 12 20 12 20Z"/>',star:'<path d="m12 4 2.5 5.2 5.5.8-4 4 1 5.7-5-2.7-5 2.7 1-5.7-4-4 5.5-.8L12 4Z"/>',send:'<path d="M4 12 20 4l-4 16-4.5-6L4 12ZM11.5 14 20 4"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',chevron:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',up:'<path d="m5 15 7-7 7 7"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M18.4 5.600l-2.1 2.100M7.7 16.300l-2.1 2.1"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M18.7 5.300l-1.4 1.400M6.7 17.300l-1.4 1.4"/>',moon:'<path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500Z"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16ZM10 20.500h4"/>',lock:'<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',logout:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',play:'<path d="M7 5v14l12-7L7 5Z"/>',pause:'<path d="M8 5v14M16 5v14"/>',copy:'<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>',download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',upload:'<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',chart:'<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',chat:'<path d="M4 5h16v11H9l-5 4V5Z"/>',calendar:'<path d="M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',code:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',folder:'<path d="M3 6h7l2 2h9v11H3z"/>',image:'<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.2"/>',link:'<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.700l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.700l1-1"/>',globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.800v.2"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>'}
bare(ICONS)
return{ICONS}})();$m[19]=(()=>{const{boxOf}=$m[11]
const{r,usage,METHODS,rowLabel,subst,fieldsOf,show,holds,flat,funs,takes}=$m[16]
const{TAGS,EVENTS,GIVES}=$m[8]
const{kids}=$m[12]
const{isMe,needsMe,fnMe,alts,asked,signed}=$m[13]
const{constant}=$m[15]
const{Styles,colorVar}=$m[20]
const{mark,finish}=$m[17]
const{ICONS}=$m[21]
const std=$m[3]
const J=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')
const names=(q,own)=>{if(q.k==='Lam')q.params.forEach(p=>own.add(p.sym));for(const p of q.pats||[])for(const b of[p.bind,...(p.binds||[]).map(z=>z.sym)])if(b)own.add(b)}
const where=path=>'/^'+path.map(q=>typeof q==='string'?std.$seg(q).replace(/[.*+?^${}()|[\]\\/]/g,'\\$&'):'([^/]+)').join('')+'\\/?$/'
const D$=d=>{const s=J(d);return s.includes('["up",')?`$knot(${s})`:s}
const PENDO=new Set(['rect','circle','ring','line','text','centered','path','area','image'])
const AGG=new Set(['count','empty','sum','first','any'])
const esc=std.$esc
const BARE=new Set(['image','video','audio','progress','embed','canvas','meter'])
const isRem=n=>n&&n.remote
const NOLV=new Set(['sym','ty','ctx','mod','fx','view','ext','fnc','st','kd','case','ccase','kcase','kall','d','uses','ref','want','fmap'])
class Used extends Set{constructor(g){super();this.g=g}add(d){this.g?.taker?.add(d);return super.add(d)}}
class Gen{constructor(ck,mods,opts){this.ck=ck;this.mods=mods;mods.forEach((m,i)=>{m.idx=i});this.opts=opts;this.css=new Styles(ck);this.queries=[];this.muts=[];this.side='client';this.pre=null;this.lam=0;this.hoist=0;this.taker=null;this.own=new Map();this.kindsUsed=new Used(this);this.used={fns:new Used(this),views:new Used(this),tops:new Used(this),ext:new Used(this)};this.srv={used:{fns:new Set(),views:new Set(),tops:new Set(),ext:new Set()},kindsUsed:new Set()}}
m(n){return n&&n.s!==undefined&&this.mod?mark(this.mod,n):''}
err(n,code,x){this.mod.diag.err([n.s,n.e],code,x)}
un(t){t=r(t);if(t.k==='secret')t=r(t.of);if(t.k==='opt')t=r(t.of);return t.k==='secret'?r(t.of):t}
nil(n){const of=n.field?this.rowSt(n):n.k==='Mem'&&!n.meth&&!n.safe&&this.un(n.o.ty).k==='row'&&!this.isOpt(n.o.ty)?this.un(n.o.ty).st:null,t=r(of&&!of.rec&&of.fmap[n.name]?of.fmap[n.name].ty:n.ty)
return this.isOpt(t.k==='secret'?t.of:t)}
who(q){const t=q.k==='Mem'&&!q.meth&&q.name==='id'?this.un(q.o.ty):this.un(q.ty);return t.k==='row'&&!!t.st&&t.st===this.ck.user}
lone(q){return q.k!=='None'&&(this.who(q)||!this.nil(q))}
idIs(n){if(this.side==='server'&&(n.k==='Mem'||n.field)&&!n.meth&&!this.pmap?.has(n)){const st=n.field?this.rowSt(n):this.un(n.o.ty).st;if(st&&!st.rec&&this.hid(st,n.name))return`$db.same(${this.C},${n.field?'it':this.x(n.o)},"${n.name}")`}return this.idOf(n)}
sure(n){return this.who(n.a)||this.who(n.b)||([n.a,n.b].some(q=>this.un(q.ty).k==='row')&&(!this.nil(n.a)||!this.nil(n.b)))}
rowsIn(l){return l.k==='List'&&l.items.length&&l.items.every(q=>!q.spread&&(q.k==='None'||this.un(q.ty).k==='row'))}
ids(l){return this.rowsIn(l)?`[${l.items.map(q=>this.idIs(q)).join(',')}]`:this.x(l)}
idVal(q){return this.un(q.ty).k==='row'||q.k==='None'?this.idIs(q):this.x(q)}
isOpt(t){t=r(t);return t.k==='opt'||t.k==='none'||t.k==='json'||t.k==='var'}
get C(){if(this.top)return'null';this.usedC=true;return'$c'}
with(o,f){const s={};for(const k in o){s[k]=this[k];this[k]=o[k]}try{return f()}finally{Object.assign(this,s)}}
desc(t,proj){t=r(t);if(t.k!=='kind'&&t.k!=='shape'&&t.k!=='rec')return this.desc_(t,proj)
const up=this.ups||=[],i=t.k==='rec'?-1:up.findIndex(q=>q&&q.d===t.d&&q.proj===!!proj&&(q.args||[]).every((a,j)=>show(a)===show(t.args[j])));if(i>=0)return['up',i]
up.push(t.k==='rec'?null:{d:t.d,args:t.args,proj:!!proj});try{return this.desc_(t,proj)}finally{up.pop()}}
desc_(t,proj){switch(t.k){case'opt':return['opt',this.desc(t.of,proj)];case'secret':return proj?['never']:this.desc(t.of,proj);case'list':return['list',this.desc(t.of,proj),t.lo??null,t.hi??null];case'map':return['map',this.desc(t.of,proj)]
case'rec':return['rec',Object.fromEntries(Object.entries(t.f).map(([k,x])=>[k,this.desc(x,proj)]))]
case'shape':return['rec',Object.fromEntries(Object.entries(fieldsOf(t)).map(([k,x])=>[k,this.desc(x,proj)]))]
case'row':return proj?['row',t.st.name,this.proj(t)]:['row',t.st.name]
case'kind':return['kind',Object.fromEntries(t.d.cases.map(c=>[c.name,c.fields.length?Object.fromEntries(c.fields.map(f=>[f.name,this.desc(subst(f.ty,new Map(t.d.tps.map((p,i)=>[p,t.args[i]]))),proj)])):0]))]
case'text':return['text',t.lo??null,t.hi??null,t.fmt??null];case'num':case'int':case'money':return[t.k,t.lo!==undefined?(t.k==='money'?std.$money(t.lo):t.lo):null,t.hi!==undefined?(t.k==='money'?std.$money(t.hi):t.hi):null]
case'file':return['file',t.media||null];case'var':case'tp':case'err':return['json']}
return[t.k]}
proj(t){const go=(st,u,d)=>{const o={};for(const f of st.fields){if(holds(f.ty))continue;const b=this.un(f.ty);if(!(u.all||(this.full&&!d)||u.f.has(f.name)||u.rel[f.name]))continue;if(b.k==='row')o[f.name]=[b.st.name,u.rel[f.name]&&d<5?go(b.st,{...u.rel[f.name],all:false},d+1):{}];else o[f.name]=1}return o}
return go(t.st,usage(t.o),0)}
hid(st,name){return!st.rec&&!this.trusted&&st.rules.some(q=>q.verbs.includes('read')&&q.only.includes(name))}
vault(st,name){return!st.rec&&name!=='id'&&!!st.fmap[name]&&holds(st.fmap[name].ty)}
open(st){return st.rec||this.trusted||st.rules.some(q=>q.verbs.includes('read')&&!q.only.length&&q.all===true)}
chain(n){if(n.get)return{st:n.get,get:n.args[0]}
if(n.k==='Id'&&n.sym?.kind==='store'&&!n.field)return{st:n.sym.d}
if(n.k==='Query'){const c=this.chain(n.src);if(!c||c.get||c.agg)return null;if(c.q&&(c.q.limit||c.q.skip))return null;return{st:c.st,q:c.q?{where:c.q.where&&n.where?{k:'Bin',op:'and',a:c.q.where,b:n.where,s:n.s,e:n.e,ty:{k:'flag'}}:c.q.where||n.where,by:n.by.length?n.by:c.q.by,limit:n.limit,skip:n.skip}:n}}
const mem=n.k==='Mem'?n:n.k==='Call'&&n.meth&&n.f.k==='Mem'?n.f:null
if(mem&&mem.meth==='list'&&AGG.has(mem.name)){const c=this.chain(mem.o);if(!c||c.get||c.agg)return null;const a=n.k==='Call'?n.args[0]:null;if(mem.name==='any'){if(!a)return null;return null}if(mem.name==='sum'&&!(a&&a.k==='Lam'&&a.x.k==='Mem'&&a.x.o.k==='Id'&&a.x.o.name===a.params[0].name))return null;return{...c,agg:mem.name,sel:a?.x?.name}}
return null}
closed(n){let ok=true;const own=new Set()
const w=q=>{if(!ok||!q||typeof q!=='object')return;names(q,own);if(q.field||q.get||(q.k==='Id'&&(['it','me','store','secret'].includes(q.sym?.kind)||(this.lamSyms?.has(q.sym)&&!own.has(q.sym))))||q.std==='hash'){ok=false;return}kids(q).forEach(w)}
w(n);return ok}
deps(c,node){const s=new Set([c.st.name]);const walkP=p=>{for(const v of Object.values(p))if(Array.isArray(v)){s.add(v[0]);walkP(v[1])}};const w=q=>{if(q.k==='Id'&&q.sym?.kind==='store')s.add(q.sym.d.name);if(q.get)s.add(q.get.name);if(q.k==='Id'&&q.sym?.kind==='me')s.add(this.ck.user.name);const b=q.ty&&this.un(q.ty);if(q.k==='Mem'&&b?.k==='row')s.add(b.st.name);kids(q).forEach(w)};w(node);const seen=new Set();const rules=st=>{if(seen.has(st))return;seen.add(st);const z=this.ck.stores.find(x=>x.name===st);z.rules.filter(x=>x.verbs.includes('read')&&x.cond).forEach(x=>w(x.cond))};for(const x of s)rules(x);return{s,walkP}}
clientQuery(n){if(n.qid)return n.qid;const c=this.chain(n),params=[],map=new Map()
const o=this.lamSyms,own=new Set(o),all=q=>{names(q,own);kids(q).forEach(all)};for(const q of[c.get,c.q?.where,...(c.q?.by||[]).map(b=>b.x)])if(q)all(q);this.lamSyms=own
const scan=q=>{if(!q||typeof q!=='object')return;if(q.k&&q.ty&&q.k!=='Lam'&&!['meth','fn'].includes(r(q.ty).k)&&this.closed(q)&&constant(q)===undefined){map.set(q,params.length);params.push(q);return}kids(q).forEach(scan)}
if(c.get)scan(c.get);if(c.q){scan(c.q.where);c.q.by.forEach(b=>scan(b.x));scan(c.q.limit);scan(c.q.skip)}this.lamSyms=o
const id='q'+(this.queries.length+1),Q={id,n};this.queries.push(Q);n.qid=Q
Q.args=params;const ty=r(n.ty),{s,walkP}=this.deps(c,n);const rowT=c.agg&&c.agg!=='first'?null:ty.k==='list'?r(ty.of):this.un(ty);Q.proj=rowT?.k==='row'?this.proj(rowT):null;if(Q.proj)walkP(Q.proj)
Q.code=this.with({side:'server',pmap:map,pre:null,mode:'act',...this.srv},()=>this.plan(c));Q.descs=params.map(p=>{const d=this.desc(p.ty);return this.soft(p)&&d[0]!=='opt'?['opt',d]:d});Q.stores=[...s].sort();Q.kind=c.get?'get':c.agg||'list';Q.st=c.st.name
return Q}
small(f){return this.with({lam:this.lam+1},f)}
plan(c){if(c.get)return`{st:${J(c.st.name)},get:${this.x(c.get)}}`
const q=c.q,o=[`st:${J(c.st.name)}`]
if(q?.where)o.push(...this.small(()=>this.pred(q.where)))
if(q?.by?.length){o.push(`by:[${q.by.map(b=>`[it=>${this.small(()=>this.x(b.x))},${b.desc?1:0}]`).join(',')}]`);const s=q.by.map(b=>[this.sql(b.x),b.desc,b.x.k==='Bin'&&this.un(b.x.ty).k==='flag']);if(s.every(([z])=>z&&!z.b.length))o.push(`so:${J(s.map(([z,d,f])=>(f?`IFNULL(${z.s},0)`:z.s)+(d?' DESC':'')).join(','))}`)}
if(q?.limit)o.push(`lim:${this.x(q.limit)}`);if(q?.skip)o.push(`skip:${this.x(q.skip)}`);if(c.agg)o.push(`agg:${J(c.agg)}`);if(c.sel)o.push(`sel:${J(c.sel)}`)
return`{${o.join(',')}}`}
pred(w){const parts=[],conj=n=>n.k==='Bin'&&n.op==='and'?(conj(n.a),conj(n.b)):parts.push(n);conj(w)
const s=parts.map(p=>[p,this.sqlc(p)]),ok=s.filter(x=>x[1]),rest=s.filter(x=>!x[1]).map(x=>x[0]),o=[`w:it=>${this.cond(w)}`]
if(ok.length)o.push(`sw:${J(ok.map(x=>x[1].s).join(' AND '))}`,`sb:[${ok.flatMap(x=>x[1].b).join(',')}]`)
if(rest.length)o.push(`rw:it=>${rest.map(p=>rest.length>1?`(${this.cond(p)})`:this.cond(p)).join('&&')}`);return o}
sqlc(n){const t=this.un(n.ty||{k:'flag'});if(n.k!=='Not'&&t.k!=='flag'){const a=this.sql(n);return a&&{s:`(${a.s} IS NOT NULL)`,b:a.b}}const a=this.sql(n);return a&&(/^\((?!SELECT)|^NOT/.test(a.s)?a:{s:`(${a.s} IS 1)`,b:a.b})}
hasIt(n){return!!(n.field||(n.k==='Id'&&n.sym?.kind==='it'))||kids(n).some(q=>this.hasIt(q))}
sql(n){const at=(st,s)=>s&&`"${st.name}".${s}`
if(!this.hasIt(n)){const id=this.un(n.ty||{}).k==='row';if(['list','rec','shape','map'].includes(this.un(n.ty||{}).k))return null;return{s:'?',b:[`$b(${id?this.idIs(n):this.may(n)})`]}}
const val=q=>{const a=this.sql(q);return a&&q.k==='Bin'&&this.un(q.ty).k==='flag'?{s:`IFNULL(${a.s},0)`,b:a.b}:a}
const col=(st,name)=>name==='id'?'"id"':this.hid(st,name)?null:['text','num','int','flag','time','dur','money','row'].includes(this.un(st.fmap[name].ty).k)||(this.un(st.fmap[name].ty).k==='kind'&&!this.un(st.fmap[name].ty).d.cases.some(c=>c.fields.length))?`"${name}"`:null
if(n.k==='Id'&&n.field){const s=at(this.rowSt(n),col(this.rowSt(n),n.name));return s&&{s,b:[]}}
if(n.k==='Id')return{s:at(this.un(n.ty).st,'"id"'),b:[]}
if(n.k==='Mem'&&!n.meth){const ot=this.un(n.o.ty);if(ot.k!=='row')return null;if(n.o.k==='Id'&&n.o.sym?.kind==='it'){const s=at(ot.st,col(ot.st,n.name));return s&&{s,b:[]}}const o=this.sql(n.o),s=col(ot.st,n.name);if(!o||!s)return null;if(n.name==='id')return o;if(!this.open(ot.st))return null;return{s:`(SELECT _r.${s} FROM "${ot.st.name}" _r WHERE _r."id"=${o.s})`,b:o.b}}
if(n.k==='Not'){const a=this.sqlc(n.x);return a&&{s:`(NOT IFNULL(${a.s},0))`,b:a.b}}
if(n.k==='Call'&&n.meth&&n.f.meth==='text'&&['has','starts','ends'].includes(n.f.name)){const a=this.sql(n.f.o),b=this.sql(n.args[0]);return a&&b&&{s:`(h_${n.f.name}(${a.s},${b.s})=1)`,b:[...a.b,...b.b]}}
if(n.k==='Bin'){if(n.op==='and'||n.op==='or'){const a=this.sqlc(n.a),b=this.sqlc(n.b);return a&&b&&{s:`(${a.s} ${n.op.toUpperCase()} ${b.s})`,b:[...a.b,...b.b]}}
if(n.op==='in'){const a=val(n.a);if(!a||this.hasIt(n.b)||r(n.b.ty).k!=='list')return null;const id=this.un(r(n.b.ty).of).k==='row';if(id&&!this.lone(n.a))return null;return{s:`(${a.s} IN (SELECT value FROM json_each(?)))`,b:[...a.b,`JSON.stringify(${this.ids(n.b)}${id&&!this.rowsIn(n.b)?'.map(x=>x?.id)':''})`]}}
if(n.b.k==='None'||n.a.k==='None'){const a=this.sql(n.b.k==='None'?n.a:n.b);return a&&{s:`(${a.s} IS ${n.op==='=='?'':'NOT '}NULL)`,b:a.b}}
const a=val(n.a),b=val(n.b),op={'==':'IS','!=':'IS NOT','<':'<','<=':'<=','>':'>','>=':'>=','+':'+','-':'-','*':'*'}[n.op];if(!a||!b||!op)return null
if(['+','*','/'].includes(n.op)&&this.un(n.a.ty).k==='text')return null
if(n.op==='!='&&this.sure(n))return{s:`((${a.s} = ${b.s}) IS NOT 1)`,b:[...a.b,...b.b]}
const eq=n.op==='=='&&(this.sure(n)||((n.a.field||n.b.field)&&![n.a,n.b].some(z=>this.nil(z))));return{s:`(${a.s} ${eq?'=':op} ${b.s})`,b:[...a.b,...b.b]}}
return null}
rowSt(n){return r(n.itsym.type).st}
idOf(n){if(this.side==='server'&&(n.k==='Mem'||n.field)&&!n.meth&&!this.pmap?.has(n)){const ot=n.field?this.rowSt(n):this.un(n.o.ty);if(n.field&&!ot.rec&&!this.hid(ot,n.name)&&!this.vault(ot,n.name))return`it.${n.name}`;if(ot.k==='row'&&!this.hid(ot.st,n.name)&&!this.vault(ot.st,n.name))return`${this.x(n.o)}?.${n.name}`}
if(this.side==='server'&&(n.k==='Mem'||n.field)&&!n.meth&&!this.pmap?.has(n)){const ot=n.field?this.rowSt(n):this.un(n.o.ty).st;if(ot&&this.vault(ot,n.name))return`$db.lock(${this.C},${n.field?'it':this.x(n.o)},"${n.name}")`}
if(n.k==='None')return'null'
return`${this.x(n)}?.id`}
cond(n){let t=r(n.ty||{});if(t.k==='secret')t=r(t.of);if(n.k==='Bin'&&(n.op==='and'||n.op==='or')){const o=n.op==='and'?'&&':'||',s=q=>q.k==='Bin'&&['and','or'].includes(q.op)&&q.op!==n.op?`(${this.cond(q)})`:this.cond(q);return`${s(n.a)}${o}${s(n.b)}`}if(n.k==='Not')return`!(${this.cond(n.x)})`;if(t.k==='opt'&&this.un(t).k==='flag')return`(${this.x(n)})===true`;return t.k==='opt'||t.k==='none'||t.k==='var'?`(${this.x(n)})!=null`:this.x(n)}
show(n){return this.say(n.ty,this.text(n))}
say(ty,v){const t=r(ty),q=this.un(t),op=this.isOpt(t)
switch(q.k){case'text':case'size':case'color':return op?`$s(${v})`:v;case'int':case'num':return/^-?\d+$/.test(v)?J(v):`$num(${v})`;case'money':return`$money_format(${v})`;case'time':return`$time_date(${v})`;case'dur':return`$dur_text(${v})`;case'flag':return`$flag(${v})`
case'kind':return`$label(${this.kd(q.d)},${v})`;case'list':return`$list_join(${v},", "${this.each(q)})`}
return`$say(${v})`}
each(l){const k=this.un(l.of).k;return['text','int','num','size','color','json','var'].includes(k)?'':`,x=>${this.say(l.of,'x')}`}
kd(d){this.kindsUsed.add(d);return'K$'+d.sym.js}
tail(n){const s=this.x(n);return/^[\w$.\u0002\u0003:]+$/.test(s)||/^"[^"\\]*"$/.test(s)||['Call','Mem','Idx','Id','List','Str'].includes(n.k)&&!/^(await|\u0002[\d:]+\u0003await)/.test(s)&&!/[?&|]/.test(s.replace(/\?\./g,'').replace(/"[^"]*"|\([^()]*\)/g,''))?s:`(${s})`}
x(n){const s=this.x1(n);return n.hush&&this.side==='server'?`$hush(${s},${J(n.hush)})`:s}
js(d,s){return flat(d.rt)?s:`$js(${this.C},${s},${funs(d.rt)?1:0})`}
x1(n){if(n.as)return n.as
if(this.side==='server'&&this.pmap?.has(n))return`$p[${this.pmap.get(n)}]`
if(!n.cvd&&!this.opts.late&&['Bin','Neg','Call','Cond','Str','Num','Mem','Not'].includes(n.k)&&!n.remote){n.cvd=1;const v=constant(n);if(v===null||['number','string','boolean'].includes(typeof v))n.cv={v}}
if(n.cv)return typeof n.cv.v==='number'&&n.cv.v<0?`(${n.cv.v})`:J(n.cv.v)
if(this.side==='client'&&['Id','Query','Mem','Call'].includes(n.k)){const c=this.chain(n);if(c)return this.remoteQ(n)}
return this.x_(n)}
soft(n){let f=false;const w=q=>{if(f||!q||typeof q!=='object')return;if(q.nar){f=true;return}kids(q).forEach(w)};w(n);return f}
may(n){const c=this.x(n);return n.k==='Id'||!this.soft(n)||c.includes('await ')?c:`$maybe(()=>${c[0]==='{'?`(${c})`:c})`}
remoteQ(n){if(this.lam){this.err(n,'Q001',{});return'null'}
const q=this.clientQuery(n),a=`[${q.args.map(p=>this.may(p)).join(',')}]`
if(this.mode==='act'){this.async=true;return`(await $ask("${q.id}",${a}))`}
const v='$q'+ ++this.hoist;this.live();this.pre.push({v,c:`const ${v}=$live("${q.id}",()=>${a},${{get:'null',first:'null',count:'0',sum:'0',empty:'true'}[q.kind]||'[]'},${J(q.st)});`});return v+'()'}
live(){if(this.unit)this.unit.live=true}
mine(d,f){let s=this.own.get(d);if(!s)this.own.set(d,s=new Set());return this.with({taker:s},f)}
lv(n){if(!n||typeof n!=='object')return false;if(Array.isArray(n))return n.some(x=>this.lv(x))
if(n.k==='Id'){const s=n.sym;if(!s)return!!n.rx;if(s.kind==='vparam')return!!s.bind;if(s.kind==='builtin')return s.js!=='route'&&s.js!=='lang';if(['me','var','store'].includes(s.kind))return true;if(s.lx!==undefined)return s.lx;if(s.top&&s.d?.x){s.lx=false;return s.lx=this.lv(s.d.x)}return!!(s.reactive||s.rxv)}
if(n.k==='Lam')return false;if(n.remote||n.get||(n.fnc&&(n.fnc.usesMe||n.fnc.place!=='any')))return true
for(const k in n)if(!NOLV.has(k)&&n[k]&&typeof n[k]==='object'&&this.lv(n[k]))return true
return false}
x_(n){const S=this.side==='server'
switch(n.k){case'Num':case'Flag':case'Color':{const v=constant(n);return J(v)}case'None':return'null';case'Kw':return J(n.v)
case'Str':{if(!n.parts.length)return'""';const p=n.parts.map(q=>q.x?`\${${this.show(q.x)}}`:q.text.replace(/[`\\]|\$\{/g,'\\$&'));return n.parts.length===1&&n.parts[0].x?this.show(n.parts[0].x):'`'+p.join('')+'`'}
case'Path':{return n.parts.every(p=>!p.x)?J(n.parts.map(p=>p.text).join('')):'`'+n.parts.map(q=>q.x?`\${$enc(${this.un(q.x.ty).k==='row'?this.idOf(q.x):this.x(q.x)})}`:q.text.replace(/[`\\]|\$\{/g,'\\$&')).join('')+'`'}
case'Lang':return`$tr({${Object.entries(n.langs).map(([l,s])=>`${l}:${s.parts.some(p=>p.x)?'()=>':''}${this.x(s)}`).join(',')}})`
case'List':return`[${n.items.map(i=>i.spread?'...'+this.x(i.spread):this.x(i)).join(',')}]`
case'Rec':return`({${(n.fill||[]).map(q=>`${J(q.name)}:${q.init?this.x(q.init):'null'},`).join('')}${n.items.map(i=>i.spread?'...'+this.spread(i):`${J(i.name)}:${this.x(i.x)}`).join(',')}})`
case'Id':return this.id(n)
case'Mem':return this.mem(n)
case'Idx':{const k=this.un(n.o.ty).k;if(k!=='list'){const o=this.x(n.o);return`$json_get(${k!=='map'&&this.side==='server'?`$open(${this.C},${o})`:o},${this.x(n.i)})`}
return`(${this.tail(n.o)}${this.isOpt(n.o.ty)?'?.':''}[${this.x(n.i)}]??null)`}
case'Not':return'!'+(['Id','Mem','Call'].includes(n.x.k)&&r(n.x.ty).k==='flag'?this.tail(n.x):`(${this.cond(n.x)})`)
case'Neg':return`-${this.tail(n.x)}`
case'Bin':return this.bin(n)
case'Range':return`$range(${this.x(n.a)},${this.x(n.b)})`
case'Cond':return`(${this.cond(n.c)}?${this.x(n.a)}:${this.x(n.b)})`
case'Match':{const v='$m'+ ++this.hoist;this.lam++;const s=`((${v})=>{${n.arms.map(a=>this.armx(a,v,()=>`return ${this.x(a.body)}`)).join('')}return null})(`;this.lam--;return s+`${this.x(n.x)})`}
case'Is':{const v='$m'+ ++this.hoist;return`(${n.neg?'!':''}((${v})=>${this.pat(n.pat,v).c})(${this.x(n.a)}))`}
case'Or$':return n.b.k==='Lam'?`(${this.x(n.a)}??(${this.x(n.b)}))`:`(${this.x(n.a)}??${this.x(n.b)})`
case'Try$':{const s=this.x(n.x);if(S&&!this.waits(n.x)&&!this.top)return`$db.try(${this.C},()=>${s[0]==='{'?`(${s})`:s})`;return this.waits(n.x)||/await /.test(s)?`(await (async()=>{try{return ${s}}catch{return null}})())`:`$try(()=>${s})`}
case'Lam':return this.lamb(n)
case'Cut':{const f=v=>S?`$spread(${this.C},${v},${J(n.fs)})`:`$of(${v},${J(n.fs)})`;return n.o?`($v=>$v==null?null:${f('$v')})(${this.x(n.x)})`:f(this.x(n.x))}
case'Query':{if(S){const c=this.chain(n);if(c)return`$db.find(${this.C},${this.plan(c)})`}
const w=n.where,on=s=>`it=>${s}`;this.lam++;const o=`$q(${this.x(n.src)},${w?on(this.cond(w)):'null'}${n.by.length||n.limit||n.skip?','+(n.by.length?`[${n.by.map(b=>`[${on(this.x(b.x))},${b.desc?1:0}]`).join(',')}]`:'null'):''}`;this.lam--;return o+`${n.limit||n.skip?','+(n.limit?this.x(n.limit):'null'):''}${n.skip?','+this.x(n.skip):''})`}
case'Add':return this.addx(n)
case'Call':return this.call(n)
case'Visit':return`(await $t.visit(${this.C},${this.x(n.path)}))`}
throw Error('gen '+n.k)}
spread(i){const x=this.x(i.spread);return!i.pick?x:this.side==='server'&&this.un(i.spread.ty).k==='row'?`$spread(${this.C},${x},${J(i.pick)})`:`$of(${x},${J(i.pick)})`}
text(n,js){const x=this.x(n);return this.side==='server'&&n.whole?`$plain(${this.C},${x}${js?takes(js)||takes(n.ty)?',3':',2':''})`:x}
lamb(n){if(n.given&&!n.given.sym?.drawn&&!n.given.sym?.sync)return this.with({mode:'act',lam:0,pre:[],async:false},()=>`async(${n.params.map(p=>p.sym?.js||p.name).join(',')})=>(${this.x(n.x)})`)
this.lam++;const o=this.lamSyms;this.lamSyms=new Set([...(o||[]),...n.params.map(p=>p.sym)]);const s=`(${n.params.map(p=>p.sym?.js||p.name).join(',')})=>${n.truthy?this.cond(n.x):this.x(n.x).replace(/^\{/,'({')}`;this.lamSyms=o;this.lam--;return s}
id(n){const S=this.side==='server',k=this.m(n)
if(n.field)return k+(n.itsym&&this.un(n.ty).k==='row'&&S&&!this.rowSt(n).rec?`$db.rel(${this.C},it,"${n.name}")`:S&&this.vault(this.rowSt(n),n.name)?`$db.lock(${this.C},it,"${n.name}")`:S&&this.hid(this.rowSt(n),n.name)?`$db.get1(${this.C},it,"${n.name}")`:`it.${n.name}`)
if(n.theme)return J(colorVar(n.name))
const s=n.pick||n.sym;if(!s)return'null'
switch(s.kind){case'me':return S?this.C+'.me':'$me()';case'case':return J(s.c.name)
case'builtin':if(S&&(s.js==='dark'||s.js==='route')){this.err(n,'S002',{});return'null'}return s.js==='lang'?(S?'$env.lang':'$lang()'):s.js==='dark'?'$dark()':s.js==='now'?'$now()':s.js==='today'?'$time_startofday($now())':s.js==='route'?'$route()':this.C+'.request'
case'store':return`$db.find(${this.C},${this.plan({st:s.d})})`
case'fn':{const d=s.d;if(this.away(n,d))return'null';this.useFn(d);if(S?d.asyncS:d.place==='server'||d.asyncC){if(S||!n.given||n.given.sym?.drawn||n.given.sym?.sync){this.err(n,'Q002',{name:d.name});return'null'}if(d.place==='server')return`((...a)=>$call(${J(s.js)},a))`}}
return this.needC(s.d)&&S?`((...a)=>${s.js}(${this.C},...a))`:s.js
case'extern':{this.used.ext.add(s.d);if(!S)return s.js;const a=s.d.params.map((_,i)=>'a'+i);return`((${a.join(',')})=>${this.js(s.d,`${s.js}(${a.map((x,i)=>flat(s.d.pt[i])?x:`$plain(${this.C},${x},${takes(s.d.pt[i])?3:2})`).join(',')})`)})`}
case'secret':return`${this.C}.secret(${J(s.d.name)})`}
if(s.top){this.used.tops.add(s.d);return k+s.js+(s.reactive&&!S?'()':'')}
return k+s.js+(s.reactive&&!S?'()':'')}
useFn(d){this.used.fns.add(d)}
needC(d){return d.place==='server'||d.usesMe||d.auth||d.opens}
away(n,d){if(this.side!=='server'||d.place!=='client')return false;this.err(n,'S002',{});return true}
mem(n){if(n.kall)return J(n.kall.cases.filter(c=>!c.fields.length).map(c=>c.name));if(n.kcase)return J(n.kcase.c.name)
if(n.o.k==='Id'&&n.o.sym?.kind==='kind')return'null'
if(r(n.o.ty).k==='page')return`$t.${n.name}(${this.x(n.o)})`
const S=this.side==='server',o=this.isOpt(n.o.ty)
if(n.meth){if(S){const c=this.chain(n);if(c)return`$db.find(${this.C},${this.plan(c)})`}return this.meth(n,n.name,this.x(n.o),[],o)}
const ot=this.un(n.o.ty);if(S&&ot.k==='row'&&!ot.st.rec&&n.name!=='id'&&this.un(ot.st.fmap[n.name].ty).k==='row')return`$db.rel(${this.C},${this.x(n.o)},"${n.name}")`
if(S&&ot.k==='row'&&this.vault(ot.st,n.name))return`$db.lock(${this.C},${this.x(n.o)},"${n.name}")`
if(S&&ot.k==='row'&&this.hid(ot.st,n.name))return`$db.get1(${this.C},${this.x(n.o)},"${n.name}")`
return`${this.tail(n.o)}${o||n.safe?'?.':'.'}${this.m(n)}${n.name}`}
meth(n,name,o,a,safe,args=[]){const k=n.meth,q=this.un(n.o.ty);if(k==='kind')return name==='name'?`$kn(${o})`:`$label(${this.kd(q.d)},${o})`
if(k==='list'&&(name==='has'||name==='index')&&this.un(q.of).k==='row'){if(!safe)o=this.ids(n.o);a=a.map((x,i)=>!args[i]||args[i].k==='None'?x:this.lone(args[i])?`(${this.idIs(args[i])})??$no`:this.idIs(args[i]))}
else if(k==='list'&&(name==='has'||name==='index'))a=a.map((x,i)=>args[i]&&this.who(args[i])?`(${x})??$no`:x)
if(k==='list'&&name==='count'&&!safe)return`${this.tail(n.o)}.length`
if(k==='pen')return a.length||PENDO.has(name)?`${this.tail(n.o)}.${name}(${a.join(',')})`:`${this.tail(n.o)}.${name}`
if(k==='file')return`${this.tail(n.o)}${safe?'?.':'.'}${name}`
if(k==='list'&&name==='join'){if(this.side==='server'&&n.o.whole)o=`$plain(${this.C},${o})`;a=[...a,this.each(q).slice(1)].filter(Boolean)}
if(k==='json'&&this.side==='server')o=`$open(${this.C},${o})`
const f=`$${k==='int'?'num':k}_${name}`;if(!std[f])throw Error('no std '+f);return safe&&k!=='json'?`$opt(${o},v=>${f}(${['v',...a].join(',')}))`:`${f}(${[o,...a].join(',')})`}
bin(n){const{op}=n,ta=this.un(n.a.ty),tb=this.un(n.b.ty)
if(op==='and'||op==='or')return`(${this.cond(n)})`
if(op==='in')return ta.k==='row'?`${this.lone(n.a)?'$holds':'$has'}(${this.ids(n.b)},${this.idIs(n.a)})`:`${this.who(n.a)?'$holds':'$has'}(${this.x(n.b)},${this.x(n.a)})`
if(op==='=='||op==='!='){const no=op==='!='?'!':''
if(n.b.k==='None'||n.a.k==='None')return`(${this.x(n.b.k==='None'?n.a:n.b)}${no||'='}=null)`
if(this.sure(n))return`${no}$own(${this.idVal(n.a)},${this.idVal(n.b)})`
if(ta.k==='row'||tb.k==='row')return`(($s(${this.idIs(n.a)})${no||'='}==$s(${this.idIs(n.b)})))`
if(['rec','list','shape','map','json','var'].includes(ta.k)||(ta.k==='kind'&&ta.d.cases.some(c=>c.fields.length))||this.isOpt(n.a.ty)||this.isOpt(n.b.ty))return`${no}$eq(${this.x(n.a)},${this.x(n.b)})`
return`(${this.tail(n.a)}${no||'='}==${this.tail(n.b)})`}
const a=this.tail(n.a),b=this.tail(n.b)
if(op==='mod')return`$mod(${a},${b})`
if(op==='+'&&ta.k==='list')return`[...${a},...${b}]`
if(ta.k==='size'||tb.k==='size')return`$sz(${J(op)},${a},${b})`
const q=op!=='/'?`${a}${op}${b}`:n.b.k==='Num'&&n.b.v?`${a}/${b}`:`$div(${a},${b})`
if((ta.k==='money'||tb.k==='money')&&(op==='*'||(op==='/'&&tb.k!=='money')))return`Math.round(${q})`
if(op==='/')return q[0]==='$'?q:`(${q})`
return`(${a}${op}${b})`}
armx(a,v,f){const ps=a.pats.map(p=>this.pat(p,v)),b=ps.flatMap(p=>p.b),test=ps.map(p=>p.c).join('||');return`if(${test}){${b.map(([q,e])=>`const ${q}=${e};`).join('')}${a.guard?`if(${this.cond(a.guard)}){${f()}}`:f()}}`}
pat(p,v){if(p.k==='PAny')return{c:'true',b:[]}
if(p.k==='PLit')return p.x.k==='None'?{c:`${v}==null`,b:[]}:{c:`${v}===${this.x(p.x)}`,b:[]}
if(p.k==='PRange')return{c:`(${[`${v}!=null`,p.lo&&`${v}>=${this.x(p.lo)}`,p.hi&&`${v}<=${this.x(p.hi)}`].filter(Boolean).join('&&')})`,b:[]}
if(p.case)return{c:`$kn(${v})===${J(p.case.name)}`,b:p.binds.map((b,i)=>b.sym&&[b.sym.js,`${v}.${p.case.fields[i].name}`]).filter(Boolean)}
if(p.bind)return{c:`${v}!=null`,b:[[p.bind.js,v]]}
return{c:'false',b:[]}}
args(n,params,d){const L=d?this.lazy(d):[];return params.map((p,i)=>{const a=n.argv?.[i];return a?this.x(a):L.includes(p)?'undefined':p.init?this.x(p.init):'null'})}
lazy(d){return this.side==='server'&&d.needs?d.params.filter(p=>p.init&&(p.calls?.size||p.fx?.size)):[]}
call(n){const S=this.side==='server',k=this.m(n),A=()=>n.args.map(a=>this.x(a))
if(n.get)return`$db.find(${this.C},${this.plan({st:n.get,get:n.args[0]})})`
if(n.shape)return`({${n.shape.fields.map((q,i)=>`${J(q.name)}:${n.argv[i]?this.x(n.argv[i]):q.init?this.x(q.init):'null'}`).join(',')}})`
if(n.ccase)return`({$:${J(n.ccase.c.name)}${n.ccase.c.fields.map((f,i)=>`,${f.name}:${n.argv[i]?this.x(n.argv[i]):'null'}`).join('')}})`
if(n.fnc){const d=n.fnc;if(this.away(n,d))return'null';const a=this.args(n,d.params,d);this.useFn(d)
if(!S&&d.place==='server')return this.remote(n,`$call(${J(d.sym.js)},[${a.join(',')}])`)
if(!S&&d.asyncC)return this.remote(n,`${d.sym.js}(${a.join(',')})`)
if(S&&this.inA&&d.writes&&!d.asyncS)return`$db.all(${d.sym.js},[${[this.C,...a].join(',')}])`
const s=`${k}${d.sym.js}(${(S&&this.needC(d)?[this.C,...a]:a).join(',')})`;if(S&&d.asyncS){if(this.lam)this.err(n,'Q002',{name:d.name});return`(await ${s})`}return s}
if(n.ext){this.used.ext.add(n.ext);let s=`${k}${n.ext.sym.js}(${n.ext.params.map((p,i)=>{const a=n.argv?.[i];return a?this.text(a,n.ext.pt[i]):p.init?this.text(p.init,n.ext.pt[i]):'null'}).join(',')})`;if(S)s=this.js(n.ext,s);return S||this.mode==='act'?(this.async=!S||this.async,this.lam?`$sync(${s},${J(n.ext.sym.name)})`:`(await ${s})`):s}
if(n.http){if(this.lam)this.err(n,'Q002',{name:'http'});return`(await ${this.C}.http(${J(n.http)},${A().join(',')}))`}
if(!S&&['signup','login','logout'].includes(n.std))(this.auths||=new Set()).add(n.std)
if(S&&this.lam&&['signup','login','logout','wait'].includes(n.std)){this.err(n,'Q002',{name:n.std});return'null'}
if(n.std==='signup'){const a=`{${n.args[0].items.map(i=>`${i.name}:${this.x(i.x)}`).join(',')}}`;if(S)return`(await ${this.C}.signup(${a}))`;this.needSign=true;(this.signF||=new Set());n.signF.forEach(f=>this.signF.add(f));return this.remote(n,`$auth("signup",${a})`)}
if(n.std==='login'||n.std==='logout')return S?`(await ${this.C}.${n.std}(${A().join(',')}))`:this.remote(n,`$auth("${n.std}",[${A().join(',')}])`)
if(n.std==='wait'){if(!S)this.async=true;return`(await $wait(${A()}))`}
if(n.std==='said'||n.std==='moment'||n.std==='ending')return J(n.heard??null)
if(n.std==='hash'||n.std==='sign'||n.std==='same')return`${this.C}.${n.std}(${A().join(',')})`
if(n.std==='json')return`$json(${this.text(n.args[0])})`
if(n.std){return`$${n.std}(${A().join(',')})`}
if(n.pagem)return`(await $t.${n.pagem}(${[this.x(n.f.o),...A()].join(',')}))`
if(n.cast)return`$as(${this.side==='server'?`$plain(${this.C},${this.x(n.f.o)})`:this.x(n.f.o)},${D$(this.desc(n.cast))})`
if(n.mut)return this.setTo(n.f.o,v=>`$mut_${n.mk}_${n.mut}(${[v,...A()].join(',')})`)
if(n.meth){if(S){const c=this.chain(n);if(c)return`$db.find(${this.C},${this.plan(c)})`}return k+this.meth(n.f,n.f.name,this.x(n.f.o),A(),this.isOpt(n.f.o.ty),n.args)}
if(n.prop)return this.x(n.f)
if(n.val&&!S&&this.mode==='act'&&!this.lam&&n.f.sym?.kind==='vparam'){this.async=true;return`(await ${k}${this.tail(n.f)}(${A().join(',')}))`}
return`${k}${this.tail(n.f)}(${A().join(',')})`}
remote(n,code){if(this.lam){this.err(n,'Q002',{name:this.mod.src.slice(n.f?.s??n.s,n.f?.e??n.e)});return'null'}
if(this.mode==='act'){this.async=true;return`(await ${this.m(n)}${code})`}
const v='$r'+ ++this.hoist;this.live();this.pre.push({v,c:`const ${v}=$res(()=>${code});`});return v+'()'}
site(v,st,fields,proj){const id='m'+(this.muts.length+1);this.muts.push({id,v,st:st.name,fields,proj});return id}
addx(n){if(this.side==='server')return`$db.add(${this.C},${J(n.st.name)},${this.x(n.rec)})`
if(this.lam){this.err(n,'Q002',{name:'add'});return'null'}this.async=true
const f=n.rec.items.flatMap(i=>i.spread?n.spreadF:[i.name]);return`(await $mut("${this.site('create',n.st,f,this.proj(r(n.ty)))}",${this.x(n.rec)}))`}
setTo(t,f){const S=this.side==='server'
if(t.k==='Id'){if(t.lv==='sys')return`$set${t.sym.js}(${f(this.x(t))})`;const s=t.sym;if(s.top)this.used.tops.add(s.d);return s.reactive&&!S?`${s.js}.set(${f(s.js+'()')})`:`${s.js}=${f(s.js)}`}
const p=[];let o=t
while(o.k!=='Id'&&o.lv==='path'){p.unshift(o.k==='Mem'?J(o.name):this.x(o.i));o=o.o}
if(o.lv==='row'){const row=this.x(o.o),was=S&&this.vault(o.st,o.name)?`$db.lock(${this.C}.trust(),${row},"${o.name}")`:`${row}.${o.name}`,v=p.length?`$put(${was},[${p.join(',')}],v=>${f('v')})`:f(was)
if(S)return`$db.set(${this.C},${J(o.st.name)},${row},{${o.name}:${v}})`;if(this.lam){this.err(t,'Q002',{name:'change'});return'null'}this.async=true;return`(await $change("${this.site('change',o.st,[o.name])}",${J(o.st.name)},${row},{${o.name}:${v}}))`}
const s=o.sym;if(s.top)this.used.tops.add(s.d);const b=`$put(${s.reactive&&!S?s.js+'()':s.js},[${p.join(',')}],v=>${f('v')})`;return s.reactive&&!S?`${s.js}.set(${b})`:`${s.js}=${b}`}
act(body){return body.map(s=>(this.inTest?`$t.at=${s.s};`:'')+this.m(s)+this.st(s)).join('\n')}
block(body){return`{${this.act(body)}}`}
handler(body,param=''){return this.with({mode:'act',async:false,pre:null,lam:0},()=>{this.live();const c=this.act(body);return`${this.async?'async ':''}(${param})=>{${c}}`})}
expect(b){const q=b.x,two=q.k==='Bin'&&!['and','or','in'].includes(q.op)&&constant(q)===undefined;let c,pre='',more=''
if(two){pre=`const $x=${this.x(q.a)},$y=${this.x(q.b)};`;q.a.as='$x';q.b.as='$y';c=this.cond(q);delete q.a.as;delete q.b.as;more=',$x,$y'}else c=this.cond(q)
const f=`{${pre}return[${c}${more}]}`;return`$t.ok(${/await /.test(f)?`await(async()=>${f})()`:`()=>${f}`},${J(this.mod.src.slice(q.s,q.e))},${J([this.mod.file,b.s])});`}
waits(n){if(!n||typeof n!=='object')return false;if(Array.isArray(n))return n.some(x=>this.waits(x));if(n.k==='Background')return false
if(n.k==='Together'||n.k==='Visit'||n.fails||n.fnc?.asyncS||n.ext||n.http||n.pagem||['signup','login','logout','wait'].includes(n.std))return true
for(const k in n)if(!NOLV.has(k)&&n[k]&&typeof n[k]==='object'&&this.waits(n[k]))return true
return false}
st(b){this.at=b
switch(b.k){case'Let':case'Var':{const v=this.x(b.x),s=b.sym.js;return`${b.k==='Var'?'let':'const'} ${s}=${v};${b.orelse?`if(${s}==null)${b.orelse.skip?'continue;':this.block(b.orelse.body)}`:''}`}
case'Assign':{const mny=r(b.target.ty||{}).k==='money';if(b.op!=='='){if(r(b.target.ty).k==='list')return this.setTo(b.target,v=>`[...${v},...${this.x(b.x)}]`)+';';return this.setTo(b.target,v=>mny&&b.op==='*='?`Math.round(${v}*${this.tail(b.x)})`:`${v}${b.op[0]}${this.tail(b.x)}`)+';'}const v=this.x(b.x);return this.setTo(b.target,()=>v)+';'}
case'ExprStmt':return this.x(b.x)+';'
case'If':return`if(${this.cond(b.cond)})${this.block(b.then)}${b.els?'else'+(b.els.length===1&&b.els[0].k==='If'?' '+this.st(b.els[0]):this.block(b.els)):''}`
case'For':{const l='$l'+ ++this.hoist,i=b.idx?.sym?.js,it=b.item.sym?.js||'_';return`const ${l}=${this.x(b.list)};for(${i?`const [${i},${it}] of ${l}.entries()`:`const ${it} of ${l}`})${this.block(b.body)}${b.empty?`if(!${l}.length)${this.block(b.empty)}`:''}`}
case'While':return`while(${this.opts.guard?'$spin()&&':''}${this.cond(b.cond)})${this.block(b.body)}`
case'MatchS':{const v='$m'+ ++this.hoist,d='$d'+this.hoist;return`const ${v}=${this.x(b.x)};${d}:{${b.arms.map(a=>this.armx(a,v,()=>`${this.act(a.body)};break ${d}`)).join('')}}`}
case'Return':return b.x?`return ${this.x(b.x)};`:'return;'
case'Fail':return`throw new $Fail(${this.x(b.x)});`;case'Print':{const big=t=>['rec','row','shape','map'].includes(t.k),t=this.un(b.x.ty);return`console.log(${big(t)||(t.k==='list'&&(big(this.un(t.of))||this.un(t.of).k==='list'))?`$json(${this.text(b.x)})`:this.show(b.x)});`};case'Pause':return'debugger;'
case'Notice':return`$notice(${this.show(b.x)}${b.tone?','+J(b.tone):''});`;case'Go':return`$go(${this.x(b.x)});return;`
case'Delete':{const l=r(b.x.ty).k==='list';if(this.side==='server')return`$db.del(${this.C},${J(b.store.name)},${this.x(b.x)});`;if(this.lam)this.err(b,'Q002',{name:'delete'});this.async=true;return`await $del("${this.site('delete',b.store,[])}",${J(b.store.name)},${this.x(b.x)});`}
case'Try':{const undo=this.side==='server'&&!this.waits(b.body),k='$k'+ ++this.hoist,body=undo?`{const ${k}=$db.mark(${this.C});try${this.block(b.body)}catch($e){$db.back(${k});throw $e}finally{$db.keep(${k})}}`:this.block(b.body);return`try${body}catch($e){${b.name?.sym?`const ${b.name.sym.js}={message:$msg($e)};`:''}${this.act(b.handler)}}`}
case'Together':{const parts=b.body.map(s=>{const o=this.async;const v=this.x(s.x);return{s,v}});this.async=true;return`const [${parts.map(p=>p.s.k==='Let'?p.s.sym.js:'').join(',')}]=await Promise.all([${parts.map(p=>`(async()=>${p.v.replace(/^\{/,'({')})()`).join(',')}]);`}
case'Background':if(this.side==='server'&&!this.waits(b.body))return`$bg(async()=>$db.tx(()=>${this.with({async:false,inA:false},()=>this.block(b.body))},${this.C}));`;return`$bg(${this.with({async:true,inA:true},()=>`async()=>${this.block(b.body)}`)});`
case'Expect':return b.fails?`await $t.fails(async()=>${b.act?`{${this.st(b.act)}}`:this.x(b.x).replace(/^\{/,'({')},${b.fails===true?'null':this.x(b.fails)},${J(this.mod.src.slice((b.act||b.x).s,(b.act||b.x).e))},${J([this.mod.file,b.s])});`:this.expect(b)
case'As':return`{const $o=$c;$c=$t.as(${this.x(b.x)});try${this.block(b.body)}finally{$c=$o}}`
case'Stop':return'break;';case'Skip':return'continue;'}
throw Error('act '+b.k)}
view(body){let o=''
for(let i=0;i<body.length;i++){const b=body[i],pre=this.pre=[]
let c
if(b.k==='Let'||b.k==='Var'){const s=b.sym?.js||'_',x=this.x(b.x),rx=b.sym?.reactive,direct=pre.length===1&&x===pre[0].v+'()'
let d=pre.map(q=>q.c).join('');const gates=pre.map(q=>q.v)
if(b.sym)b.sym.lx=b.k==='Var'||!!pre.length||this.lv(b.x);if(b.k==='Var'){this.live();d+=`const ${s}=$cell(${gates.length?'null':x}${this.opts.dev||this.ck.langs?.length>1?`,${J((this.unit?.id||'')+':'+b.name)}`:''});`}else if(direct)d=d.replace(`const ${pre[0].v}=`,`const ${s}=`),gates[0]=s;else if(b.x.std==='tween'){this.live();d+=`const ${s}=$tween(()=>${this.x(b.x.args[0])}${b.x.args[1]?','+this.x(b.x.args[1]):''});`}else if(rx)d+=`const ${s}=$memo(()=>${x});`;else d+=`const ${s}=${x};`
d=this.m(b)+d
if(gates.length||b.orelse){const rest=this.view(body.slice(i+1)),init=b.k==='Var'&&gates.length?`${s}.set(${x});`:''
const inner=b.orelse?`$if(p,()=>${s}()!=null?0:1,[p=>{${rest}},p=>{${b.orelse.missing?'$missing(p);':b.orelse.go?`$away(()=>${this.x(b.orelse.go)});`:this.view(b.orelse.body)}}]);`:rest
return o+d+(gates.length?`$ready(p,[${gates.join(',')}],p=>{${init}${inner}});`:inner)}
o+=d;continue}
c=this.vs(b);const pr=pre
if(pr.length)o+=this.m(b)+pr.map(q=>q.c).join('')+`$ready(p,[${pr.map(q=>q.v).join(',')}],p=>{${c}});`;else o+=this.m(b)+c
o+='\n'}
return o}
sub(body){return this.with({pre:null},()=>this.view(body))}
dyn(n,f='x'){return(n.rx||n.remote||this.reads(n))&&constant(n)===undefined?`()=>${this[f](n)}`:this[f](n)}
reads(n){return n.k==='Call'&&n.fnc&&(n.fnc.usesMe||n.fnc.place==='server')}
single(body){return body.length===1&&body[0].k==='El'&&!TAGS[body[0].tag].meta&&!TAGS[body[0].tag].input}
vs(b){this.at=b
switch(b.k){case'El':return this.el(b)
case'If':{this.markDyn(b.cond);const arms=[],cs=[];let q=b;for(;;){cs.push(this.cond(q.cond));arms.push(`p=>{${this.sub(q.then)}}`);if(q.els?.length===1&&q.els[0].k==='If'){q=q.els[0];continue}if(q.els)arms.push(`p=>{${this.sub(q.els)}}`);break}const sel=cs.map((c,i)=>`${c}?${i}:`).join('')+(arms.length>cs.length?cs.length:-1);if(!this.isRx(b))return`$pick(p,${sel},[${arms.join(',')}]);`;for(let q=b;q;q=q.els?.length===1&&q.els[0].k==='If'?q.els[0]:null)if(this.lv(q.cond))this.live();return`$if(p,()=>${sel},[${arms.join(',')}]);`}
case'For':{const it=b.item.sym?.js||'_',ix=b.idx?.sym?.js,one=this.single(b.body),mv=one&&b.body[0].props.some(p=>p.name==='move'),of=this.un(r(b.list.ty).of||{}),key=of.k==='row'||(of.k==='rec'&&'id'in of.f)||(of.k==='shape'&&'id'in of.d.ftypes())?1:0,rx=b.list.rx||this.reads(b.list),l=this.x(b.list),lx=this.lv(b.list);if(lx)this.live();if(b.item.sym)b.item.sym.lx=lx;if(b.idx?.sym)b.idx.sym.lx=lx
return`$each(p,${rx?'()=>'+l:l},${key},${mv?'$move(':''}(p,${it}${ix?','+ix:''})=>{${this.sub(b.body)}}${mv?')':''},${b.empty?`p=>{${this.sub(b.empty)}}`:0});`}
case'MatchS':{const v='$m'+ ++this.hoist,rx=b.x.rx||this.reads(b.x),x=this.x(b.x),lx=this.lv(b.x);if(lx)this.live();for(const a of b.arms)for(const p of a.pats)for(const y of[p.bind,...(p.binds||[]).map(q=>q.sym)])if(y)y.lx=lx;const arms=b.arms.map(a=>{const ps=a.pats.map(p=>this.pat(p,`${v}()`));return{t:`(${ps.map(p=>p.c).join('||')})${a.guard?`&&(${ps.flatMap(p=>p.b).length?`(()=>{${ps.flatMap(p=>p.b).map(([q,e])=>`const ${q}=${e};`).join('')}return ${this.cond(a.guard)}})()`:this.cond(a.guard)})`:''}`,f:`p=>{${ps.flatMap(p=>p.b).map(([q,e])=>{a.pats.flatMap(z=>[...(z.binds||[]).map(y=>y.sym),z.bind]).filter(Boolean).forEach(s=>{s.reactive=true});return`const ${q}=$memo(()=>${e});`}).join('')}${this.sub(a.body)}}`}});return`const ${v}=$memo(()=>${x});$if(p,()=>${arms.map((a,i)=>`${a.t}?${i}:`).join('')}-1,[${arms.map(a=>a.f).join(',')}]);`}
case'Use$':return this.useView(b)
case'Slot':return this.unit?.layout?'$out(p);':'$slot&&$slot(p);'
case'On':if(b.name||GIVES[b.ev]==='pen'||/^(@(drag|release|scroll|seen|unseen|resize)|wheel|contextmenu)$/.test(EVENTS[b.ev]))return`${b.ev==='draw'?'$draw(p':`$ev(p,${J(EVENTS[b.ev])}`},${this.handler(b.body,b.name?.sym?.js||'')});`;return b.ev==='start'?`$mount(${this.handler(b.body)});`:b.ev==='stop'?`$clean(${this.handler(b.body)});`:`$on(p,${J(EVENTS[b.ev])},${this.handler(b.body,'event')}${b.ev==='enter'?',"Enter"':b.arg?','+this.x(b.arg):''});`
case'Watch':this.live();return`$watch(()=>${this.x(b.x)},${this.handler(b.body)});`
case'Frame':return`$frame(${this.handler(b.body,b.name?.sym?.js||'')});`
case'Tick':return`$tick(${this.x(b.dur)},${this.handler(b.body)});`}
throw Error('view '+b.k)}
isRx(b){return b.cond.rx||this.reads(b.cond)||(b.els?.length===1&&b.els[0].k==='If'&&this.isRx(b.els[0]))}
markDyn(){}
useView(b){const d=b.view;if(!d)return'';this.used.views.add(d);(this.unit.views||=new Set()).add(d)
const a=d.params.map((p,i)=>{const v=b.argv[i];if(p.var){return v?`${p.sym.js}:$bind(()=>${this.x(v)},v=>${this.setTo(v,()=>'v')})`:`${p.sym.js}:$cell(${p.init?this.x(p.init):'null'})`}const e=v||p.init;if(this.lv(e))this.live();return`${p.sym.js}:()=>${e?this.x(e):'null'}`})
const slot=b.act?`,p=>{}`:b.body.length?`,p=>{${this.sub(b.body)}}`:''
const call=`${d.sym.js}(p,{${a.join(',')}}${slot});`
if(!b.props.length&&!b.act)return call
const R=this.css.resolve(b.props,null),n='$n'+ ++this.hoist
return`{const ${n}=$el(p,"div",${J(['_c',...R.cls].join(' '))});${this.deco(n,R,b)}${b.act?`$on(${n},"click",${this.handler(b.act,'event')});`:''}{const p=${n};${call}}}`}
deco(n,R,b){let o='';for(const c of R.cond)o+=this.dynDeco(c.cond,v=>`$cl(${n},${J(c.cls)},${v});`,'cond')
for(const v of R.vars){const fm={step:'$size',dim:'$size',size:'$size',em:'$em',dur:'$ms',quote:'$quote',name:'$ident',url:'$pic',dash:'$dash'}[v.kind];o+=this.dynDeco(v.a,s=>{const w=s.startsWith('()=>');const e=w?s.slice(4):s;return`$sv(${n},"${v.n}",${w?'()=>':''}${fm?`${fm}(${e})`:e});`})}
if(R.fit)o+=this.dynDeco(R.fit,s=>{const w=s.startsWith('()=>');return`$fit(${n},${w?'()=>':''}$size(${w?s.slice(4):s}));`})
if(b.tag==='canvas'){this.live();o+=this.dynDeco(b.args[0],w=>`$canvas(${n},${w},${this.dyn(b.args[1])});`)}
if(R.exit)o+=`$exit(${n},${J(R.exit.m)},${R.exit.d});`;if(R.flags.follow){this.live();o+=`$follow(${n});`}return o}
dynDeco(e,f,k='x'){const d=this.dyn(e,k);if(d.startsWith('()=>')&&this.lv(e))this.live();return f(d)}
hasTag(b,t,seen=new Set()){const go=x=>Array.isArray(x)&&this.hasTag(x,t,seen);return b.some(n=>(n.k==='El'&&n.tag===t)||go(n.body)||go(n.then)||go(n.els)||(n.cases||[]).some(c=>go(c.body))||(n.view&&!seen.has(n.view)&&(seen.add(n.view),go(n.view.body))))}
based(u){const b=this.opts.base;return b&&u[0]==='/'&&u[1]!=='/'?b+u:u}
outer(body,seen=new Set()){return body.flatMap(b=>b.view&&!seen.has(b.view)?(seen.add(b.view),this.outer(b.view.body,seen)):[b])}
stat(b){if(b.k!=='El'||b.act||b.tag==='native')return null;const d=TAGS[b.tag];if(d.meta||d.film||d.input||b.tag==='dialog'||b.tag==='menu'||b.tag==='canvas'||b.tag==='form'||(b.tag==='link'&&(this.inNav||(this.ck.langs?.length>1))))return null
if(b.args.some(a=>constant(a)===undefined||a.k==='Lang'||['time','dur','money','flag','kind','list'].includes(this.un(a.ty||{}).k)))return null;const cap=this.inTable,tbl=b.tag==='table'&&this.parts(b.body);this.inTable=b.tag==='table'
const nav0=this.inNav;if(b.tag==='nav')this.inNav=true;const kids=b.body.map(k=>this.stat(k));this.inNav=nav0;this.inTable=cap;if(kids.some(k=>k===null))return null
if(b.props.some(p=>p.cond||p.name==='exit'||p.name==='follow'||p.args.some(a=>a&&a.k!=='Kw'&&a.k!=='Range'&&constant(a)===undefined)))return null
const n0=this.css.v;const R=this.css.resolve(b.props,d);if(R.vars.length||R.cond.length||R.fit){this.css.v=n0;return null}
const at=this.attrs(b,R),vals=[];for(const[k,a,raw]of at){const v=raw!==undefined?raw:constant(a);if(v===undefined)return null;vals.push([k,a?.iso?std.$time_iso(v):v])}
const cls=[this.base(b),...R.cls].filter(Boolean).join(' '),A=(cls?` class="${cls}"`:'')+vals.map(([k,v])=>v===true?` ${k}`:v===false||v===null?'':` ${k}="${esc(k==='href'||k==='src'||k==='poster'?this.based(std.$url(v)):v)}"`).join('')
this.ck.uses.add(b.tag)
if(b.tag==='icon')return this.icon(constant(b.args[0]),cls,vals)
if(b.tag==='markdown'&&(this.ck.langs?.length>1||this.opts.base)&&/\]\(\//.test(constant(b.args[0])))return null
if(b.tag==='markdown')return`<div${A}>${std.$markdown(constant(b.args[0]))}</div>`
const text=b.args.length&&!BARE.has(b.tag)?R.words?this.words(this.txt(b.args[0])):esc(this.txt(b.args[0])):''
if(['img','hr'].includes(d.h))return`<${d.h}${A}>`
if(b.tag==='fields')return`<fieldset${A}><legend>${text}</legend>${kids.join('')}</fieldset>`;if(cap&&b.tag==='caption')return`<caption${A}>${text}${kids.join('')}</caption>`
if(b.tag==='fold')return`<details${A}><summary>${text}</summary>${kids.join('')}</details>`;if(b.tag==='table')return`<table${A}>${kids.slice(0,tbl.a).join('')}<tbody>${kids.slice(tbl.a,tbl.z).join('')}</tbody>${kids.slice(tbl.z).join('')}</table>`
const st=R.words?` style="--n:${this.txt(b.args[0]).split(/\s+/).filter(Boolean).length}"`:'';return`<${d.h}${A}${st}>${text}${kids.join('')}</${d.h}>`}
words(t){return t.split(/\s+/).filter(Boolean).map((w,i)=>`<span class="_wd" style="--i:${i}">${esc(w)}</span>`).join(' ')}
parts(l){let a=0,z=l.length;while(a<z&&l[a].k==='El'&&['caption','thead'].includes(l[a].tag))a++;while(z>a&&l[z-1].k==='El'&&l[z-1].tag==='tfoot')z--;return{a,z}}
txt(a){const v=constant(a);return v===null?'':typeof v==='number'?std.$num(v):String(v)}
icon(name,cls,vals=[]){const p=ICONS[name]||'';return`<svg class="${cls}" viewBox="0 0 24 24"${vals.map(([k,v])=>` ${k}="${esc(v)}"`).join('')}>${p}</svg>`}
base(b){const t=b.tag,f=this.flags(b)
if(t==='button'||(t==='link'&&(f.primary||f.danger||f.quiet)))return'_b'
if(t==='icon')return'_i'+(/arrow|send|chevron|back/.test(b.args[0]?.parts?.[0]?.text||'')?' _if':'')
return{column:'_c',row:'_r',nav:'_r',grid:'_g',stack:'_k',center:'_c _x',box:'_c',card:'_c _cd',header:'_c',footer:'_c',main:'_c _m',section:'_c',aside:'_c',article:'_c',form:'_c',list:'_c',spacer:'_sp',badge:'_bg',markdown:'_md',figure:'_c',terms:'_dl',numbered:'_ol',fields:'_fs',embed:'_em',menu:'_mn'}[t]||''}
flags(b){const o={};const g=ps=>ps.forEach(p=>{if(p.look&&p.sym)g(p.sym.d.props);else o[p.name]=true});g(b.props);return o}
attrs(b,R){const o=[],t=b.tag
for(const p of R.attrs){const a=p.args[0],push=(k,e,raw)=>o.push([k,e,raw,p.cond])
switch(p.name){case'to':push('href',a);if(a.k==='Str'&&/^https?:/.test(a.parts[0]?.text||''))push('rel',null,'noopener');break
case'newtab':push('target',null,'_blank');push('rel',null,'noopener');break
case'alt':push('alt',a);break;case'decorative':if(t==='image')push('alt',null,'');else if(t!=='svg'&&t!=='icon')push('aria-hidden',null,'true');break
case'spoken':push(t==='embed'?'title':'aria-label',a);break;case'tip':push('data-tip',a);push('aria-description',a);break;case'hint':case'from':case'within':case'hidelabel':case'accept':break
case'disabled':case'required':case'autofocus':case'controls':push(p.name,null,true);break;case'autoplay':push('autoplay',null,true);push('muted',null,true);push('loop',null,true);push('playsinline',null,true);break
case'live':push('aria-live',null,'polite');break;case'ltr':case'rtl':push('dir',null,p.name);break;case'eager':break;case'turn':push('transform',{...a,wrapTurn:1});break
default:push(p.attr,a)}}
if(t==='image'){o.push(['src',b.args[0]]);if(!this.ck.film&&!R.attrs.some(p=>p.name==='eager'))o.push(['loading',null,'lazy']);o.push(['decoding',null,'async']);const s=b.args[0].k==='Str'&&this.opts.sizes?.[constant(b.args[0])];if(s)o.push(['width',null,String(s[0])],['height',null,String(s[1])])}
if(t==='video'||t==='audio'){o.push(['src',b.args[0]]);if(!R.attrs.some(p=>p.name==='autoplay'))o.push(['controls',null,true]);o.push(['preload',null,'metadata'])}
if(t==='icon'&&!R.attrs.some(p=>p.name==='spoken'))o.push(['aria-hidden',null,'true']);if(t==='svg'&&!R.attrs.some(p=>p.name==='spoken'))o.push(['aria-hidden',null,'true']);if((t==='svg'||t==='icon')&&R.attrs.some(p=>p.name==='spoken'))o.push(['role',null,'img'])
if(t==='button')o.push(['type',null,this.inForm&&!b.act?'submit':'button']);if(t==='progress'){o.push(['value',b.args[0]]);if(b.args[1])o.push(['max',b.args[1]])}
if(t==='embed')o.push(['src',b.args[0]],['loading',null,'lazy'],['referrerpolicy',null,'strict-origin-when-cross-origin'],['sandbox',null,'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation'],['allow',null,'fullscreen; picture-in-picture'])
if(t==='meter'){o.push(['value',b.args[0]]);const w=R.attrs.find(p=>p.name==='within')?.args[0];if(w?.k==='Range'){if(w.a)o.push(['min',w.a]);if(w.b)o.push(['max',w.b])}}
if(t==='canvas'&&R.attrs.some(p=>p.name==='spoken'))o.push(['role',null,'img']);if(t==='datetime')o.push(['datetime',{...b.args[0],iso:1}])
if(t==='pre'||t==='code')o.push(['dir',null,'ltr'])
return o}
fxOf(b,over){const own=['width','height','place','pin','radius','round','from','to','speed','volume','zoom','aim','mute','words'],still=['bg','pad','gap','push','items','middle','color','size','weight','font','dissolve','via','says','early'],seen=new Set()
const flat=ps=>ps.flatMap(p=>p.look?(p.sym?flat(p.sym.d.props):[]):p.group?flat(p.group):[p]),touch=ps=>flat(ps).find(p=>p.name==='backdrop'||p.name==='blend')?.name
const walk=(l,top)=>{let under=false;for(const x of l||[]){if(x.k==='El'&&x.tag==='footage'){const p=flat(x.props).find(p=>!own.includes(p.name));if(p)return`${p.name} on the footage`;if(!top)return'footage inside another part';if(under)return'something under the footage';continue}under||=!['Let','Var','Set'].includes(x.k);const h=x.props&&touch(x.props);if(h)return h;const v=x.view&&!seen.has(x.view)&&(seen.add(x.view),walk(x.view.body,false));if(v)return v;for(const q of[x.body,x.then,x.els,x.empty,...(x.arms||[]).map(a=>a.body),...(x.cases||[]).map(a=>a.body)]){const r=q&&walk(q,false);if(r)return r}}return null}
if(over)return walk(b.body,false);if(!this.ck.feet$(b.body).length)return null;const p=flat(b.props).find(p=>!still.includes(p.name));return p?`${p.name} on the scene`:walk(b.body,true)}
filmEl(b){const t=b.tag,A=b.args,R=this.css.resolve(b.props,null),F=R.film||{},v=(k,n)=>F[n]?`${k}:${n==='zoom'?`[${this.x(F.zoom[0])},${this.x(F.zoom[1]||F.zoom[0])}]`:n==='aim'?`[${this.x(F.aim[0])},${this.x(F.aim[1])}]`:this.x(F[n][0])}`:'',put=l=>`{${l.filter(Boolean).join(',')}}`,n='$n'+ ++this.hoist,words=b.words?'w:'+J(b.words):''
const at=Object.fromEntries(b.props.filter(p=>!p.look&&!p.group).map(p=>[p.name,p.args]));for(const k of['from','to'])if(at[k]&&t!=='scene'&&t!=='over')F[k]=at[k]
if(t==='voice'||t==='sound')return`$sound(${put([`kind:${J(t)}`,`s:${this.x(A[0])}`,v('at','at'),v('a','from'),v('b','to'),v('v','volume'),v('dk','duck'),words])});`
const cls=x=>J([x,...R.cls].join(' ')),end=this.deco(n,R,b),late=(k,n)=>at[n]?.[0]?`${k}:${this.x(at[n][0])}`:''
if(t==='footage')return`{const ${n}=$foot(p,${cls('_ft'+(at.place||at.pin?'':' _fu'))},${put([`s:${this.x(A[0])}`,v('a','from'),v('to','to'),v('sp','speed'),v('v','volume'),F.mute?'m:1':'',v('z','zoom'),v('c','aim'),late('o','after'),late('u','until'),words,b.painted?`k:${JSON.stringify(b.painted)}`:''])});${end}}`
if(t==='captions')return`{const ${n}=$caps(p,${cls('_cp'+(this.lit?' _cf':''))},${A[0]?this.x(A[0]):4});${end}}`
const over=t==='over',lit=over||this.ck.feet$(b.body).length>0,fx=this.fxOf(b,over),body=this.with({lit},()=>this.sub(b.body))
return`{const ${n}=$stage(p,${cls('_sc'+(over?' _ov':''))},(p,${b.clock?.sym?.js||b.clock?.js||'clock'})=>{${body}},${put([b.ms?`d:${+b.ms.toFixed(4)}`:A[0]?`d:${this.x(A[0])}`:'',v('dis','dissolve'),F.via?`dis:${this.x(F.via[1])},via:${J([F.via[0].v,F.via[2]?.v||'up'])}`:'',fx?`fx:${J(fx)}`:''])}${over?',1':''});${end}}`}
el(b){if(TAGS[b.tag].film)return this.filmEl(b)
const d=TAGS[b.tag],t=b.tag
if(d.meta){const x=this.dyn(b.args[0],'show');return`$head(${J(t)},${x});`}
const s=this.stat(b);if(s!==null)return`$html(p,${J(s)});`
if(d.input)return this.input(b)
const R=this.css.resolve(b.props,d),n='$n'+ ++this.hoist,cls=[this.base(b),...R.cls].filter(Boolean).join(' ')
if(t==='menu')return this.menu(b,R,n)
if(t==='native'){this.live();return`$native(p,${J(cls)},$el=>${this.with({mode:'expr'},()=>{const c=b.args[0],e=c.ext;if(!e)return'null';this.used.ext.add(e);return`${e.sym.js}($el,${this.args(c,e.params).map((a,i)=>{const v=c.argv[i];if(v?.k==='Lam'||(v?.ty&&r(v.ty).k==='fn'))return a;return v&&(v.k==='Id'&&v.sym?.kind==='var'&&v.sym.reactive)?`$bind(()=>${a},v=>${v.sym.js}.set(v))`:`()=>${a}`}).join(',')})`})});`}
const ic=t==='icon'&&constant(b.args[0]),dx=t==='icon'&&ic===undefined&&this.dyn(b.args[0]);let o=t==='icon'?`const ${n}=$icon(p,${ic!==undefined?J(ICONS[ic]||''):dx.startsWith('()=>')?`()=>$ICONS[${dx.slice(4)}]`:`$ICONS[${dx}]`},${J(cls)});`:t==='markdown'?`const ${n}=$md(p,${this.dyn(b.args[0])},${J(cls)});`:`const ${n}=$el(p,${J(t==='caption'&&this.inTable?'caption':d.h)}${cls||d.svg?','+J(cls):''}${d.svg?',1':''});`
if(t==='link'&&this.inNav)o+=`${n}.$nav=1;`
for(const[k,a,raw,c]of this.attrs(b,R)){if(raw!==undefined){if(c)o+=this.dynDeco(c,v=>`$at(${n},${J(k)},${v.startsWith('()=>')?`()=>${v.slice(4)}?${J(raw)}:null`:`${v}?${J(raw)}:null`});`,'cond');else o+=`$at(${n},${J(k)},${J(raw)});`}else{const ty=this.un(a.ty||{}).k,v=this.dynDeco(a,z=>z,a.iso||a.wrapTurn||['num','int','text','color','size','file'].includes(ty)?'x':'show'),w=s=>a.iso?`$time_iso(${s})`:a.wrapTurn?`\`rotate(\${${s}})\``:k==='src'&&ty==='file'?`$src(${s})`:s;o+=`$at(${n},${J(k)},${v.startsWith('()=>')?'()=>'+w(v.slice(4)):w(v)});`}}
o+=this.deco(n,R,b)
if(t==='dialog'){this.live();const a=b.args[0];o+=`$dialog(${n},()=>${this.x(a)},v=>${this.setTo(a,()=>'v')});`;if(b.args[1])o+=`{const p=${n};const h=$el(p,"h2");$tx(h,${this.dyn(b.args[1],'show')});}`}
else if(t==='fields')o+=`{const h=$el(${n},"legend");$tx(h,${this.dynDeco(b.args[0],z=>z,'show')});}`
else if(t==='fold')o+=`{const h=$el(${n},"summary");$tx(h,${this.dyn(b.args[0],'show')});}`
else if(b.args.length&&!BARE.has(t)&&t!=='icon'&&t!=='markdown'){const x=this.dyn(b.args[0],'show');if(x.startsWith('()=>')&&this.lv(b.args[0]))this.live();o+=`${R.words?'$words':'$tx'}(${n},${x});`}
if(b.act)o+=`$on(${n},"click",${this.handler(b.act,'event')});`
if(b.body.length){const f=this.inForm,nv=this.inNav;if(t==='form')this.inForm=true;if(t==='nav')this.inNav=true;const tb=this.inTable;this.inTable=t==='table';const cut=t==='table'&&this.parts(b.body),inner=cut?'':this.sub(b.body),grab=l=>l.length?`{const p=${n};${this.sub(l)}}`:'';if(cut)o+=grab(b.body.slice(0,cut.a))+`{const p=$el(${n},"tbody");${this.sub(b.body.slice(cut.a,cut.z))}}`+grab(b.body.slice(cut.z));this.inTable=tb;this.inForm=f;this.inNav=nv;o+=cut?'':`{const p=${n};${inner}}`}
if(t==='form'){this.live();o+=`$form(${n});`}
return`{${o}}`}
menu(b,R,n){const own=['_primary','_quiet','_danger','_big','_little'],on=R.cls.filter(c=>own.includes(c)),g=this.attrs(b,R).filter(([k])=>k!=='aria-label'),lab=R.attrs.find(p=>p.name==='spoken')
let o=`const ${n}=$menu(p,${this.dynDeco(b.args[0],z=>z,'show')},${J(['_mn',...R.cls.filter(c=>!own.includes(c))].join(' '))},${J(['_b',...on].join(' '))}${lab?','+this.dyn(lab.args[0],'show'):''});`
for(const[k,a,raw]of g)o+=`$at(${n},${J(k)},${raw!==undefined?J(raw):this.dynDeco(a,z=>z,'show')});`
return`{${o}${this.deco(n,R,b)}{const p=${n}.lastChild;${this.sub(b.body)}}}`}
input(b){this.live();const t=b.tag,a=b.args[0],ty=this.un(b.vt),R=this.css.resolve(b.props,TAGS[t]),g=n=>R.attrs.find(p=>p.name===n),f=t==='field'?{text:{email:'email',url:'url',password:'password'}[ty.fmt]||(a.k==='Id'&&boxOf(a.sym))||'text',num:'num',int:'int',money:'money',time:'time'}[ty.k]||'text':t
const o=[`t:${J(f)}`,`g:()=>${this.x(a)}`,`s:${this.with({mode:'act',async:false,pre:null},()=>{const c=this.setTo(a,()=>'v');return`${this.async?'async ':''}v=>{${c}}`})}`],cls=['_f',...R.cls,...(t==='check'||t==='toggle'?['_fk']:[]),...(t==='toggle'?['_ft']:[])].join(' ')
if(b.args[1])o.push(`l:${this.dyn(b.args[1],'show')}`);if(g('spoken'))o.push(`al:${this.dyn(g('spoken').args[0],'show')}`);if(g('hidelabel'))o.push('hl:1');if(a.lv==='row')o.push('lazy:1');if(this.isOpt(b.vt))o.push('opt:1');else if(g('required')||(ty.k==='text'&&ty.lo>0)||ty.fmt)o.push('req:1')
if(ty.lo!==undefined)o.push(`lo:${ty.lo}`);if(ty.hi!==undefined)o.push(`hi:${ty.hi}`);for(const p of['hint','placeholder'])if(g(p))o.push(`${p}:${this.dyn(g(p).args[0],'show')}`);for(const p of['id','name'])if(g(p))o.push(`${p}:${this.x(g(p).args[0])}`)
if(g('suggest'))o.push(`sg:()=>${this.x(g('suggest').args[0])}`);if(g('dateonly'))o.push('day:1')
if(g('rows'))o.push(`rows:${this.x(g('rows').args[0])}`);if(g('autofocus'))o.push('af:1');if(g('disabled'))o.push(`dis:${g('disabled').cond?'()=>'+this.cond(g('disabled').cond):'1'}`);if(ty.media||g('accept'))o.push(`acc:${J(g('accept')?.args[0]?.v||ty.media)}`);if(g('within')){const w=g('within').args[0];if(w.k==='Range')o.push(`lo:${this.x(w.a)}`,`hi:${this.x(w.b)}`)}
if(ty.lo===undefined&&ty.hi===undefined&&t==='slider'&&!g('within'))o.push('lo:0','hi:100');if(t==='slider'&&ty.k==='num')o.push('fine:1')
const radio=t==='pick'&&ty.k!=='file';if(t==='choice'||radio){const fr=g('from')?.args[0];if(fr){const of=this.un(r(fr.ty).of),nm=of.k==='row'||of.k==='rec'||of.k==='shape'?null:1;o.push(`o:()=>${this.x(fr)}${r(r(fr.ty).of).k==='opt'?'.filter(v=>v!=null)':''}`);if(!nm){const lab=rowLabel(of);o.push(`ol:v=>v==null?"":v.${lab}`)}else if(of.k==='kind')o.push(`ol:v=>$label(${this.kd(of.d)},v)`)}else o.push(`o:()=>${J(ty.d.cases.filter(c=>!c.fields.length).map(c=>c.name))}`,`ol:v=>$label(${this.kd(ty.d)},v)`)}
const n='$n'+ ++this.hoist;let s=`const ${n}=${radio?'$radios':'$input'}(p,{${o.join(',')}},${J(radio?cls+' _fr':cls)});`+this.deco(n,R,b)
const on=b.body.filter(q=>q.k==='On');if(b.act)s+=`$on(${n},"change",${this.handler(b.act,'event')});`;if(on.length)s+=`{const p=${n};${this.sub(on)}}`
return`{${s}}`}
fnCode(d){return this.with({mod:d.mod,mode:'act',lam:0,pre:null,async:false,trusted:d.trusted,inA:this.side==='server'&&d.asyncS,top:false,usedC:false},()=>{const S=this.side==='server',ps=d.params.map(p=>p.sym.js),body=d.expr?`return ${this.x(d.expr)};`:this.act(d.body),as=S?d.asyncS:d.asyncC||this.async
const L=this.lazy(d),needs=S&&d.needs?(L.length&&d.trusted?'const $u=$c,$t=$c.trust();$c=$t;':'')+this.gate(d,L):'';if(S&&this.usedC&&!this.needC(d))throw Error(`${d.name} uses the request without receiving it`)
return`${mark(d.mod,d)}${as?'async ':''}function ${d.sym.js}(${(S&&this.needC(d)?['$c',...ps]:ps).join(',')}){${S&&d.trusted&&!L.length?'$c=$c.trust();':''}${needs}${body}}`})}
gate(d,inits=d.params.filter(p=>p.init)){const first=asked(d.needs,inits),put=l=>{const t=this.with({trusted:false},()=>l.map(p=>`if(${p.sym.js}===undefined)${p.sym.js}=${this.x(p.init)};`).join(''));return t&&d.trusted?`$c=$u;${t}$c=$t;`:t}
return put(inits.filter(p=>first.has(p)))+(d.needs?`if(!(${this.needs(d.needs)}))$c.deny();`:'')+put(inits.filter(p=>!first.has(p)))}
kindCode(has=()=>true){return[...this.kindsUsed].filter(has).map(d=>{const p=this.with({mod:d.mod||this.mods[0],mode:'act'},()=>d.cases.map(c=>`${J(c.name)}:${c.label?'()=>'+this.x(c.label):J(std.$text_capital((c.raw||c.name).replace(/_/g,' ')))}`).join(','));return`const K$${d.sym.js}={${p}};`}).join('\n')}
flush(emit){const done=new Set(),out=[];let more=true
while(more){more=false;for(const d of this.used.fns)if(!done.has(d)){done.add(d);more=true;if(emit(d))out.push({fn:d,code:this.mine(d,()=>this.fnCode(d))})}for(const d of this.used.tops)if(!done.has(d)){done.add(d);more=true;out.push({top:d,code:this.mine(d,()=>this.topCode(d))})}}
return out}
tops(list){const code=new Map(list.filter(f=>f.top).map(f=>[f.top,f])),out=[],seen=new Set(),go=d=>{if(seen.has(d))return;seen.add(d);look(d.x);if(code.has(d))out.push(code.get(d))},look=q=>{const s=q.k==='Id'&&q.sym;if(s?.top&&(s.kind==='let'||s.kind==='var'))go(s.d);const f=q.fnc||(s?.kind==='fn'&&s.d);if(f&&!seen.has(f)){seen.add(f);for(const z of f.expr?[f.expr]:f.body)look(z);for(const p of f.params)if(p.init)look(p.init)}
const sh=q.shape||q.cast?.d;if(sh?.fields&&!seen.has(sh)){seen.add(sh);for(const p of sh.fields)if(p.init)look(p.init)}kids(q).forEach(look)};this.ck.tops.forEach(d=>code.has(d)&&go(d));return out}
needs(q){if(!needsMe(q)||isMe(q))return this.cond(q);const me=this.side==='server'?this.C+'.me':'$me()';return alts(q).map(z=>!isMe(z)&&needsMe(z)?`(${me}!=null&&(${this.cond(z)}))`:`(${this.cond(z)})`).join('||')}
topCode(d){return this.with({top:true,mod:d.mod,mode:'expr',lam:0,pre:[]},()=>{const s=d.sym,x=this.x(d.x),pre=this.pre.map(q=>q.c).join('');if(this.side==='server')return`const ${s.js}=${x};`;return pre+(d.k==='Var'?d.saved?`const ${s.js}=$saved($cell(${x},${J('app:'+d.name)}),${J(d.name)},${D$(this.desc(d.sym.type))});`:`const ${s.js}=$cell(${x},${J('app:'+d.name)});`:s.reactive?`const ${s.js}=$memo(()=>${x});`:`const ${s.js}=${x};`)})}
sized(body){const els=body.filter(b=>!TAGS[b.tag]?.meta&&!['Var','Let','On','Tick','Frame','Watch','Fn'].includes(b.k)),has=n=>els[0].props?.some(p=>p.name===n);return els.length===1&&els[0].k==='El'&&has('hcenter')&&has('pad')}
client(){this.side='client';const ck=this.ck,pages=[],views=[]
const unit=(d,f)=>{const u={id:d.k+(d.name||d.pat||''),layout:d.k==='Layout'};d.unit=u;return this.mine(d,()=>this.with({mod:d.mod,unit:u,mode:'view',pre:null,lam:0},f))}
const lay=ck.layout&&!ck.film?unit(ck.layout,()=>this.view(ck.layout.body)):null
if(ck.film){const d=ck.film,s=d.set,[w,h]=s.size?.v||[1080,1920];d.pat='/';d.path=['/'];unit(d,()=>{this.live();const at=d.params.map(p=>`const ${p.sym.js}=${this.opts.set&&Object.hasOwn(this.opts.set,p.name)?J(this.opts.set[p.name]):p.init?this.x(p.init):'null'};`).join('');pages.push({d,code:`{path:"/",re:/^\\/?$/,w:["div","_fl"],run(p,$a){${at}$film(p,{name:${J(d.name)},w:${w},h:${h},fps:${s.fps?.v||30}${s.loudness?`,loud:${s.loudness.v}`:''},defs:"@@PAINT@@"});${this.view([...d.body.filter(b=>b.tag!=='over'),...d.body.filter(b=>b.tag==='over')])}}}`})})}
for(const d of ck.film?[]:ck.pages)unit(d,()=>{const ps=d.path.filter(p=>typeof p==='object'),full=this.outer(d.body).some(b=>b.k==='El'&&['main','section','header','footer','nav','stack','aside'].includes(b.tag))||this.hasTag(d.body,'main')||this.sized(this.outer(d.body))
const inner=this.hasTag(d.body,'main')||(!d.bare&&ck.layout&&this.hasTag(ck.layout.body,'main')),w=[inner?'div':'main',full?'_w':'_c _p'];if(!full)ck.uses.add('page$');const body=this.view(d.body)
const at=ps.length?`({${ps.map(p=>`${p.name}:${p.sym.js}`).join(',')}})`:'()',guard=d.needs?`needs:${at}=>${this.needs(d.needs)},${d.redirect?`to:${at}=>${this.x(d.redirect)},`:''}`:''
pages.push({d,code:`{path:${J(d.pat)},re:${where(d.path)},${ps.length?`ps:[${ps.map(p=>`[${J(p.name)},${D$(this.desc(p.ty))}]`).join(',')}],`:''}${guard}${d.bare?'bare:1,':''}w:${J(w)},run(p,$a){${ps.map(p=>`const ${p.sym.js}=$a.${p.name};`).join('')}${body}}}`})})
const seen=new Set();let more=true
while(more){more=false;for(const d of[...this.used.views])if(!seen.has(d)){seen.add(d);more=true;views.push({view:d,code:unit(d,()=>`${mark(d.mod,d)}function ${d.sym.js}(p,{${d.params.map(p=>p.sym.js).join(',')}},$slot){${this.view(d.body)}}`)})}}
const fns=this.flush(d=>d.place!=='server'),tops=this.tops(fns)
this.cext=new Set(this.used.ext)
const liveOf=u=>{const s=new Set();const w=q=>{if(!q||s.has(q))return false;s.add(q);return q.live||[...(q.views||[])].some(v=>w(v.unit))};return w(u)}
const layLive=lay!==null&&liveOf(ck.layout.unit);this.pageInfo=pages.map(p=>({d:p.d,path:p.d.pat,live:liveOf(p.d.unit)||(layLive&&!p.d.bare)||!!p.d.needs}));this.pageInfo.forEach((q,i)=>{if(!q.live)pages[i].code='{live:0,'+pages[i].code.slice(1)});const rank=p=>p.d.path.map(q=>typeof q==='string'?'0':'1').join('')+String(1e6-p.d.pat.length);pages.sort((a,b)=>a.d.path.filter(q=>typeof q==='object').length-b.d.path.filter(q=>typeof q==='object').length||(rank(a)<rank(b)?-1:1))
const write=(pages,lay,has)=>{const xs=[...this.cext].filter(has).map(e=>e.sym.js),t=(l,k)=>l.filter(q=>q[k]&&has(q[k])).map(q=>q.code).join('\n');return`${xs.length?`const {${xs.join(',')}}=E.ext||{};\n`:''}${this.kindCode(has)}\n${t(tops,'top')}\n${t(fns,'fn')}\n${t(views,'view')}\nreturn{pages:[${pages.map(p=>p.code).join(',\n')}]${lay!==null?`,layout(p,$out){${lay}}`:''}${ck.theme.some(i=>i.type==='travel')?',travel:1':''}};`}
this.visitor=null;const open=ck.strict?pages.filter(p=>!(p.d.needs&&signed(p.d.needs))):pages
if(open.length<pages.length){const l=lay!==null&&open.some(p=>!p.d.bare),has=new Set(),go=d=>{if(has.has(d))return;has.add(d);for(const q of this.own.get(d)||[])go(q)};open.forEach(p=>go(p.d));if(l)go(ck.layout);this.visitor={code:write(open,l?lay:null,d=>has.has(d)),ext:[...this.cext].filter(d=>has.has(d)),layout:l,live:this.pageInfo.some(q=>q.live&&open.some(p=>p.d===q.d))}}
return write(pages,lay,()=>true)}
server(){const ck=this.ck;this.side='server';this.used=this.srv.used;this.kindsUsed=this.srv.kindsUsed
const S=(d,f)=>this.with({mod:d.mod,mode:'act',lam:0,pre:null,pmap:null,async:false,trusted:true,inA:!!d.waits||d.k==='Test'||d.k==='Page'},f)
const stores=ck.stores.map(st=>S(st,()=>{const rule=q=>q.all!==null&&q.all!==undefined?`{all:${q.all}}`:alts(q.cond).map(z=>`{${!isMe(z)&&needsMe(z)?'me:1,':''}f:($c)=>({${this.small(()=>this.pred(z)).join(',')}})}`).join(',')
const by=v=>{const a=st.rules.filter(x=>x.verbs.includes(v));return`${v}:[${a.filter(x=>!x.only.length).map(rule).join(',')}]`}
const fr={};for(const q of st.rules)for(const f of q.only)for(const v of q.verbs)((fr[v]||={})[f]||=[]).push(rule(q))
return`${st.name}:{f:{${st.fields.map(f=>`${f.name}:{d:${D$(this.desc(f.ty))}${f.init?`,init:($c)=>${this.x(f.init)}`:''}${f.mods.unique?',u:1':''}${f.mods.index?',ix:1':''}${holds(f.ty)?',sec:1':''}}`).join(',')}},r:{${['read','create','change','delete'].map(by).join(',')}},fr:{${Object.entries(fr).map(([v,m])=>`${v}:{${Object.entries(m).map(([f,l])=>`${f}:[${l.join(',')}]`).join(',')}}`).join(',')}}${st.login?`,login:${J(st.login.field)},pw:${J(st.fields.find(f=>r(f.ty).of?.fmt==='password')?.name)}`:''}${st.built?',built:1':''}}`}))
const wired=ck.fns.filter(d=>d.wire&&d.place==='server');wired.forEach(d=>this.useFn(d))
const apis=ck.apis.map(d=>S(d,()=>{const ps=d.path.filter(p=>typeof p==='object');this.trusted=false;return`{method:${J(d.method)},path:${J(d.path.map(p=>typeof p==='object'?'{'+p.name+'}':p).join(''))},re:${where(d.path)},ps:[${ps.map(p=>D$(this.desc(p.ty))).join(',')}],bs:[${d.params.map(p=>`[${J(p.name)},${D$(this.desc(p.ty))},${p.init?1:0}]`).join(',')}],out:${D$(d.ctx.ret?this.with({full:true},()=>this.desc(d.ctx.ret,true)):['json'])},${d.waits?'async ':''}run($c${[...ps,...d.params].map(p=>','+p.sym.js).join('')}){${this.gate(d)}${this.act(d.body)}}}`}))
const jobs=ck.jobs.map(d=>S(d,()=>`{every:${this.x(d.dur)},${d.waits?'async ':''}run($c){${this.act(d.body)}}}`))
const seed=ck.seed?S(ck.seed,()=>{const b=this.act(ck.seed.body);return`${ck.seed.waits?'async ':''}($c)=>{${b}}`}):''
const tests=this.opts.tests?ck.tests.map(d=>S(d,()=>this.with({trusted:false,inTest:true},()=>`{name:${J(d.name)},file:${J(d.mod.file)},async run($c,$t){${this.act(d.body)}}}`))):[]
const each=ck.pages.filter(p=>p.each).map(p=>S(p,()=>`${J(p.pat)}:async($c)=>${this.x(p.each)}`))
const fns=this.flush(d=>d.place!=='client'),tops=this.tops(fns)
const qs=this.queries.map(q=>`${q.id}:{a:[${q.descs.map(D$).join(',')}],k:${J(q.kind)},s:${J(q.stores)},p:${J(q.proj)},f:($c,$p)=>(${q.code})}`)
const acts=wired.map(d=>`${d.sym.js}:{a:[${d.pt.map(t=>D$(this.desc(t))).join(',')}],o:${D$(this.desc(d.rt,true))},${d.writes?'w:1,':''}f:${d.sym.js}}`)
const muts=this.muts.map(m=>`${m.id}:${J({v:m.v,st:m.st,f:m.fields,p:m.proj})}`)
const xs=[...this.used.ext].map(e=>e.sym.js);this.sext=new Set(this.used.ext);return`${xs.length?`const {${xs.join(',')}}=$rt.ext;\n`:''}${this.kindCode()}\n${tops.map(q=>q.code).join('\n')}\n${fns.filter(f=>f.fn).map(f=>f.code).join('\n')}\nreturn{stores:{${stores.join(',\n')}},queries:{${qs.join(',\n')}},actions:{${acts.join(',\n')}},muts:{${muts.join(',\n')}},apis:[${apis.join(',\n')}],jobs:[${jobs.join(',\n')}],${seed?`seed:${seed},`:''}tests:[${tests.join(',\n')}],each:{${each.join(',')}},signup:${J([...(this.signF||[])])},auth:${J([...(this.auths||[])].sort())},secrets:${J((ck.secrets||[]).map(s=>[s.name,s.env]))}${ck.user?`,user:${J(ck.user.name)},me:${J(this.proj({st:ck.user,o:ck.meO}))}`:''}${ck.audit?`,audit:${J({skip:ck.audit.skip.map(q=>q.store+(q.field?'.'+q.field:'')),show:ck.audit.show.map(q=>q.store+'.'+q.field)})}`:''}};`}}
return{finish,isRem,METHODS,Gen}})();$m[22]=(()=>{const KW=new Set('return typeof case in of delete void throw else do instanceof new await yield'.split(' '))
function tokens(src){const out=[],st=[];let i=0,prev=null
const push=(t,v)=>{out.push([t,v]);if(t!=='n'&&t!=='m')prev=[t,v]}
const tpl=()=>{let s=src[i-1]==='`'?'`':'}';while(i<src.length){const c=src[i];if(c==='\\'){s+=c+src[i+1];i+=2;continue}if(c==='`'){i++;push('`',s+'`');return}if(c==='$'&&src[i+1]==='{'){i+=2;push('`',s+'${');st.push('t');return}s+=c;i++}}
while(i<src.length){const c=src[i]
if(c==='\u0002'){const e=src.indexOf('\u0003',i);push('m',src.slice(i,e+1));i=e+1;continue}
if(c==='\n'){push('n','\n');i++;continue}if(c===' '||c==='\t'||c==='\r'){i++;continue}
if(c==='/'&&src[i+1]==='/'){while(i<src.length&&src[i]!=='\n')i++;continue}if(c==='/'&&src[i+1]==='*'){i=src.indexOf('*/',i)+2;continue}
if(c==='"'||c==="'"){let j=i+1;while(src[j]!==c)j+=src[j]==='\\'?2:1;push('s',src.slice(i,j+1));i=j+1;continue}
if(c==='`'){i++;tpl();continue}
if(/[\p{L}\p{M}_$]/u.test(c)){let j=i+1;while(j<src.length&&/[\p{L}\p{M}\p{N}_$\u200c\u200d]/u.test(src[j]))j++;push('i',src.slice(i,j));i=j;continue}
if(/\d/.test(c)||(c==='.'&&/\d/.test(src[i+1]))){const m=/^(0x[\da-f]+|[\d.]+(e[+-]?\d+)?)n?/i.exec(src.slice(i,i+40));push('d',m[0]);i+=m[0].length;continue}
if(c==='/'&&(!prev||(prev[0]==='p'&&!/^[)\]}]$/.test(prev[1]))||(prev[0]==='i'&&KW.has(prev[1]))||(prev[0]==='`'&&prev[1].endsWith('${')))){let j=i+1,k=0;while(src[j]!=='/'||k){if(src[j]==='\\')j++;else if(src[j]==='[')k=1;else if(src[j]===']')k=0;j++}j++;while(/[a-z]/.test(src[j]))j++;push('r',src.slice(i,j));i=j;continue}
if(c==='{')st.push('b');if(c==='}'){if(st.pop()==='t'){i++;tpl();continue}}
const m=/^(>>>=|\.\.\.|===|!==|\*\*=|<<=|>>=|>>>|&&=|\|\|=|\?\?=|=>|==|!=|<=|>=|&&|\|\||\?\?|\?\.(?!\d)|\+\+|--|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|\*\*|[^])/.exec(src.slice(i,i+4));push('p',m[0]);i+=m[0].length}
return out}
const word=t=>t[0]==='i'||t[0]==='d'
function minify(src,rename){const T=tokens(src);let map=null
if(rename){const all=new Set(),cnt=new Map();T.forEach((t,i)=>{if(t[0]!=='i')return;all.add(t[1]);if(rename.has(t[1]))cnt.set(t[1],(cnt.get(t[1])||0)+1)})
map=new Map();let n=0;const C='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',bad=new Set('do if in of as is no'.split(' '))
for(const[k]of[...cnt].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))){let s;do{let q=n++;s=C[q%52];q=Math.floor(q/52);while(q){q--;s+=C[q%52];q=Math.floor(q/52)}}while(all.has(s)||bad.has(s));map.set(k,s)}}
const o=[];let p=null,nl=false,marks=''
for(let i=0;i<T.length;i++){let t=T[i];if(t[0]==='m'){marks=t[1];continue}if(t[0]==='n'){nl=true;continue}
let v=t[1]
if(map&&t[0]==='i'&&map.has(v)&&!(p&&p[0]==='p'&&(p[1]==='.'||p[1]==='?.'))){let j=i+1;while(T[j]&&(T[j][0]==='n'||T[j][0]==='m'))j++;const nx=T[j],short=p&&p[0]==='p'&&(p[1]==='{'||p[1]===',')&&nx&&nx[0]==='p'&&(nx[1]==='}'||nx[1]===',')&&T.obj?.has(i);v=short?`${v}:${map.get(v)}`:map.get(v)}
if(p){const pe=!(p[0]==='p'&&!/^(\)|\]|\}|\+\+|--)$/.test(p[1]))&&!(p[0]==='`'&&p[1].endsWith('${'))&&!(p[0]==='i'&&KW.has(p[1])&&p[1]!=='return'),ns=t[0]!=='p'?!(t[0]==='`'&&v[0]==='}'):/^(\{|!|~|\+\+|--)$/.test(v)
if(nl&&pe&&ns&&!(p[1]==='}'&&t[0]==='i'&&/^(catch|finally)$/.test(v)))o.push('\n');else if((word(p)||(p[0]==='r'))&&word(t))o.push(' ');else if((p[1]==='+'&&v[0]==='+')||(p[1]==='-'&&v[0]==='-'))o.push(' ')
else if(p[0]==='p'&&p[1]===';'&&v==='}')o.push(o.pop().slice(0,-1))}
o.push(marks+v);marks='';nl=false;p=t}
return o.join('')}
function chunks(text){const out=[];let cur=null
for(const l of text.replace(/\r/g,'').split('\n')){if(/^(import |export \{|\/\/)/.test(l)){if(cur&&/^export \{|^import /.test(l))cur=null;continue}
if(/^[^\s}\])/]/.test(l)){cur={text:''};out.push(cur)}if(!cur||!l)continue;cur.text+=l.replace(/^export (?=(async |function|const|let|class))/,'')+'\n'}
for(const c of out){const m=/^(?:async )?(?:function\*?|class|const|let) ([\w$]+)/.exec(c.text);c.names=m?[m[1]]:[];if(/^(let|const) /.test(c.text)){let d=0;const T=tokens(c.text);T.forEach((t,i)=>{if(t[0]==='p'){if(/^[([{]$/.test(t[1]))d++;if(/^[)\]}]$/.test(t[1]))d--;if(t[1]===','&&d===0&&T[i+1]?.[0]==='i')c.names.push(T[i+1][1])}})}
c.refs=new Set(tokens(c.text).filter(t=>t[0]==='i').map(t=>t[1]));if(!m)c.on=[...c.refs].find(x=>x[0]==='$')}
return out}
function shake(files,roots){const all=files.flatMap(chunks),by=new Map();for(const c of all)for(const n of c.names)by.set(n,c)
const keep=new Set(),go=n=>{const c=by.get(n);if(!c||keep.has(c))return;keep.add(c);c.refs.forEach(go);for(const e of all)if(e.on&&c.names.includes(e.on)&&!keep.has(e)){keep.add(e);e.refs.forEach(go)}}
for(const t of tokens(roots))if(t[0]==='i')go(t[1])
const k=all.filter(c=>keep.has(c));return{text:k.map(c=>c.text).join(''),names:new Set(k.flatMap(c=>c.names)),all:new Set(by.keys())}}
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36).padStart(11,'0')}
const localNames=t=>new Set([...t.matchAll(/(?:const|let) (\$[a-z]+\d+)\b/g)].map(m=>m[1]))
return{tokens,minify,chunks,shake,hash,localNames}})();$m[2]=(()=>{const{parse}=$m[4]
const{Diag}=$m[9]
const{Checker}=$m[11]
const{resetIds}=$m[16]
function load(entry,host){const mods=[],seen=new Map()
const go=file=>{if(seen.has(file))return seen.get(file)
const src=host.read(file).replace(/^\uFEFF/,''),m={file,src,diag:new Diag(file,src)};seen.set(file,m)
m.ast=parse(src,m.diag)
for(const d of m.ast.decls)if(d.k==='Use'||d.k==='UseJs'){const spec=d.from.parts?.map(p=>p.text??'').join('')??'',to=host.resolve(spec,file,d.k==='UseJs')
if(!to)m.diag.err([d.from.s,d.from.e],'M001',{path:spec});else if(d.k==='Use')d.target=go(to);else d.js=to}
mods.push(m);return m}
go(entry);return mods}
const broke=(e,at,ck,mods)=>{const deep=e instanceof RangeError&&/call stack/i.test(e.message);(at.diag||at.mod?.diag||mods.at(-1).diag).err([at.at?.s??0,at.at?.e??0],deep?'P045':'X003',{why:e.message});ck.broke=e}
function analyze(entry,host,opts={}){resetIds();const mods=load(entry,host),ck=new Checker(mods,{...opts,host});try{ck.run()}catch(e){broke(e,ck,ck,mods)}
return{mods,ck,diags:mods.flatMap(m=>m.diag.list)}}
const single=(src,file='main.hariri',files={})=>({read:f=>f===file?src:files[f],resolve:(p)=>{const q=p.replace(/^\.\//,'');return files[q]!==undefined?q:files[q+'.hariri']!==undefined?q+'.hariri':null}})
const std=$m[3]
const{runExamples}=$m[15]
const{Gen}=$m[19]
const{finish}=$m[17]
const{shake,minify,hash,localNames}=$m[22]
const{ICONS}=$m[21]
const{allow}=$m[14]
const strOf=s=>s&&(s.k==='Lang'?Object.fromEntries(Object.entries(s.langs).map(([l,x])=>[l,strOf(x)])):typeof s==='string'?s:s.parts?.map(p=>p.text??'').join(''))
const digits=c=>{try{return 10**new Intl.NumberFormat('en',{style:'currency',currency:c}).resolvedOptions().maximumFractionDigits}catch{return 100}}
function verify(entry,host,opts={}){std.$env.f=100;const a=analyze(entry,host,{icons:Object.keys(ICONS),...opts}),{ck,mods}=a,app=ck.app?.props||{},cur=app.currency||'USD',o={ck,mods,app,cur},end=()=>{o.diags=mods.flatMap(m=>m.diag.list);o.ok=!o.diags.some(d=>d.sev==='error');return o.ok}
std.$env.f=digits(cur);if(!end())return o;runExamples(ck);if(!end())return o
o.g=new Gen(ck,mods,opts);try{o.capp=o.g.client();o.sapp=ck.film?'':o.g.server()}catch(e){broke(e,o.g,ck,mods)}end();return o}
function compileFilm(entry,host,runtime,opts={}){const v=verify(entry,host,opts),{ck,mods,cur,g}=v;if(!v.ok||!ck.film)return{ok:false,diags:v.diags,ck,mods}
const set=`$env.cur=${JSON.stringify(cur)};$env.f=${std.$env.f};\n`,icons=`const $ICONS = ${JSON.stringify(ICONS)}\n`,C=[runtime.std,runtime.core,icons,runtime.client,runtime.film],css=g.css.finish(v.capp)+'\n',capp=v.capp.replace('"@@PAINT@@"',()=>JSON.stringify(g.css.paintSvg())),t=capp.replace(/\u0002\d+:\d+\u0003/g,'')
const ssr=finish(`"use strict";\n${shake(C,'$start $env $film '+t).text}${set}const $a=$start((()=>{${capp}})());return $a;`,mods,'film.js'),br=finish(`const E=$host();\n${shake([...C,runtime.browser],'$host $boot $env $film '+t).text}${set}$boot((()=>{${capp}})());`,mods,'app.js')
const langs=ck.langs||[],lang=ck.film.set.language?.v||langs[0]||v.app.lang||'en'
return{ok:true,diags:v.diags,ck,mods,css,ssr:ssr.code,ssrMap:ssr.map,browser:br.code,map:br.map,lang,langs:[lang,...langs.filter(l=>l!==lang)],currency:cur,film:ck.film.name}}
function compile(entry,host,runtime,opts={}){const v=verify(entry,host,opts),{ck,mods,app,cur,g,capp,sapp}=v;if(!v.ok)return{ok:false,diags:v.diags,ck,mods}
const set=`$env.cur=${JSON.stringify(cur)};$env.f=${std.$env.f};\n`,icons=`const $ICONS = ${JSON.stringify(ICONS)}\n`,bare=t=>t.replace(/\u0002\d+:\d+\u0003/g,'')
const base=[runtime.std,runtime.core,icons],C=[...base,runtime.client],css=g.css.finish(capp+(/\$notice|\$on\(|\$mut|\$call/.test(capp)?'$notice':''))+'\n',langs=ck.langs||[]
const ssr=shake(C,'$start $env '+bare(capp)),ssrText=`"use strict";\n${ssr.text}${set}const $a=$start((()=>{${capp}})());return $a;`
let browser=null,map=null;const live=g.pageInfo.some(p=>p.live)
const front=(capp,ext)=>{const b=shake([...C,runtime.browser],'$host $boot $env '+bare(capp)),froms=[...new Set(ext.map(e=>e.from.js))],imps=froms.map((f,i)=>`import * as $x${i} from "hariri-ext:${f}";\n`).join('')
const text=`const E=$host();E.ext={${ext.map(e=>`${e.sym.js}:$x${froms.indexOf(e.from.js)}.${e.name}`).join(',')}};\n${b.text}${set}$boot((()=>{${capp}})());`
const names=new Set([...b.names,...localNames(bare(capp))]),f=finish(opts.dev?text:minify(text,names),mods,'app.js');if(imps)f.map.mappings=';'.repeat(froms.length)+f.map.mappings;return{browser:imps+f.code,map:f.map,from:froms}}
if(live)({browser,map}=front(capp,[...g.cext]));const V=live&&g.visitor,visitor=V&&{layout:V.layout,...(V.live?front(V.code,V.ext):{browser:null,from:[]})}
const sv=shake(base,bare(sapp)+' $env $money_format $label $Fail'),srv=finish(`"use strict";const {$db,$b,$as,$bg,$plain,$js,$hush,$open,$spread}=$rt;\n${sv.text}${set}$env.lang=$rt.lang;$env.now=null;\nconst $prog=(()=>{${sapp}})();$prog.$fmt=$money_format;return $prog;`,mods,'server.js'),cl=finish(ssrText,mods,'ssr.js')
return{ok:true,diags:v.diags,ck,mods,css,code:{client:capp,server:sapp},browser,map,visitor,ssr:cl.code,ssrMap:cl.map,server:srv.code,serverMap:srv.map,live,gen:g,pages:g.pageInfo.map(p=>({path:p.path,live:p.live,params:p.d.path.some(x=>typeof x==='object'),each:!!p.d.each,needs:!!p.d.needs})),externs:{client:[...new Set([...g.cext].map(e=>e.from.js))],server:[...new Set([...g.sext,...[...g.cext].filter(e=>e.side!=='client')].map(e=>e.from.js))],names:ck.externs.map(e=>({name:e.name,js:e.sym.js,from:e.from.js,side:e.side}))},secrets:(ck.secrets||[]).map(d=>[d.name,strOf(d.env)||d.name]),needsServer:!!(ck.stores.length||g.queries.length||ck.fns.some(f=>f.wire&&f.place==='server')||ck.apis.length||ck.jobs.length||ck.user||ck.strict),meta:{...(ck.strict?{strict:allow(ck)}:{}),...(ck.takesFiles?{files:1}:{}),...(ck.frames?{frames:[...ck.frames].sort()}:{}),langs,lang:langs[0]||app.lang||'en',currency:cur,title:strOf(ck.app?.name)||strOf(app.title)||'Hariri',description:strOf(app.description)||'',icon:strOf(app.icon)||'',url:(strOf(app.url)||'').replace(/\/$/,''),image:strOf(app.image)||''}}}
return{render:$m[9].render,message:$m[9].message,lineCol:$m[9].lineCol,hash,ICONS,load,analyze,single,verify,compileFilm,compile}})();$m[23]=(()=>{const{lex}=$m[6]
const{AR,AR_REV}=$m[7]
const{Parser}=$m[4]
const{METHODS,FNS,HTTP}=$m[16]
const{COLORS}=$m[8]
const{MOTION}=$m[20]
const TIGHT=new Set(['.','?.','..','...']),BIN=new Set(['=','==','!=','<=','>=','+=','-=','*=','->','=>','??','|>','+','*','/','|','&'])
const flat=t=>JSON.stringify(t.filter(x=>x.t!=='eof').map(x=>[x.t==='in'||x.t==='de'?x.t:x.t+':'+(typeof x.v==='object'&&x.v?JSON.stringify(x.v,(k,v)=>k==='s'||k==='e'||k==='sb'?undefined:v):x.kw||x.v)+(x.u||'')+(x.lang||'')]))
const STD=new Set([...Object.values(METHODS).flatMap(Object.keys),...Object.keys(HTTP),...Object.keys(FNS),...COLORS,...Object.keys(MOTION),...'radius font mono http signup me it now today lang dark route request all label status ok click fill check pick press submit go sees count path'.split(' ')])
function chosen(src){const T=lex(src,{err(){},warn(){}});try{new Parser(T,{errs:0,err(){this.errs++},warn(){}},src).program()}catch{}
const D=new Set(T.filter(t=>t.nm===1).map(t=>t.v));return new Set(T.filter(t=>t.nm===1||(t.nm===2&&(D.has(t.v)||!STD.has(t.kw||t.v)))).map(t=>t.s))}
function format(src,{keywords}={}){src=src.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const bad={errs:0,err(){this.errs++},warn(){}};let T;try{T=lex(src,bad)}catch(e){if(e instanceof RangeError)return null;throw e}if(bad.errs)return null
const lineOf=(()=>{const a=[0];for(let i=0;i<src.length;i++)if(src[i]==='\n')a.push(i+1);return p=>{let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi+1)>>1;a[m]<=p?lo=m:hi=m-1}return lo}})()
const mine=keywords?chosen(src):null,raw=t=>{if(t.t==='id'&&keywords&&!mine.has(t.s))return keywords==='ar'?AR_REV[t.kw||t.v]||t.raw||t.v:t.kw||t.v;if(t.t==='color')return t.v;return src.slice(t.s,t.e)}
const items=[...T.filter(t=>!['eof','nl'].includes(t.t)),...T.comments.map(c=>({...c,t:'comment'}))].sort((a,b)=>a.s-b.s||(a.t==='comment'?1:b.t==='comment'?-1:0))
const out=[],stack=[0];let line=-1,cur=null,prev=null,depth=0,end=0,un=false
const open=(lv,text)=>{cur={lv,text};out.push(cur)}
for(let i=0;i<items.length;i++){const t=items[i]
if(t.t==='in'){stack.push(t.v);continue}if(t.t==='de'){stack.pop();continue}
const ln=lineOf(t.s)
if(ln!==line){if(line>=0&&ln-end>1)out.push(null)
let lv
if(t.t==='comment'){lv=stack.filter(c=>c<=t.col).length-1;if(t.col>stack.at(-1)){const nx=items.slice(i+1).find(x=>x.t!=='comment');lv=nx?.t==='in'?stack.length:stack.length-1}if(depth)lv=stack.length}else{const cont=src[t.s]==='|'||/~\s*$/.test(src.slice(src.lastIndexOf('\n',t.s-1)+1,t.s));lv=stack.length-1+(depth?(/^[)\]}]$/.test(t.v)&&t.t==='op'?depth-1:depth):cont?1:0);if(cont&&src[t.s]!=='|'){open(lv,'~ '+raw(t));line=ln;end=lineOf(t.e);if(t.t==='op'&&'([{'.includes(t.v))depth++;prev=t;continue}}
open(lv,t.t==='comment'?cmt(t.text):raw(t));line=ln;un=t.t==='op'&&t.v==='-'}else if(t.t==='comment')cur.text+='  '+cmt(t.text)
else{const g=gap(prev,t,items[i+1]);cur.text+=(g?' ':'')+raw(t)}
end=lineOf(Math.max(t.s,t.e-1));line=end;if(t.t==='op'){if('([{'.includes(t.v))depth++;else if(')]}'.includes(t.v))depth=Math.max(0,depth-1)}if(t.t!=='comment')prev=t}
function cmt(s){return s.replace(/^(-{2,3})(?=[^\s-])/,'$1 ')}
function gap(p,t,n){if(!p)return false;const P=p.t==='op'?p.v:null,V=t.t==='op'?t.v:null,unary=un;un=false
if(P==='-'&&unary)return false
if(V==='-'){const val=!P||')]}'.includes(P);if(!val){un=true;return!(P&&'([{'.includes(P))&&!TIGHT.has(P)}if(t.sb&&n&&!n.sb){un=true;return true}return true}
if(P==='-')return true
if(P==='..'&&t.t==='op'&&BIN.has(V))return true;if(P==='..'&&t.t==='id'&&t.sb)return true;if(P&&TIGHT.has(P))return false;if(V&&TIGHT.has(V))return V==='...'?!(P&&'([{'.includes(P)):V==='..'?t.sb&&!P&&p.t==='id'&&!(n&&!n.sb):t.sb&&V==='.'&&n&&!n.sb
if(P&&'([{'.includes(P))return false;if(V&&')]}'.includes(V))return false
if(V===','||V===':')return false;if(P===','||P===':')return true
if(V==='?')return false;if(V==='<'||V==='>'||P==='<'||P==='>'){const q=V==='<'||V==='>'?t.sb||(n&&n.sb&&V==='<'):t.sb;return!!q}
if(V&&BIN.has(V))return true;if(P&&BIN.has(P))return true
if(V==='('||V==='[')return t.sb;if(V==='{')return true
return true}
while(out.length&&!out.at(-1))out.pop();while(out.length&&!out[0])out.shift()
const text=out.map(l=>l?'  '.repeat(Math.max(0,l.lv))+l.text.trimEnd():'').join('\n')+'\n'
const A=flat(T),B=flat(lex(text,bad));return A===B&&!bad.errs?text:null}
return{AR,format}})();$m[25]=(()=>{const TAG_DOC={scene:['One shot of a film, and how long it stays: scene 3s','لقطة وحدة من الفيلم ومدتها: scene 3s'],over:['Stays on top of every scene, from the start of the film to its end','يبقى فوق كل المشاهد من أول الفيلم لآخره'],footage:['A video you filmed, inside a scene. Its colours are never touched: footage "talk.mp4" from 1s to 4s','فيديو صورته، داخل مشهد. ألوانه ما تنلمس: footage "talk.mp4" from 1s to 4s'],captions:['The words of the footage as they are said, this many at a time','كلام اللقطة وقت ما ينقال، بهذا العدد من الكلمات كل مرة'],voice:['A voice recording under the scenes','تسجيل صوتي تحت المشاهد'],sound:['A short sound effect: sound "tick.wav" at 500ms','مؤثر صوتي قصير: sound "tick.wav" at 500ms'],column:['Children under each other, with even space','العناصر تحت بعض بمسافات متساوية'],row:['Children side by side. They wrap when there is no room','العناصر جنب بعض، وتنزل لسطر جديد إذا ضاق المكان'],grid:['Children in columns. Use min 16rem to fit as many as there is room for','العناصر في أعمدة. min 16rem تعطيك أكبر عدد يكفيه المكان'],stack:['Children on top of each other','العناصر فوق بعضها في نفس المكان'],center:['Children in the middle','العناصر في الوسط'],box:['A plain box','صندوق عادي'],card:['A box with a background, a border and padding','صندوق له خلفية وإطار وحشوة'],spacer:['Takes the free room between its neighbours','يأخذ المساحة الفاضية بين اللي حوله'],header:['Top of the page','رأس الصفحة'],footer:['Bottom of the page','أسفل الصفحة'],main:['The main content','المحتوى الأساسي'],nav:['A group of links','مجموعة روابط'],section:['A band of the page','قسم من الصفحة'],aside:['Side content','محتوى جانبي'],article:['One complete piece, such as a post','قطعة كاملة مثل مقال'],h1:['The title of the page','عنوان الصفحة الرئيسي'],h2:['A section heading','عنوان قسم'],h3:['A smaller heading','عنوان أصغر'],h4:['The smallest heading','أصغر عنوان'],text:['A paragraph','فقرة نص'],span:['A few words inside a line','كلمات داخل السطر'],small:['Fine print','نص صغير'],strong:['Important words','كلمات مهمة'],em:['Stressed words','كلمات عليها تشديد'],quote:['A quotation','اقتباس'],code:['A bit of code','كود قصير'],pre:['Text that keeps its spaces and lines','نص يحافظ على مسافاته وأسطره'],badge:['A small label','شارة صغيرة'],link:['Goes to another page: link "About" to /about','رابط لصفحة ثانية: link "من نحن" to /about'],button:['Does something: button "Save" -> save()','زر ينفذ أمر: button "احفظ" -> save()'],divider:['A thin line','خط فاصل'],image:['A picture. Needs alt, or decorative','صورة. تحتاج alt أو decorative'],video:['A video','فيديو'],audio:['A sound','صوت'],icon:['A drawn symbol by name','أيقونة باسمها'],list:['A list','قائمة'],item:['A line of a list','عنصر في قائمة'],table:['A table','جدول'],tr:['A table row','صف في الجدول'],th:['A column heading','عنوان عمود'],td:['A table cell','خلية'],form:['Fields that are sent together. Add on submit','حقول تنرسل مع بعض. أضف on submit'],field:['A text box tied to a variable or a field: field name "Name"','خانة نص مربوطة بمتغير أو حقل: field name "الاسم"'],area:['A box for long text','خانة نص طويل'],check:['A check box','مربع اختيار'],toggle:['An on and off switch','مفتاح تشغيل وإيقاف'],choice:['A drop-down list','قائمة منسدلة'],slider:['A number on a track. Add within 0..10','شريط لاختيار رقم. أضف within 0..10'],pick:['One of several, all visible, or a file','اختيار واحد من خيارات ظاهرة، أو ملف'],dialog:['A window over the page: dialog open "Title"','نافذة فوق الصفحة: dialog open "العنوان"'],fold:['Content that opens and closes','محتوى ينفتح وينقفل'],progress:['A bar that fills','شريط تقدم'],markdown:['Formatted text from Markdown. HTML inside it is shown, not run','نص منسق من Markdown. أي HTML داخله ينعرض كنص ولا يشتغل'],native:['Places a DOM node made by a JavaScript library','يعرض عنصر DOM صنعته مكتبة JavaScript'],svg:['A drawing','رسم متجهي'],g:['A group in a drawing','مجموعة داخل الرسم'],path:['A line of any shape','مسار بأي شكل'],circle:['A circle','دائرة'],rect:['A rectangle','مستطيل'],line:['A straight line','خط مستقيم'],polyline:['Joined straight lines','خطوط متصلة'],label:['Words in a drawing','نص داخل الرسم'],title:['The name of the page in the tab and in search results','اسم الصفحة في التبويب ونتائج البحث'],description:['The summary shown in search results','الوصف اللي يظهر في نتائج البحث'],figure:["A picture or a drawing together with its caption","صورة أو رسمة ومعها تعليقها"],menu:["A button that opens a list of links and buttons: menu \"More\"","زر يفتح قائمة روابط وأزرار: menu \"المزيد\""],fields:["A group of form fields with a name: fields \"Address\"","مجموعة حقول لها اسم: fields \"العنوان\""],caption:["The words under a figure, or the name of a table","الكلام تحت الصورة، أو اسم الجدول"],kbd:["A key on the keyboard: kbd \"Ctrl\"","مفتاح من لوحة المفاتيح: kbd \"Ctrl\""],marked:["Words with a highlight behind them","كلام مظلل"],sub:["Small and lower, as the 2 in H2O","صغير ونازل، مثل 2 في H2O"],sup:["Small and higher, as in a square metre","صغير ومرتفع، مثل المتر المربع"],datetime:["A moment that programs can read too: datetime post.at","وقت تفهمه البرامج بعد: datetime post.at"],address:["How to reach whoever the page is about","طريقة التواصل مع صاحب الصفحة"],embed:["A page from another site, in a fenced frame: embed \"https://…\" spoken \"A map\"","صفحة من موقع ثاني داخل إطار معزول: embed \"https://…\" spoken \"خريطة\""],canvas:["A surface you draw on with code. Its size is in its own units: canvas 800 400","لوحة ترسم عليها بالكود، ومقاسها بوحداتها: canvas 800 400"],numbered:["A list with numbers","قائمة مرقمة"],terms:["A list of terms and what they mean","قائمة مصطلحات ومعانيها"],term:["A word being explained, inside terms","الكلمة اللي تنشرح، داخل terms"],detail:["What the term means, inside terms","معنى المصطلح، داخل terms"],thead:["The top rows of a table, with its headings","أسطر رأس الجدول وفيها العناوين"],tfoot:["The last rows of a table, such as a total","آخر أسطر الجدول، مثل المجموع"],meter:["A measured amount in a range: meter 0.6 within 0..1","مقدار مقاس ضمن مدى: meter 0.6 within 0..1"],polygon:["A closed shape from points","شكل مقفل من نقاط"],ellipse:["An oval","شكل بيضاوي"]}
const PROP_DOC={bright:['Brighter or darker: bright 1.2. Several colour changes work in the order they are written','أفتح أو أغمق: bright 1.2. ولو كتبت أكثر من تغيير لون تشتغل بترتيب كتابتها'],contrast:['More or less difference between light and dark: contrast 1.2','فرق أكثر أو أقل بين الفاتح والغامق: contrast 1.2'],saturate:['Stronger or weaker colours: saturate .8','ألوان أقوى أو أهدى: saturate .8'],gray:['Without colour, from 0 to 1','بدون ألوان، من 0 إلى 1'],invert:['Turned into its negative, from 0 to 1','ألوان معكوسة، من 0 إلى 1'],hue:['All colours moved around the wheel, in degrees','تدوير كل الألوان على العجلة بالدرجات'],tint:['In a film: dark parts take the first colour and light parts the second. A third number is how much, from 0 to 1. tint #080001 #ff1a1a .5','في الفيلم: الغامق يأخذ اللون الأول والفاتح الثاني، والرقم الثالث النسبة من 0 إلى 1. tint #080001 #ff1a1a .5'],curve:['In a film: the light of the picture through these points, from dark to light. curve 0 .2 .55 .85 1','في الفيلم: إضاءة الصورة تمر على هذي النقاط من الغامق للفاتح. curve 0 .2 .55 .85 1'],blend:['How it mixes with what is behind it: blend add, screen, multiply','كيف يختلط مع اللي وراه: blend add أو screen أو multiply'],backdrop:['Changes only what is seen through this box: backdrop blur 12px, backdrop invert','يغيّر اللي يبان من خلال هذا الصندوق بس: backdrop blur 12px أو backdrop invert'],feather:['Soft edges, this wide from the sides and then from the top and bottom: feather 0px 110px','أطراف تذوب بهذا العرض من الجنب ثم من فوق وتحت: feather 0px 110px'],crop:['Cuts from the top, right, bottom and left without moving anything: crop 0 50% 0 0','يقص من فوق ويمين وتحت ويسار بدون ما يتحرك شي: crop 0 50% 0 0'],turn:['Turned in depth, up and down then left and right, in degrees: turn 0 30','دوران بعمق، فوق وتحت ثم يمين ويسار بالدرجات: turn 0 30'],skew:['Slanted, in degrees','ميلان بالدرجات'],pattern:['Fills the box with dots, lines, holes or a grid: pattern dots 8px 2px black','يملأ الصندوق بنقاط أو خطوط أو ثقوب أو شبكة: pattern dots 8px 2px black'],vignette:['Darker towards the edges, from 0 to 1','تعتيم ناحية الأطراف، من 0 إلى 1'],fit:['In a film: letters get smaller until the line is no wider than this. fit 860px','في الفيلم: الخط يصغر لين يدخل السطر في هذا العرض. fit 860px'],via:['How the scene comes in: via push 7f, via blinds 7f, via blocks 6f','كيف يدخل المشهد: via push 7f أو via blinds 7f أو via blocks 6f'],says:['The scene lasts as long as the voice says these words: scene says "one small key"','المشهد يطول بقد ما ينقال هالكلام في الصوت: scene says "مفتاح صغير"'],early:['How long before its first word the scene starts. Two frames if not written','كم يبدأ المشهد قبل أول كلمة له. فريمين لو ما كتبتها'],duck:['Lower while the voice speaks: duck -7db','ينخفض وقت ما يتكلم الصوت: duck -7db'],play:['Runs a motion once, for this long: play push 2s','يشغل حركة مرة وحدة بهذه المدة: play push 2s'],until:['Leaves at this moment of the scene','يختفي عند هذه اللحظة من المشهد'],place:['Exactly here: from the left, then from the top. place 60px 120px','في هذا المكان بالضبط: من اليسار ثم من فوق. place 60px 120px'],dissolve:['The scene before fades into this one for this long','المشهد اللي قبله يذوب في هذا بهذه المدة'],zoom:['Closer to the footage: zoom 1.2, or zoom 1 1.2 to move in','تقريب على اللقطة: zoom 1.2، أو zoom 1 1.2 عشان يقرب مع الوقت'],aim:['The part of the footage that stays in view, 0 to 1 across and down. The middle is aim 0.5 0.5','الجزء اللي يبقى ظاهر من اللقطة، من 0 إلى 1 عرضًا وطولًا. الوسط aim 0.5 0.5'],speed:['Faster or slower: speed 1.5','أسرع أو أبطأ: speed 1.5'],volume:['How loud, 1 is as recorded','مستوى الصوت، و1 كما هو مسجل'],mute:['Without its sound','بدون صوته'],words:['The times of the spoken words, from Whisper or by hand','توقيت الكلام المنطوق، من Whisper أو بيدك'],at:['When it is heard, counted from the start of the scene','متى ينسمع، محسوبة من بداية المشهد'],mark:['The colour of the word being said','لون الكلمة اللي تنقال الحين'],gap:['Space between children','المسافة بين العناصر'],pad:['Space inside. pad 4, pad x 4, pad 2 4','الحشوة الداخلية. pad 4 أو pad x 4 أو pad 2 4'],margin:['Space outside','المسافة الخارجية'],width:['Width. 20rem..60rem follows the screen','العرض. 20rem..60rem يتبع الشاشة'],height:['Height','الارتفاع'],tall:['At least as tall as the screen','بارتفاع الشاشة على الأقل'],size:['Text size. 1.5rem..3rem follows the screen','حجم الخط. 1.5rem..3rem يتبع الشاشة'],weight:['Thickness of the letters, 100 to 900','سماكة الخط من 100 إلى 900'],bold:['Thick letters','خط عريض'],italic:['Slanted letters','خط مائل'],mono:['Letters of equal width','خط بعرض ثابت'],display:['The heading font of the theme','خط العناوين من الثيم'],upper:['Capital letters','أحرف كبيرة'],strike:['A line through the text','خط فوق النص'],underline:['A line under the text','خط تحت النص'],plain:['No underline and no link colour','بدون خط ولا لون رابط'],nowrap:['One line, cut with dots','سطر واحد ينتهي بنقاط'],prewrap:['Keeps line ends','يحافظ على نهايات الأسطر'],balance:['Lines of similar length','أسطر متقاربة الطول'],track:['Space between letters','المسافة بين الأحرف'],lead:['Space between lines','المسافة بين الأسطر'],align:['start, center, end or justify','محاذاة: start أو center أو end أو justify'],asis:['Keeps every space and line end, and never wraps','يحافظ على كل المسافات والأسطر وما يلف'],color:['Text colour','لون النص'],bg:['Background colour','لون الخلفية'],border:['A border around','إطار كامل'],edge:['A border on one side','إطار على جهة وحدة'],radius:['Round corners','تدوير الزوايا'],round:['Fully round','دائري بالكامل'],shadow:['A shadow, 1 to 3','ظل من 1 إلى 3'],opacity:['From 0, invisible, to 1','الشفافية من 0 إلى 1'],blurred:['Out of focus','تغبيش'],middle:['Children in the middle of the cross direction','توسيط العناصر عموديًا في الصف'],centered:['Children in the middle both ways','توسيط في الاتجاهين'],items:['How children line up across','محاذاة العناصر'],between:['Free room between children','توزيع المسافة بين العناصر'],push:['Children at start, center or end','دفع العناصر لجهة'],self:['How this one lines up','محاذاة هذا العنصر فقط'],hcenter:['This box in the middle of its line','توسيط الصندوق أفقيًا'],tight:['Never wraps','ما ينزل لسطر ثاني'],grow:['Takes the free room','يأخذ المساحة الفاضية'],fixed:['Never shrinks','ما ينضغط'],min:['Smallest column width. The grid fits as many as it can','أصغر عرض للعمود، والباقي تلقائي'],columns:['How many columns, or their shares: columns 2 1','عدد الأعمدة أو نسبها: columns 2 1'],span:['Covers several columns','يمتد على عدة أعمدة'],ratio:['Width divided by height','نسبة العرض للارتفاع'],cover:['Fills the box and cuts the rest','يملأ الصندوق ويقص الزائد'],contain:['Fits in the box','يظهر كامل داخل الصندوق'],sticky:['Stays at the top while scrolling','يثبت فوق مع التمرير'],pin:['Fixed to an edge of a relative parent','مثبت على حافة العنصر الأب'],relative:['The parent that pin measures from','الأب اللي ينحسب منه pin'],layer:['Which one is on top','ترتيب الطبقات'],scroll:['Scrolls when it is too long','يتمرر إذا زاد المحتوى'],clip:['Hides what sticks out','يخفي الخارج عن الحدود'],hide:['Not shown. phone(hide)','مخفي. مثل phone(hide)'],rotate:['Turn, in degrees','تدوير بالدرجات'],scale:['Bigger or smaller','تكبير وتصغير'],shift:['Moved from its place','إزاحة من المكان'],lift:['Slightly up. hover(lift)','يرتفع شوي. مثل hover(lift)'],smooth:['Changes of style take time','تغيّر الشكل يصير بنعومة'],enter:['Motion when it appears','حركة عند الظهور'],reveal:['Motion when it scrolls into view','حركة لما يوصله التمرير'],loop:['Motion that never stops','حركة مستمرة'],exit:['Motion before it leaves','حركة قبل ما يختفي'],after:['Waits before the motion','تأخير قبل الحركة'],ease:['spring, soft, linear or sharp','نوع التسارع: spring أو soft أو linear أو sharp'],stagger:['Children start one after the other','العناصر تبدأ ورا بعض'],move:['Rows glide to their new place','الصفوف تنزلق لمكانها الجديد'],follow:['Stays at the end when lines are added, as in a chat','يبقى عند آخر سطر مثل المحادثة'],primary:['The main button','الزر الأساسي'],quiet:['A button without a background','زر هادي بدون خلفية'],danger:['A button that destroys','زر لأمر خطير'],big:['Larger','أكبر'],little:['Smaller','أصغر'],muted:['A softer colour','لون أخف'],to:['Where a link goes','وجهة الرابط'],alt:['What the picture shows, for people who cannot see it','وصف الصورة لمن لا يراها'],hint:['Help under a field','شرح تحت الخانة'],placeholder:['An example inside a field','مثال داخل الخانة'],id:['A name to scroll to','اسم للانتقال إليه'],name:['A name for password managers','اسم لمدير كلمات السر'],spoken:['What screen readers say','النص اللي يقوله قارئ الشاشة'],disabled:['Cannot be used: disabled if not ok','معطل: disabled if not ok'],required:['Must be filled','مطلوب'],autofocus:['Ready to type in','جاهز للكتابة مباشرة'],newtab:['Opens in a new tab','يفتح في تبويب جديد'],rows:['Lines of a long text box','عدد أسطر الخانة'],from:['The options to choose from','الخيارات المتاحة'],within:['Smallest and largest value','أقل وأكبر قيمة'],hidelabel:['The label is only for screen readers','التسمية لقارئ الشاشة فقط'],controls:['Shows the play buttons','يظهر أزرار التشغيل'],autoplay:['Starts by itself, without sound','يبدأ لحاله بدون صوت'],poster:['The picture before the video starts','الصورة قبل بداية الفيديو'],download:['Saves the file with this name','يحمّل الملف بهذا الاسم'],accept:['Which files: image, video, audio or any','أنواع الملفات: image أو video أو audio أو any'],live:['Screen readers announce its changes','قارئ الشاشة يعلن تغيراته'],ltr:['Left to right, whatever the language of the page. For code and phone numbers','من اليسار لليمين مهما كانت لغة الصفحة. للكود وأرقام الجوال'],rtl:['Right to left, whatever the language of the page','من اليمين لليسار مهما كانت لغة الصفحة'],decorative:['A picture that says nothing','صورة للزينة فقط'],eager:['Loaded at once','تتحمّل مباشرة'],mask:["Shows the element only where this paint is solid: mask linear(down, black, clear)","يظهر العنصر بس مكان ما يكون اللون معبأ: mask linear(down, black, clear)"],textshadow:["A shadow behind the letters: across, down, blur, colour","ظل ورا الحروف: أفقي، عمودي، تغبيش، لون"],outline:["A line around the element that takes no room","خط حول العنصر ما ياخذ مساحة"],inputcolor:["The colour of checks, sliders and progress bars","لون الخانات والمنزلقات وأشرطة التقدم"],caret:["The colour of the typing cursor","لون مؤشر الكتابة"],cut:["Cuts the element to a shape: cut circle, or points in percent: cut \"0 0, 100 0, 50 100\"","يقص العنصر على شكل: cut circle، أو نقاط بالنسبة: cut \"0 0, 100 0, 50 100\""],order:["Its place among its neighbours","ترتيبه بين جيرانه"],heights:["The heights of the rows of a grid, as columns does for widths","ارتفاعات أسطر الشبكة، مثل columns للعرض"],cell:["The column, and row, where it starts in a grid","العمود، والسطر، اللي يبدأ منه في الشبكة"],zones:["A grid drawn with names, one text for each row: zones \"side main\" \"side foot\"","شبكة مرسومة بأسماء، كل نص سطر: zones \"side main\" \"side foot\""],zone:["The named place it takes in the grid","المكان المسمى اللي ياخذه في الشبكة"],subgrid:["Shares the rows of the grid around it, so parts of neighbours line up","يستخدم أسطر الشبكة اللي حوله، فتتساوى أجزاء الجيران"],isolate:["Its layers never mix with what is outside it","طبقاته ما تختلط مع اللي برا"],snap:["Scrolling stops at each child: snap x","التمرير يوقف عند كل عنصر: snap x"],bars:["How scroll bars look: none, thin or usual","شكل أشرطة التمرير: none أو thin أو usual"],cursor:["The shape of the pointer over it: hand, grab, across, cross…","شكل المؤشر فوقه: hand، grab، across، cross…"],through:["Clicks pass through it to what is behind","الضغط يعدي منه للي وراه"],noselect:["Its words cannot be selected","كلامه ما ينحدد"],resizable:["The visitor can drag its corner to resize it","الزائر يسحب زاويته ويغير مقاسه"],lines:["At most this many lines, then an ellipsis","بالكثير هالعدد من الأسطر، وبعدها ثلاث نقاط"],pretty:["Breaks lines so no word is left alone at the end","يوزع الأسطر فما تبقى كلمة وحيدة في آخرها"],tabular:["Digits of one width, so columns of numbers line up","أرقام بعرض واحد، فتتساوى أعمدة الأرقام"],vertical:["Words run from top to bottom","الكلام ينكتب من فوق لتحت"],textcolumns:["Splits long words into columns, as a newspaper does","يقسم الكلام الطويل لأعمدة مثل الجريدة"],unbroken:["Stays in one piece across columns and printed pages","يبقى قطعة وحدة بين الأعمدة وصفحات الطباعة"],textstroke:["A line around the letters","خط حول الحروف"],family:["One of the fonts of the theme, by name","واحد من خطوط theme باسمه"],features:["OpenType features of the font: features \"ss01 tnum\"","ميزات OpenType في الخط: features \"ss01 tnum\""],axis:["One axis of a variable font: axis \"wdth\" 90","محور من خط متغير: axis \"wdth\" 90"],say:["Words drawn by a layer: front(say \"New\")","كلام تكتبه الطبقة: front(say \"جديد\")"],deep:["Gives the children depth, seen from this far: deep 900px","يعطي العناصر اللي داخله عمق، من هالمسافة: deep 900px"],solid:["Its children keep their own depth, so they can pass in front of and behind each other","العناصر اللي داخله تحتفظ بعمقها، فيمر بعضها قدام بعض ووراه"],oneside:["Hidden when it is turned away","يختفي لما يلف وجهه عنك"],depth:["How far it comes toward you","كم يقرب منك"],group:["Its children can ask about its state: group, then group(hover(…)) inside","الأبناء يسألون عن حالته: group، وداخله group(hover(…))"],room:["Its children can ask how wide it is: room, then room(30rem, …) inside","الأبناء يسألون عن عرضه: room، وداخله room(30rem, …)"],story:["Its children can follow the scroll through it: story, then scrub rise story 0% 50% inside","الأبناء يمشون مع التمرير فيه: story، وداخله scrub rise story 0% 50%"],scrub:["A motion that follows the scroll itself: scrub rise enter, or cross, leave, page, story, then the part of the way","حركة تمشي مع التمرير نفسه: scrub rise enter، أو cross أو leave أو page أو story، وبعدها الجزء من الطريق"],bywords:["The motion takes the words one after the other","الحركة تاخذ الكلمات وحدة ورا وحدة"],shared:["The same name on two pages: the element travels from one to the other","نفس الاسم في صفحتين: العنصر ينتقل من وحدة للثانية"],tip:["A few words that show on hover and on focus","كلمتين تطلع عند المرور أو التركيز"],across:["Takes this many columns of a table","ياخذ هالعدد من أعمدة الجدول"],down:["Takes this many rows of a table","ياخذ هالعدد من أسطر الجدول"],suggest:["Suggestions while typing: suggest [\"Riyadh\", \"Jeddah\"]","اقتراحات وقت الكتابة: suggest [\"الرياض\", \"جدة\"]"],dateonly:["Asks for a day without an hour","يطلب يوم بدون ساعة"],viewbox:["The space of a drawing: x, y, width, height","مساحة الرسمة: x وy والعرض والارتفاع"],d:["The path itself, as in SVG","المسار نفسه، مثل SVG"],points:["The points of the shape: \"0,0 10,5 20,0\"","نقاط الشكل: \"0,0 10,5 20,0\""],x:["How far across","المكان الأفقي"],y:["How far down","المكان العمودي"],w:["Width in a drawing","العرض في الرسمة"],h:["Height in a drawing","الارتفاع في الرسمة"],cx:["The middle, across","المنتصف أفقيًا"],cy:["The middle, down","المنتصف عموديًا"],r:["The radius","نصف القطر"],rx:["The radius across","نصف القطر الأفقي"],ry:["The radius down","نصف القطر العمودي"],x1:["Where a line starts, across","بداية الخط أفقيًا"],y1:["Where a line starts, down","بداية الخط عموديًا"],x2:["Where a line ends, across","نهاية الخط أفقيًا"],y2:["Where a line ends, down","نهاية الخط عموديًا"],fill:["The colour inside a shape","لون داخل الشكل"],stroke:["The colour of a line","لون الخط"],thick:["The width of a line","سماكة الخط"],caps:["Round ends and corners","أطراف وزوايا دائرية"],dash:["A broken line: dash \"4 2\"","خط متقطع: dash \"4 2\""],anchor:["Which part of a label sits at x: start, middle or end","أي جزء من التسمية يجي عند x: start أو middle أو end"]}
const VARIANT_DOC={hover:['Style while the pointer is over it','الشكل لما المؤشر فوقه'],press:['Style while it is pressed','الشكل أثناء الضغط'],focus:['Style while it has the keyboard','الشكل لما يكون التركيز عليه'],phone:['Style on narrow screens','الشكل على الشاشات الضيقة'],wide:['Style on wide screens','الشكل على الشاشات العريضة'],dark:['Style in dark mode','الشكل في الوضع الداكن'],checked:["Style while it is chosen","الشكل لما ينختار"],disabled:["Style while it is disabled","الشكل لما يكون معطل"],invalid:["Style after a wrong value was typed","الشكل بعد ما تنكتب قيمة غلط"],open:["Style while it is open","الشكل لما يكون مفتوح"],current:["Style of the link to the page you are on","شكل رابط الصفحة اللي أنت فيها"],empty:["Style while there is nothing in it","الشكل لما يكون فاضي"],first:["Style of the first among its neighbours","شكل الأول بين جيرانه"],last:["Style of the last among its neighbours","شكل الأخير بين جيرانه"],odd:["Style of the first, third, fifth…","شكل الأول والثالث والخامس…"],even:["Style of the second, fourth, sixth…","شكل الثاني والرابع والسادس…"],not:["The opposite of a state: not(last(edge bottom))","عكس الحالة: not(last(edge bottom))"],group:["The state of the element marked group around it: group(hover(color brand))","حالة العنصر اللي حوله وعليه group: group(hover(color brand))"],above:["Style on screens wider than this: above(900px, columns 3)","الشكل على شاشة أعرض من كذا: above(900px, columns 3)"],below:["Style on screens narrower than this","الشكل على شاشة أضيق من كذا"],room:["Style when the element marked room is at least this wide","الشكل لما يكون عرض العنصر اللي عليه room هالقد أو أكثر"],landscape:["Style while the screen is wider than it is tall","الشكل لما تكون الشاشة بالعرض"],touch:["Style on screens used by finger","الشكل على شاشات اللمس"],print:["Style on paper","الشكل على الورق"],still:["Style for visitors who ask for less motion, and for browsers that cannot tie motion to the scroll","الشكل للي يطلب حركة أقل، وللمتصفح اللي ما يربط الحركة بالتمرير"],rtl:["Style where words run right to left","الشكل لما يكون الكلام من اليمين"],ltr:["Style where words run left to right","الشكل لما يكون الكلام من اليسار"],behind:["A layer behind the content: behind(bg brand opacity 0.2)","طبقة ورا المحتوى: behind(bg brand opacity 0.2)"],front:["A layer over the content: front(say \"New\")","طبقة فوق المحتوى: front(say \"جديد\")"],letter:["Style of the first letter","شكل أول حرف"],marker:["Style of the dot or number of a list item","شكل نقطة البند أو رقمه"],placeholder:["Style of the example inside a field","شكل المثال داخل الخانة"],selection:["Style of words while they are selected","شكل الكلام لما ينحدد"],backdrop:["What covers the page behind an open dialog","اللي يغطي الصفحة ورا النافذة المفتوحة"]}
const WORD_DOC={strict:['Refuses what is risky unless it is listed here: what a visitor can reach, sites outside, JavaScript files. hariri strict writes the list','يرفض الشي الخطر إلا لو انكتب هنا: اللي يوصل له الزائر، والمواقع اللي برا، وملفات JavaScript. و hariri strict يكتب القائمة'],audit:['Keeps a sealed log of who changed what, when and from where. Nobody can edit it, and hariri audit check finds out if anyone did','سجل مختوم: مين غيّر وش ومتى ومن وين. ما أحد يقدر يعدّله، و hariri audit check يكشف لو أحد عدّله'],show:['Writes the values of this field in the log, although it has a read rule of its own','يكتب قيم هذا الحقل في السجل مع إن له قاعدة قراءة لحاله'],app:['The name of the program, and its languages, currency, address and icon','اسم البرنامج ولغاته وعملته ورابطه وأيقونته'],theme:['Colours, fonts and numbers for the whole program','ألوان وخطوط وأرقام البرنامج كله'],use:['Takes names from another file or package','يأخذ أسماء من ملف أو حزمة ثانية'],secret:['A value from the environment that never reaches a browser','قيمة من متغيرات البيئة ما توصل المتصفح أبدًا'],store:['A table that stays on disk, with rules about who may touch it','جدول محفوظ على القرص، ومعه قواعد من يقدر يلمسه'],shape:['A named record','سجل له اسم وحقول'],kind:['A choice between named cases','اختيار بين حالات مسماة'],fn:['A function','دالة'],trusted:['A function that skips the store rules. Say who may call it with needs','دالة تتجاوز قواعد المخزن. حدد من يناديها بـ needs'],server:['Runs only on the server','يشتغل على الخادم فقط'],client:['Runs only in the browser','يشتغل في المتصفح فقط'],view:['An element of your own','عنصر من صنعك'],page:['An address of the site','صفحة لها عنوان في الموقع'],layout:['What surrounds every page','الإطار حول كل الصفحات'],slot:['Where the children go','مكان المحتوى الداخلي'],look:['A named group of style words','مجموعة تنسيقات لها اسم'],motion:['A named animation','حركة لها اسم'],test:['Runs with hariri test','اختبار يشتغل بالأمر hariri test'],every:['Runs again and again','يتكرر كل مدة'],seed:['First data. Runs once, when the database is new','بيانات البداية. تشتغل مرة وحدة وقاعدة البيانات جديدة'],api:['An address for other programs','عنوان تستخدمه برامج ثانية'],let:['A name for a value. In a page it stays up to date','اسم لقيمة. وفي الصفحة تبقى محدّثة'],var:['A name for a value that changes','اسم لقيمة تتغير'],if:['Only when it is true','فقط إذا تحقق الشرط'],else:['Otherwise','غير ذلك'],for:['Once for each item','مرة لكل عنصر'],while:['As long as it is true','طالما الشرط متحقق'],match:['Chooses by shape. Every case must be covered','يختار حسب الحالة، ولازم تغطي كل الحالات'],return:['Gives back a value','يرجع قيمة'],fail:['Stops, undoes the changes and tells the person','يوقف ويتراجع عن التغييرات ويبلغ المستخدم'],try:['Turns a failure into none, or catches it','يحوّل الفشل إلى none أو يمسكه'],catch:['What to do after a failure','وش نسوي بعد الفشل'],print:['Writes to the console','يكتب في الطرفية'],notice:['A short message on the page','رسالة قصيرة في الصفحة'],go:['Moves to another page','ينتقل لصفحة ثانية'],add:['Adds a row to a store','يضيف صف في المخزن'],delete:['Removes a row, or many','يحذف صف أو أكثر'],stop:['Leaves the loop','يخرج من التكرار'],skip:['Goes to the next item. In a query, leaves out the first rows','ينتقل للعنصر التالي. وفي الاستعلام يتخطى أول الصفوف'],pause:['Stops here when a debugger is open','يوقف هنا إذا كان المصحح مفتوح'],together:['Runs its lines at the same time','ينفذ أسطره في نفس الوقت'],background:['Starts without waiting','يبدأ بدون انتظار'],expect:['Must be true','لازم يكون صحيح'],fails:['Must fail, with these words','لازم يفشل بهذي الكلمات'],as:['Runs as this person. Only in tests','ينفذ كهذا الشخص، في الاختبارات فقط'],visit:['Opens a page in a test','يفتح صفحة داخل الاختبار'],on:['When something happens','لما يصير شي'],where:['Only the rows that match','فقط الصفوف المطابقة'],by:['In this order','بهذا الترتيب'],desc:['Largest first','الأكبر أول'],limit:['At most this many','بحد أقصى هذا العدد'],needs:['Who may open it','من يقدر يفتحه'],bare:['Without the layout','بدون الإطار العام'],missing:['Shows the not found page','يعرض صفحة غير موجود'],unique:['No two rows share it','ما يتكرر في صفين'],index:['Makes looking it up fast','يسرّع البحث فيه'],read:['Who may see rows','من يشوف الصفوف'],create:['Who may add rows','من يضيف'],change:['Who may change rows','من يعدّل'],everyone:['Anybody, signed in or not','أي أحد'],nobody:['Not even the owner','ولا أحد'],when:['Only if this is true','بشرط'],login:['The field people sign in with','الحقل اللي يدخل به المستخدم'],languages:['The languages of the site, the first is the default','لغات الموقع، والأولى هي الأساسية'],currency:['For example SAR or USD','مثل SAR أو USD'],film:['A video made of scenes. hariri film export writes the file','فيديو من مشاهد. الأمر hariri film export يطلع الملف'],fps:['Pictures in each second','عدد الفريمات في الثانية'],loudness:['Sets how loud the whole film is, in LUFS: loudness -14','يضبط مستوى صوت الفيلم كله بوحدة LUFS: loudness -14'],language:['The language the film is shown in','لغة عرض الفيلم'],clock:['Seconds since the scene began','كم ثانية مرت من بداية المشهد'],me:['The person signed in, or none','المستخدم الحالي أو none'],now:['This moment','اللحظة الحالية'],today:['The start of today','بداية اليوم'],it:['The row or item being looked at','الصف أو العنصر الحالي'],lang:['The language on screen. Set it to change language','لغة العرض. غيّرها عشان تتبدل اللغة'],dark:['Whether dark mode is on. Set it to change','هل الوضع الداكن شغال. غيّرها للتبديل'],route:['The address of the page','عنوان الصفحة الحالي'],yes:['True','صحيح'],no:['False','خطأ'],none:['Nothing','لا شيء'],and:['Both','الاثنين معًا'],or:['Either','أحدهما'],not:['The opposite','العكس'],mod:['What is left after dividing','باقي القسمة'],in:['Is it inside','هل هو ضمن']}
const TYPE_DOC={text:['Text','نص'],int:['A whole number','رقم صحيح'],num:['A number','رقم'],money:['An exact amount of money','مبلغ مالي دقيق'],flag:['yes or no','yes أو no'],time:['A moment','وقت محدد'],duration:['A length of time','مدة'],email:['An email address, checked','بريد إلكتروني يتأكد منه'],url:['A web address, checked','رابط يتأكد منه'],password:['A password. Stored as a hash and never shown','كلمة سر تنحفظ مشفرة ولا تنعرض'],image:['An uploaded picture','صورة مرفوعة'],video:['An uploaded video','فيديو مرفوع'],file:['An uploaded file','ملف مرفوع'],color:['A colour','لون'],json:['Data of unknown shape','بيانات شكلها غير معروف'],list:['Many of one type: list text','مجموعة من نوع واحد: list text'],map:['Values found by a text key','قيم توصلها بمفتاح نصي']}
const EVENT_DOC={click:['It was clicked','انضغط'],submit:['The form was sent','انرسل النموذج'],input:['Something was typed','انكتب شي'],change:['The value changed','تغيرت القيمة'],enter:['The Enter key','زر Enter'],key:['A key: on key "ctrl+k"','زر معيّن: on key "ctrl+k"'],hover:['The pointer came over it','المؤشر صار فوقه'],leave:['The pointer left','المؤشر طلع منه'],focus:['It got the keyboard','صار التركيز عليه'],blur:['It lost the keyboard','راح التركيز عنه'],start:['It appeared in the browser','ظهر في المتصفح'],stop:['It is about to go away','بيختفي'],drop:['A file was dropped on it','انسحب ملف عليه'],move:["The pointer moved over it: on move p -> x = p.along","المؤشر تحرك فوقه: on move p -> x = p.along"],grab:["It was pressed, by mouse or finger","انمسك، بالماوس أو الإصبع"],drag:["It is being dragged, also outside its edges: on drag d -> x = d.dx","ينسحب، حتى لو طلع برا حدوده: on drag d -> x = d.dx"],release:["It was let go after a grab","انترك بعد المسكة"],doubleclick:["It was clicked twice","انضغط مرتين"],rightclick:["The other mouse button, or a long press","زر الماوس الثاني، أو ضغطة طويلة"],wheel:["The wheel turned over it: on wheel w -> size -= w.dy","العجلة لفت فوقه: on wheel w -> size -= w.dy"],scroll:["It was scrolled: on scroll s -> part = s.down","انمرر: on scroll s -> part = s.down"],seen:["It came into view","دخل الشاشة"],unseen:["It left the view","طلع من الشاشة"],resize:["Its size changed: on resize s -> wide = s.width","تغير مقاسه: on resize s -> wide = s.width"],draw:["Draws a canvas, and again whenever a value it reads changes: on draw pen -> …","يرسم اللوحة، ويعيد الرسم لما تتغير قيمة يقراها: on draw pen -> …"],finished:["The video or sound reached its end","الفيديو أو الصوت وصل نهايته"]}
const MOTION_DOC={fade:'fades',rise:'comes up',drop:'comes down',slide:'comes from the side',pop:'grows into place',blur:'comes into focus',flip:'turns over',draw:'draws a line',float:'floats up and down',pulse:'beats',spin:'turns around',sway:'tilts',marquee:'runs along',blink:'blinks',grow:'grows from the start'}
const LIB_DOC={noise:['A number from 0 to 1 that looks random, and is always the same for the same input: noise(i, 3)','رقم من 0 إلى 1 يبان عشوائي، ونفس المدخل يعطيك نفس الرقم دائمًا: noise(i, 3)'],said:['In a film with a voice: the words of this scene, or of a part of it, each with the time it is said','في فيلم له صوت: كلمات المشهد أو جزء منه، ومع كل كلمة وقتها'],moment:['In a film with a voice: when these words are said in this scene. after moment("key")','في فيلم له صوت: متى تنقال هالكلمات في المشهد. after moment("مفتاح")'],ending:['In a film: the moment this long before the scene ends. after ending(4f)','في فيلم: اللحظة اللي قبل نهاية المشهد بهذه المدة. after ending(4f)'],"length":["How many letters","كم حرف"],"upper":["All capitals","بحروف كبيرة"],"lower":["All small letters","بحروف صغيرة"],"trim":["Without spaces at the ends","بدون مسافات في الأطراف"],"empty":["Whether there is nothing in it","هل هو فاضي"],"has":["Whether it contains this","هل فيه هذا"],"starts":["Whether it begins with this","هل يبدأ بهذا"],"ends":["Whether it ends with this","هل ينتهي بهذا"],"split":["Cut at every place this appears","يقسمه عند كل مكان فيه هذا"],"replace":["Every one of the first becomes the second","يبدّل كل الأول بالثاني"],"slice":["The part from here to there","الجزء من هنا إلى هنا"],"lines":["A list of its lines","قائمة بأسطره"],"words":["A list of its words","قائمة بكلماته"],"text.repeat":["The same text this many times","نفس النص بهذا العدد"],"text.pad":["Filled at the start to this length","يكمّله من أوله لهذا الطول"],"int.pad":["With zeros in front, up to this many digits","بأصفار قدامه لهذا العدد من الخانات"],"number":["The number written in it, or none","الرقم المكتوب فيه، أو none"],"text.int":["The whole number written in it, or none","الرقم الصحيح المكتوب فيه، أو none"],"reverse":["From the end to the start","من آخره لأوله"],"capital":["First letter large","أول حرف كبير"],"slug":["Safe for an address: \"My page\" becomes my-page","يصلح لعنوان صفحة"],"index":["Where it is, or -1","مكانه، أو -1"],"round":["To the nearest whole number, or this many decimals","يقرّب لأقرب رقم، أو لهذا العدد من الكسور"],"floor":["Down to a whole number","يقرّب لتحت"],"ceil":["Up to a whole number","يقرّب لفوق"],"abs":["Without the minus sign","بدون سالب"],"clamp":["Kept between these two","يبقى بين هذين"],"format":["As people read it, in the visitor's language","بشكل ينقرا بلغة الزائر"],"text":["As plain text","كنص عادي"],"num.percent":["As a share of a hundred: 0.25 becomes 25%","كنسبة: 0.25 تصير 25%"],"int.percent":["As a share of a hundred","كنسبة مئوية"],"sqrt":["Square root","الجذر التربيعي"],"power":["Raised to this power","مرفوع لهذا الأس"],"odd":["Whether it is odd","هل هو فردي"],"even":["Whether it is even","هل هو زوجي"],"money.num":["The amount as a plain number","المبلغ كرقم عادي"],"ago":["How long since, in words","كم مر عليه، بالكلام"],"date":["The day, in the visitor's language","اليوم بلغة الزائر"],"clock":["The time of day","الساعة"],"year":["The year","السنة"],"month":["1 to 12","من 1 إلى 12"],"day":["1 to 31","من 1 إلى 31"],"weekday":["0 is Sunday","0 هو الأحد"],"hour":["0 to 23","من 0 إلى 23"],"minute":["0 to 59","من 0 إلى 59"],"iso":["The form other programs read","الصيغة اللي تقراها البرامج"],"startofday":["Midnight of that day","بداية ذاك اليوم"],"monthname":["The name of the month","اسم الشهر"],"seconds":["In seconds","بالثواني"],"minutes":["In minutes","بالدقايق"],"hours":["In hours","بالساعات"],"days":["In days","بالأيام"],"count":["How many","كم واحد"],"first":["The first one, or none","أول واحد، أو none"],"last":["The last one, or none","آخر واحد، أو none"],"map":["Each one turned into something else","يحوّل كل واحد لشي ثاني"],"keep":["Only those that pass","يبقي اللي ينطبق عليهم"],"list.drop":["Without those that pass","يشيل اللي ينطبق عليهم"],"find":["The first that passes, or none","أول واحد ينطبق عليه، أو none"],"any":["Whether at least one passes","هل ينطبق على واحد على الأقل"],"all":["Whether every one passes","هل ينطبق على الكل"],"sum":["Added together","المجموع"],"avg":["The average","المتوسط"],"min":["The smallest, or none","الأصغر، أو none"],"max":["The largest, or none","الأكبر، أو none"],"sort":["Smallest first","الأصغر أول"],"sortdesc":["Largest first","الأكبر أول"],"join":["One text with this between them","نص واحد بينهم هذا"],"take":["The first few","أول كم واحد"],"skip":["Without the first few","بدون أول كم واحد"],"unique":["Without repeats","بدون تكرار"],"group":["Put together by a shared value","مجمّعين حسب قيمة مشتركة"],"plus":["A new list with this at the end","قائمة جديدة وهذا في آخرها"],"at":["The one at this place, or none. Counting starts at 0","اللي في هذا المكان، أو none. العد من 0"],"chunks":["Cut into lists of this size","مقسومة لقوائم بهذا الحجم"],"reduce":["Folded into one value","تنطوي لقيمة وحدة"],"add":["Puts it at the end","يضيفه في الآخر"],"remove":["Takes it out","يشيله"],"removeat":["Takes out the one at this place","يشيل اللي في هذا المكان"],"clear":["Takes everything out","يفضّيها"],"insert":["Puts it at this place","يحطه في هذا المكان"],"toggle":["Takes it out if it is there, adds it if not","يشيله لو موجود، ويضيفه لو لا"],"get":["What is under this name, or none","اللي تحت هذا الاسم، أو none"],"keys":["All the names","كل الأسماء"],"values":["All the values","كل القيم"],"set":["Puts a value under this name","يحط قيمة تحت هذا الاسم"],"label":["The words people see","الكلام اللي يشوفه الناس"],"name":["The word in the code","الكلمة اللي في الكود"],"file.name":["The name of the file","اسم الملف"],"json.num":["If it is a number","لو كان رقم"],"json.text":["If it is text","لو كان نص"],"json.list":["Its items, or an empty list","عناصره، أو قائمة فاضية"],"url":["Its address","عنوانه"],"size":["In bytes","بالبايت"],"type":["Such as application/pdf","مثل application/pdf"],"fn.uid":["A new code nobody has","رمز جديد ما عند أحد"],"fn.random":["A whole number between these two","رقم عشوائي بين هذين"],"fn.min":["The smaller of two","الأصغر من اثنين"],"fn.max":["The larger of two","الأكبر من اثنين"],"fn.percent":["A size in percent","مقاس بالنسبة"],"fn.rem":["A size in rem","مقاس بالـ rem"],"fn.px":["A size in pixels","مقاس بالبكسل"],"fn.mix":["Two colours mixed","يخلط لونين"],"fn.fade":["The colour, partly see-through","اللون بشفافية"],"fn.json":["Any value as JSON text","أي قيمة كنص JSON"],"fn.parse":["JSON text read back, or none","يقرا نص JSON، أو none"],"fn.money":["An amount in the currency of the app","مبلغ بعملة التطبيق"],"fn.map":["An empty map","قاموس فاضي"],"fn.rgb":["A colour from red, green and blue","لون من أحمر وأخضر وأزرق"],"fn.wait":["Continues after this long","يكمل بعد هذه المدة"],"fn.hash":["A fingerprint that cannot be turned back","بصمة ما ترجع لأصلها"],"fn.sign":["A signature made with a secret","توقيع بسر"],"fn.same":["Compares two secrets in constant time","يقارن سرين بوقت ثابت"],"fn.copy":["Puts text on the clipboard","ينسخ النص للحافظة"],"fn.download":["Saves a file: name, then content","يحفظ ملف: الاسم ثم المحتوى"],"fn.scrollto":["Moves the page to the element with this id","ينزل للعنصر اللي له هذا id"],"fn.focus":["Puts the cursor in the element with this id","يحط المؤشر في العنصر اللي له هذا id"],"fn.confirm":["Asks yes or no","يسأل نعم أو لا"],"fn.reload":["Opens the page again","يفتح الصفحة من جديد"],"fn.login":["Signs somebody in","يسجّل الدخول"],"fn.logout":["Signs out","يسجّل الخروج"],"fn.time":["A moment from year, month and day","لحظة من سنة وشهر ويوم"],"fn.http.get":["Asks another server for something","يطلب شي من خادم ثاني"],"fn.http.post":["Sends something to another server","يرسل شي لخادم ثاني"],"fn.include":["The content of a text file, read while compiling","محتوى ملف نصي، ينقرأ وقت الترجمة"],"fn.here":["The address of this page in another language","عنوان نفس الصفحة بلغة ثانية"],"fn.sin":["The sine of an angle in degrees","جيب الزاوية بالدرجات"],"fn.cos":["The cosine of an angle in degrees","جيب تمام الزاوية بالدرجات"],"fn.atan":["The angle in degrees toward a point: atan(y, x)","الزاوية بالدرجات باتجاه نقطة: atan(y, x)"],"fn.lerp":["A number between two others: lerp(0, 10, 0.25) is 2.5","رقم بين رقمين: lerp(0, 10, 0.25) يساوي 2.5"],"fn.tween":["A number that glides to its new value. In a page, after let: let shown = tween(total, 300ms)","رقم ينساب لقيمته الجديدة. داخل صفحة وبعد let: let shown = tween(total, 300ms)"],"fn.playback":["Plays the video or sound with this id, or pauses it: playback(\"clip\", yes)","يشغل الفيديو أو الصوت اللي له هذا id أو يوقفه: playback(\"clip\", yes)"],"fn.seek":["Jumps to a moment of the video or sound with this id: seek(\"clip\", 12s)","يقفز لوقت في الفيديو أو الصوت اللي له هذا id: seek(\"clip\", 12s)"],"fn.fullscreen":["Fills the screen with the element with this id","يخلي العنصر اللي له هذا id يعبي الشاشة"],"fn.share":["Opens the share sheet of the device, or copies the link","يفتح نافذة المشاركة في الجهاز، أو ينسخ الرابط"],"pen.width":["The width of the canvas in its own units","عرض اللوحة بوحداتها"],"pen.height":["The height of the canvas in its own units","ارتفاع اللوحة بوحداتها"],"pen.rect":["A filled rectangle: x, y, width, height, colour, corner","مستطيل معبأ: x وy والعرض والارتفاع واللون والتدوير"],"pen.circle":["A filled circle: x, y, radius, colour","دائرة معبأة: x وy ونصف القطر واللون"],"pen.ring":["A circle drawn as a line: x, y, radius, colour, thickness","دائرة مفرغة: x وy ونصف القطر واللون والسماكة"],"pen.line":["A line between two points: x1, y1, x2, y2, colour, thickness","خط بين نقطتين: x1 وy1 وx2 وy2 واللون والسماكة"],"pen.text":["Words that start at a point: x, y, words, colour, size","كلام يبدأ من نقطة: x وy والكلام واللون والمقاس"],"pen.centered":["Words around a point: x, y, words, colour, size","كلام في منتصف نقطة: x وy والكلام واللون والمقاس"],"pen.path":["A line through many points: [[0, 0], [10, 5]], colour, thickness","خط يمر بنقاط كثيرة: [[0, 0], [10, 5]] واللون والسماكة"],"pen.area":["A filled shape from many points","شكل معبأ من نقاط كثيرة"],"pen.image":["A picture: address, x, y, width, height","صورة: عنوانها وx وy والعرض والارتفاع"]}
const libDoc=(type,name)=>LIB_DOC[`${type}.${name}`]||(type==='fn'?null:LIB_DOC[name])||null
return{TAG_DOC,PROP_DOC,VARIANT_DOC,WORD_DOC,TYPE_DOC,EVENT_DOC,MOTION_DOC,LIB_DOC,libDoc}})();$m[24]=(()=>{const{verify,message}=$m[2]
const{ICONS}=$m[21]
const{reach}=$m[14]
const{format}=$m[23]
const{r,show,METHODS,MUTS,FNS,HTTP,fieldsOf}=$m[16]
const{TAGS,PROPS,SVGPROPS,VARIANTS,EVENTS,COLORS,MOTION_NAMES}=$m[8]
const{AR,AR_REV}=$m[7]
const{TAG_DOC,PROP_DOC,VARIANT_DOC,WORD_DOC,TYPE_DOC,EVENT_DOC,MOTION_DOC,libDoc}=$m[25]
const has=Object.hasOwn,W=/[\p{L}\p{M}\p{N}_]/u,SKIP=new Set(['sym','uses','fx','ctx','mod','fmap','pt','rt','scope','target','view','ext','fnc','st','kd','case','ccase','kcase','kall','ty','ref','d','unit','vt','at','want','js','store$'])
const word=(src,i)=>{let a=i,b=i;while(a>0&&W.test(src[a-1]))a--;while(b<src.length&&W.test(src[b]))b++;return{s:a,e:b,w:src.slice(a,b)}}
const en=w=>has(AR,w)?AR[w]:w,pick=(d,l)=>d?(typeof d==='string'?d:l==='ar'?d[1]:d[0]):''
class Service{constructor(host,{lang='en'}={}){this.host=host;this.lang=lang}
open(entry){const a=verify(entry,this.host,{tests:1});this.entry=entry;this.mods=a.mods;this.ck=a.ck;this.diags=a.diags;return this.diags}
mod(file){return this.mods?.find(m=>m.file===file)}
problems(file){return this.diags.filter(d=>d.file===file).map(d=>{const m=message(d,this.lang);return{...d,message:m.title,fix:m.fix,near:d.x?.near}})}
nodeAt(m,i){let best=null;const seen=new Set();const go=n=>{if(!n||typeof n!=='object'||seen.has(n)||n instanceof Map||n instanceof Set)return;seen.add(n);if(Array.isArray(n))return n.forEach(go);if(typeof n.s==='number'&&n.k){const s=n.ns??n.s,e=n.ne??n.e;if(i>=s&&i<=e&&(!best||e-s<=best.e-best.s))best={n,s,e}}for(const k in n)if(!SKIP.has(k)&&n[k]&&typeof n[k]==='object')go(n[k])}
go(m.ast.decls);return best?.n}
at(file,i){const m=this.mod(file);if(!m)return null;const w=word(m.src,i);if(!w.w)return null
const hit=(this.ck.refs||[]).find(q=>q.file===file&&q.s<=i&&i<=q.e&&this.span(m,q));if(hit)return{...w,sym:hit.sym}
for(const s of this.syms())if(this.fileOf(s)===file&&s.s<=i&&i<=s.e&&s.e>s.s&&(s.name!=='Audit'||this.span(m,{s:s.s,e:s.e,sym:s})))return{...w,sym:s}
const n=this.nodeAt(m,i);if(n?.k==='Mem'){const o=r(n.o.ty||{}),t=o.k==='opt'?r(o.of):o;if(t.k==='row'){const f=t.st.fmap?.[n.name];if(f)return{...w,field:f,store:t.st,node:n}}return{...w,node:n,on:t}}if(n?.k==='Id'&&n.field){const f=this.fieldNamed(n.name);if(f)return{...w,field:f[1],store:f[0],node:n}}
for(const st of this.ck.stores)if(!st.built&&(st.sym?.mod||{}).file===file)for(const f of st.fields)if(f.s<=i&&i<=f.s+f.name.length)return{...w,field:f,store:st}
return{...w,node:n}}
fieldNamed(n){for(const st of this.ck.stores)if(st.fmap?.[n])return[st,st.fmap[n]];return null}
span(m,q){const t=m.src.slice(q.s,q.e),n=q.sym.name;return t===n||t.startsWith(n)}
syms(){const o=[];for(const m of this.mods)for(const s of m.scope?.v.values()||[])if(s.mod===m)o.push(s);for(const{s,diag}of this.ck.locals||[])if(s.s||s.e){s.file=diag.file;o.push(s)}return o}
fileOf(s){return s.mod?.file||s.file||(s.kind==='case'?s.d?.sym?.mod?.file:null)}
sigOf(s){const d=s.d,ps=()=>'('+(d.params||[]).map((p,i)=>{const t=p.ty||d.pt?.[i];return`${p.var?'var ':''}${p.name}${t?' '+show(t):''}${p.init?' = …':''}`}).join(', ')+')'
switch(s.kind){case'fn':return`${d.trusted?'trusted ':''}${d.server?'server ':''}fn ${s.name}${ps()}${d.rt&&r(d.rt).k!=='unit'?' '+show(d.rt):''}`;case'extern':return`${d.side&&d.side!=='any'?d.side+' ':''}fn ${s.name}${ps()}${d.rt&&r(d.rt).k!=='unit'?' '+show(d.rt):''}`;case'view':return`view ${s.name}${ps()}`;case'store':return`store ${s.name}\n${d.fields.map(f=>'  '+this.fieldSig(f)).join('\n')}`;case'shape':return`shape ${s.name}\n${d.fields.map(f=>'  '+f.name+(f.ty?' '+show(f.ty):'')).join('\n')}`;case'kind':return`kind ${s.name} = ${d.cases.map(c=>c.name).join(' | ')}`;case'case':return`${s.d?.name||'kind'}.${s.name}`;case'look':return`look ${s.name}`;case'motion':return`motion ${s.name}`;case'secret':return`secret ${s.name}`}
const t=s.type||d?.sym?.type;return`${s.kind==='var'?'var':s.kind==='let'?'let':'('+({vparam:'parameter',param:'parameter',item:'item',idx:'position',it:'item'}[s.kind]||s.kind)+')'} ${s.name}${t?' '+show(t):''}`}
fieldSig(f){return`${f.name}${f.ty?' '+show(f.ty):''}${['unique','index','secret'].filter(k=>f.mods?.[k]).map(k=>' '+k).join('')}`}
docOf(s){const m=s.mod||this.mod(this.fileOf(s));if(!m||!s.top)return'';const ls=m.src.slice(0,s.d?.s??s.s).split('\n');ls.pop();const o=[];while(ls.length&&/^\s*---/.test(ls.at(-1)))o.unshift(ls.pop().replace(/^\s*---\s?/,''));return o.join('\n')}
where(s){if(s.kind!=='fn'||!s.d.place)return'';const L=this.lang==='ar';return{server:L?'يشتغل على الخادم. المترجم يكتب طلب الشبكة.':'Runs on the server. The compiler writes the request.',client:L?'يشتغل في المتصفح.':'Runs in the browser.',any:''}[s.d.place]||''}
hover(file,i){const m=this.mod(file);if(!m)return null;const h=this.at(file,i);if(!h)return null;const mk=(code,...t)=>({s:h.s,e:h.e,code,text:t.filter(Boolean).join('\n\n')})
if(h.sym)return mk(this.sigOf(h.sym),this.docOf(h.sym),this.where(h.sym))
if(h.field){const ru=h.store.rules.filter(q=>q.only.includes(h.field.name));return mk(`${h.store.name}.${this.fieldSig(h.field)}`,ru.length?ru.map(q=>m.src.slice(q.s,q.e).trim()).join('\n'):'')}
const w=en(h.w),n=h.node
if(n?.k==='Mem'&&h.on){const M=METHODS[h.on.k]?.[n.name]??MUTS[h.on.k]?.[n.name];if(M!==undefined)return mk(`${show(h.on)}.${n.name}${M.startsWith('(')?'':' '}${M}`,pick(libDoc(h.on.k,n.name),this.lang));if(n.ty)return mk(`${n.name} ${show(n.ty)}`)}
const line=m.src.slice(m.src.lastIndexOf('\n',h.s-1)+1,h.s),first=!line.trim(),L=(d,k)=>mk(k,pick(d,this.lang),h.w!==w?`= ${w}`:'')
if(n?.k==='El'&&first&&has(TAG_DOC,w))return L(TAG_DOC[w],`${w}`);if(/\bon\s+$|(^|\s)عند\s+$/.test(line)&&has(EVENT_DOC,w))return L(EVENT_DOC[w],`on ${w}`)
if(!first&&n&&['El','Use$','Look','Prop','Motion'].includes(n.k)||(!first&&!n?.ty&&has(PROP_DOC,w))){if(has(VARIANT_DOC,w)&&m.src[h.e]==='(')return L(VARIANT_DOC[w],`${w}( … )`);if(has(PROP_DOC,w))return L(PROP_DOC[w],`${w}${this.propArgs(w)}`);if(has(MOTION_DOC,w))return mk(w,MOTION_DOC[w])}
if(has(FNS,w)&&(n?.k==='Id'||n?.k==='Call'))return mk(`${w}${FNS[w].sig}`,pick(libDoc('fn',w),this.lang));if(has(WORD_DOC,w))return L(WORD_DOC[w],w);if(has(TYPE_DOC,w))return L(TYPE_DOC[w],w)
if(n?.ty&&n.s<=i)return mk(show(n.ty));return null}
propArgs(w){const a=(PROPS[w]||SVGPROPS[w])?.[0];return a?.length?' '+a.map(x=>typeof x==='object'?(x.opt?'[':'')+x.kw.join('|')+(x.opt?']':''):x.endsWith('?')?`[${x.slice(0,-1)}]`:x).join(' '):''}
definition(file,i){const h=this.at(file,i);if(!h)return null;if(h.sym){const f=this.fileOf(h.sym);return f&&h.sym.e?{file:f,s:h.sym.s,e:h.sym.e}:null}if(h.field)return{file:h.store.sym.mod.file,s:h.field.s,e:h.field.s+h.field.name.length};const t=this.importAt(file,i);return t}
importAt(file,i){const d=this.mod(file).ast.decls.find(d=>d.k==='Use'&&d.s<=i&&i<=d.e&&d.target);return d?{file:d.target.file,s:0,e:0}:null}
references(file,i){const h=this.at(file,i);if(!h?.sym)return h?.field?this.fieldRefs(h):[];const s=h.sym,o=new Map(),put=(f,a,b)=>{const m=this.mod(f);if(m&&m.src.slice(a,b)===s.name)o.set(f+':'+a,{file:f,s:a,e:b})}
put(this.fileOf(s),s.s,s.s+s.name.length);for(const q of this.ck.refs||[])if(q.sym===s)put(q.file,q.s,q.s+s.name.length);return[...o.values()].sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:a.s-b.s)}
fieldRefs(h){const o=[{file:h.store.sym.mod.file,s:h.field.s,e:h.field.s+h.field.name.length}];for(const m of this.mods){const seen=new Set(),go=n=>{if(!n||typeof n!=='object'||seen.has(n)||n instanceof Map||n instanceof Set)return;seen.add(n);if(Array.isArray(n))return n.forEach(go);if(n.k==='Mem'&&n.name===h.field.name&&n.o.ty){const t=r(n.o.ty),u=t.k==='opt'?r(t.of):t;if(u.k==='row'&&u.st===h.store)o.push({file:m.file,s:n.ns,e:n.ne})}for(const k in n)if(!SKIP.has(k))go(n[k])};go(m.ast.decls)}return o}
rename(file,i,name){const h=this.at(file,i);if(!h?.sym||!['var','let','fn','view','param','vparam','item','idx','look','motion','shape','kind'].includes(h.sym.kind))return{error:h?.field?'Renaming a field would lose the saved data. Add a new field instead.':'This cannot be renamed.'};if(!/^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u.test(name)||has(AR,name)||has(WORD_DOC,name)||has(TAGS,name))return{error:`"${name}" cannot be used as a name.`};return{edits:this.references(file,i).map(q=>({...q,text:name}))}}
symbols(file){const m=this.mod(file),o=[];if(!m)return o;const K={Store:'store',Shape:'shape',Kind:'kind',Fn:'fn',View:'view',Page:'page',Look:'look',Motion:'motion',Test:'test',Api:'api',Let:'let',Var:'var',App:'app',Theme:'theme',Film:'film',Layout:'layout',Secret:'secret',Every:'every',Audit:'audit'};for(const d of m.ast.decls){const k=K[d.k];if(!k)continue;o.push({name:k==='page'?d.pat:k==='api'?`${d.method||''} ${d.pat||''}`.trim()||'api':k==='test'?m.src.slice(d.s,m.src.indexOf('\n',d.s)<0?undefined:m.src.indexOf('\n',d.s)).replace(/^\S+\s+/,''):typeof d.name==='string'?d.name:k,kind:k,s:d.s,e:d.e,ns:d.ns??d.s,ne:d.ne??d.s+k.length,kids:(d.fields||[]).map(f=>({name:f.name,kind:'field',s:f.s,e:f.e,ns:f.s,ne:f.s+f.name.length}))})}return o}
format(file){const m=this.mod(file);return m?format(m.src):null}
colors(file){const m=this.mod(file);return m?[...m.src.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\p{L}\p{N}_])/gu)].map(q=>{let h=q[1];if(h.length<5)h=[...h].map(c=>c+c).join('');const v=[0,2,4,6].map(k=>h.slice(k,k+2)).map(x=>x?parseInt(x,16)/255:1);return{s:q.index,e:q.index+q[0].length,rgba:v}}):[]}
complete(file,i,src){const ls=src.lastIndexOf('\n',i-1)+1,w=word(src,i),line=src.slice(ls,w.s),o=[],seen=new Set(),L=this.lang
const add=(label,kind,detail='',doc='',insert)=>{if(seen.has(label))return;seen.add(label);o.push({label,kind,detail,doc:pick(doc,L),insert})},done=()=>({s:w.s,e:i,items:o})
const inStr=this.inString(line);if(inStr===1||/(^|\s)--/.test(line.replace(/"(\\.|[^"\\])*"/g,'')))return done()
if(/\.$/.test(line)&&!/\.\.$/.test(line)){this.members(file,src,w.s,w.e,add);return done()}
const head=this.head(src,ls),tail=line.trim(),toks=tail?tail.split(/\s+/):[],first=en(toks[0]||''),prev=en((toks.at(-1)||'').replace(/^.*[({,]/,'')),pre=w.s===ls
if(pre){for(const[n,s]of SNIPS)add(n,'keyword','',WORD_DOC[n],s);return done()}
const cur=this.fresh(file,src,w),names=()=>{this.names(cur,src,i,add)},kinds=()=>{for(const s of cur.scope?.v.values()||[])if(['store','shape','kind'].includes(s.kind))add(s.name,'type',s.kind);for(const t in TYPE_DOC)add(t,'type','',TYPE_DOC[t])}
if(/(^|\s)(to|go|visit|else|إلى|اذهب|زيارة|وإلا)\s+\/?$/.test(line)||/(^|\s)\/[\p{L}\p{N}_/-]*$/u.test(line)){for(const d of this.ck.pages)add(d.pat,'page','','');return done()}
if(prev==='icon'){for(const n in ICONS)add(n,'icon');return done()}if(prev==='on'){for(const e in EVENTS)add(e,'event','',EVENT_DOC[e]);return done()}
if(['color','bg','fill','stroke','edge','border'].includes(prev)){for(const c of[...COLORS,...this.ck.colors.keys()])add(c,'color');if(prev!=='edge')return done()}if(['enter','exit','reveal','loop'].includes(prev)&&head!=='store'){for(const n of MOTION_NAMES)add(n,'motion','',MOTION_DOC[n]);for(const s of cur.scope?.v.values()||[])if(s.kind==='motion')add(s.name,'motion');return done()}
const pk=(PROPS[prev]?.[0]||[]).find(a=>typeof a==='object');if(pk&&toks.length>1)for(const k of pk.kw)add(k,'value')
if(head==='store'||head==='shape'){if(!tail){if(head==='store')for(const k of['read','create','change','delete'])add(k,'keyword','',WORD_DOC[k],`${k} \${1|everyone,nobody,when owner == me|}`);add('login by','keyword','',WORD_DOC.login)}else if(['read','create','change','delete'].includes(first.replace(/,$/,''))){for(const k of['everyone','nobody','when'])add(k,'keyword','',WORD_DOC[k]);names();const st=this.storeOf(cur,src,ls);for(const f of st?.fields||[])add(f.name,'field',this.fieldSig(f))}else if(toks.length===1)kinds();else{for(const k of['unique','index','secret'])add(k,'keyword','',WORD_DOC[k]);names()}return done()}
if(head==='audit'){const st=()=>{for(const d of this.ck.stores)if(!d.built)add(d.name,'store')};if(!tail){add('read when','keyword','',WORD_DOC.read,'read when ${1:me.role == admin}');add('skip','keyword','',['Leaves a store or a field out of the log: skip Visit, Post.body','يترك مخزن أو حقل برا السجل: skip Visit, Post.body']);add('show','keyword','',WORD_DOC.show);return done()}if(['skip','show'].includes(first)){st();return done()}}
if(head==='app'&&this.under(src,ls,'strict')){const site={http:'https://api.example.com',js:'./chart.js'};if(!tail){add('everyone','keyword','',['Open to any visitor, on purpose','مفتوح لأي زائر، عن قصد']);for(const k of['http','image','video','audio','embed','font','js'])add(k,'keyword','',k==='js'?['A JavaScript file the program may use','ملف JavaScript مسموح']:['A site the program may reach: https and its name','موقع مسموح: https واسمه'],`${k} "\${1:${site[k]||'https://cdn.example.com'}}"`)}else if(first==='everyone'){try{for(const o of reach(this.ck).open.values())add(o.text,'keyword')}catch{}}return done()}
if(head==='theme'||head==='app'){for(const k of head==='app'?['languages','currency','theme','title','description','icon','url','image','strict']:[...COLORS,'font','radius','display','mono'])add(k,'keyword','',WORD_DOC[k]);return done()}
const inView=['page','view','layout','film'].includes(head)&&!this.inAction(src,ls)
if(inView&&!tail){if(head==='film')for(const k of['size','fps','language','theme','loudness'])add(k,'keyword','',WORD_DOC[k]||PROP_DOC[k]);for(const t in TAGS)if(!TAGS[t].film||head==='film')add(t,'tag','',TAG_DOC[t]);for(const s of cur.scope?.v.values()||[])if(s.kind==='view')add(s.name,'view',this.sigOf(s),this.docOf(s));for(const k of['let','var','if','else','for','match','on','every','slot'])add(k,'keyword','',WORD_DOC[k]);return done()}
if(!tail)for(const k of['let','var','if','else','for','while','match','return','fail','try','print','notice','go','add','delete','stop','skip','together','background','expect','as','pause'])add(k,'keyword','',WORD_DOC[k])
if((inView&&toks.length&&(has(TAGS,first)||cur.scope?.v.get(first)?.kind==='view')&&!line.includes('->')&&inStr!==2&&!/(^|\s)(if|إذا)\s/.test(line.slice(1)))||head==='look'){for(const p in PROPS)if(!['film','paint','fit'].includes(PROPS[p][2])||head==='film'||(PROPS[p][2]!=='film'&&head==='view'))add(p,'prop',p+this.propArgs(p),PROP_DOC[p]);if(['svg','g','path','circle','rect','line','polyline','label'].includes(first))for(const p in SVGPROPS)add(p,'prop',p+this.propArgs(p));for(const v of VARIANTS)add(v,'prop','',VARIANT_DOC[v],`${v}($1)`);for(const s of cur.scope?.v.values()||[])if(s.kind==='look')add(s.name,'look')}
if(/\)\s*$|\b(fn|view)\b[^)]*\b\p{L}+\s$/u.test(line)&&/^(trusted |server |دالة|fn|view|عرض)/.test(tail))kinds();names();for(const k of['where','by','desc','limit','yes','no','none','and','or','not','in','mod','if','then','else','try','add'])add(k,'keyword','',WORD_DOC[k]||'');return done()}
inString(l){let q=0,d=0;for(let k=0;k<l.length;k++){const c=l[k];if(q&&!d){if(c==='\\')k++;else if(c==='"')q=0;else if(c==='{')d=1}else if(q){if(c==='}')d=0}else if(c==='"')q=1}return q?(d?2:1):0}
under(src,ls,word){const b=src.slice(0,ls).split('\n'),here=/^ */.exec(src.slice(ls))[0].length;for(let k=b.length-1;k>=0;k--){const l=b[k];if(!l.trim()||l.trim().startsWith('--'))continue;const w=/^ */.exec(l)[0].length;if(w<here)return en(l.trim())===word}return false}
head(src,ls){const b=src.slice(0,ls).split('\n');for(let k=b.length-1;k>=0;k--)if(/^\S/.test(b[k])&&!b[k].startsWith('--')){const t=b[k].split(/[\s(]+/).map(en);return['trusted','server'].includes(t[0])?'fn':t[0]}return''}
inAction(src,ls){const L=src.slice(0,ls).split('\n'),ind=s=>/^ */.exec(s)[0].length;let cur=ind(src.slice(ls,(src.indexOf('\n',ls)+1||src.length+1)-1));for(let k=L.length-2;k>=0;k--){if(!L[k].trim())continue;const n=ind(L[k]);if(n>=cur)continue;cur=n;if(/->\s*$/.test(L[k])||(/^\s*(on|عند)\s/.test(L[k])))return true;if(!n)return false}return false}
storeOf(cur,src,ls){return this.ck.stores.find(d=>d.sym?.mod===cur&&d.s<ls&&ls<=d.e+1)||this.ck.stores.filter(d=>d.s<ls).at(-1)}
fresh(file,src,w,mark=null){const h=this.host,keep=h.read,text=mark?src.slice(0,w.s)+mark+src.slice(w.e):src;h.read=f=>f===file?text:keep.call(h,f);try{this.open(this.entry||file)}catch{}finally{h.read=keep}return this.mod(file)||{scope:{v:new Map()},src:text,ast:{decls:[]}}}
members(file,src,s,e,add){const M='zz9q';let text=src.slice(0,s)+M+src.slice(e);const cur=this.fresh(file,text,{s:0,e:0}),n=this.nodeAt(cur,s+1),o=n?.k==='Mem'&&n.name===M?n.o:null;const obj=/([\p{L}_][\p{L}\p{N}_]*)\.$/u.exec(src.slice(0,s))?.[1]
if(obj==='http'){for(const k in HTTP)add(k,'method',HTTP[k],libDoc('fn','http.'+k));return}if(obj){const y=cur.scope?.v.get(obj);if(y?.kind==='kind'){for(const c of y.d.cases)add(c.name,'case');add('all','method','list '+y.name);return}}
if(!o?.ty)return;let t=r(o.ty);if(t.k==='opt')t=r(t.of);if(t.k==='secret')t=r(t.of)
if(t.k==='row'){for(const f of t.st.fields)if(r(f.ty||{}).k!=='secret')add(f.name,'field',this.fieldSig(f));add('id','field','id text')}else if(t.k==='rec'||t.k==='shape')for(const[k,v]of Object.entries(fieldsOf(t)))add(k,'field',`${k} ${show(v)}`)
if(t.k==='page')for(const k of['sees','click','fill','check','pick','press','submit','go','count','text','path','title','status'])add(k,'method')
for(const T of[METHODS[t.k],MUTS[t.k]])for(const[k,v]of Object.entries(T||{}))add(k,'method',`${k}${v.startsWith('(')?'':' '}${v}`,libDoc(t.k,k))}
names(cur,src,i,add){const upto=src.slice(0,i).split('\n'),L=upto.length,ind=s=>/^ */.exec(s)[0].length,all=src.split('\n')
const line=p=>src.slice(0,p).split('\n').length;for(const{s,diag}of this.ck.locals||[]){if(diag.file!==cur.file||!s.e||s.s>=i)continue;const a=line(s.s);let ok=a<=L,base=ind(all[a-1]||'');const param=['param','vparam','item','idx'].includes(s.kind)||/^\s*(page|صفحة|for|لكل)/.test(all[a-1]||'');for(let k=a;ok&&k<L;k++){const q=all[k];if(q===undefined||(!q.trim()&&k!==L-1))continue;if(param?ind(q)<=base:ind(q)<base)ok=false}if(ok)add(s.name,s.kind==='var'?'var':'let',this.sigOf(s))}
for(const s of cur.scope?.v.values()||[])if(['fn','store','let','var','case','kind','extern','secret'].includes(s.kind))add(s.name,s.kind,this.sigOf(s).split('\n')[0],this.docOf(s));if(this.ck.user){add('me','let',`me ${this.ck.user.name}?`,WORD_DOC.me);add('signup','fn')}for(const k of['now','today','lang','dark','route',...(this.head(src,src.lastIndexOf('\n',i-1)+1)==='film'?['clock']:[])])add(k,'let','',WORD_DOC[k]);for(const f in FNS)if(FNS[f].fx!=='auth'||this.ck.user)add(f,'fn',f+FNS[f].sig,libDoc('fn',f))}
signature(file,i,src){let d=0,n=0,k=i-1;for(;k>=0&&src[k]!=='\n';k--){const c=src[k];if(c===')'||c===']'||c==='}')d++;else if(c==='('||c==='['||c==='{'){if(!d)break;d--}else if(c===','&&!d)n++}if(src[k]!=='(')return null;const w=word(src,k);if(!w.w)return null;const mem=src[w.s-1]==='.';let label='';if(mem){for(const T of[METHODS,MUTS])for(const t of Object.values(T))if(has(t,w.w)&&t[w.w].startsWith('('))label||=w.w+t[w.w]}else{const s=this.mod(file)?.scope?.v.get(w.w);label=s&&['fn','view','extern'].includes(s.kind)?this.sigOf(s).replace(/^(\w+ )*(?=\S+\()/,''):has(FNS,w.w)?w.w+FNS[w.w].sig:''}if(!label)return null;const a=label.indexOf('('),z=label.lastIndexOf(')'),ps=[];let q=0,st=a+1;for(let j=a+1;j<=z;j++){const c=label[j];if(c==='('||c==='{')q++;else if((c===')'&&j<z)||c==='}')q--;else if((c===','&&!q)||j===z){if(j>st)ps.push([st,j]);st=j+2}}return{label,params:ps,active:n}}
fixes(file){const m=this.mod(file);return this.problems(file).flatMap(d=>{const o=[],t=m.src.slice(d.s,d.e);if(d.near&&/^[\p{L}_]/u.test(t))o.push({d,title:`${this.lang==='ar'?'غيّرها إلى':'Change to'} "${d.near}"`,s:d.s,e:d.e,text:d.near});if(d.code==='W008')o.push({d,title:this.lang==='ar'?'ابدأ الاسم بـ _':'Start the name with _',s:d.s,e:d.s,text:'_'});if(d.code==='T012'){const k=m.src[d.s-1]==='.'?d.s-1:-1;if(k>0)o.push({d,title:this.lang==='ar'?'استخدم ?.':'Use ?.',s:k,e:k,text:'?'})}return o})}}
const SNIPS=[['app','app "${1:Name}"\n'],['theme','theme\n  brand ${1:#0a6b52}\n'],['page','page /${1:path}\n  title "${2:Title}"\n  $0'],['view','view ${1:Name}(${2:text text})\n  $0'],['layout','layout\n  header\n    $1\n  main\n    slot'],['audit','audit\n  read when ${1:me.role == admin}\n'],['store','store ${1:Name}\n  ${2:title text 1..80}\n  read, create, change, delete ${3|everyone,nobody,when owner == me|}\n'],['shape','shape ${1:Name}\n  $0'],['kind','kind ${1:Name} = ${2:one} | ${3:two}'],['fn','fn ${1:name}($2)\n  $0'],['trusted fn','trusted fn ${1:name}($2) needs ${3:me}\n  $0'],['server fn','server fn ${1:name}($2)\n  $0'],['look','look ${1:name} = $0'],['film','film ${1:name}\n  size 1080 1920\n  scene ${2:3s}\n    h1 "$0" enter rise\n'],['motion','motion ${1:name}\n  from opacity 0\n  to opacity 1\n'],['test','test "${1:what it does}"\n  let p = visit /\n  expect p.sees("$0")'],['api','api GET /api/${1:path}\n  return $0'],['every','every ${1:1h}\n  $0'],['seed','seed\n  add ${1:Item} {$0}'],['use','use ${1:Name} from "./${2:file}"'],['secret','secret ${1:NAME}'],['let','let ${1:name} = $0'],['var','var ${1:name} = $0']]
return{word,Service}})();$m[1]=(()=>{const{compile,analyze,lineCol,message}=$m[2]
const{tree,SKIP}=$m[12]
const{format}=$m[23]
const{Service}=$m[24]
const norm=p=>p.replace(/^\.\//,'')
const hostOf=files=>({read:f=>files[f],resolve:(p,from,raw)=>{const q=norm(p);return files[q]!==undefined?q:!raw&&files[q+'.hariri']!==undefined?q+'.hariri':null}})
const clean=t=>t.replace(/\u0002\d+:\d+\u0003/g,'')
function problems(diags,files,lang){return diags.map(d=>{const src=files[d.file]??'',a=lineCol(src,d.s),b=lineCol(src,d.e),m=message(d,lang);return{file:d.file,code:d.code,sev:d.sev,s:d.s,e:Math.max(d.e,d.s+1),line:a.line??a[0],col:a.col??a[1],end:b.line??b[0],text:m.title,fix:m.fix||''}})}
function sides(out,file){const m=out.mods.find(x=>x.file===file)||out.mods.at(-1),idx=m.idx??out.mods.indexOf(m),n=m.src.split('\n').length,starts=[0];for(let i=0;i<m.src.length;i++)if(m.src[i]==='\n')starts.push(i+1)
const line=p=>{let lo=0,hi=starts.length-1;while(lo<hi){const q=(lo+hi+1)>>1;starts[q]<=p?lo=q:hi=q-1}return lo}
const B=new Set(),S=new Set(),Y=new Set(),from=(t,set)=>{for(const x of t.matchAll(/\u0002(\d+):(\d+)\u0003/g))if(+x[1]===idx)set.add(line(+x[2]))};from(out.code.client,B);from(out.code.server,S)
const calls=d=>{const seen=new Set(),go=n=>{if(!n||typeof n!=='object'||seen.has(n))return;seen.add(n);if(Array.isArray(n))return n.forEach(go);if(n instanceof Map||n instanceof Set)return;if(typeof n.s==='number'&&(n.remote||n.qid||['Add','Delete'].includes(n.k)||(n.k==='Call'&&(n.fnc?.place==='server'||['login','logout','signup'].includes(n.std)))))S.add(line(n.s));for(const k in n)if(!SKIP.has(k)&&!['fnc','ext','shape','ccase','argv','meth','d'].includes(k))go(n[k])};go(d.body)}
const all=(d,set)=>{for(let i=line(d.s);i<=line(Math.max(d.s,d.e-1));i++)if(m.src.slice(starts[i],starts[i+1]??m.src.length).trim())set.add(i)},live=new Map(out.pages.map(p=>[p.path,p.live]))
for(const d of m.ast.decls){if(['Store','Seed','Every','Api','Secret','Audit'].includes(d.k))all(d,S);else if(['Theme','Look','Motion'].includes(d.k))all(d,Y);else if(d.k==='Fn'){if(d.place==='server')all(d,S);else if(B.has(line(d.s))||[...B].some(i=>i>line(d.s)&&i<=line(d.e-1)))all(d,B)}else if(d.k==='Page'&&live.get(d.pat)===false){for(let i=line(d.s);i<=line(d.e-1);i++)B.delete(i)}else if(['Page','View','Layout'].includes(d.k)){all(d,B);calls(d)}}
return Array.from({length:n},(_,i)=>S.has(i)&&B.has(i)?'both':S.has(i)?'server':B.has(i)?'browser':Y.has(i)?'style':'')}
function build(files,entry,runtime,{lang='en',guard=true}={}){let out;try{out=compile(entry,hostOf(files),runtime,{dev:true,guard})}catch(e){return{ok:false,crash:String(e?.stack||e),problems:[]}}
const p=problems(out.diags,files,lang);if(!out.ok)return{ok:false,problems:p}
const js=out.externs.names.length>0;return{ok:true,problems:p,css:out.css,client:out.ssr,server:out.server,meta:{...out.meta,css:'',js:''},live:out.live,pages:out.pages.map(x=>({path:x.path,live:x.live,needs:x.needs})),js,sides:sides(out,entry),code:{client:clean(out.code.client),server:clean(out.code.server),css:out.css},maps:{page:out.ssrMap.mappings,server:out.serverMap.mappings}}}
function ship(files,entry,runtime){const o=compile(entry,hostOf(files),runtime,{});return o.ok?{js:o.browser||'',css:o.css}:null}
function ast(files,entry){const a=analyze(entry,hostOf(files),{}),m=a.mods.find(x=>x.file===entry);return m.ast.decls.map(d=>tree(d)).join('\n')}
function neat(src){const r=format(src);return typeof r==='string'?r:r?.text??r?.code??src}
class Help{constructor(files,entry,lang){this.files=files;this.entry=entry;this.s=new Service(hostOf(files),{lang});this.s.open(entry)}
complete(i){const r=this.s.complete(this.entry,i,this.files[this.entry]);return Array.isArray(r)?r:r?.items||[]}
hover(i){return this.s.hover(this.entry,i)}}
return{hostOf,problems,sides,build,ship,ast,neat,Help}})();$m[0]=(()=>{const{build,ship,ast,neat,Help}=$m[1]
const rt=globalThis.$RT,enc=new TextEncoder(),squeeze=async t=>{if(!t||typeof CompressionStream==='undefined')return 0;const s=new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'));return(await new Response(s).arrayBuffer()).byteLength}
let help=null,seen=''
const jobs={async build({files,entry,lang}){const t=performance.now(),r=build(files,entry,rt,{lang});r.ms=performance.now()-t;if(!r.ok)return r
const s=ship(files,entry,rt);r.size={js:enc.encode(s.js).length,css:enc.encode(s.css).length,jsz:await squeeze(s.js),cssz:await squeeze(s.css)};return r},ast:({files,entry})=>ast(files,entry),format:({files,entry})=>neat(files[entry]),complete({files,entry,lang,at}){const k=lang+files[entry];if(k!==seen||!help){help=new Help(files,entry,lang);seen=k}return help.complete(at)},hover({files,entry,lang,at}){const k=lang+files[entry];if(k!==seen||!help){help=new Help(files,entry,lang);seen=k}return help.hover(at)}}
postMessage({up:1})
onmessage=async e=>{const{id,job}=e.data;try{postMessage({id,value:await jobs[job](e.data)})}catch(x){postMessage({id,error:String(x?.stack||x)})}}
return{}})()})();
