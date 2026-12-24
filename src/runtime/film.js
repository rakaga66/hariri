// وقت الفيلم: جدول واحد بالفريمات، وكل فريم ينحسب من رقمه بس. فالقفز لأي لحظة يعطي نفس الصورة كل مرة
import { $el, $at, $cell, $flush } from './client.js'
import { $noise } from './std.js'
let $C = null
function $film(p, o) {
  const F = E.film = { ...o, el: p, scenes: [], overs: [], tracks: [], flat: !E.ssr && /[?&]flat\b/.test(location.search), n: 0 }, ms = 1000 / F.fps, zoom = (f, s, n) => { const a = Math.ceil((f.o - .01) / ms), z = Math.min(s.len, f.u != null ? Math.ceil((f.u - .01) / ms) : s.len) - 1; return f.z[0] + (f.z[1] - f.z[0]) * (z > a ? Math.max(0, Math.min(1, (n - s.at - a) / (z - a))) : 0) }, fr = t => Math.round(t / ms); let look = null, v = 0; if (F.flat) p.style.background = 'none'; if (F.defs && !E.ssr) p.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute">${F.defs}</svg>`)
  F.len = s => { const f = s.feet.find(f => f.to != null); return s.len = Math.max(1, fr(s.d ?? (f ? (f.to - f.a) / f.sp + f.o : 0))) }
  // يرتب المشاهد ورا بعض. dissolve يدخل المشهد فوق آخر اللي قبله
  F.lay = () => {
    if (F.total) return F.total; let at = 0, prev = 0
    for (const s of F.scenes) {
      F.len(s); s.x = at ? Math.max(0, Math.min(fr(s.dis || 0), prev, s.len)) : 0; s.at = at - s.x; at = s.at + s.len; prev = s.len - s.x
      for (const f of s.feet) f.b = Math.min(f.to ?? Infinity, f.a + Math.max(0, Math.min(f.u ?? Infinity, s.len * ms) - f.o) * f.sp)
    }
    for (const s of F.overs) { s.at = 0; s.len = at; s.x = 0; s.el.style.setProperty('--sc', at * ms + 'ms') }
    // مشهد لقطته تختلط مع اللي فوقها ينرسم كله هنا، والمشهد اللي يشاركه انتقال مثله
    const fx = F.overs.find(s => s.fx)?.fx; for (const s of F.scenes) s.why = s.fx || (fx && s.feet.length ? fx + ' in over' : null)
    for (let go = 1; go;) { go = 0; F.scenes.forEach((s, i) => { const q = F.scenes[i + 1]; if (q?.x) for (const [a, b] of [[s, q], [q, s]]) if ((a.why || q.via) && !b.why && b.feet.length) { b.why = q.via ? 'via ' + q.via[0] : 'shares a transition'; go = 1 } }) } if (!E.ssr) for (const s of F.scenes) if (s.why) s.el.classList.add('_dr'); return F.total = Math.max(1, at)
  }
  // توقيت الكلمات بالنسبة لبداية المشهد: من كلام اللقطة نفسها، أو من voice
  const heard = s => {
    const o = [], put = (w, a, b, at, sp) => { for (const [t, x, y] of w || []) if (y > a && x < b) o.push([t, at + (x - a) / sp, at + (y - a) / sp]) }
    const feet = q => q.feet.forEach(f => put(f.w, f.a, f.b, (q.at - s.at) * ms + f.o, f.sp)); if (s.over) F.scenes.forEach(feet); else feet(s)
    if (!o.length) for (const k of F.tracks) if (k.w) put(k.w, k.a || 0, k.b ?? Infinity, (k.at || 0) - s.at * ms, 1); return o.sort((a, b) => a[1] - b[1])
  }
  const group = (w, n) => { const g = []; let c = null; for (const x of w) { const l = c?.w.at(-1); if (!c || c.w.length >= n || x[1] - l[2] > 600 || /[.!?؟…]$/.test(l[0]) || (/[,،:؛]$/.test(l[0]) && c.w.length > 1)) g.push(c = { w: [] }); c.w.push(x) } g.forEach((q, i) => { q.a = q.w[0][1]; q.b = Math.min(g[i + 1]?.w[0][1] ?? Infinity, q.w.at(-1)[2] + 300) }); return g }
  const say = (c, s, t) => {
    c.g ||= group(heard(s), c.max); const i = c.g.findIndex(g => t >= g.a && t < g.b), g = c.g[i]; let j = -1; if (g) g.w.forEach((w, k) => { if (t >= w[1]) j = k })
    if (c.i !== i) { c.i = i; c.j = -1; c.el.textContent = ''; if (g) for (const w of g.w) $el(c.el, 'span').textContent = w[0] } if (g && c.j !== j) { c.el.childNodes[c.j]?.classList.remove('_on'); c.el.childNodes[j]?.classList.add('_on'); c.j = j }
  }
  // fit: لو النص أعرض من حده نصغّر خطه لين يدخل. العرض من التخطيط نفسه، فما يتأثر بالتكبير والدوران
  F.fits = new Set(); const root = E.ssr ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize), fit = () => { for (const e of F.fits) { if (!e.isConnected) { if (e.$k) F.fits.delete(e); continue } const v = typeof e.$w === 'function' ? e.$w() : e.$w, w = parseFloat(v) * (/rem$/.test(v) ? root : 1), k = e.textContent + w; if (e.$k === k || !e.offsetWidth) continue; e.style.fontSize = ''; for (let i = 0; i < 3 && e.offsetWidth > w; i++) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * w / (e.offsetWidth + i) + 'px'; e.$k = k } }
  const show = (s, on) => { if (s.on !== on) { s.on = on; s.el.style.display = on ? '' : 'none' } }, fade = (s, o) => { if (s.o !== o) { s.o = o; s.el.style.opacity = o === 1 ? '' : o; s.el.style.mixBlendMode = o === 1 ? '' : 'plus-lighter' } }
  // الانتقالات اللي تحرّك: الجديد فوق القديم، والقديم يبقى تحته كامل فما يبان سواد
  const fast = (x, a = .07, b = 0, c = .12, d = 1) => { let l = 0, h = 1; for (let i = 0; i < 30; i++) { const t = (l + h) / 2; 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3 < x ? l = t : h = t } return 3 * b * l * (1 - l) ** 2 + 3 * d * l * l * (1 - l) + l ** 3 }
  const move = (s, k, v) => { const m = s.mv ||= {}; if ((m[k] ?? '') !== v) { m[k] = v; s.el.style[k] = v } }
  const turn = (s, i, n) => {
    const q = F.scenes[i + 1], go = (r, out) => { if (!r?.via || !r.x || n < r.at || n >= r.at + r.x) return null; const T = (n - r.at + 1) / (r.x + 1), [k, d] = r.via; if (k === 'push') { const e = fast(T), p = +((out ? -e : 1 - e) * 100).toFixed(3); return { translate: { up: `0 ${p}%`, down: `0 ${-p}%`, left: `${p}% 0`, right: `${-p}% 0` }[d] } } if (out) return null
      if (k === 'blinds') { const w = F.w / 8, o = +(w * (.08 + .92 * T)).toFixed(2); return { maskImage: `repeating-linear-gradient(90deg,#000 0 ${o}px,#0000 ${o}px ${w}px)` } } const c = F.w / 8, h = c * 8 / 9; let g = ''; for (let y = 0; y * h < F.h; y++) for (let x = 0; x < 8; x++) if ($noise(x + y * 8, i) < T) g += `M${x * c} ${y * h}h${c}v${h}h${-c}z`; return { clipPath: `path('${g || 'M0 0'}')` } }, m = { ...go(q, 1), ...go(s, 0) }
    for (const k of ['translate', 'maskImage', 'clipPath']) move(s, k, m[k] || '')
  }
  // يرسم الفريم رقم n، ويرجع وصف للحالة: لو تطابق مع اللي قبله فالصورة نفسها
  F.seek = n => {
    n = Math.max(0, Math.min(F.lay() - 1, n)); F.n = n; look ||= new MutationObserver(() => { v++ }); if (!look.on) { look.on = 1; look.observe(F.el, { childList: true, subtree: true, characterData: true, attributes: true }) }
    const all = [...F.scenes, ...F.overs]; for (const s of all) { const on = n >= s.at && n < s.at + s.len; show(s, on); if (on) { s.clock.set((n - s.at) / F.fps); for (const c of s.caps) say(c, s, (n - s.at) * ms); for (const f of s.feet) if (f.video && (f.z[0] !== 1 || f.z[1] !== 1)) f.video.style.scale = zoom(f, s, n) } } $flush(); fit()
    F.scenes.forEach((s, i) => { const q = F.scenes[i + 1]; if (s.on) { turn(s, i, n); fade(s, s.x && !s.via && n < s.at + s.x ? (n - s.at + 1) / (s.x + 1) : q?.x && !q.via && n >= q.at ? 1 - (n - q.at + 1) / (q.x + 1) : 1) } })
    let sig = ''; for (const s of all) if (s.on) { const t = (n - s.at) * ms + .01; for (const a of s.el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = t; const c = a.effect.getComputedTiming(); sig += (c.progress ?? 'x') + ',' + c.currentIteration + ';' } sig += '|' }
    if (look.takeRecords().length) v++; return v + '#' + sig
  }
  // الخطوط والصور كلها تنحمل قبل أول فريم، واللي ما انحمل ينذكر بالاسم
  F.ready = async () => {
    const bad = [], all = [...F.scenes, ...F.overs]; F.lay(); if (F.flat && window.CanvasRenderingContext2D?.prototype.drawElementImage && !/[?&]png\b/.test(location.search)) { const c = F.pad = document.createElement('canvas'); c.width = F.w; c.height = F.h; c.style.display = 'block'; c.setAttribute('content', 'drawable'); F.el.setAttribute('drawable', ''); F.el.before(c); c.append(F.el); F.ink = c.getContext('2d') } await Promise.all([...document.fonts].map(f => f.load().catch(() => bad.push('font ' + f.family)))); all.forEach(s => show(s, true)); await Promise.all([...document.images].map(i => (i.decoding = 'sync', i.loading = 'eager', i).decode().catch(() => bad.push('image ' + i.getAttribute('src'))))); await document.fonts.ready
    if (F.flat) for (const s of F.scenes) if (s.why) for (const f of s.feet) f.lay = [f.el.offsetWidth, f.el.offsetHeight]; else if (s.feet.length) hole(s); all.forEach(s => show(s, false)); F.seek(0); return [...new Set(bad)]
  }
  // وقت التصدير: الخلفية تنرسم هنا وفيها فتحة بمقاس اللقطة، واللقطة نفسها يركبها ffmpeg تحتها بدون ما تمر على المتصفح
  const hole = s => {
    const S = s.el, o = S.getBoundingClientRect(), g = document.createElement('div'), H = []; for (const f of s.feet) { const r = f.el.getBoundingClientRect(), e = x => Math.round(x / 2) * 2, q = getComputedStyle(f.el).borderTopLeftRadius, R = (parseFloat(q) || 0) * (/^[\d.]+%/.test(q) ? r.width / 100 : 1); f.box = [e(r.left - o.left), e(r.top - o.top), Math.max(2, e(r.width)), Math.max(2, e(r.height))]; H.push(`<rect x="${f.box[0]}" y="${f.box[1]}" width="${f.box[2]}" height="${f.box[3]}" rx="${f.r = Math.min(R, f.box[2] / 2, f.box[3] / 2)}"/>`) }
    g.className = '_fg'; g.style.background = getComputedStyle(S).background; g.style.mask = `linear-gradient(#000 0 0) exclude,url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}">${H.join('')}</svg>`)}') 0 0/100% 100%`; S.prepend(g); S.style.background = 'none'
  }
  // لقطات المشاهد اللي تنرسم هنا: كل فريم يوصل خام من ffmpeg بنفس مقاسه
  F.feed = l => { for (const [i, j, w, h] of l) { const f = F.scenes[i].feet[j], c = f.video = $el(f.el, 'canvas'); c.width = w; c.height = h; c.style.objectPosition = c.style.transformOrigin = `${f.c[0] * 100}% ${f.c[1] * 100}%`; f.key = i + '_' + j; f.ink = c.getContext('2d') } }
  const pull = (f, i) => f.next?.i === i ? f.next.p : fetch(`/_r/${f.key}/${i}`).then(r => { if (!r.ok) throw Error(`No picture ${i} of ${f.s}`); return r.arrayBuffer() }), live = n => F.scenes.flatMap(s => n >= s.at && n < s.at + s.len ? s.feet.filter(f => f.key).map(f => [f, n - s.at]) : [])
  const shoot = () => new Promise((ok, no) => { const t = setTimeout(() => no(Error('The browser did not draw the picture in time')), 15000); F.pad.onpaint = () => { clearTimeout(t); F.pad.onpaint = null; try { F.ink.reset(); F.ink.drawElementImage(F.el, 0, 0); ok(F.ink.getImageData(0, 0, F.w, F.h).data) } catch (e) { no(e) } }; F.pad.requestPaint() })
  // يرسم الفريم كامل بلقطاته ويرسله خام. نفس الوصف مثل last يعني ما تغيّر شي وما يرسل
  F.frame = async (n, last, m) => {
    let sig = F.seek(n); if (m) F.note(n, sig, m); await Promise.all(live(n).map(async ([f, i]) => { if (f.i !== i) { const b = await pull(f, i); f.ink.putImageData(new ImageData(new Uint8ClampedArray(b), f.video.width, f.video.height), 0, 0); f.i = i } })); for (const [f, i] of live(n)) sig += '@' + i
    if (sig === last) return sig; const d = F.pad ? await shoot() : await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))); for (const [f, i] of live(n + 1)) if (f.next?.i !== i) { f.next = { i, p: pull(f, i) }; f.next.p.catch(() => {}) }
    if (d) { const r = await fetch('/_x', { method: 'POST', body: d }); if (!r.ok) throw Error('The picture did not arrive') } return sig
  }
  // النص اللي يشوفه الناس في هذا الفريم: كم فريم يبقى، وهل يطلع من المساحة الآمنة. النص شبه الشفاف زينة فما ينحسب
  const texts = new Map(), ids = new WeakMap(), WORD = /[\p{L}\p{M}\p{N}]+/gu, LOOSE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u; let last = null, id = 0
  // كلمة وحدة على سطرين
  const cut = (g, t) => { for (const w of t.data.matchAll(WORD)) if (!LOOSE.test(w[0])) { g.setStart(t, w.index); g.setEnd(t, w.index + w[0].length); const q = g.getClientRects(); if (q.length > 1 && q[q.length - 1].top - q[0].top > q[0].height * .5) return 1 } return 0 }
  // شي مرسوم فوق الكلام: صورة أو خلفية أو كلام ثاني. الفيلم داخل canvas، والمتصفح ما يعرف وش فوق وش هناك، فنحسبها من ترتيب الرسم
  const level = q => { const c = getComputedStyle(q), z = +c.zIndex || 0; return z || (c.position !== 'static' || c.transform !== 'none' || +c.opacity < 1 ? .5 : 0) }
  const above = (q, e) => { let a = q, b = e; for (const up = new Set((function* () { for (let p = e; p; p = p.parentElement) yield p })()); !up.has(a.parentElement); a = a.parentElement); while (b.parentElement !== a.parentElement) b = b.parentElement; const x = level(a), y = level(b); return x === y ? !!(b.compareDocumentPosition(a) & 4) : x > y }
  const alpha = new Map(), seeThrough = (img, x, y) => { let d = alpha.get(img.currentSrc); if (!d) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); try { g.drawImage(img, 0, 0, 32, 32); d = g.getImageData(0, 0, 32, 32).data } catch { d = [] } alpha.set(img.currentSrc, d) } return (d[(Math.floor(y * 32) * 32 + Math.floor(x * 32)) * 4 + 3] ?? 255) < 128 }
  // وين يغطي العنصر فعلًا: صناديق، أو ولا شي لو كان شفاف أو مقصوص أو مايل
  const covers = (q, feet) => { let r = q.getBoundingClientRect(), k = 1, l = r.left, t = r.top, x = r.right, y = r.bottom; for (let p = q; p && p !== F.el; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || c.mixBlendMode !== 'normal' || c.clipPath !== 'none' || (c.maskImage || 'none') !== 'none' || (c.rotate || 'none') !== 'none' || /^matrix3d|^matrix\((?!-?[\d.e-]+, 0, 0,)/.test(c.transform)) return []; k *= +c.opacity; if (p !== q && c.overflow !== 'visible') { const o = p.getBoundingClientRect(); l = Math.max(l, o.left); t = Math.max(t, o.top); x = Math.min(x, o.right); y = Math.min(y, o.bottom) } } if (k < .5 || x <= l || y <= t) return []
    const one = { l, t, x, y, r, img: q.matches('img') ? q : null }; if (one.img || feet.has(q) || q.matches('canvas,video')) return [one]; const c = getComputedStyle(q).backgroundColor, a = /^rgba\(.*,\s*([\d.]+)\)$|\/\s*([\d.]+)\)$/.exec(c); if (!a || +(a[1] ?? a[2]) > .5) return [one]
    const R = []; if (!q.closest('[aria-hidden=true]')) for (const n of q.childNodes) if (n.nodeType === 3 && n.data.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const b of g.getClientRects()) R.push({ w: q.textContent.trim(), l: Math.max(l, b.left), t: Math.max(t, b.top + b.height * .25), x: Math.min(x, b.right), y: Math.min(y, b.bottom - b.height * .25) }) } return R }
  const under = (e, L, o, all) => { const P = [], K = [...L].slice(0, 6), own = e.textContent.trim(); /* نفس الكلمة فوق نفسها توهج أو صدى، مو تغطية */ for (const [n, r] of K.entries()) for (let i = .05; i < 1; i += .1) for (const j of [.4, .6, .76]) { const x = r.left + r.width * i, y = r.top + r.height * j; if (x >= o.left && y >= o.top && x < o.left + F.w && y < o.top + F.h) P.push([x, y, n]) } if (!P.length) return 0
    const hit = new Set(); for (const q of all) { const b = q.box; if (!P.some(([x, y]) => x > b.left && x < b.right && y > b.top && y < b.bottom) || q.el === e || q.el.contains(e) || e.contains(q.el) || !above(q.el, e)) continue; q.on ||= covers(q.el, all.feet); P.forEach(([x, y], i) => { if (q.on.some(c => c.w !== own && x > c.l && x < c.x && y > c.t && y < c.y && !(c.img && seeThrough(c.img, (x - c.r.left) / c.r.width, (y - c.r.top) / c.r.height)))) hit.add(i) }) } return K.some((_, n) => { const l = P.flatMap((p, i) => p[2] === n ? [i] : []); return l.length && l.filter(i => hit.has(i)).length >= l.length / 5 }) ? 1 : 0 }
  const read = m => {
    const o = F.el.getBoundingClientRect(), R = [], A = [m[0], m[1], F.w - m[2], F.h - m[3]], on = [...F.scenes, ...F.overs].filter(s => s.on), all = on.flatMap(s => [s.el, ...s.el.querySelectorAll('*')]).filter(q => !q.closest('svg')).map(el => ({ el, box: el.getBoundingClientRect() })).filter(q => q.box.width && q.box.height); all.feet = new Set(on.flatMap(s => s.feet.map(f => f.el)))
    for (const s of [...F.scenes, ...F.overs]) if (s.on) { const W = document.createTreeWalker(s.el, 4), one = new Map(); for (let t; (t = W.nextNode());) { if (!t.data.trim() || t.parentElement.closest('[aria-hidden=true]')) continue; const e = t.parentElement.closest('._cp') || t.parentElement; let k = 1; for (let p = e; p && p !== F.el; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden') { k = 0; break } k *= +c.opacity } if (k < .25) continue
      const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (!r.width) continue; /* مكان الحرف أعرض من حبره، ويبان في الخط الكبير */ const L = g.getClientRects(), h = L[0].height * .2, v = L[0].height * .03, b = [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top], x = e.textContent.trim().replace(/\s+/g, ' '), was = one.get(x), ex = Math.max(A[0] - b[0], A[1] - b[1] - h, b[2] - A[2], b[3] - A[3] - h); if (!was || ex < was[0]) { const co = under(e, L, o, all); one.set(x, [ex, was ? was[1] : e, L.length > 1 ? cut(g, t) : 0, co, v]) } } R.push([s, one]) } return R
  }
  F.note = (n, sig, m) => { if (!last || last.sig !== sig) last = { sig, R: read(m) }; for (const [s, one] of last.R) for (const [t, [ex, e, br, co, v]] of one) { /* العداد نص واحد مهما تغيّرت أرقامه */ const u = t.replace(/[\d\u0660-\u0669]([.,\u066b\u066c]?[\d\u0660-\u0669])*/g, '#'); const add = (k, c) => { let r = texts.get(k); if (!r) texts.set(k, r = { at: n, n: 0, out: 0, rest: 0, br: 0, co: 0, x: [] }); r.t = t; r.n++; r.br += br; r.co += co; if (c) r.c = c; if (ex > 8 + v) { /* w أول فريم برا، وrest كم فريم وقف فيه برا بدون ما يتحرك */ r.w ??= n; if (r.last === n - 1 && Math.abs(ex - r.x.at(-1)) < 1) r.rest++; r.last = n; r.out++; r.x.push(ex) } }; let c = null; if (u !== t) { c = ids.get(e); if (!c) ids.set(e, c = { id: ++id, t }); else if (c.t !== t) { c.runs = true; c.t = t } add('#' + c.id, c) } add((s.over ? 'o' : '') + (s.over ? F.overs : F.scenes).indexOf(s) + '\n' + t, c) } }
  F.texts = () => [...texts].filter(([k, r]) => !r.c || (k[0] === '#') === !!r.c.runs).map(([, { x, c, ...r }]) => ({ ...r, ex: x.sort((a, b) => a - b)[x.length >> 1] || 0 }))
  // كل صوت في الفيلم، ومتى يبدأ بالملي ثانية
  F.sounds = () => { F.lay(); const o = []; for (const s of F.scenes) { s.feet.forEach(f => { if (!f.m) o.push({ s: f.s, at: s.at * ms + f.o, a: f.a, b: f.b, sp: f.sp, v: f.v, in: f.o ? 0 : s.x * ms, out: f.u != null ? 0 : (F.scenes[F.scenes.indexOf(s) + 1]?.x || 0) * ms, foot: 1 }) }) } for (const k of F.tracks) { const s = k.in, at = (s ? s.at * ms : 0) + (k.at || 0); o.push({ s: k.s, at, a: k.a || 0, b: k.b ?? null, sp: 1, v: k.v, dk: k.dk, kind: k.kind, words: k.w }) } return o }
  F.map = () => ({ size: [F.w, F.h], fps: F.fps, total: F.lay(), loud: F.loud ?? null, scenes: F.scenes.map(s => ({ at: s.at, len: s.len, x: s.x, why: s.why, via: s.via && s.via[0], feet: s.feet.map(f => ({ lay: f.lay, s: f.s, a: f.a, b: f.b, o: f.o, sp: f.sp, z: f.z, c: f.c, box: f.box, r: f.r, words: f.w || null, k: f.k })) })), sounds: F.sounds(), voice: F.tracks.filter(k => k.kind === 'voice').map(k => ({ ...k, in: undefined })) })
  if (!E.ssr) window.$film = F
}
function $stage(p, c, f, o, over) {
  const n = $el(p, 'div', c), F = E.film, s = { el: n, clock: $cell(0), feet: [], caps: [], over, ...o }, q = $C; (over ? F.overs : F.scenes).push(s); $C = s; try { f(n, s.clock) } finally { $C = q }
  if (!over) n.style.setProperty('--sc', F.len(s) * 1000 / F.fps + 'ms'); return n
}
function $foot(p, c, o) { const n = $el(p, 'div', c), F = E.film, f = { el: n, a: 0, o: 0, sp: 1, v: 1, z: [1, 1], c: [.5, .5], ...o }; $C.feet.push(f); if (F.flat || E.ssr) return n; const v = f.video = $el(n, 'video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; f.src = '/_f/' + encodeURIComponent(f.s); // صفحة العرض تحمّلها لما يقرب وقتها
   v.style.objectPosition = v.style.transformOrigin = `${f.c[0] * 100}% ${f.c[1] * 100}%`; return n }
function $fit(n, w) { n.$w = w; if (!E.ssr) E.film.fits.add(n) }
function $caps(p, c, max) { const n = $el(p, 'div', c); $C.caps.push({ el: n, max, i: -2 }); return n }
function $sound(o) { E.film.tracks.push({ v: 1, ...o, in: $C && !$C.over ? $C : null }) }
