// hariri film: عرض، فحص، صورة لحظة، وتصدير فيديو. الفوتج ما يمر على المتصفح أبدًا: المتصفح يرسم الطبقات بس، وffmpeg يركبها فوق اللقطة
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { project, hostFor, runtime, imageSize, walk, isF, sl, Oops } from './project.js'
import { analyze, compileFilm, render } from '../compiler/index.js'
import { keeps } from '../compiler/check.js'
import { give, inputOf } from '../compiler/film.js'
import { Doc, rawInto } from '../runtime/dom.js'
import { mime } from '../runtime/node.js'
import { need, ff, probe } from './media.js'
import { openPage } from './chrome.js'
import { rgba } from './png.js'
import { seen, CW } from './seen.js'
import { PLAYER, PLAYER_JS } from './player.js'

const sec = ms => (ms / 1000).toFixed(2).replace(/\.?0+$/, '') + 's', even = n => Math.round(n / 2) * 2
export const names = P => analyze(P.rel(P.entry), hostFor(P)).ck.films
const pick = (P, name) => { const l = names(P); if (!l.length) throw new Oops('There is no film in this project. Write one with: film name'); if (!name) { if (l.length === 1) return l[0]; throw new Oops(`Which film? There are: ${l.map(d => d.name).join(', ')}`) } const d = l.find(d => d.name === name); if (!d) throw new Oops(`No film called ${name}. There are: ${l.map(d => d.name).join(', ')}`); return d }
// ─── التجهيز: ترجمة، ثم الجدول الزمني من نفس الكود، ثم قراءة الملفات اللي فيه ───
export async function prepare(P, name, o = {}) {
  const d = pick(P, name), files = walk(P.public).map(f => '/' + f), sizes = {}; for (const f of files) if (/\.(png|jpe?g|gif|webp)$/i.test(f)) { const s = imageSize(path.join(P.public, f)); if (s) sizes[f] = s }
  const host = hostFor(P), opts = { film: d.name, files: new Set(files), sizes, rules: P.conf.film || {} }
  let out = compileFilm(P.rel(P.entry), host, runtime(), opts); out.reads = host.reads; const theme = o.theme; if (theme && !out.ck.themes.has(theme)) throw new Oops(`No theme called ${theme}. There are: ${[...out.ck.themes.keys()].join(', ') || 'none. Write one with: theme name'}`)
  if (!out.ok) return { P, out, name: d.name }
  const raw = o.values || {}, F = out.ck.film, set = {}; for (const k of Object.keys(raw)) if (!F.params.some(p => p.name === k)) throw new Oops(`The film ${d.name} has no input called ${k}. It takes: ${F.params.map(inputOf).join(', ') || 'nothing'}`)
  for (const p of F.params) if (Object.hasOwn(raw, p.name)) { const q = give(p.ty, raw[p.name]); if (q.bad) throw new Oops(`${p.name}: ${q.bad}`); set[p.name] = q.v } else if (!p.init) throw new Oops(`The film ${d.name} needs ${inputOf(p)}. Give it with: --set ${p.name}=...`)
  if (theme || Object.keys(set).length) { out = compileFilm(P.rel(P.entry), host, runtime(), { ...opts, theme, set }); out.reads = host.reads; if (!out.ok) return { P, out, name: d.name } }
  const map = timeline(out), K = { P, out, map, theme, name: d.name, title: d.name, files: new Set(files), media: new Map(), host, issues: [] }; for (const s of map.sounds) s.at = Math.round(s.at * 1000) / 1000
  const all = [...new Set([...map.scenes.flatMap(s => s.feet.map(f => f.s)), ...map.sounds.map(s => s.s)])]; if (all.length) need()
  const go = async f => { const m = host.media(f); if (m === 'outside') throw new Oops(`"${f}" is outside the project folder. Move it inside, or name its folder in hariri.json: "include": ["../clips"]`); if (!m) throw new Oops(`No video or sound file "${f}" in the project. Write the path from the project folder.`); K.media.set(f, await probe(path.resolve(P.root, m))) }
  const left = [...all]; await Promise.all(Array.from({ length: 6 }, async () => { for (let f; (f = left.shift());) await go(f) })); return K
}
// كل رسائل الأفلام في المشروع: الفيلم ينفحص لحاله بهويته وقواعده
export function filmDiags(P, list) { const o = []; for (const d of list) { const r = compileFilm(P.rel(P.entry), hostFor(P), runtime(), { film: d.name, files: new Set(walk(P.public).map(f => '/' + f)), rules: P.conf.film || {} }); o.push(...r.diags) } return o }
export function timeline(out) {
  const doc = new Doc(), el = doc.createElement('div'); let err = null; const E = { doc, root: el, ssr: 1, raw: rawInto, path: '/', lang: out.lang, langs: out.langs, me: null, cache: {}, heads: {}, head() {}, oops(e) { err ||= e }, later() {} }
  vm.runInThisContext(`((E)=>{${out.ssr}\n})`, { filename: 'hariri-film.js' })(E).boot(); if (err) throw err; return E.film.map()
}
// ─── الفحص ───
const say = (K, sev, text) => K.issues.push({ sev, text })
export async function inspect(K) {
  const { map, media, P } = K, rules = P.conf.film || {}, ms = 1000 / map.fps, at = n => sec(n * ms)
  for (const s of map.scenes) for (const f of s.feet) {
    const m = media.get(f.s), where = `the scene at ${at(s.at)}`; if (!m.v) { say(K, 'error', `"${f.s}" in ${where} has no picture. Use voice or sound for it.`); continue }
    if (m.v.hdr) say(K, 'error', `"${f.s}" is HDR or wide colour (${m.v.hdr}). Turning it into a normal video changes its colours, so Hariri does not do it for you. Export it as SDR (Rec. 709) from your phone or editor first.`)
    if (f.a >= m.v.dur) say(K, 'error', `${where}: "${f.s}" ends at ${sec(m.v.dur)}, before the part that starts at ${sec(f.a)}`); else if (f.b > m.v.dur + 1.5 * ms) say(K, 'warning', `${where}: "${f.s}" ends at ${sec(m.v.dur)}, so its last picture stays for ${sec((f.b - m.v.dur) / f.sp)}`)
    if (f.words) for (const [k, t] of [['starts', f.a], ['ends', f.b]]) { const w = f.words.find(w => w[1] + 30 < t && t < w[2] - 30); if (w) say(K, rules.wholeWords ? 'error' : 'warning', `${where} ${k} at ${sec(t)}, inside the word "${w[0]}" (${sec(w[1])} to ${sec(w[2])})`) }
  }
  if (rules.keepLook) { const list = [rules.keepLook].flat(), told = new Set(); for (const f of map.scenes.flatMap(s => s.feet)) if (f.k && keeps(list, f.s) && !told.has(f.s + f.k)) { told.add(f.s + f.k); say(K, 'error', `"${f.k}" changes how "${f.s}" looks, and this project keeps it as filmed. Remove it, or take the file out of "keepLook" in hariri.json.`) }
    for (const g of list) { const d = path.resolve(P.root, g.includes('*') ? g.slice(0, g.indexOf('*')).replace(/[^\\/]*$/, '') || '.' : g); if (!fs.existsSync(d)) say(K, 'warning', `"keepLook" in hariri.json names "${g}", and there is no such file. Nothing is protected by that line.`) } }
  const end = map.total * ms; for (const q of map.sounds) {
    const m = media.get(q.s); if (!m.a) { if (!q.foot) say(K, 'error', `"${q.s}" has no sound in it`); continue } const b = Math.min(q.b ?? m.dur, m.dur), len = (b - q.a) / q.sp
    // نهاية الفيلم تقطع الصوت مثل ما يقطعه to
    const over = q.at + len > end + 40, stop = Math.min(b, q.a + (end - q.at) * q.sp), heard = Math.min(len, end - q.at), word = (q.words || []).find(w => stop < m.dur - 60 && w[1] + 30 < stop && stop < w[2] - 30)
    if (q.kind === 'voice' && over) say(K, rules.wholeWords && word ? 'error' : 'warning', `The voice "${q.s}" is cut at the end${word ? `, inside the word "${word[0]}"` : ''}: it needs ${sec(q.at + len)}, and the film is ${sec(end)}`); else if (q.kind === 'voice' && word) say(K, rules.wholeWords ? 'error' : 'warning', `The voice "${q.s}" stops at ${sec(stop)}, inside the word "${word[0]}" (${sec(word[1])} to ${sec(word[2])})`)
    if (q.kind === 'sound' && rules.longestSound && heard > rules.longestSound * 1000) say(K, 'error', `"${q.s}" plays for ${sec(heard)}. The longest sound allowed in hariri.json is ${rules.longestSound}s.`)
    if (rules.quietCuts && (q.foot || q.kind === 'voice') && stop < m.dur - 60) { const l = await tail(m.file, q.a, stop); if (l.end > l.loud - 20 && l.end > -50) say(K, 'error', `"${q.s}": the voice is still going at the cut, ${sec(stop)} (${l.end.toFixed(0)} dB, speech is ${l.loud.toFixed(0)} dB). Move the cut later.`) }
  }
  return K.issues
}
// مستوى الصوت في آخر 60 جزء من الثانية مقابل مستوى الكلام في المقطع كله
async function tail(file, a, b) {
  const r = await ff(['-ss', a / 1000, '-t', (b - a) / 1000, '-i', file, '-vn', '-ac', 1, '-ar', 16000, '-f', 's16le', 'pipe:1'].map(String)), s = new Int16Array(r.out.buffer, r.out.byteOffset, r.out.length >> 1), W = 480, L = []; for (let i = 0; i + W <= s.length; i += W) { let q = 0; for (let j = i; j < i + W; j++) q += s[j] * s[j]; L.push(20 * Math.log10(Math.sqrt(q / W) / 32768 + 1e-6)) }
  const c = [...L].sort((x, y) => x - y); return { end: Math.max(...L.slice(-2)), loud: c[Math.floor(c.length * .9)] ?? -120 }
}
// ─── خادم محلي للفيلم. يخدم ملفات الفيلم نفسه ومجلد public بس ───
export async function serveFilm(K0, { port = 0, player = false, lang = 'en', io = null } = {}) {
  let K = K0, bad = null; const subs = new Set(), csp = "default-src 'none';script-src 'self';style-src 'self' 'unsafe-inline';img-src 'self' data:;media-src 'self';font-src 'self';connect-src 'self';frame-src 'self'"
  const page = () => { const o = K.out, d = JSON.stringify({ path: '/', lang: o.lang, langs: o.langs, me: null, cache: {} }).replace(/</g, '\\u003c'); return `<!doctype html><html lang="${o.lang}" dir="${/^(ar|he|fa|ur)$/.test(o.lang) ? 'rtl' : 'ltr'}" data-mode="light"><head><meta charset="utf-8"><title>${K.name}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/app.css"></head><body><div id="app"></div><script type="application/json" id="_d">${d}</script><script type="module" src="/app.js"></script></body></html>` }
  const send = (q, s, body, type, code = 200) => { s.writeHead(code, { 'content-type': type, 'content-length': body.length, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': csp }); s.end(q.method === 'HEAD' ? '' : body) }
  const file = (q, s, f) => { const n = fs.statSync(f).size, r = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''), h = { 'content-type': mime(f), 'accept-ranges': 'bytes', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }; let a = 0, b = n - 1; if (r && (r[1] || r[2])) { a = r[1] ? +r[1] : Math.max(0, n - r[2]); b = r[1] && r[2] ? Math.min(+r[2], n - 1) : r[1] ? Math.min(a + 2097151, n - 1) : n - 1; // جزء جزء، عشان ملف كبير ما يمسك الاتصال
     if (a > b) { s.writeHead(416, { 'content-range': `bytes */${n}` }); return s.end() } h['content-range'] = `bytes ${a}-${b}/${n}` } s.writeHead(r ? 206 : 200, { ...h, 'content-length': b - a + 1 }); if (q.method === 'HEAD') return s.end(); const t = fs.createReadStream(f, { start: a, end: b }); t.on('error', () => s.destroy()); s.on('close', () => t.destroy()); t.pipe(s) }
  const S = http.createServer((q, s) => {
    if (!/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(q.headers.host || '') || !(['GET', 'HEAD'].includes(q.method) || (io && q.method === 'POST' && q.url === '/_x'))) { s.writeHead(403); return s.end() } if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); return q.on('end', () => { io.got = Buffer.concat(b); s.writeHead(204); s.end() }) } let u; try { u = decodeURIComponent(q.url.split('?')[0]) } catch { s.writeHead(400); return s.end() }
    if (u === '/' && player) return send(q, s, Buffer.from(PLAYER(lang)), 'text/html; charset=utf-8'); if (u === '/_player.js' && player) return send(q, s, Buffer.from(PLAYER_JS), 'text/javascript; charset=utf-8'); if (u === '/film') return send(q, s, Buffer.from(page()), 'text/html; charset=utf-8'); if (u === '/app.js') return send(q, s, Buffer.from(K.out.browser), 'text/javascript; charset=utf-8'); if (u === '/app.css') return send(q, s, Buffer.from(K.out.css), 'text/css; charset=utf-8')
    if (u === '/_info' && player) return send(q, s, Buffer.from(JSON.stringify({ name: K.name, map: K.map, bad, issues: K.issues })), 'application/json'); if (u === '/_live' && player) { s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); s.write(':\n\n'); subs.add(s); return s.on('close', () => subs.delete(s)) }
    if (io && u.startsWith('/_r/')) { const [k, i] = u.slice(4).split('/'); return io.pull(k, +i).then(b => { s.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': b.length, 'cache-control': 'no-store' }); s.end(b) }, e => { io.err ||= e; s.writeHead(500); s.end() }) }
    if (u.startsWith('/_f/')) { const m = K.media.get(u.slice(4)); if (m) return file(q, s, m.file) } else if (K.files.has(u)) { const f = path.join(K.P.public, u); if (isF(f)) return file(q, s, f) } s.writeHead(404); s.end()
  })
  await new Promise((ok, no) => { S.once('error', no); S.listen(port, '127.0.0.1', ok) }); return { url: `http://127.0.0.1:${S.address().port}`, set(k, e) { if (k) K = k; bad = e || null; for (const s of subs) s.write('data: 1\n\n') }, close: () => new Promise(r => { for (const s of subs) s.end(); S.closeAllConnections?.(); S.close(r) }) }
}
// ─── صورة اللقطات: كل جزء بين حدّين له وصف ffmpeg واحد ───
const BT709 = 'setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709', black = (W, H, fps) => `color=c=black:s=${W}x${H}:r=${fps},format=yuv420p,${BT709}`
const spans = map => { const o = []; map.scenes.forEach((s, i) => { const n = map.scenes[i + 1], e = n ? n.at : s.at + s.len; if (e > s.at + s.x) o.push({ a: s.at + s.x, b: e, i }); if (n?.x) o.push({ a: n.at, b: n.at + n.x, i, j: i + 1 }) }); return o }
function side(K, map, s, a, n, inputs) { // لقطات مشهد واحد من الفريم a وبعدد n
  const [W, H] = map.size, fps = map.fps, f$ = x => +x.toFixed(6), G = [], off = a - s.at; let last = null
  s.feet.forEach((f, k) => {
    const m = K.media.get(f.s).v, [x, y, w, h] = f.box, src = (f.a + off * 1000 / fps * f.sp) / 1000, pad = Math.min(src, .5), i = inputs.length, id = `${s.at}_${k}`, cover = Math.max(w / m.w, h / m.h), [z0, z1] = f.z, mv = z0 !== z1, K0 = mv ? Math.max(1, Math.min(2, Math.max(z0, z1))) : z0
    inputs.push(['-ss', f$(src - pad), '-t', f$(n / fps * f.sp + pad + 1), '-i', K.media.get(f.s).file]); const sw = Math.max(even(m.w * cover * K0), even(w * (mv ? K0 : 1))), sh = Math.max(even(m.h * cover * K0), even(h * (mv ? K0 : 1))), cw = mv ? even(w * K0) : w, ch = mv ? even(h * K0) : h
    const same = sw === m.w && sh === m.h && m.matrix === 'bt709' && m.range === 'tv', p = [`setpts=(PTS-${f$(pad)}/TB)/${f$(f.sp)}`, `fps=${fps}:start_time=0`, `tpad=stop_mode=clone:stop=${n}`]; if (!same) p.push(`scale=${sw}:${sh}:in_color_matrix=${m.matrix}:in_range=${m.range}:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int`); p.push('setsar=1')
    if (cw !== sw || ch !== sh) p.push(`crop=${cw}:${ch}:${even((sw - cw) * f.c[0])}:${even((sh - ch) * f.c[1])}`)
    if (mv) { const Z = `(${f$(z0)}+${f$(z1 - z0)}*(${off}+on-1)/${Math.max(1, s.len - 1)})`, l = `${f$(f.c[0])}*W*(1-1/${Z})`, t = `${f$(f.c[1])}*H*(1-1/${Z})`; p.push('format=yuv444p', `perspective=x0='${l}':y0='${t}':x1='${l}+W/${Z}':y1='${t}':x2='${l}':y2='${t}+H/${Z}':x3='${l}+W/${Z}':y3='${t}+H/${Z}':sense=source:interpolation=cubic:eval=frame`); if (cw !== w || ch !== h) p.push(`scale=${w}:${h}:flags=bicubic+accurate_rnd+full_chroma_int`) }
    p.push('format=yuv420p', BT709); G.push(`[${i}:v:0]${p.join(',')}[f${id}]`)
    if (!last && !x && !y && w === W && h === H) last = `f${id}`; else { if (!last) { G.push(`${black(W, H, fps)}[k${id}]`); last = `k${id}` } G.push(`[${last}][f${id}]overlay=${x}:${y}:format=yuv420[o${id}]`); last = `o${id}` }
  })
  return { G, last }
}
function base(K, map, sp, a, b) { // رقم الفريم في blend نحسبه من الوقت: العداد N يبدأ من 0 في نسخ من ffmpeg ومن 1 في نسخ
  // وصف الصورة بين الفريمين a وb داخل جزء واحد. null لو ما فيها لقطة
  const inputs = [], A = map.scenes[sp.i], B = sp.j != null ? map.scenes[sp.j] : null, n = b - a, one = q => q?.feet.length && !q.why ? side(K, map, q, a, n, inputs) : null, x = one(A), y = one(B); if (!x && !y) return null
  if (x && y) { // كل نقطة: اللقطة اللي تغطيها كاملة، والخلطة بس وين يلتقون. الشفافية فوقهم تكمل الباقي
    const T = `(round(T*${map.fps})+${a - sp.a + 1})/${B.x + 1}`, [W, H] = map.size, px = 'X/SW', py = 'Y/SH', full = q => q.feet.some(f => !f.r && f.box[0] <= 0 && f.box[1] <= 0 && f.box[0] + f.box[2] >= W && f.box[1] + f.box[3] >= H)
    const inside = q => q.feet.map(({ box: [x, y, w, h], r = 0 }) => `lte(hypot(max(max(${x + r}-${px},${px}-${x + w - r - 1}),0),max(max(${y + r}-${py},${py}-${y + h - r - 1}),0)),${r})`).join('+'), mix = `A*(1-${T})+B*${T}`, e = full(A) ? (full(B) ? mix : `if(${inside(B)},${mix},A)`) : full(B) ? `if(${inside(A)},${mix},B)` : `if(${inside(B)},if(${inside(A)},${mix},B),A)`
    return { inputs, G: [...x.G, ...y.G, `[${x.last}][${y.last}]blend=all_expr='${e}':shortest=1[base]`] }
  } const q = x || y; return { inputs, G: [...q.G, `[${q.last}]null[base]`] }
}
// وسم الألوان ينكتب على الصورة نفسها قبل المرمّز. بدونه ffmpeg يحسبها bt601 ويحوّلها مرة زيادة، فيتغير اللون
const TAGS = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'], OVER = '[o]scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int,format=yuva420p[ov]'
// ─── التصدير ───
// اللقطات اللي تنرسم داخل المتصفح: ffmpeg واحد لكل لقطة، يعطي فريماتها بالترتيب خام RGBA
function feeds(K) {
  const L = new Map(), io = { got: null, err: null }; io.plan = map => map.scenes.flatMap((s, i) => s.why ? s.feet.map((f, j) => {
    const m = K.media.get(f.s).v, [W, H] = map.size, [bw, bh] = f.lay[0] >= 16 && f.lay[1] >= 16 ? f.lay : [W, H], k = Math.min(1, Math.max(bw / m.w, bh / m.h) * 1.5 * Math.max(...f.z), Math.sqrt(2.1 * W * H / (m.w * m.h))), w = even(m.w * k), h = even(m.h * k); L.set(`${i}_${j}`, { s, f, w, h, fps: map.fps, next: -1, p: null, q: Promise.resolve() }); return [i, j, w, h]
  }) : [])
  const open = (x, i) => { x.p?.kill(); const f$ = v => +v.toFixed(6), { f, fps, w, h } = x, m = K.media.get(f.s), late = Math.max(0, Math.ceil((f.o - .01) * fps / 1000)), wait = Math.max(0, late - i), src = (f.a + Math.max(0, i - late) * 1000 / fps * f.sp) / 1000, pad = Math.min(src, .5), n = x.s.len - i; x.p = spawn('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-ss', f$(src - pad), '-t', f$(n / fps * f.sp + pad + 1), '-i', m.file, '-an', '-vf', `setpts=(PTS-${f$(pad)}/TB)/${f$(f.sp)},fps=${fps}:start_time=0,tpad=start_mode=clone:start=${wait}:stop_mode=clone:stop=${n},scale=${w}:${h}:in_color_matrix=${m.v.matrix}:in_range=${m.v.range}:out_range=pc:flags=bicubic+accurate_rnd+full_chroma_int,format=rgba`, '-frames:v', n, '-f', 'rawvideo', 'pipe:1'].map(String), { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }); x.err = ''; x.p.stderr.on('data', d => { x.err = (x.err + d).slice(-2000) }); x.p.once('error', e => { x.err ||= e.message }); x.next = i }
  // نجمع القطع بأنفسنا ونوقف القراءة بعد فريمين جاهزين، فالذاكرة ما تكبر لو المتصفح أبطأ من ffmpeg
  const feedOf = x => { const o = x.p.stdout, z = x.z = { l: [], n: 0, end: false, go: null }; o.on('data', d => { z.l.push(d); z.n += d.length; if (z.n >= x.w * x.h * 8) o.pause(); z.go?.() }); o.on('close', () => { z.end = true; z.go?.() }) }
  const take = async (x, i) => {
    if (x.next !== i) { open(x, i); feedOf(x) } const n = x.w * x.h * 4, z = x.z; while (z.n < n && !z.end) await new Promise(r => { z.go = r }); z.go = null
    if (z.n < n) throw new Oops(`"${x.f.s}" gave no picture ${i}${x.err ? ': ' + x.err.trim().split('\n').at(-1) : ''}`); const b = Buffer.concat(z.l, z.n); z.l = z.n > n ? [b.subarray(n)] : []; z.n -= n; x.next = i + 1; if (x.next >= x.s.len) { x.p.kill(); x.next = -1 } else if (z.n < n * 2) x.p.stdout.resume(); return b.subarray(0, n)
  }
  io.pull = (k, i) => { const x = L.get(k); if (!x || !(i >= 0 && i < x.s.len)) return Promise.reject(new Oops('No such picture')); return x.q = x.q.catch(() => {}).then(() => take(x, i)) }; io.close = () => { for (const x of L.values()) x.p?.kill() }; return io
}
export async function draw(K, f) { const io = feeds(K), S = await serveFilm(K, { io }); let g = null; try { g = await openPage(S.url + '/film?flat' + (K.png ? '&png' : ''), { width: K.map.size[0], height: K.map.size[1] }); const bad = await g.eval('$film.ready()'); if (bad.length) throw new Oops(`These did not load:\n  ${bad.join('\n  ')}`); if (g.errors.length) throw new Oops(g.errors[0]); const map = await g.eval('$film.map()'), plan = io.plan(map); if (plan.length) await g.eval(`$film.feed(${JSON.stringify(plan)})`)
  // فريم واحد: وصفه، وصورته لو تغيّر عن last
  g.frame = async (n, last = '', m = null) => { io.got = null; let sig; try { sig = await g.eval(`$film.frame(${n},${JSON.stringify(last)},${JSON.stringify(m)})`) } catch (e) { throw io.err || e } if (sig === last) return { sig }; return { sig, data: io.got || (await rgba(await g.shot())).data } }
  return await f(g, map) } finally { io.close(); await g?.close(); await S.close() } }
export async function stills(K, frames, files) {
  need(); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-still-')); try {
    return await draw(K, async (g, map) => { for (let i = 0; i < frames.length; i++) { const n = Math.max(0, Math.min(map.total - 1, frames[i])); const o = path.join(dir, 'o.rgba'); fs.writeFileSync(o, (await g.frame(n)).data); const sp = spans(map).find(q => n >= q.a && n < q.b), b = sp && base(K, map, sp, n, n + 1), inp = b ? b.inputs : [], [W, H] = map.size; fs.mkdirSync(path.dirname(path.resolve(files[i])), { recursive: true })
      await ff([...inp.flat(), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', o, '-filter_complex', [...(b ? b.G : [`${black(W, H, map.fps)}[base]`]), `[${inp.length}:v]null[o]`, OVER, `[base][ov]overlay=format=yuv420,scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int,format=rgb24[out]`].join(';'), '-map', '[out]', '-frames:v', '1', '-update', '1', path.resolve(files[i])].map(String)) } })
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}
export async function exportFilm(K, file, { log = () => {}, crf = 17 } = {}) {
  need(); const t0 = performance.now(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-export-')), out = path.resolve(file), part = path.join(dir, 'out' + (path.extname(out) || '.mp4')), stat = { shots: 0 }
  try {
    const loud = await audio(K, path.join(dir, 'a.wav')), sound = loud && path.join(dir, 'a.wav')
    await draw(K, async (g, map) => {
      const [W, H] = map.size, fps = map.fps, sps = spans(map); let list = null
      if (map.scenes.some(s => s.feet.length && !s.why)) { // كل جزء بدون أي فقد، وبعدد فريمات مضبوط
        const L = []; for (let i = 0; i < sps.length; i++) { const sp = sps[i], n = sp.b - sp.a, f = path.join(dir, `s${i}.mp4`), b = base(K, map, sp, sp.a, sp.b); log(`footage ${i + 1}/${sps.length}`); await ff([...(b ? b.inputs.flat() : []), '-filter_complex', (b ? b.G : [`${black(W, H, fps)}[base]`]).join(';'), '-map', '[base]', '-frames:v', n, '-r', fps, '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p', ...TAGS, '-video_track_timescale', fps * 512, f].map(String)); L.push(`file '${path.basename(f)}'`) } list = path.join(dir, 'list.txt'); fs.writeFileSync(list, L.join('\n') + '\n')
      }
      const enc = ff([...(list ? ['-f', 'concat', '-safe', '0', '-i', list] : ['-f', 'lavfi', '-i', black(W, H, fps)]), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-framerate', fps, '-i', 'pipe:0', ...(sound ? ['-i', sound] : []), '-filter_complex', `[0:v]setpts=N/(${fps}*TB)[b];[1:v]setpts=N/(${fps}*TB)[o];${OVER};[b][ov]overlay=format=yuv420:shortest=1,format=yuv420p,${BT709}[v]`, '-map', '[v]', ...(sound ? ['-map', '2:a', '-c:a', 'aac', '-b:a', '192k'] : []), '-frames:v', map.total, '-r', fps, '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-pix_fmt', 'yuv420p', ...TAGS, '-movflags', '+faststart', part].map(String).filter(x => x !== '-nostdin'), { input: true })
      try { const m = safe(K); let png = null, job = g.frame(0, '', m); for (let n = 0; n < map.total; n++) { const r = await job; if (r.data) { png = r.data; stat.shots++ } job = n + 1 < map.total ? g.frame(n + 1, r.sig, m) : null; job?.catch(() => {}); const w = enc.write(png); if (w) await w; if (n % 15 === 0) log(`frame ${n + 1}/${map.total}`) } if (g.errors.length) throw new Oops(g.errors[0]); await enc.end(); legible(K, await g.eval('$film.texts()')) } catch (e) { enc.kill(); throw e }
    })
    const m = await probe(part); if (m.v.frames !== K.map.total) throw new Oops(`The file has ${m.v.frames} frames, and the film has ${K.map.total}`); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.copyFileSync(part, out); await shown(K, part); return { file: out, bytes: fs.statSync(out).size, frames: K.map.total, dur: m.dur, loud, shots: stat.shots, ms: performance.now() - t0 }
  } finally { for (let i = 0; i < 10; i++) try { fs.rmSync(dir, { recursive: true, force: true }); break } catch { await new Promise(r => setTimeout(r, 200)) } }
}
// ─── الصوت: كل مقطع في مكانه بالعيّنة، وتلاشي 8 أجزاء من الألف في الأطراف عشان ما يطلع صوت طقة ───
async function audio(K, file) {
  const { map, media } = K, total = map.total / map.fps, L = map.sounds.filter(q => media.get(q.s).a).map(q => { const m = media.get(q.s), b = Math.min(q.b ?? m.dur, m.dur); return { ...q, m, len: Math.min((b - q.a) / 1000 / q.sp, total - q.at / 1000), b } }).filter(q => q.len > .01 && q.v > 0); if (!L.length) return null
  const f$ = x => +x.toFixed(6), G = L.map((q, i) => { const tempo = []; let t = q.sp; while (t < .5) { tempo.push('atempo=0.5'); t /= .5 } if (t !== 1) tempo.push(`atempo=${f$(t)}`); const fi = Math.max(.008, (q.in || 0) / 1000), fo = Math.max(.008, (q.out || 0) / 1000); return `[${i}:a:0]aresample=48000,${q.m.a.ch === 1 ? 'pan=stereo|c0=c0|c1=c0' : 'aformat=channel_layouts=stereo'},aformat=sample_fmts=fltp,${[...tempo, `atrim=0:${f$(q.len)}`, `volume=${f$(q.v)}`, `afade=t=in:d=${f$(fi)}`, `afade=t=out:st=${f$(Math.max(0, q.len - fo))}:d=${f$(fo)}`, `adelay=${Math.round(q.at * 48)}S:all=1`].join(',')}[a${i}]` })
  const inp = L.flatMap(q => ['-ss', q.a / 1000, '-t', (q.b - q.a) / 1000, '-i', q.m.file]), mix = `${L.length > 1 ? `${L.map((_, i) => `[a${i}]`).join('')}amix=inputs=${L.length}:normalize=0:dropout_transition=0` : '[a0]anull'},apad,atrim=0:${f$(total)}[mix]`, raw = file.replace(/\.wav$/, '-raw.wav')
  // duck: المؤثر ينخفض وقت الكلام بس. نقيس الصوت البشري كل 10 أجزاء من الألف ونكتب منه مسار مستوى بنفس طول الفيلم
  if (L.some(q => q.dk != null && q.dk < 1)) { const V = L.map((q, i) => [q, i]).filter(([q]) => q.kind === 'voice' || (q.foot && !L.some(v => v.kind === 'voice'))); if (V.length) {
    const r = await ff([...V.flatMap(([q]) => ['-ss', q.a / 1000, '-t', (q.b - q.a) / 1000, '-i', q.m.file]), '-filter_complex', V.map(([q], k) => `[${k}:a:0]aresample=16000,pan=mono|c0=c0,adelay=${Math.round(q.at * 16)}S:all=1[v${k}]`).join(';') + `;${V.map((_, k) => `[v${k}]`).join('')}amix=inputs=${V.length}:normalize=0,apad,atrim=0:${f$(total)}[v]`, '-map', '[v]', '-f', 's16le', 'pipe:1'].map(String)), s = new Int16Array(r.out.buffer.slice(r.out.byteOffset, r.out.byteOffset + r.out.length - r.out.length % 2)), e = []
    for (let i = 0; i < s.length; i += 160) { let p = 0; const n = Math.min(160, s.length - i); for (let j = 0; j < n; j++) p += s[i + j] ** 2; e.push(Math.sqrt(p / n) / 32768) } const top = [...e].sort((a, b) => a - b)[Math.floor(e.length * .95)] || 0, on = e.map(x => x > top * .06); let g = 0; const line = on.map((_, i) => { const want = on.slice(i, i + 6).some(Boolean) || on.slice(Math.max(0, i - 12), i).some(Boolean) ? 1 : 0; g += (want - g) * (want ? .3 : .06); return g })
    for (const [i, q] of L.entries()) if (q.dk != null && q.dk < 1) { const n = Math.ceil(q.len * 1000), b = Buffer.alloc(n * 4); for (let k = 0; k < n; k++) b.writeFloatLE(1 - (1 - q.dk) * (line[Math.min(line.length - 1, Math.floor((q.at + k) / 10))] ?? 0), k * 4); const f = file.replace(/\.wav$/, `-g${i}.f32`), x = inp.filter(a => a === '-i').length; fs.writeFileSync(f, b); inp.push('-f', 'f32le', '-ar', '1000', '-ac', '1', '-i', f); G[i] = G[i].replace(',adelay=', `[p${i}];[${x}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,aformat=sample_fmts=fltp[g${i}];[p${i}][g${i}]amultiply,adelay=`) } } }
  await ff([...inp, '-filter_complex', [...G, mix].join(';'), '-map', '[mix]', '-c:a', 'pcm_f32le', raw].map(String)); const M = async (f, I = -14) => { const r = await ff(['-i', f, '-af', `loudnorm=I=${I}:TP=-1:LRA=11:print_format=json`, '-f', 'null', '-'], { level: 'info' }); return JSON.parse(/\{[^{}]*\}\s*$/.exec(r.err.slice(0, r.err.lastIndexOf('}') + 1))[0]) }
  const m = await M(raw, map.loud ?? -14), n = v => Number.isFinite(+v) ? +v : null; let how = 'as it is'
  if (map.loud != null && n(m.input_i) !== null) { how = `set to ${map.loud}`; await ff(['-i', raw, '-af', `loudnorm=I=${map.loud}:TP=-1:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`, '-c:a', 'pcm_f32le', file]) }
  else if (n(m.input_tp) > -.1) { how = 'peaks held under -1 dB'; await ff(['-i', raw, '-af', 'alimiter=limit=0.891:level=0', '-c:a', 'pcm_f32le', file]) } else fs.renameSync(raw, file)
  const e = how === 'as it is' ? m : await M(file); return { lufs: n(e.input_i), peak: n(e.input_tp), how }
}
// ─── بعد الرسم: النص ينقرا، والصورة ما تأذي أحد وما فيها سواد ───
const safe = K => { const s = K.P.conf.film?.safeArea; return s || [0, 0, 0, 0] }
export function legible(K, T) {
  const r = K.P.conf.film || {}, fps = K.map.fps, min = r.readFrames || 5, at = n => sec(n * 1000 / fps), q = t => `"${t.length > 40 ? t.slice(0, 39) + '…' : t}"`
  for (const t of T) { if (t.n < min) say(K, r.readFrames ? 'error' : 'warning', `${q(t.t)} at ${at(t.at)} stays for ${t.n} ${t.n === 1 ? 'frame' : 'frames'}. Nobody can read it in that time: give it ${min} or more.`); const all = t.out > t.n / 2; if (all || (r.safeArea ? t.out / fps > .5 || t.rest / fps > .25 : t.rest / fps > .5)) say(K, r.safeArea ? 'error' : 'warning', `${q(t.t)} at ${at(t.out < t.n ? t.w : t.at)} is ${Math.round(t.ex)}px outside ${r.safeArea ? 'the safe area' : 'the picture'}${t.out < t.n ? ` for ${at(t.out)}` : ''}. Make it smaller, move it, or use fit.`)
    if (t.br > t.n / 2) say(K, 'warning', `${q(t.t)} at ${at(t.at)} breaks in the middle of a word, because the word is wider than its place. Make it smaller, or use fit.`); if (t.co > t.n / 2) say(K, 'warning', `${q(t.t)} at ${at(t.at)} has something drawn over it. Move one of the two. If the words are only a pattern, add decorative.`) }
}
export async function shown(K, file) {
  const r = K.P.conf.film || {}, { size: [W, H], fps } = K.map, h = Math.max(2, Math.round(CW * H / W)), x = await ff(['-i', file, '-vf', `scale=${CW}:${h}:flags=area:in_color_matrix=bt709:in_range=tv,format=rgb24`, '-f', 'rawvideo', 'pipe:1']), v = seen(x.out, CW, h, fps), at = n => sec(n * 1000 / fps)
  for (const [f, m] of [[v.flash, 'flashes'], [v.red, 'red flashes']]) if (f) say(K, r.noFlashing ? 'error' : 'warning', `${f.n} ${m} in one second from ${at(f.at)}, on a quarter of the picture or more. More than three can cause a seizure: make them fewer, smaller or softer.`)
  if (v.black.first && v.black.all < v.total) say(K, r.noBlack ? 'error' : 'warning', 'The first picture is black. That is what people see before the film plays.'); for (const [k, n] of r.noBlack ? [...v.gaps, ...v.blank.filter(([k, n]) => !v.gaps.some(([a, b]) => a < k + n && k < a + b))].sort((a, b) => a[0] - b[0]) : v.gaps) say(K, r.noBlack ? 'error' : 'warning', `${n === 1 ? 'One black frame' : n + ' black frames'} at ${at(k)}, between two pictures.`)
  if (r.longestStill && v.long.n / fps > r.longestStill) say(K, 'error', `Nothing moves for ${at(v.long.n)} from ${at(v.long.at)}. The longest allowed in hariri.json is ${r.longestStill}s.`); return v
}
// ─── الأمر ───
const TIME = /^(\d+(?:\.\d+)?|\.\d+)(ms|s|f)?$/, when = (t, fps) => { const m = TIME.exec(t); if (!m) throw new Oops(`${t} is not a time. Write 1.5s, 400ms or a frame such as 45f`); return m[2] === 'f' ? Math.round(m[1]) : Math.round((m[2] === 'ms' ? m[1] / 1000 : +m[1]) * fps + 1e-6) }
// الهوية في اسم الملف، عشان نسخة ما تمسح نسخة
const fileOf = K => K.name + (K.theme ? '-' + K.theme : ''), values = o => { let v = {}; if (o.with) { if (!isF(String(o.with))) throw new Oops(`No file ${o.with}`); try { v = JSON.parse(fs.readFileSync(o.with, 'utf8')) } catch (e) { throw new Oops(`${o.with} is not valid JSON: ${e.message}`) } if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Oops(`${o.with} has to be a JSON object: { "price": 5 }`) } for (const s of [o.set || []].flat()) { const m = /^([^=]+)=([\s\S]*)$/.exec(s); if (!m) throw new Oops(`Write --set name=value, not --set ${s}`); v[m[1].trim()] = m[2] } return v }
const size = n => n < 1e6 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB'
export async function film(o, { lang, tty, color }) {
  const [sub = 'list', name, ...rest] = o._, P = project(typeof o.at === 'string' ? o.at : '.'), report = out => { const by = f => out.mods.find(m => m.file === f)?.src || ''; for (const d of out.diags) console.log(render(d, by(d.file), { color: tty, lang })); return !out.diags.some(d => d.sev === 'error') }, tell = K => { for (const i of K.issues) if (!i.told) console.log(`${color(i.sev === 'error' ? 31 : 33, i.sev)}  ${i.text}`); return !K.issues.some(i => i.sev === 'error') }
  if (sub === 'list') { const l = names(P); if (!l.length) return console.log('There is no film in this project. Write one with: film name'); for (const d of l) { const [w, h] = d.set.size?.v || [1080, 1920]; console.log(`${d.name}  ${w}x${h}  ${d.set.fps?.v || 30} fps${d.params.length ? '  ' + d.params.map(inputOf).join(', ') : ''}`) } return }
  if (!['play', 'check', 'frame', 'sheet', 'export'].includes(sub)) throw new Oops(`Unknown: hariri film ${sub}. There are: play, check, frame, sheet, export`)
  // frame وsheet: أول كلمة ممكن تكون وقت لو المشروع فيه فيلم واحد
  const opt = { theme: typeof o.theme === 'string' ? o.theme : null, values: values(o) }, times = sub === 'frame' ? [...(name && TIME.test(name) ? [name] : []), ...rest] : [], who = sub === 'frame' && name && TIME.test(name) ? null : name, K = await prepare(P, who, opt); if (!report(K.out)) { if (sub !== 'play') { process.exitCode = 1; return } }
  if (sub === 'play') return play(P, who, opt, K, { port: +(o.port || 3100), lang })
  await inspect(K); const good = tell(K); for (const i of K.issues) i.told = 1; const M = K.map, len = sec(M.total * 1000 / M.fps); if (!good) { process.exitCode = 1; return }
  if (sub === 'check' && o.text) { await draw(K, async (g, map) => { const m = safe(K); await g.eval(`(async()=>{for(let n=0;n<${map.total};n++)$film.note(n,$film.seek(n),${JSON.stringify(m)})})()`); legible(K, await g.eval('$film.texts()')) }); K.issues = K.issues.filter(i => !i.told); if (!tell(K)) process.exitCode = 1 }
  if (sub === 'check') { console.log(`${K.name}  ${M.size.join('x')}  ${M.fps} fps  ${len}  ${M.total} frames  ${M.scenes.length} ${M.scenes.length === 1 ? 'scene' : 'scenes'}`); for (const s of M.scenes) console.log(`  ${sec(s.at * 1000 / M.fps).padEnd(8)} ${sec(s.len * 1000 / M.fps).padEnd(8)}${s.x ? `${s.via || 'dissolve'} ${sec(s.x * 1000 / M.fps)}  ` : ''}${s.feet.map(f => `${f.s} ${sec(f.a)}..${sec(f.b)}`).join('  ')}${s.why && s.feet.length ? `  drawn with its picture (${s.why})` : ''}`); return }
  const base = typeof o.out === 'string' ? o.out : null
  if (sub === 'frame') { if (!times.length) throw new Oops('Which moment? For example: hariri film frame promo 1.5s'); const f = base || path.join(P.root, 'films', `${fileOf(K)}.png`), F = times.map((t, i) => times.length === 1 ? f : f.replace(/(\.\w+)?$/, x => `-${i + 1}${x || '.png'}`)); await stills(K, times.map(t => when(t, M.fps)), F); for (const x of F) console.log(sl(path.relative(process.cwd(), path.resolve(x)))); return }
  if (sub === 'sheet') { const n = Math.min(+(o.count || 12) || 12, 60, M.total), F = Array.from({ length: n }, (_, i) => Math.round(i * (M.total - 1) / Math.max(1, n - 1))), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-sheet-')), out = path.resolve(base || path.join(P.root, 'films', `${fileOf(K)}-sheet.png`)); try { await stills(K, F, F.map((_, i) => path.join(dir, `${String(i).padStart(3, '0')}.png`))); const cols = Math.ceil(Math.sqrt(n * M.size[1] / M.size[0])) || 1; fs.mkdirSync(path.dirname(out), { recursive: true }); await ff(['-framerate', '1', '-i', path.join(dir, '%03d.png'), '-vf', `scale=${M.size[0] >= M.size[1] ? 480 : 270}:-2,tile=${cols}x${Math.ceil(n / cols)}:padding=6:margin=6:color=gray`, '-frames:v', '1', '-update', '1', out]) } finally { fs.rmSync(dir, { recursive: true, force: true }) } console.log(`${sl(path.relative(process.cwd(), out))}  ${F.map(x => sec(x * 1000 / M.fps)).join(' ')}`); return }
  const out = base || path.join(P.root, 'films', fileOf(K) + '.mp4'); if (!/\.(mp4|mov|mkv)$/i.test(out)) throw new Oops('--out has to end with .mp4, .mov or .mkv'); const line = s => { if (tty && !o.quiet) process.stdout.write(`\r\x1b[K${s}`) }, r = await exportFilm(K, out, { log: line, crf: o.quality ? Math.max(0, Math.min(40, +o.quality)) : 17 }); line('')
  console.log(`${sl(path.relative(process.cwd(), r.file))}  ${M.size.join('x')}  ${M.fps} fps  ${len}  ${size(r.bytes)}  drawn in ${(r.ms / 1000).toFixed(1)}s`); if (r.loud) console.log(`sound ${r.loud.lufs?.toFixed(1) ?? 'silent'} LUFS, peak ${r.loud.peak?.toFixed(1) ?? '-'} dB, ${r.loud.how}`); if (r.loud?.lufs > -9) say(K, 'warning', `The sound is very loud: ${r.loud.lufs.toFixed(1)} LUFS. The apps people watch in turn it down to about -14, and it stays squashed. Write loudness -14 in the film.`); if (!tell(K)) { console.log('The file is written, but it breaks the rules in hariri.json'); process.exitCode = 1 } return r
}
async function play(P, who, opt, K, { port, lang }) {
  const text = K => K.out.ok ? null : K.out.diags.filter(d => d.sev === 'error').map(d => render(d, K.out.mods.find(m => m.file === d.file)?.src || '', { color: false, lang })).join('\n'), S = await serveFilm(K.out.ok ? (await inspect(K), K) : { ...K, files: new Set(), media: new Map(), issues: [] }, { port, player: true, lang }); if (!K.out.ok) S.set(null, text(K))
  console.log(`${K.name}  ${S.url}\nSave a file and the picture follows. Ctrl+C stops it.`); let t = null, busy = false, again = false
  const redo = async () => { if (busy) { again = true; return } busy = true; try { const k = await prepare(P, who, opt); if (k.out.ok) await inspect(k); S.set(k.out.ok ? k : null, text(k)) } catch (e) { S.set(null, e.message) } busy = false; if (again) { again = false; redo() } }
  const w = fs.watch(P.root, { recursive: true }, (_, f) => { if (!f || /(^|[\\/])(films|dist|data|node_modules|\.hariri|\.git)([\\/]|$)/.test(f)) return; clearTimeout(t); t = setTimeout(redo, 80) }); const stop = async () => { w.close(); await S.close(); process.exit(0) }; process.on('SIGINT', stop); process.on('SIGTERM', stop); return S
}
