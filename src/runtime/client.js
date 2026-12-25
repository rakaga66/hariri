// وقت تشغيل الواجهة. نفس الكود يشتغل في المتصفح، وفي رسم الخادم، وفي الاختبارات.
// E هو المضيف: يعطينا document وطريقة الكلام مع الخادم. كل نسخة لها حالتها، فما تختلط الطلبات.
import { $env, $eq, $key, $url, $markdown, $put, $s, $json, $seg, $read, $failed, $iscolor, $issize } from './std.js'
import { $Fail, $msg, $kn, $label } from './core.js'

// ─── التفاعلية: خلايا، قيم مشتقة، وتأثيرات ───
let $R = null, $G = null, $I = 0 // القارئ الحالي ومصادره
let $E = [], $P = 0, $S = null, $H = 0, $M = [], $Q = 0, $id = 0 // الطابور، مجدول؟، النطاق، ترطيب؟، بعد الرسم، مورد؟
class $N {
  constructor(v, f, e) { this.v = v; this.f = f; this.e = e; this.t = f ? 2 : 0; this.s = null; this.o = null; this.i = ++$id }
  get() {
    if ($R) { if (!$G && $R.s && $R.s[$I] === this) $I++; else if ($G) $G.push(this); else $G = [this] }
    if (this.t) this.up()
    return this.v
  }
  set(v) { if (this.v === v) return; this.v = v; if (this.o) { for (const o of this.o) o.stale(2); if (!$P) { $P = 1; queueMicrotask($flush) } } }
  stale(t) { if (this.t < t) { if (!this.t && this.e) $E.push(this); this.t = t; if (this.o) for (const o of this.o) o.stale(1) } }
  up() { if (this.t === 1) for (const s of this.s) { if (s.t) s.up(); if (this.t === 2) break } if (this.t === 2) this.run(); this.t = 0 }
  run() {
    const r = $R, g = $G, i = $I, old = this.v; $R = this; $G = null; $I = 0
    try {
      this.v = this.f()
      if ($G) { this.cut($I); if (this.s && $I) { this.s.length = $I; this.s.push(...$G) } else this.s = $G; for (let k = $I; k < this.s.length; k++) { const s = this.s[k]; if (s.o) s.o.push(this); else s.o = [this] } } else if (this.s && $I < this.s.length) { this.cut($I); this.s.length = $I }
    } finally { $R = r; $G = g; $I = i }
    if (this.o && old !== this.v) for (const o of this.o) o.t = 2
  }
  cut(n) { if (this.s) for (let k = n; k < this.s.length; k++) { const o = this.s[k].o, j = o.indexOf(this); if (j >= 0) { o[j] = o[o.length - 1]; o.pop() } } }
  end() { this.cut(0); this.s = null; this.f = null; this.t = 0 }
}
function $flush() {
  $P = 0; let n = 0
  while ($E.length) { const q = $E.sort((a, b) => a.i - b.i); $E = []; for (const x of q) if (x.f) try { x.up() } catch (e) { x.t = 0; $oops(e) } if (++n > 200) { $E = []; throw Error('Hariri: endless update loop') } }
  $mounted()
}
function $cell(v, k) { if (k) { if (E.keep && k in E.keep) v = E.keep[k]; } const n = new $N(v), f = () => n.get(); f.set = x => n.set(x); f.n = n; if (k && E.cells) E.cells.set(k, n); return f }
function $memo(f) { const n = new $N(undefined, f); if ($S) $S.push(n); return () => n.get() }
function $fx(f) { const n = new $N(0, f, 1); if ($S) $S.push(n); n.up(); return n }
function $still(f) { const r = $R; $R = null; try { return f() } finally { $R = r } }
function $scope(f, s = []) { const o = $S, r = $R; $S = s; $R = null; try { f() } finally { $S = o; $R = r } return s }
function $drop(s) { if (s) { for (const n of s) n instanceof $N ? n.end() : n(); s.length = 0 } }
function $bind(g, s) { const f = () => g(); f.set = s; return f }
function $clean(h) { if ($S) $S.push(() => $run(h)) }
function $mount(h) { if (E.ssr) return; const s = $S; $M.push(() => { const o = $S; $S = s; try { $run(h) } finally { $S = o } }) }
function $mounted() { while ($M.length) { const q = $M; $M = []; for (const f of q) f() } }
function $watch(f, h) { const m = $memo(f); let first = 1; $fx(() => { m(); if (first) first = 0; else $run(h) }) }
function $tick(ms, h) { $mount(() => { const i = setInterval(() => $run(h), Math.max(16, ms)); $S.push(() => clearInterval(i)) }) }
function $pend(p) { E.n = (E.n || 0) + 1; const d = () => { E.n--; if (E.idle) E.idle() }; p.then(d, d); return p }
function $run(h, e) { let r; const q = $R; $R = null; try { r = h(e) } catch (x) { $oops(x) } finally { $R = q } if (r && r.then) return $pend(r.then(() => {}, $oops)); return r }
function $bg(f) { $run(f) }
function $oops(e) { if (E.oops) return E.oops(e); if (!$failed(e)) console.error(e); $notice($msg(e), 'bad') }

// ─── بناء الصفحة ───
const $MM = { mismatch: 1 }
function $el(p, t, c, svg) {
  if ($H) { const n = p.$c; if (n && n.nodeType === 1 && n.localName === t) { p.$c = n.nextSibling; n.$c = n.firstChild; return n } throw $MM }
  const n = svg ? E.doc.createElementNS('http://www.w3.org/2000/svg', t) : E.doc.createElement(t)
  if (c) svg ? n.setAttribute('class', c) : n.className = c
  p.appendChild(n); return n
}
function $cm(p, d) { if ($H) { const n = p.$c; if (n && n.nodeType === 8 && n.data === d) { p.$c = n.nextSibling; return n } throw $MM } const n = E.doc.createComment(d); p.appendChild(n); return n }
function $tx(n, v) {
  let t, last
  if ($H) { t = n.$c; if (t && t.nodeType === 3) { n.$c = t.nextSibling; last = t.data } else { t = E.doc.createTextNode(''); n.insertBefore(t, n.$c || null); last = '' } }
  if (typeof v !== 'function') { v = String(v ?? ''); if (!t) n.appendChild(E.doc.createTextNode(v)); else if (last !== v) t.data = v; return }
  if (!t) { t = E.doc.createTextNode(''); n.appendChild(t); last = '' }
  $fx(() => { const s = String(v() ?? ''); if (s !== last) t.data = last = s })
}
function $on_(v, f) { typeof v === 'function' ? $fx(() => f(v())) : f(v) }
function $at(n, k, v) {
  $on_(v, x => {
    if (k === 'href') { x = $href(x); if (n.$nav && x[0] === '/') $fx(() => { if ($read(x.split(/[?#]/)[0]) === $pre($route())) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current') }); x = $based(x) } else if (k === 'src') x = $based($url(x)); else if (k === 'poster' && x) x = $based($url(x))
    if (x == null || x === false) n.removeAttribute(k); else { x = x === true ? '' : String(x); if (!$H || n.getAttribute(k) !== x) n.setAttribute(k, x); if (k === 'muted') n.muted = true }
  })
}
function $cl(n, c, v) { $on_(v, x => n.classList.toggle(c, !!x)) }
function $sv(n, k, v) { $on_(v, x => n.style.setProperty(k, String(x))) }
function $html(p, s) {
  if ($H) { const n = p.$c; if (!n || n.nodeType !== 1) throw $MM; p.$c = n.nextSibling; return }
  if (E.raw) return E.raw(p, s)
  // داخل رسمة: القطعة لازم تنقرأ كرسم، وإلا المتصفح ما يعرفها وما يرسمها
  const g = p.ownerSVGElement !== undefined && p.localName !== 'foreignObject', k = g ? '<svg>' + s : s; let t = $html.c.get(k); if (!t) { t = E.doc.createElement('template'); t.innerHTML = g ? k + '</svg>' : s; if (g) t.content.replaceChildren(...t.content.firstChild.childNodes); $html.c.set(k, t) } p.appendChild(t.content.cloneNode(true))
}
$html.c = new Map()
function $icon(p, v, c) { const n = $el(p, 'svg', c, 1); if (!$H) n.setAttribute('viewBox', '0 0 24 24'); $on_(v, x => { n.innerHTML = x || '' }); return n }
function $md(p, v, c) { const n = $el(p, 'div', c); $on_(v, x => { const h = $markdown(x ?? '', u => $based($href(u))); if (!$H) n.innerHTML = h }); return n }
function $native(p, c, f) { const n = $el(p, 'div', c); if (!E.ssr && !E.test) { const s = $S; n.watch = h => { $scope(() => $fx(() => { h() }), s) }; $mount(() => { const r = f(n); if (typeof r === 'function') s.push(r) }) } return n }
function $exit(n, m, d) { n.$x = [m, d] }
function $kill(n) {
  if (n.$x && !E.ssr && n.isConnected && E.anim) { n.$g = 1; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = `m-${n.$x[0]} ${n.$x[1]}ms ease-in reverse both`; n.style.pointerEvents = 'none'; setTimeout(() => n.remove(), n.$x[1]) } else n.remove()
}
function $wipe(a, z) { for (let n = a; n && n !== z;) { const x = n.nextSibling; if (!n.$g) $kill(n); n = x } }
function $frag(par) { const f = E.doc.createDocumentFragment(); f.$p = par.$p || par; return f }
// كتلة تتبدل كاملة لما يتغير مفتاحها
const $HOLD = {} // الصفحة سقط شرطها: تتجمد مكانها لين توصل الصفحة الجاية
function $dyn(p, key, pick) {
  const a = $cm(p, '['); let z = null, last, s = null, first = 1
  $S && $S.push(() => $drop(s))
  $fx(() => {
    const k = key(); if (!first && k === last) return; last = k; if (k === $HOLD) { $drop(s); s = []; return }
    const arm = k == null || k === -1 ? null : pick(k)
    if (first) { first = 0; s = []; if (arm) $scope(() => arm(p), s); return }
    $drop(s); const par = z.parentNode; $wipe(a.nextSibling, z); s = []
    if (arm) { const f = $frag(par); $scope(() => arm(f), s); par.insertBefore(f, z) }
  })
  z = $cm(p, ']')
}
function $if(p, sel, arms) { $dyn(p, sel, k => arms[k]) }
function $pick(p, i, arms) { if (arms[i]) arms[i](p) }
function $ready(p, cs, f) { $if(p, () => { for (const c of cs) { const s = c.st(); if (s === 2) return 2; if (s !== 1) return 1 } return 0 }, [f, null, p => { const n = $el(p, 'p', '_e'); $at(n, 'role', 'alert'); $tx(n, $msg(cs.find(c => c.st() === 2)?.err?.())) }]) }
function $missing(p) { E.status = 404; const n = $el(p, 'div', '_c _x _404'), h = $el(n, 'h1'); $tx(h, '404'); const t = $el(n, 'p'); $tx(t, $env.lang === 'ar' ? 'الصفحة غير موجودة' : 'Page not found') }

// ─── القوائم ───
function $each(p, list, keyed, draw, empty) {
  const a = $cm(p, '['), dyn = typeof list === 'function'; let z = null, items = [], es = null
  const id = v => v?.id ?? '' // العنصر ممكن يكون none
  const make = (q, v, i) => {
    const it = { k: keyed ? id(v) : i, c: $cell(v), x: $cell(i), s: [], a: null, z: null }, b = $H ? q.$c : q.lastChild
    $scope(() => draw(q, it.c, it.x), it.s)
    if ($H) { it.a = b; it.z = q.$c ? q.$c.previousSibling : q.lastChild; if (it.a === q.$c) throw $MM } else { it.a = b ? b.nextSibling : q.firstChild; if (!it.a) it.a = $cm(q, '-'); it.z = q.lastChild }
    return it
  }
  const gone = it => { $drop(it.s); $wipe(it.a, it.z.nextSibling) }
  const place = (par, it, at) => { for (let n = it.a; ;) { const x = n.nextSibling; par.insertBefore(n, at); if (n === it.z) break; n = x } }
  const none = (par, on) => { if (!empty) return; if (on && !es) { es = []; const f = $frag(par); $scope(() => empty(f), es); par.insertBefore(f, z) } else if (!on && es) { $drop(es); es = null; $wipe(a.nextSibling, items.length ? items[0].a : z) } }
  const update = v => {
    const par = z.parentNode, old = items, n = v.length, o = old.length, rects = $each.flip && draw.move ? old.map(i => [i, i.a.getBoundingClientRect?.()]) : null
    if (es && n) { items = []; none(par, 0) }
    const next = new Array(n); let i = 0, eo = o, en = n
    const keep = (it, j) => { it.c.set(v[j]); it.x.set(j); next[j] = it }
    if (!keyed) { for (; i < o && i < n; i++) keep(old[i], i) } else {
      while (i < eo && i < en && old[i].k === id(v[i])) keep(old[i], i++)
      while (eo > i && en > i && old[eo - 1].k === id(v[en - 1])) keep(old[--eo], --en)
    }
    if (i === eo) { if (i < en) { const f = $frag(par), at = en < n ? next[en].a : z; for (let j = i; j < en; j++) next[j] = make(f, v[j], j); par.insertBefore(f, at) } } else if (i === en) { if (!i && eo === o && !n && par.firstChild === a && par.lastChild === z && !old.some(q => q.a.$x)) { for (const q of old) $drop(q.s); par.textContent = ''; par.appendChild(a); par.appendChild(z) } else for (let j = i; j < eo; j++) gone(old[j]) } else {
      const map = new Map(), src = new Array(en - i).fill(-1); for (let j = i; j < en; j++) { let k = id(v[j]); while (map.has(k)) k += '\u0000'; map.set(k, j) }
      let last = -1, moved = false, kept = 0; const seen = new Set()
      for (let j = i; j < eo; j++) { let k = old[j].k; while (seen.has(k)) k += '\u0000'; seen.add(k); const t = map.get(k); if (t === undefined) old[j].dead = 1; else { src[t - i] = j; keep(old[j], t); kept++; if (t < last) moved = true; else last = t } }
      if (!kept && !i && eo === o && par.firstChild === a && par.lastChild === z && !old.some(q => q.a.$x)) { for (const q of old) $drop(q.s); par.textContent = ''; par.appendChild(a); par.appendChild(z) } else for (let j = i; j < eo; j++) if (old[j].dead) gone(old[j])
      const stay = moved ? $lis(src) : null; let at = en < n ? next[en].a : z, w = stay ? stay.length - 1 : 0
      for (let j = en - 1; j >= i;) {
        if (src[j - i] < 0) { let b = j; while (b > i && src[b - 1 - i] < 0) b--; const f = $frag(par); for (let q = b; q <= j; q++) next[q] = make(f, v[q], q); par.insertBefore(f, at); at = next[b].a; j = b - 1; continue }
        if (moved) { if (w >= 0 && stay[w] === j - i) w--; else place(par, next[j], at) } at = next[j].a; j--
      }
    }
    items = next; none(par, !n)
    if (rects) $each.flip(rects.filter(([q]) => !q.dead && items.includes(q)))
  }
  const s0 = $S; if (s0) s0.push(() => { for (const it of items) $drop(it.s); $drop(es) })
  const start = v => { items = v.map((x, i) => make(p, x, i)); if (!v.length && empty) { es = []; $scope(() => empty(p), es) } z = $cm(p, ']') }
  if (!dyn) return $still(() => start(list))
  let first = 1; $fx(() => { const v = list(); $still(() => { if (first) { first = 0; start(v) } else update(v) }) })
}
function $lis(a) { // أطول تسلسل متزايد: العناصر اللي ما تحتاج تتحرك
  const p = a.slice(), r = []; let u, v
  for (let i = 0; i < a.length; i++) { if (a[i] < 0) continue; if (!r.length || a[r[r.length - 1]] < a[i]) { p[i] = r.length ? r[r.length - 1] : -1; r.push(i); continue } u = 0; v = r.length - 1; while (u < v) { const c = (u + v) >> 1; a[r[c]] < a[i] ? u = c + 1 : v = c } if (a[i] < a[r[u]]) { if (u) p[i] = r[u - 1]; else p[i] = -1; r[u] = i } }
  u = r.length; v = u ? r[u - 1] : -1; while (u--) { r[u] = v; v = p[v] } return r
}
function $move(draw) { draw.move = 1; $each.flip = $flip; return draw }
function $flip(rs) { if (!E.anim) return; for (const [it, r] of rs) { const n = it.a; if (!r || !n.animate) continue; const q = n.getBoundingClientRect(), x = r.left - q.left, y = r.top - q.top; if (x || y) n.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }) } }

// ─── الأحداث والنماذج ───
function $on(p, ev, h, key) {
  if (E.ssr) return
  let n = p.$p || p; const name = ev === 'key' ? 'keydown' : ev
  if (ev === 'key' && n.$pg) n = E.doc
  const f = e => {
    if (ev === 'key') { if (e.isComposing) return; if (key) { const w = String(key).toLowerCase().split('+'), k = w.pop(); if ((e.key || '').toLowerCase() !== k || !!(e.ctrlKey || e.metaKey) !== w.includes('ctrl') || (w.includes('shift') && !e.shiftKey)) return; if (w.length) e.preventDefault() } }
    if (ev === 'submit') { e.preventDefault(); if (n.$busy) return; const r = $run(h, e); if (r && r.then) { n.$busy = 1; n.setAttribute('aria-busy', 'true'); r.then(() => { n.$busy = 0; n.removeAttribute('aria-busy') }) } $flush(); return }
    if (ev === 'drop') e.preventDefault()
    $run(h, e); $flush()
  }
  n.addEventListener(name, f); if (ev === 'drop') n.addEventListener('dragover', e => e.preventDefault())
  if (n === E.doc && $S) $S.push(() => n.removeEventListener(name, f))
}
function $form(n) { $at(n, 'method', 'post'); if (!E.ssr) n.addEventListener('submit', e => e.preventDefault()) }
const $digits = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/٫/g, '.')
// منزلق الكسور: مئة درجة على الأقل، والطرفين على درجة. والمتصفح يقرّب القيمة للدرجة، وهذا مو تغيير من الزائر
const $grain = (a, b) => { const f = x => (String(x).split('.')[1] || '').length; return String(+(10 ** -Math.min(9, Math.max(0, f(a), f(b), 2 - Math.floor(Math.log10(Math.abs(b - a) || 1))))).toFixed(9)) }
const $snap = i => { const q = i.cloneNode(); q.value = i.defaultValue; return q.value }
function $input(p, o, c) {
  const t = o.t, box = t === 'check' || t === 'toggle', L = $el(p, 'label', c), nums = t === 'num' || t === 'int' || t === 'money' || t === 'slider'
  if (!box && o.l) { const s = $el(L, 'span', o.hl ? '_vh' : ''); $tx(s, o.l) }
  const i = $el(L, t === 'area' ? 'textarea' : t === 'choice' ? 'select' : 'input'), A = (k, v) => { if (v !== undefined) $at(i, k, v) }
  if (t !== 'area' && t !== 'choice') A('type', { num: 'number', int: 'number', money: 'number', slider: 'range', check: 'checkbox', toggle: 'checkbox', pick: 'file', time: 'datetime-local' }[t] || t)
  if (o.day) A('type', 'date'); if (t === 'toggle') A('role', 'switch')
  if (o.sg) { const id = '_s' + (E.rn = (E.rn || 0) + 1), D = $el(L, 'datalist'); A('list', id); $at(D, 'id', id); $fx(() => { const l = o.sg(); $still(() => { if ($H && D.childNodes.length) return; D.textContent = ''; for (const x of l) $at($el(D, 'option'), 'value', $s(x)) }) }) }
  if (t === 'num') A('step', 'any'); if (o.fine) A('step', $grain(o.lo, o.hi)); if (t === 'money') A('step', String(1 / $env.f)); if (nums) { A('min', o.lo); A('max', o.hi) } else if (!box && t !== 'choice' && t !== 'pick' && t !== 'time') { A('minlength', o.lo || undefined); A('maxlength', o.hi) }
  if (o.req && !box) A('required', true); A('placeholder', o.placeholder); A('aria-label', o.al); A('id', o.id); A('name', o.name); A('rows', o.rows); A('accept', o.acc && (/^(image|video|audio)$/.test(o.acc) ? o.acc + '/*' : o.acc)); if (o.af) A('autofocus', true); if (o.dis) $on_(o.dis, v => { i.disabled = !!v })
  if (t === 'email') A('autocomplete', 'email'); if (t === 'password') A('autocomplete', 'current-password')
  if (box && o.l) { const s = $el(L, 'span', o.hl ? '_vh' : ''); $tx(s, o.l) } if (o.hint) { const s = $el(L, 'small'); $tx(s, o.hint) }
  const read = () => {
    if (box) return i.checked; const s = i.value
    if (t === 'time') return s ? new Date(o.day ? s + 'T00:00' : s).getTime() : o.opt ? null : $still(o.g)
    if (nums) { if (s.trim() === '') return o.opt ? null : o.lo > 0 ? (t === 'money' ? o.lo * $env.f : o.lo) : 0; const x = Number($digits(s)); return Number.isNaN(x) ? 0 : t === 'money' ? Math.round(x * $env.f) : t === 'int' ? Math.trunc(x) : x }
    return s === '' && o.opt ? null : s
  }
  let opts = []
  if (t === 'choice') {
    $fx(() => { const l = o.o(); $still(() => { opts = l; if ($H && i.childNodes.length) return; i.textContent = ''; if (o.opt || !l.some(x => $eq($key(x), $key(o.g())))) { const e = $el(i, 'option'); $at(e, 'value', ''); $tx(e, o.opt ? '-' : '') } l.forEach((x, n) => { const e = $el(i, 'option'); $at(e, 'value', String(n)); $tx(e, o.ol ? o.ol(x) : x) }) }) })
    $fx(() => { o.o(); const v = $key(o.g()), n = opts.findIndex(x => $eq($key(x), v)); i.value = n < 0 ? '' : String(n) })
  } else if (t === 'pick') { if (E.ssr) return L } else if (box) $fx(() => { i.checked = !!o.g() }); else {
    const early = $H && !E.ssr && i.value !== (t === 'slider' ? $snap(i) : i.defaultValue)
    if (early) $still(() => o.s(read()))
    $fx(() => { const v = o.g(); if (v != null && read() === v && i.value !== '') return; const s = v == null ? '' : t === 'time' ? $local(v).slice(0, o.day ? 10 : 16) : t === 'money' ? String(v / $env.f) : String(v); if (i.value !== s && !(nums && i.value === '' && v === read())) i.value = s; else if (E.ssr) i.value = s })
  }
  if (E.ssr) return L
  const put = v => { $run(() => o.s(v)); $flush() }
  if (t === 'choice') i.addEventListener('change', () => put(i.value === '' ? null : opts[+i.value]))
  else if (t === 'pick') i.addEventListener('change', () => { const f = i.files && i.files[0]; if (!f) return; L.setAttribute('aria-busy', 'true'); $run(async () => { try { const v = await E.up(f); o.s(v) } finally { L.removeAttribute('aria-busy') } }) })
  else i.addEventListener(box || o.lazy || t === 'time' ? 'change' : 'input', () => put(read()))
  return L
}
// pick: كل الخيارات ظاهرة، مجموعة radio حقيقية تشتغل بالأسهم وقارئ الشاشة
function $radios(p, o, c) {
  const F = $el(p, 'fieldset', c), name = 'r' + (E.rn = (E.rn || 0) + 1); let opts = []; if (o.l) { const s = $el(F, 'legend', o.hl ? '_vh' : ''); $tx(s, o.l) } if (o.al) $at(F, 'aria-label', o.al)
  const W = $el(F, 'div'); if (o.id) $at(F, 'id', o.id); if (o.hint) { const s = $el(F, 'small'); $tx(s, o.hint) } if (o.dis) $on_(o.dis, v => { F.disabled = !!v })
  $fx(() => { const l = o.o(); $still(() => { opts = l; if ($H && W.childNodes.length) return; W.textContent = ''; l.forEach((x, n) => { const L = $el(W, 'label'), i = $el(L, 'input'); $at(i, 'type', 'radio'); $at(i, 'name', name); $at(i, 'value', String(n)); if (o.req) $at(i, 'required', true); $tx($el(L, 'span'), o.ol ? o.ol(x) : x) }) }) })
  $fx(() => { o.o(); const v = $key(o.g()); W.childNodes.forEach((L, n) => { L.firstChild.checked = n < opts.length && $eq($key(opts[n]), v) }) })
  if (!E.ssr) W.addEventListener('change', e => { $run(() => o.s(opts[+e.target.value])); $flush() }); return F
}
function $local(v) { const d = new Date(v), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }
function $dialog(n, g, set) { if (E.ssr) return; $mount(() => { $fx(() => { const v = g(); if (v && !n.open) n.showModal(); else if (!v && n.open) n.close() }) }); n.addEventListener('close', () => { $run(() => set(false)); $flush() }); n.addEventListener('click', e => { if (e.target === n) n.close() }) }
function $follow(n) { if (E.ssr || !E.watchSize) return; $mount(() => { let stick = true; n.addEventListener('scroll', () => { stick = n.scrollHeight - n.scrollTop - n.clientHeight < 60 }); const go = () => { if (stick) n.scrollTop = n.scrollHeight }; go(); $S.push(E.watchSize(n, go)) }) }
function $notice(t, tone) { if (E.ssr) return; let b = E.toasts; if (!b) { b = E.toasts = E.doc.createElement('div'); b.id = 'toasts'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite'); E.doc.body.appendChild(b) } const d = E.doc.createElement('div'); if (tone) d.className = tone; d.textContent = String(t); b.appendChild(d); if (!E.test) setTimeout(() => d.remove(), 4500) }
function $head(k, v) { $on_(v, x => E.head(k, String($s(x)))) }

// ─── البيانات ───
const $L = new Map()
const $me = $cell(E.me || null)
function $got(e, q) { if (e.h !== q[1] || e.s.n.v !== 1) { e.h = q[1]; e.c.set(q[0]); e.s.set(1) } }
function $fetch(e) { const bad = x => { e.x = x; e.s.set(2) }; let r; try { r = E.ask(e) } catch (x) { return bad(x) } if (r && r.then) $pend(r.then(q => $got(e, q), bad)); else $got(e, r) }
function $sub(id, a, init, store) { const k = id + $json(a); let e = $L.get(k); if (!e) { e = { k, id, a, c: $cell(init), s: $cell(0), h: 0, n: 0, w: store }; $L.set(k, e); const q = E.cache && E.cache[k]; if (q) { $got(e, q); if (E.fresh) E.fresh(e) } else $fetch(e) } return e }
function $rel(e) { if (--e.n || E.ssr) return; E.later(() => { if (!e.n && $L.get(e.k) === e) { $L.delete(e.k); if (E.cache) delete E.cache[e.k]; if (E.unsub) E.unsub(e) } }) }
function $live(id, args, init, store) {
  let cur = null, last = init, seen = 0; const box = $cell(null), key = $memo(() => $json(args()))
  $S && $S.push(() => cur && $rel(cur))
  $fx(() => { key(); $still(() => { const e = $sub(id, args(), init, store); e.n++; if (cur) $rel(cur); cur = e; box.set(e) }) })
  const val = $memo(() => { const e = box(); return e.s() === 1 ? last = e.c() : last }), f = () => val()
  f.st = () => { const s = box().s(); if (s === 1) seen = 1; return s === 0 && seen ? 1 : s }; f.err = () => box().x; return f
}
function $res(fn) {
  const c = $cell(null), s = $cell(0); let n = 0, cur = null, err = null
  $S && $S.push(() => cur && $rel(cur))
  $fx(() => {
    const i = ++n; let r; $Q = 1; try { r = fn() } catch (x) { err = x; s.set(2); return } finally { $Q = 0 }
    if (r && r.$e) { const e = r.$e; if (e !== cur) { e.n++; if (cur) $rel(cur); cur = e } const t = e.s(); if (t === 1) { c.set(e.c()); s.set(1) } else if (t === 2) { err = e.x; s.set(2) } } else if (r && r.then) $pend(r.then(v => { if (i === n) { c.set(v); s.set(1) } }, x => { if (i === n) { err = x; s.set(2) } })); else { c.set(r); s.set(1) }
  })
  const f = () => c(); f.st = () => s(); f.err = () => err; return f
}
async function $ask(id, a) { return (await E.ask({ id, a }))[0] }
function $call(name, a) { if ($Q) return { $e: $still(() => $sub('f:' + name, a, null, '')) }; return $send({ f: name, a }) }
async function $send(m) { const r = await E.send(m); $apply(r); if (!r.u && r.w) for (const e of [...$L.values()]) if (e.n) $fetch(e); return r.r }
// نفس المستخدم بنفس بياناته ما يعيد رسم شي. ولو تغيّر الشخص (دالة خادم سجّلت دخوله مثلًا) نبدأ اتصال جديد باسمه
function $iam(m) { const o = $me.n.v; if ($json(m) === $json(o)) return; $me.set(m); if (o?.id !== m?.id) $anew() }
function $anew() { for (const e of [...$L.values()]) if (e.n) $fetch(e); else $L.delete(e.k); if (E.cache) E.cache = {}; if (E.reset) E.reset() }
function $apply(r) { if (r.u) for (const [k, v, h] of r.u) { const e = $L.get(k); if (e) $got(e, [v, h]) } if ('me' in r) $iam(r.me) }
function $mut(m, v) { return $send({ m, v }) }
const $near = (st, f) => { const back = []; for (const e of $L.values()) if (e.w === st && e.n) { const o = e.c.n.v, v = f(o); if (v !== o) { back.push([e, o, e.h]); e.h = 0; e.c.set(v) } } return () => { for (const [e, o, h] of back) if (!e.h) { e.h = h; e.c.set(o) } } }
async function $change(m, st, row, patch) {
  const hit = x => x && x.id === row.id ? { ...x, ...patch } : x, undo = $near(st, o => Array.isArray(o) ? o.some(x => x && x.id === row.id) ? o.map(hit) : o : hit(o))
  try { return await $send({ m, id: row.id, v: patch }) } catch (x) { undo(); throw x }
}
async function $del(m, st, x) {
  const ids = new Set((Array.isArray(x) ? x : [x]).map(r => r.id)), undo = $near(st, o => Array.isArray(o) && o.some(r => r && ids.has(r.id)) ? o.filter(r => !ids.has(r.id)) : o)
  try { await $send({ m, id: [...ids] }) } catch (e) { undo(); throw e }
}
async function $auth(op, a) { const r = await E.send({ auth: op, a }); $me.set(r.me); $anew() }

// ─── الصفحات واللغة ───
const $path = $cell($read(E.path || '/')), $lng = $cell(E.lang), $drk = $cell(!!E.dark), $cur = $cell(null)
let $app = null
Object.defineProperty($env, 'lang', { get: () => $lng(), configurable: true })
function $route() { return $path() }
function $lang() { return $lng() }
function $dark() { return $drk() }
function $setdark(v) { $drk.set(v); if (E.setDark) E.setDark(v) }
function $setlang(v) { if (E.langs.includes(v) && v !== $lng.n.v) { E.keep = {}; for (const [k, n] of E.cells || []) E.keep[k] = n.v; const u = $still($route); return $nav(v === E.langs[0] ? u : '/' + v + (u === '/' ? '' : u), 1) } }
function $pre(p) { const l = $lng(); return E.langs && l !== E.langs[0] ? '/' + l + (p === '/' ? '' : p) : p }
// here("en"): عنوان نفس الصفحة بلغة ثانية. الرابط اللي يبدأ بلغة من لغات التطبيق ما ينضاف له لغة ثانية
function $here(l) { const p = E.status === 404 ? '/' : $route(); return '/' + l + (p === '/' ? '' : p) }
function $href(u) { u = $url(u); if (u[0] !== '/' || u[1] === '/' || /\.\w+$/.test(u) || /^\/_h\//.test(u)) return u; const m = E.langs && /^\/([a-z-]+)(?=[/?#]|$)/.exec(u); return m && E.langs.includes(m[1]) ? (m[1] === E.langs[0] ? u.slice(m[0].length) || '/' : u) : $pre(u) }
// ملفات ثابتة داخل مجلد: البرنامج يقول /about، والصفحة تقول /my-site/about
function $based(u) { return E.base && u[0] === '/' && u[1] !== '/' ? E.base + u : u }
function $split(u) { const m = /^([^?#]*)([^]*)$/.exec(u), s = m[1].split('/'); let l = E.langs ? E.langs[0] : E.lang, p = m[1]; if (E.langs && E.langs.slice(1).includes(s[1])) { l = s[1]; p = '/' + s.slice(2).join('/') } return { l, p: p.length > 1 ? p.replace(/\/$/, '') : p || '/', q: m[2] } }
function $match(path) {
  path = $seg(path)
  o: for (const p of $app.pages) { const m = p.re.exec(path); if (!m) continue; const a = {}; let i = 1; for (const [n, d] of p.ps || []) { let v; try { v = decodeURIComponent(m[i++]) } catch { continue o } if (d[0] === 'int') { if (!/^-?\d{1,15}$/.test(v)) continue o; v = Number(v); if ((d[1] !== null && v < d[1]) || (d[2] !== null && v > d[2])) continue o } else if (d[0] === 'kind' && !Object.hasOwn(d[1], v)) continue o; a[n] = v } return { p, a } }
  return null
}
function $guard(c) { if (!c.p.needs || $still(() => c.p.needs(c.a))) return null; return c.p.to ? $inside($still(() => c.p.to(c.a))) : '!' }
// وجهة داخل الموقع. //evil.com و /\evil.com يفهمها المتصفح كموقع ثاني، ويتجاهل السطر والتبويب داخل العنوان
function $inside(u) { u = String(u).replace(/[\t\n\r]/g, ''); return /^\/(?![/\\])/.test(u) ? u : '/' }
function $go(u) { u = String(u); if (/^https?:/i.test(u)) { if (E.leave) E.leave(u); return } if (u[0] !== '/' || $inside(u) !== u) return; const r = $still(() => $href(u)); E.went = r; if (E.ssr) return; return $pend($nav(r, 1).catch($oops)) }
// else go في الصفحة: الخادم يرد بتحويل، والمتصفح ينتقل بعد ما يخلص الرسم
function $away(u) { if (E.ssr) return $go(u()); const t = $nav.t; $pend(Promise.resolve().then(() => $nav.t === t && $go(u())).catch($oops)) }
async function $nav(url, push, hops = 0) {
  const t = $nav.t = (($nav.t || 0) + 1), { l, p, q } = $split(url), c = $match(p)
  if (!c) { if (E.leave && !E.test && !E.local) return E.leave(url); $cur.set({ none: 1 }); E.status = 404; return }
  const g = $guard(c); if (g && g !== '!' && hops < 5) return $nav($still(() => $href(g)), push, hops + 1)
  if (E.prime) { const r = await E.prime(url); if (t !== $nav.t) return; if (r.to && hops < 5) return $nav(r.to, push, hops + 1); if (r.cache) { E.cache = r.cache; E.at = r.c } if ('me' in r) $me.set(r.me) }
  E.status = 200; if (g === '!') E.status = 403
  const show = () => { if (E.moved) E.moved(url, push, l); $lng.set(l); $path.set($read(p)); $cur.set(g === '!' ? { deny: 1 } : { ...c }); $flush(); E.keep = null; if (E.arrived) E.arrived(q, push) }
  if ($app.travel && E.anim && E.doc.startViewTransition) { const v = E.doc.startViewTransition(show); v.finished.catch(() => {}); v.ready.catch(() => {}); await v.updateCallbackDone } else show()
}
function $page(q, c) {
  if (c.none || c.deny) { const n = $el(q, 'main', '_c _p'); if (c.none) $missing(n); else { const t = $el(n, 'p', '_e'); $tx(t, $env.lang === 'ar' ? 'ما عندك صلاحية لهذي الصفحة' : 'You do not have access to this page') } return }
  const w = c.p.w, n = w ? $el(q, w[0], w[1]) : q; if (n.nodeType === 1) n.$pg = 1; c.p.run(n, c.a)
}
function $start(app) {
  const shut = () => { const c = $cur(); return !!(c && c.p && c.p.needs && !c.p.needs(c.a)) }
  $app = app; const pg = p => $dyn(p, () => shut() ? $HOLD : $cur(), c => q => $page(q, c)), draw = () => $dyn(E.root, () => { const c = $cur(); return !app.layout || E.plain || (c.p && c.p.bare) ? 1 : 0 }, k => k ? pg : p => app.layout(p, pg))
  const boot = hydrate => {
    let c = $match(E.path || '/'), g = null
    if (!c) { c = E.deny ? { deny: 1 } : { none: 1 }; E.status = 404 } else if ((g = $guard(c))) { if (g !== '!') { E.redirect = $still(() => $href(g)); return } c = { deny: 1 }; E.status = 403 }
    $cur.set(c); let s = []
    if (hydrate) { $H = 1; E.root.$c = E.root.firstChild; try { $scope(draw, s); if (E.root.$c) throw $MM } catch (x) { if (x !== $MM) throw x; if (E.dev) console.warn('Hariri: server HTML differs, page drawn again'); $drop(s); s = []; $H = 0; $M = []; E.root.textContent = '' } $H = 0; if (s.length) { $flush(); return s } }
    $scope(draw, s); $flush(); return s
  }
  // تسجيل خروج أو سحب صلاحية والصفحة مفتوحة: ننقله لوجهة needs، إلا لو الكود نقله بنفسه
  const guard = () => $fx(() => {
    if (!shut()) return; const c = $cur.n.v, t = $nav.t
    $pend(new Promise(r => setTimeout(r, 0)).then(() => { const g = $cur.n.v === c && $nav.t === t && $guard(c); if (g === '!') { E.status = 403; $cur.set({ deny: 1 }) } else if (g) return $nav($still(() => $href(g)), 1).catch($oops) }))
  })
  const begin = h => { const s = boot(h); if (!E.ssr) guard(); if (E.fresh && $me.n.v) E.fresh(); if (E.saves) { E.saves.forEach(f => f()); $flush() } return s }
  return { boot: begin, nav: $nav, match: $match, flush: $flush, apply: $apply, subs: $L, me: $me, env: $env, go: $go, notice: $notice, cells: () => { const o = {}; for (const [k, n] of E.cells || []) o[k] = n.v; return o } }
}
// متغير saved: يبقى في متصفح الزائر. القيمة القديمة ما تنقبل إلا لو تطابق نوعها الحالي
function $fits(v, d) {
  const o = v !== null && typeof v === 'object' && !Array.isArray(v), k = d[0]; if (k === 'opt') return v === null || $fits(v, d[1]); if (k === 'text') return typeof v === 'string'; if (k === 'flag') return typeof v === 'boolean'; if (k === 'list') return Array.isArray(v) && v.every(x => $fits(x, d[1])); if (k === 'map') return o && Object.values(v).every(x => $fits(x, d[1]))
  if (k === 'rec') return o && Object.keys(d[1]).every(n => $fits(v[n], d[1][n])); if (k === 'kind') { const n = o ? v.$ : v, q = Object.hasOwn(d[1], n) && d[1][n]; return q === 0 ? !o : !!q && o && Object.keys(q).every(x => $fits(v[x], q[x])) } if (k === 'color') return $iscolor(v); if (k === 'size') return $issize(v); if (k === 'json') return true; if (k === 'row') return o && typeof v.id === 'string'; if (k === 'file') return o && typeof v.url === 'string'; return typeof v === 'number' && Number.isFinite(v)
}
function $saved(c, k, d) {
  if (E.disk) (E.saves ||= []).push(() => { const read = t => { try { const v = JSON.parse(t); if (t && $fits(v, d)) c.set(v) } catch {} }; read(E.disk.get(k)); $fx(() => E.disk.set(k, JSON.stringify(c()))); E.disk.on(k, read) }); return c
}
function $copy(t) { return E.copy && E.copy(t) }
function $download(name, text) { return E.download && E.download(name, text) }
function $scrollto(id) { $M.push(() => E.scroll && E.scroll(id)); if (!$P) { $P = 1; queueMicrotask($flush) } }
function $focus(id) { $M.push(() => E.focus && E.focus(id)); if (!$P) { $P = 1; queueMicrotask($flush) } }
function $confirm(t) { return E.confirm ? E.confirm(t) : true }
function $reload() { if (E.reload) E.reload() }
function $src(f) { return f && f.url }
// ─── حركة ومؤشر ورسم ───
// كل كلمة قطعة لحالها، فتتحرك لحالها. الحرف العربي ما ينفصل عن كلمته
function $words(n, v) {
  const put = (q, s) => { const w = s.split(/\s+/).filter(Boolean); n.style.setProperty('--n', String(w.length)); w.forEach((t, i) => { if (i) $tx(q, ' '); const k = $el(q, 'span', '_wd'); k.style.setProperty('--i', String(i)); $tx(k, t) }) }
  if (typeof v !== 'function') return put(n, String(v ?? '')); let last, own
  $fx(() => { const s = String(v() ?? ''); if (s === last) return; const first = last === undefined; last = s; if (first) { put(n, s); own = n.childNodes.length; return } for (; own > 0; own--) n.firstChild.remove(); const f = $frag(n); put(f, s); own = f.childNodes.length; n.insertBefore(f, n.firstChild) })
}
const $raf = f => typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : 0, $unraf = id => { if (id) cancelAnimationFrame(id) }
// رقم يمشي لقيمته الجديدة بدل ما ينط لها
function $tween(f, ms = 600) {
  const c = $cell(0); let id = 0, first = 1; $S && $S.push(() => $unraf(id))
  $fx(() => { const b = f(); $still(() => { $unraf(id); id = 0; const a = c.n.v; if (first || a === b || !E.anim || E.ssr || E.test) { first = 0; return c.set(b) } let t0 = 0; const go = t => { t0 ||= t; const k = ms > 0 ? Math.min(1, (t - t0) / ms) : 1; c.set(k === 1 ? b : a + (b - a) * (1 - (1 - k) ** 3)); id = k < 1 ? $raf(go) : 0; $flush() }; id = $raf(go) }) }); return c
}
function $frame(h) { $mount(() => { let id = 0, last = 0; const go = t => { const d = last ? Math.min(100, t - last) : 0; last = t; id = $raf(go); $run(h, d); $flush() }; id = $raf(go); $S.push(() => $unraf(id)) }) }
// مكان المؤشر داخل العنصر. along من بداية السطر: يمين في العربي ويسار في الإنجليزي
const $fit = (n, w, h) => { const f = n.$cw && w && h ? getComputedStyle(n).objectFit : '', a = w / n.$cw, b = h / n.$ch; return f === 'cover' ? Math.max(a, b) : f === 'contain' ? Math.min(a, b) : 0 }
function $spot(n, e, o) {
  const q = n.getBoundingClientRect ? n.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, f = $fit(n, q.width, q.height), kx = f ? 1 / f : n.$cw && q.width ? n.$cw / q.width : 1, ky = f ? 1 / f : n.$ch && q.height ? n.$ch / q.height : 1, x = (e.clientX || 0) - q.left - (f ? (q.width - n.$cw * f) / 2 : 0), y = (e.clientY || 0) - q.top - (f ? (q.height - n.$ch * f) / 2 : 0), part = (a, b) => b ? Math.min(1, Math.max(0, a / b)) : 0
  return { x: x * kx, y: y * ky, dx: (o ? e.clientX - o[0] : e.movementX || 0) * kx, dy: (o ? e.clientY - o[1] : e.movementY || 0) * ky, along: part(q.width && getComputedStyle(n).direction === 'rtl' ? q.width - x : x, q.width), down: part(y, q.height), width: q.width * kx, height: q.height * ky }
}
// السحب: المؤشر يبقى مع العنصر حتى لو طلع برا، واللمس ما يحرك الصفحة معه
function $hold(n) {
  if (n.$hd) return; n.$hd = 1; if (n.style.touchAction !== undefined) { n.style.touchAction = 'none'; n.style.userSelect = 'none' }
  n.addEventListener('pointerdown', e => { const b = e.target.closest?.('a,button,input,select,textarea,summary'); if (e.button || (b && b !== n && n.contains(b))) return; n.$o = [e.clientX, e.clientY]; try { n.setPointerCapture(e.pointerId) } catch {} })
  n.addEventListener('dragstart', e => { if (n.$o) e.preventDefault() }) // صورة أو كلام محدد: المتصفح يبدأ سحبه هو ويقطع سحبنا
  n.addEventListener('lostpointercapture', () => { n.$o = null })
}
function $ev(p, k, h) {
  if (E.ssr) return; const n = p.$p || p, run = v => { $run(h, v); $flush() }, on = (ev, f, o) => n.addEventListener(ev, f, o), W = E.test ? null : window
  if (k[0] !== '@') return on(k, e => { if (k === 'wheel' || k === 'contextmenu') e.preventDefault(); const m = e.deltaMode ? 16 : 1; run(k === 'wheel' ? { dx: (e.deltaX || 0) * m, dy: (e.deltaY || 0) * m } : $spot(n, e)) }, { passive: false })
  if (k === '@drag' || k === '@release') { $hold(n); if (k === '@drag') return on('pointermove', e => { if (n.$o) run($spot(n, e, n.$o)) }); for (const q of ['pointerup', 'pointercancel']) on(q, e => { if (n.$o) run($spot(n, e, n.$o)) }); return }
  if (!W) return
  if (k === '@scroll') {
    const page = n.$pg, t = page ? W : n, read = () => { const q = page ? E.doc.scrollingElement : n, mx = q.scrollWidth - q.clientWidth, my = q.scrollHeight - q.clientHeight, x = Math.abs(q.scrollLeft), y = q.scrollTop; return { x, y, along: mx > 0 ? Math.min(1, x / mx) : 0, down: my > 0 ? Math.min(1, y / my) : 0 } }
    let id = 0; const f = () => { id ||= $raf(() => { id = 0; run(read()) }) }; t.addEventListener('scroll', f, { passive: true }); if ($S) $S.push(() => { t.removeEventListener('scroll', f); $unraf(id) }); return $mount(() => { const v = read(); if (v.x || v.y) run(v) })
  }
  $mount(() => {
    let o, was = false
    if (k === '@resize') o = new ResizeObserver(() => run({ width: n.offsetWidth, height: n.offsetHeight })); else o = new IntersectionObserver(l => { const v = l.at(-1).isIntersecting; if (v === was) return; was = v; if (v === (k === '@seen')) run() }, { rootMargin: '-12% 0px' })
    o.observe(n); $S.push(() => o.disconnect())
  })
}
function $canvas(n, w, h) { for (const [k, q, v] of [['$cw', '--cw', w], ['$ch', '--ch', h]]) $on_(v, x => { n[k] = x; n.style.setProperty(q, String(x)); if (n.$again) n.$again() }) }
const $IMG = new Map()
// القلم: نفس وحدات اللوحة في كل شاشة، والألوان من ألوان البرنامج
function $pen(n, c, again) {
  const s = getComputedStyle(n), C = new Map(), ink = v => { let q = C.get(v); if (!q) C.set(v, q = String(v).replace(/var\((--[\w-]+)\)/g, (_, k) => s.getPropertyValue(k).trim()).replace(/currentcolor/gi, s.color)); return q }
  const line = (pts, f, w = 2) => { if (!pts.length) return; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (pts.length === 1) c.lineTo(pts[0][0], pts[0][1]); if (w) { c.strokeStyle = ink(f); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke() } else { c.closePath(); c.fillStyle = ink(f); c.fill() } }
  const arc = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7) }, say = (x, y, t, f, z, a) => { c.fillStyle = ink(f); c.font = `${s.fontWeight} ${z}px ${s.fontFamily}`; c.direction = s.direction; c.textAlign = a; c.textBaseline = a === 'center' ? 'middle' : 'alphabetic'; c.fillText(t, x, y) }
  return {
    width: n.$cw, height: n.$ch, rect(x, y, w, h, f, r = 0) { c.fillStyle = ink(f); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() }, circle(x, y, r, f) { arc(x, y, r); c.fillStyle = ink(f); c.fill() }, ring(x, y, r, f, w = 2) { arc(x, y, r); c.strokeStyle = ink(f); c.lineWidth = w; c.stroke() },
    line(a, b, x, y, f, w) { line([[a, b], [x, y]], f, w || 2) }, path(l, f, w) { line(l, f, w || 2) }, area(l, f) { line(l, f, 0) }, text(x, y, t, f, z = 16) { say(x, y, t, f, z, 'start') }, centered(x, y, t, f, z = 16) { say(x, y, t, f, z, 'center') },
    image(u, x, y, w, h) { u = $based($url(u)); let i = $IMG.get(u); if (!i) { i = new Image(); i.src = u; $IMG.set(u, i) } if (i.complete) { if (i.naturalWidth) c.drawImage(i, x, y, w, h) } else i.addEventListener('load', again, { once: true }) }
  }
}
// الرسمة نتيجة القيم: أي قيمة تقراها وتتغير، تنرسم من جديد
function $draw(p, h) {
  if (E.ssr || E.test) return; const n = p.$p || p
  $mount(() => {
    const c = n.getContext('2d'), v = $cell(0), again = () => { v.set(v.n.v + 1); $flush() }, o = new ResizeObserver(again), m = matchMedia('(prefers-color-scheme:dark)'); n.$again = again; o.observe(n); m.addEventListener('change', again); if (E.doc.fonts) E.doc.fonts.ready.then(() => { if (n.isConnected) again() }); $S.push(() => { o.disconnect(); m.removeEventListener('change', again); n.$again = null })
    $fx(() => {
      $drk(); v(); const W = n.$cw, H = n.$ch, k = Math.min(4, Math.max(1, ($fit(n, n.clientWidth, n.clientHeight) || n.clientWidth / W || 1) * (devicePixelRatio || 1))), w = Math.round(W * k), q = Math.round(H * k)
      if (n.width !== w) n.width = w; if (n.height !== q) n.height = q; c.setTransform(w / W, 0, 0, q / H, 0, 0); c.clearRect(0, 0, W, H); try { h($pen(n, c, again)) } catch (e) { $oops(e) }
    })
  })
}
function $menu(p, t, c, b, say) {
  const n = $el(p, 'div', c), k = $el(n, 'button', b), id = '_m' + (E.rn = (E.rn || 0) + 1); $at(k, 'type', 'button'); $at(k, 'popovertarget', id); if (say) $at(k, 'aria-label', say); $tx(k, t)
  const q = $el(n, 'div', '_c _mp'); $at(q, 'id', id); $at(q, 'popover', true); if (!E.ssr) q.addEventListener('click', e => { if (e.target.closest && e.target.closest('a,button') && q.hidePopover) q.hidePopover() }); return n
}
function $pic(v) { return $urlcss($based($url(v && v.url ? v.url : v))) }
// تشغيل فيديو أو صوت، والقفز لوقت فيه، وملء الشاشة، والمشاركة
const $by = f => { $M.push(() => !E.ssr && !E.test && $run(f)); if (!$P) { $P = 1; queueMicrotask($flush) } }, $calm = q => { if (q && q.catch) q.catch(() => {}) }
function $playback(id, on) { $by(() => { const n = E.doc.getElementById(id); if (n && n.play) on ? $calm(n.play()) : n.pause() }) }
function $seek(id, ms) { $by(() => { const n = E.doc.getElementById(id); if (n && 'currentTime' in n) n.currentTime = ms / 1000 }) }
function $fullscreen(id) { if (E.ssr || E.test) return; const D = E.doc, n = D.getElementById(id); if (D.fullscreenElement) $calm(D.exitFullscreen()); else if (n && n.requestFullscreen) $calm(n.requestFullscreen()) }
function $share(t, u) { if (E.ssr || E.test) return; const url = new URL($based($href(u)), location.href).href; if (navigator.share) $calm(navigator.share({ title: t, url })); else if (E.copy) $calm(E.copy(url)) }
export { $words, $tween, $frame, $ev, $canvas, $draw, $menu, $pic, $playback, $seek, $fullscreen, $share, $here, $flush, $saved, $cell, $memo, $fx, $still, $scope, $drop, $bind, $clean, $mount, $watch, $tick, $bg, $el, $tx, $at, $cl, $sv, $html, $icon, $md, $native, $exit, $dyn, $if, $pick, $ready, $missing, $away, $each, $move, $on, $form, $input, $radios, $dialog, $follow, $notice, $head, $me, $live, $res, $ask, $call, $mut, $change, $del, $auth, $route, $lang, $dark, $setdark, $setlang, $go, $start, $copy, $download, $scrollto, $focus, $confirm, $reload, $src, $put, $kn, $label }
