// hariri read clip.mp4 [folder]: نقيس مقطع موجود فريم فريم ونكتبه فيلم حريري يتعدل
// يطلع فيلمين: copy هو المقطع نفسه مقسوم على مشاهده، وmine نفس التوقيت والحركات والأماكن فاضية لصور الشخص وكلامه
import fs from 'node:fs'
import path from 'node:path'
import { Oops, project, build, isF } from './project.js'
import { need, ff, run, probe } from './media.js'
import { Measure, frameSize, writing, over } from './measure.js'
import { seen, CW } from './seen.js'
import { agents } from './agents.js'

const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000, sec = (n, fps) => r2(n / fps) + 's', hex = c => '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')
const mean = l => l.reduce((a, b) => a + b, 0) / (l.length || 1), median = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0 }, sl = s => s.replaceAll('\\', '/')
const sat = ([r, g, b]) => { const a = Math.max(r, g, b); return a > 8 ? (a - Math.min(r, g, b)) / a : 0 }, lum = c => { const [r, g, b] = c.map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }

// فريمات خام من ffmpeg، وحدة ورا الثانية، بدون ما نكتب شي على القرص. passthrough عشان ما يكرر فريم مكان اللي ما اخترناه
const frames = (file, filter, bytes, each) => { let buf = Buffer.allocUnsafe(bytes), at = 0, n = 0; return run('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-i', file, '-an', '-sn', '-vf', filter + ',format=rgb24', '-fps_mode', 'passthrough', '-f', 'rawvideo', 'pipe:1'], { onOut: d => { for (let o = 0; o < d.length;) { const k = Math.min(bytes - at, d.length - o); d.copy(buf, at, o, o + k); at += k; o += k; if (at === bytes) { each(buf, n++); at = 0 } } } }).then(() => n) }

export async function measure(file, log = () => {}) {
  need(); if (!isF(file)) throw new Oops(`There is no file ${sl(file)}`); const P = await probe(file); if (!P.v) throw new Oops(`${sl(file)} has no picture in it. Give it a video.`); if (P.dur > 15 * 60e3) throw new Oops('This clip is longer than 15 minutes. Cut the part you want first.')
  const raw = P.v.fps || 30, fps = [24, 25, 30, 50, 60].reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a), W = P.v.w & ~1, H = P.v.h & ~1, [w, h] = frameSize(W, H), k = 540 / Math.min(W, H), e = x => Math.round(x * k / 2) * 2, tw = e(W), th = e(H), step = Math.max(1, Math.round(fps / 6)), color = `in_color_matrix=${P.v.matrix === 'bt709' ? 'bt709' : P.v.matrix === 'bt2020nc' ? 'bt2020' : 'bt601'}:in_range=${P.v.range}`
  const m = new Measure(w, h, fps), T = [], ch = Math.max(2, Math.round(CW * H / W)), small = [], total = Math.round(P.dur * fps / 1000)
  await Promise.all([
    frames(file, `fps=${fps},scale=${w}:${h}:flags=area:${color}`, w * h * 3, (b, n) => { m.push(b); if (n % 30 === 0) log(`frame ${n}/${total}`) }),
    frames(file, `fps=${fps},select='not(mod(n-${step >> 1}\\,${step}))',scale=${tw}:${th}:flags=area:${color}`, tw * th * 3, (b, n) => T.push({ n: n * step + (step >> 1), L: writing(b, tw, th).map(o => ({ ...o, x: o.x / k, y: o.y / k, w: o.w / k, h: o.h / k })) })).catch(e => { if (!/Output file (is empty|does not)/.test(e.message)) throw e }),
    frames(file, `fps=${fps},scale=${CW}:${ch}:flags=area:${color}`, CW * ch * 3, b => small.push(Buffer.from(b))),
  ])
  if (!m.C.length) throw new Oops(`No pictures came out of ${sl(file)}`); const look = seen(Buffer.concat(small), CW, ch, fps)
  const all = scenes(m, T, [W, H], step); return { file, size: [W, H], fps, raw, total: m.C.length, hdr: P.v.hdr, scenes: all, colors: palette(m, T, all), look: { flash: look.flash, red: look.red, gaps: look.gaps, black: look.black, longest: look.long }, sound: P.a ? await sound(file, m.C.length, fps) : null, m }
}

function scenes(m, T, size, step) {
  const B = [{ at: 0, n: 0, via: 'start', sure: true }, ...m.breaks()], total = m.C.length
  const S = B.map((b, i) => {
    const next = B[i + 1], end = next ? next.at + next.n : total, a = b.at + b.n, z = next ? next.at : total, st = m.stat.slice(a, z), p = m.path(a + (b.n ? 2 : 0), Math.max(a + 1, z - 1 - (next?.n ? 2 : 0))), mid = a + ((z - a) >> 1)
    const move = { zoom: r3(p.zoom), right: r3(p.x), down: r3(p.y), sure: p.sure, ...p.enter && { enter: r2(p.enter) }, pace: Math.abs(p.zoom - 1) < .02 || p.n < 12 ? 'even' : p.fast > p.slow * 2 ? 'slows down' : p.slow > p.fast * 2 ? 'speeds up' : 'even' }, C = m.C[mid], tone = [0, 1, 2].map(k => { let s = 0; for (let j = k; j < C.length; j += 3) s += C[j]; return s / (C.length / 3) })
    let flat = true; for (let n = a; n < Math.max(a + 1, z); n++) if (m.dev(n) >= 2.5) flat = false
    return { at: b.at, len: end - b.at, via: b.via, n: b.n, dir: b.dir, sure: b.sure, ...flat && { flat }, move, light: Math.round(mean(st.map(x => x.light))), black: Math.round(mean(st.map(x => x.black))), white: Math.round(mean(st.map(x => x.white))), color: r2(mean(st.map(x => x.color))), tone: hex(tone), texts: tracks(T.filter(t => t.n >= a && t.n < z), step, b.at, end) }
  })
  // سطر بنفس المكان في أغلب المشاهد يخص المقطع كله، مو مشهد واحد. ممكن ينقرا منه جزء في مشهد وباقيه في غيره
  S.over = []; const row = (a, b) => Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > .6 * Math.max(a.h, b.h), rows = []; for (const s of S) for (const t of s.texts) { const g = rows.find(g => row(g.t, t)); if (g) { g.L.push(t); g.S.add(s) } else rows.push({ t, L: [t], S: new Set([s]) }) }
  for (const g of rows) { if (g.S.size < 3 || g.S.size < S.length * .6) continue; const hit = new Map(); for (const s of g.S) { const on = new Set(); for (const t of s.texts) if (g.L.includes(t)) for (let x = t.x >> 3; x <= (t.x + t.w) >> 3; x++) on.add(x); for (const x of on) hit.set(x, (hit.get(x) || 0) + 1) } const X = [...hit].filter(([, n]) => n >= S.length * .4).map(([x]) => x * 8); if (!X.length) continue; const x0 = Math.min(...X), x1 = Math.max(...X) + 8, L = g.L.filter(t => t.x >= x0 - 16 && t.x + t.w <= x1 + 16); S.over.push({ ...L.sort((a, b) => b.w - a.w)[0], x: x0, w: x1 - x0, at: 0, until: total }); for (const s of g.S) s.texts = s.texts.filter(t => !L.includes(t)) }
  return S
}
// نفس الكتابة في فريمات متتالية: وين استقرت، ومتى ظهرت، ومتى راحت
function tracks(F, step, from, end) {
  const live = [], out = []; for (const f of F) { for (const b of f.L) { const t = live.find(t => t.last < f.n && f.n - t.last <= step * 2 && over(t.b, b) > .5 * Math.min(t.b.w * t.b.h, b.w * b.h) && Math.max(t.b.h, b.h) < Math.min(t.b.h, b.h) * 2.2); if (t) { t.L.push(b); t.b = b; t.last = f.n } else live.push({ L: [b], b, at: f.n, last: f.n }) } }
  for (const t of live) { if (t.L.length < 2) continue; const A = [...t.L].sort((a, b) => b.w * b.h - a.w * a.h), L = A.filter(b => b.w * b.h > .8 * A[Math.min(A.length - 1, A.length >> 2)].w * A[Math.min(A.length - 1, A.length >> 2)].h), q = k => Math.round(median(L.map(b => b[k]))); out.push({ x: q('x'), y: q('y'), w: q('w'), h: q('h'), color: hex([0, 1, 2].map(k => median(L.map(b => b.c[k])))), at: Math.max(0, t.at - (step >> 1) - from), until: Math.min(end, t.last + step - (step >> 1)) - from, seen: t.L.length }) }
  return out.filter((t, i) => !out.some((o, j) => j !== i && over(o, t) > .7 * t.w * t.h && (o.seen > t.seen || o.seen === t.seen && j < i))).sort((a, b) => a.y - b.y || a.x - b.x)
}

// ألوان المقطع: مجموعات متقاربة بعدد ثابت وبداية ثابتة، فالناتج ما يتغير من مرة لمرة
function palette(m, T, S) {
  const P = [], every = Math.max(1, Math.round(m.C.length / 240)); for (let n = every >> 1; n < m.C.length; n += every) { const C = m.C[n]; for (let i = 0; i < C.length; i += 9) P.push([C[i], C[i + 1], C[i + 2]]) }
  const d = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, K = [[0, 1, 2].map(k => mean(P.map(p => p[k])))]; while (K.length < 6) { let far = P[0], f = -1; for (const p of P) { const x = Math.min(...K.map(c => d(p, c))); if (x > f) { f = x; far = p } } if (f < 100) break; K.push([...far]) }
  let G; for (let r = 0; r < 8; r++) { G = K.map(() => [0, 0, 0, 0]); for (const p of P) { let b = 0, bd = 1e9; for (let i = 0; i < K.length; i++) { const x = d(p, K[i]); if (x < bd) { bd = x; b = i } } const g = G[b]; g[0] += p[0]; g[1] += p[1]; g[2] += p[2]; g[3]++ } G.forEach((g, i) => { if (g[3]) K[i] = [g[0] / g[3], g[1] / g[3], g[2] / g[3]] }) }
  const main = K.map((c, i) => ({ color: hex(c), share: r2(G[i][3] / P.length), c })).sort((a, b) => b.share - a.share), ink = new Map(); for (const t of T) for (const b of t.L) { const k = b.c.map(x => Math.round(x / 24)).join(), g = ink.get(k) || { c: [0, 0, 0], n: 0 }; const q = b.w * b.h; b.c.forEach((x, i) => g.c[i] += x * q); g.n += q; ink.set(k, g) }
  const inks = [...ink.values()].map(g => ({ c: g.c.map(x => x / g.n), n: g.n })).sort((a, b) => b.n - a.n), paper = main[0].c, text = inks.find(g => Math.abs(lum(g.c) - lum(paper)) > .25)?.c || (lum(paper) > .2 ? [20, 20, 22] : [255, 255, 255])
  // اللون اللي يميز المقطع: لون مشبع يرجع في أكثر المشاهد، مو اللي مساحته أكبر في مشهد واحد
  const hue = new Map(); const add = (c, n) => { if (sat(c) < .6 || Math.max(...c) < 110) return; const [r, g, b] = c, a = Math.max(r, g, b), z = a - Math.min(r, g, b), H = a === r ? ((g - b) / z + 6) % 6 : a === g ? (b - r) / z + 2 : (r - g) / z + 4, k = Math.round(H * 3) % 18, q = hue.get(k) || { c: [0, 0, 0], n: 0, S: new Map() }; c.forEach((x, i) => q.c[i] += x); q.n++; q.S.set(n, (q.S.get(n) || 0) + 1); hue.set(k, q) }; S.forEach((s, j) => { for (const p of [.3, .7]) { const C = m.C[Math.min(m.C.length - 1, s.at + s.n + Math.floor((s.len - s.n) * p))]; for (let i = 0; i < C.length; i += 3) add([C[i], C[i + 1], C[i + 2]], j) } })
  const often = q => [...q.S.values()].filter(x => x >= 2).length, top = [...hue.values()].sort((a, b) => often(b) - often(a) || b.n - a.n)[0], brand = top && often(top) >= Math.min(2, S.length) ? top.c.map(x => x / top.n) : null; return { paper: hex(paper), ink: hex(text), brand: brand && hex(brand), main: main.map(({ color, share }) => ({ color, share })) }
}

// الصوت: مستواه، سكتاته، وضرباته. ما يقول وش الكلام
async function sound(file, total, fps) {
  const { out } = await ff(['-i', file, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', 'pipe:1']), n = 80, E = []; for (let i = 0; i + n * 2 <= out.length; i += n * 2) { let s = 0; for (let k = 0; k < n; k++) s += out.readInt16LE(i + k * 2) ** 2; E.push(10 * Math.log10(s / n / 1073741824 + 1e-10)) }
  if (!E.length || Math.max(...E) < -70) return { silent: true }; const top = Math.max(...E), low = top - 38, quiet = [], hits = []; for (let i = 0; i < E.length;) { let j = i; while (j < E.length && E[j] < low) j++; if (j - i >= 25) quiet.push([r2(i / 100), r2(j / 100)]); i = j + 1 }
  for (let i = 6; i < E.length - 1; i++) { const rise = E[i] - Math.max(...E.slice(i - 6, i)); if (rise > 9 && E[i] > top - 26 && i - (hits.at(-1) ?? -99) > 12) hits.push(i) }
  const r = await ff(['-i', file, '-vn', '-af', 'ebur128=peak=true:dualmono=true', '-f', 'null', '-'], { level: 'info' }), num = (re, d = null) => { const l = [...r.err.matchAll(re)].at(-1); return l && Number.isFinite(+l[1]) ? +l[1] : d }; return { lufs: num(/I:\s+(-?[\d.]+) LUFS/g), peak: num(/Peak:\s+(-?[\d.]+) dBFS/g), quiet, hits: hits.map(x => Math.round(x / 100 * fps)).filter(x => x < total) }
}

// ─── الكتابة ───
// دخول سريع: الصورة توصل من حجم أكبر أو أصغر وتستقر في ثمان فريمات
const arrive = s => s.move.enter ? Math.max(.5, Math.min(1.5, Math.round(s.move.enter * 20) / 20)) : 1, named = a => 'Arrive' + Math.round(a * 100)
const parts = S => PARTS + [...new Set(S.map(arrive))].filter(a => a !== 1).sort().map(a => `\n-- The picture lands from ${a > 1 ? 'closer' : 'further'}\nmotion ${named(a)}\n  from scale ${a}\n  to scale 1\n`).join('')
const PARTS = `-- The parts of the film "mine". Change one here and it changes in every scene

look heavy = weight 900
look landing = ease curve .07 0 .12 1

-- A place for a picture: its number on the measured colour, with the measured camera move.
-- part runs from 0 to 1 through the scene
view Shot(name text, tone color, part num, start num = 1, end num = 1)
  box place 0px 0px width 100% height 100% bg (tone) scale (start + (end - start) * part)
    text name decorative width 100% align center margin y 40px size 200px heavy color ink opacity .2 lead 1

-- Words in a measured place. They shrink when they are wider than it
view Words(words text, x size, y size, w size, h size, tone color = ink, at duration = 0s, until duration = 1h)
  column place (x) (y) width (w) height (h) push center items center after (at) until (until)
    text words heavy size (h) fit (w) color (tone) lead 1
`
const say = { en: { start: 'opens the clip', cut: 'cut', dissolve: 'dissolve', push: 'push', blinds: 'blinds', blocks: 'blocks', still: 'camera still', in: 'zooms in', out: 'zooms out', unsure: 'not sure', side: 'moves sideways', enter: 'arrives fast', cam: 'camera not sure', flat: 'one plain colour' }, ar: { start: 'بداية المقطع', cut: 'قص', dissolve: 'ذوبان', push: 'دفع', blinds: 'شرايط', blocks: 'مربعات', still: 'الكاميرا ثابتة', in: 'تقريب', out: 'تبعيد', unsure: 'غير مؤكد', side: 'تتحرك على الجنب', enter: 'دخول سريع', cam: 'الكاميرا غير مؤكدة', flat: 'لون سادة' } }
const motion = (s, L) => { if (s.flat) return L.flat; const z = s.move.zoom, a = []; if (s.move.enter) a.push(`${L.enter} ${Math.round(Math.abs(s.move.enter - 1) * 100)}%`); if (!s.move.sure) return [...a, L.cam].join(', '); if (Math.abs(z - 1) >= .015) a.push(`${z > 1 ? L.in : L.out} ${Math.abs(Math.round((z - 1) * 100))}%`); if (Math.hypot(s.move.right, s.move.down) >= .03) a.push(L.side); return a.join(', ') || L.still }
export const change = (s, L = say.en) => L[s.via] + (s.n ? ` ${s.n}f` : '') + (s.dir ? ' ' + s.dir : '') + (s.sure ? '' : ` (${L.unsure})`)

export function code(R, clip, name) {
  const { size: [W, H], fps, scenes: S, colors: c } = R, pct = x => r3(x), out = [], w = s => out.push(s), z = s => s.move.sure && Math.abs(s.move.zoom - 1) >= .015 ? s.move.zoom > 1 ? [1, s.move.zoom] : [r3(1 / s.move.zoom), 1] : [1, 1], own = t => t.color === c.ink ? '' : ', ' + t.color; let id = 0
  const words = (t, len, p) => { const a = t.at > 2 ? t.at : 0, u = len !== null && t.until < len - 2 ? t.until : 0, k = own(t), tail = a || u ? `${k || ', ink'}, ${a}f${u ? `, ${u}f` : ''}` : k; w(`${p}Words("Text ${++id}", ${t.x}px, ${t.y}px, ${t.w}px, ${t.h}px${tail})`) }
  w('use "./parts"\n'); w(`app ${JSON.stringify(name)}\n`); w('-- Colours measured from the clip. Change them here and the whole film follows\ntheme'); w(`  brand ${c.brand || c.ink}\n  paper ${c.paper}\n  ink ${c.ink}\n`)
  w(`-- The clip itself, in its own scenes. Delete a scene, move it, or put another picture in it\nfilm copy\n  size ${W} ${H}\n  fps ${fps}`); if (R.sound && !R.sound.silent) w('  voice "source/sound.wav"')
  S.forEach((s, i) => { const a = i ? s.at + (s.n >> 1) : 0, e = S[i + 1] ? S[i + 1].at + (S[i + 1].n >> 1) : R.total; w(`\n  -- ${i + 1}. ${sec(s.at, fps)}, ${change(s)}, ${motion(s, say.en)}\n  scene ${e - a}f\n    footage "${clip}" from ${a}f to ${e}f mute`) })
  w(`\n-- The same timing, changes, camera moves and places, ready for your own pictures and words\nfilm mine\n  size ${W} ${H}\n  fps ${fps}`); if (R.sound && !R.sound.silent) w('  -- voice "sound/voice.wav" words "sound/words.json"')
  if (S.over.length) { w('\n  -- On top of every scene\n  over'); for (const t of S.over) words(t, null, '    ') }
  S.forEach((s, i) => { const via = !i || !s.n ? '' : s.via === 'dissolve' ? ` dissolve ${s.n}f` : ` via ${s.via} ${s.n}f${s.via === 'push' && s.dir !== 'up' ? ' ' + s.dir : ''}`, [a, b] = z(s), land = arrive(s) === 1 ? '' : ` play ${named(arrive(s))} 8f landing`, q = land ? '      ' : '    ', zoom = a === b ? '' : ` zoom ${pct(a)} ${pct(b)}`; if (s.flat) { w(`\n  -- ${i + 1}. ${sec(s.at, fps)} to ${sec(s.at + s.len, fps)}, ${change(s)}, ${motion(s, say.en)}\n  scene ${s.len}f bg ${s.tone}${via}\n    box`); for (const t of s.texts) words(t, s.len, '    '); return } w(`\n  -- ${i + 1}. ${sec(s.at, fps)} to ${sec(s.at + s.len, fps)}, ${change(s)}, ${motion(s, say.en)}\n  scene ${s.len}f${via}\n    -- footage "footage/${i + 1}.mp4"${zoom} mute${land}\n${land ? `    box place 0px 0px width 100% height 100%${land}\n` : ''}${q}Shot("${i + 1}", ${s.tone}, clock / ${r3(s.len / fps)}${a === b ? '' : `, ${pct(a)}, ${pct(b)}`})`); for (const t of s.texts) words(t, s.len, '    ') })
  return out.join('\n') + '\n'
}
const table = (R, L) => R.scenes.map((s, i) => `| ${i + 1} | ${sec(s.at, R.fps)} | ${s.len} | ${change(s, L)} | ${motion(s, L)} | ${s.light} | ${Math.round(s.color * 100)}% | ${s.tone} | ${s.texts.length} |`).join('\n')
function notes(R, name, ar) {
  const L = ar ? say.ar : say.en, S = R.sound, hits = S?.hits ? R.scenes.slice(1).filter(s => S.hits.some(h => Math.abs(h - s.at) <= 2)).length : 0, n = R.scenes.length, T = R.scenes.reduce((a, s) => a + s.texts.length, 0) + R.scenes.over.length, f = R.look.flash
  return ar ? `# ${name}

المقطع: ${R.size.join('x')}، ${R.fps} فريم بالثانية، ${R.total} فريم (${sec(R.total, R.fps)})، ${n} مشهد.

## وش في المجلد

- \`main.hariri\`: فيلمين. \`copy\` هو المقطع نفسه مقسوم على مشاهده، و\`mine\` نفس التوقيت والحركات والأماكن فاضية لك.
- \`parts.hariri\`: شكل الصورة والكتابة في \`mine\`. تعدله مرة وينطبق على كل المشاهد.
- \`read/sheet-01.png\` وما بعدها: كل مشهد ثلاث صور (أوله ووسطه وآخره)، مشهدين في كل صف، بالترتيب.
- \`read/analysis.json\`: قياس كل فريم.

## كيف تخصصه

1. شغّل \`hariri film play mine\`.
2. غيّر الألوان في \`theme\` أول الملف.
3. حط مقاطعك في مجلد \`footage\`، وشيل \`--\` من سطر \`footage\` في كل مشهد واحذف سطر \`Shot\` اللي تحته.
4. اكتب كلامك مكان "Text 1" وما بعده. الصور في \`read\` توريك وش كان مكتوب.
5. \`hariri film export mine\`

## وش انقاس ووش ما انقاس

القصات والحركات والألوان وأماكن الكتابة والصوت حساب على البكسلات، ونفس المقطع يعطي نفس الأرقام دائمًا. اللي جنبه «${L.unsure}» يحتاج عينك.
ما ينقاس من هنا: وش مكتوب، واسم الخط، والكلام المنطوق، ووش كان تحت الكتابة. وأماكن الكتابة تلقى أغلبها مو كلها، وأحيانًا تعلّم على شي مو كتابة.

الألوان: الخلفية ${R.colors.paper}، الكتابة ${R.colors.ink}، المميز ${R.colors.brand || 'ما فيه لون بارز'}. أماكن الكتابة: ${T}.
${S ? S.silent ? 'الصوت: صامت.' : `الصوت: ${S.lufs} LUFS، القمة ${S.peak} dB، ${S.quiet.length} سكتات، ${S.hits.length} ضربة، و${hits} من ${n - 1} انتقال على ضربة.` : 'المقطع بدون صوت.'}
${f ? `تنبيه: ${f.n} ومضات في ثانية وحدة عند ${sec(f.at, R.fps)}. أكثر من ثلاث ممكن تسبب نوبة صرع، فلا تنقلها.` : ''}

| المشهد | يبدأ | فريمات | كيف دخل | الكاميرا | الإضاءة | التشبع | لونه | كتابات |
|---|---|---|---|---|---|---|---|---|
${table(R, L)}
` : `# ${name}

The clip: ${R.size.join('x')}, ${R.fps} frames a second, ${R.total} frames (${sec(R.total, R.fps)}), ${n} scenes.

## What is in this folder

- \`main.hariri\`: two films. \`copy\` is the clip itself, cut into its scenes. \`mine\` has the same timing, moves and places, empty for your own.
- \`parts.hariri\`: how a picture and a line of words look in \`mine\`. Change it once and every scene follows.
- \`read/sheet-01.png\` and on: three pictures of each scene (start, middle, end), two scenes in a row, in order.
- \`read/analysis.json\`: the measures of every frame.

## Make it yours

1. Run \`hariri film play mine\`.
2. Change the colours in \`theme\` at the top of the file.
3. Put your clips in a \`footage\` folder. In each scene take the \`--\` off the \`footage\` line and delete the \`Shot\` line under it.
4. Write your words in place of "Text 1" and the rest. The sheets in \`read\` show what was written there.
5. \`hariri film export mine\`

## What was measured, and what was not

Cuts, moves, colours, places of words and sound are arithmetic on the pixels, so the same clip always gives the same numbers. Anything marked "${L.unsure}" needs your eye.
Not measured: what the words say, the name of the font, what is spoken, and what was under the words. Most places of words are found, not all, and now and then something that is not writing is marked.

Colours: background ${R.colors.paper}, words ${R.colors.ink}, accent ${R.colors.brand || 'none stands out'}. Places of words: ${T}.
${S ? S.silent ? 'Sound: silent.' : `Sound: ${S.lufs} LUFS, peak ${S.peak} dB, ${S.quiet.length} pauses, ${S.hits.length} hits, and ${hits} of ${n - 1} changes land on a hit.` : 'The clip has no sound.'}
${f ? `Careful: ${f.n} flashes in one second at ${sec(f.at, R.fps)}. More than three can cause a seizure, so do not carry them over.` : ''}

| Scene | Starts | Frames | Comes in with | Camera | Light | Colour | Tone | Words |
|---|---|---|---|---|---|---|---|---|
${table(R, L)}
`
}
async function sheets(R, dir) {
  const [W, H] = R.size, tw = W > H ? 320 : 216, th = Math.round(tw * H / W / 2) * 2, pick = []; let was = -1; for (const s of R.scenes) { const a = s.at + s.n, len = Math.max(1, s.at + s.len - a); for (const p of [.12, .5, .9]) { was = Math.max(was + 1, Math.min(R.total - 1, a + Math.floor(len * p))); pick.push(was) } }
  const L = pick.filter(n => n < R.total), out = []; for (let i = 0; i < L.length; i += 36) out.push(L.slice(i, i + 36)); await Promise.all(out.map((l, i) => ff(['-i', R.file, '-an', '-vf', `fps=${R.fps},select='${l.map(n => `eq(n\\,${n})`).join('+')}',scale=${tw}:${th},tile=6x${Math.ceil(l.length / 6)}:padding=6:margin=6:color=gray`, '-frames:v', 1, path.join(dir, `sheet-${String(i + 1).padStart(2, '0')}.png`)].map(String)))); return out.length
}

export async function read(o, { lang, tty }) {
  const file = o._[0]; if (!file) throw new Oops('Which clip? For example: hariri read clip.mp4'); const name = path.basename(file).replace(/\.[^.]+$/, ''), dir = path.resolve(o._[1] || name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'clip'), t0 = performance.now()
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Oops(`The folder ${sl(path.relative(process.cwd(), dir)) || '.'} is not empty. Name another one: hariri read ${sl(file)} my-film`)
  const log = tty ? s => process.stdout.write(`\r${s}\x1b[K`) : () => {}, R = await measure(path.resolve(file), log), ext = path.extname(file).toLowerCase() || '.mp4', clip = 'source/clip' + ext; log(''); fs.mkdirSync(path.join(dir, 'source'), { recursive: true }); fs.mkdirSync(path.join(dir, 'read')); fs.copyFileSync(file, path.join(dir, clip))
  const [n] = await Promise.all([sheets(R, path.join(dir, 'read')), R.sound && !R.sound.silent ? ff(['-i', file, '-vn', '-ar', '48000', '-c:a', 'pcm_s16le', path.join(dir, 'source/sound.wav')]) : null]), { m, ...rest } = R, W = (f, s) => fs.writeFileSync(path.join(dir, f), s)
  W('hariri.json', JSON.stringify({ name: path.basename(dir).toLowerCase(), version: '0.1.0', entry: 'main.hariri' }, null, 2) + '\n'); W('parts.hariri', parts(R.scenes)); W('main.hariri', code(R, clip, name)); W('READ.md', notes(R, name, lang === 'ar')); agents(dir, path.basename(dir), true)
  W('read/analysis.json', JSON.stringify({ ...rest, file: path.basename(file), over: R.scenes.over, frames: { light: m.stat.map(s => Math.round(s.light)), black: m.stat.map(s => s.black), white: m.stat.map(s => s.white), color: m.stat.map(s => r2(s.color)), zoom: m.move.map(v => v ? r3(Math.exp(v.z)) : 1), right: m.move.map(v => v ? r3(v.x) : 0), down: m.move.map(v => v ? r3(v.y) : 0) } }))
  const bad = build(project(dir), {}).diags.filter(d => d.sev === 'error'); if (bad.length) throw new Oops(`The film was written, but it has an error: ${bad[0].code} at ${bad[0].file}. This is a fault in hariri read, please report it.`)
  const at = sl(path.relative(process.cwd(), dir)) || '.', T = R.scenes.reduce((a, s) => a + s.texts.length, 0) + R.scenes.over.length, k = R.scenes.filter(s => s.n).length; console.log(`Read ${path.basename(file)}: ${R.size.join('x')}, ${R.fps} fps, ${R.total} frames, in ${((performance.now() - t0) / 1000).toFixed(1)}s\n${R.scenes.length} scenes, ${k} of them come in with a transition, ${T} places of words, ${n} ${n === 1 ? 'sheet' : 'sheets'}\ncolours: background ${R.colors.paper}, words ${R.colors.ink}, accent ${R.colors.brand || 'none'}${R.hdr ? '\nThis is an HDR clip: the colours here are only close.' : ''}\n\n  cd ${at}\n  hariri film play mine\n\nStart with ${at}/READ.md`); return R
}

// hariri compare a.mp4 b.mp4: كم يشبه الثاني الأول؟ القصات والإضاءة واللون وشكل الصورة، ووين أبعد المشاهد
export async function compare(o, { tty }) {
  const [a, b] = o._; if (!a || !b) throw new Oops('Give it two clips, the one you follow first: hariri compare original.mp4 mine.mp4'); const log = tty ? s => process.stdout.write(`\r${s}\x1b[K`) : () => {}, A = await measure(path.resolve(a), log), B = await measure(path.resolve(b), log); log('')
  const n = Math.min(A.total, B.total), cuts = R => R.scenes.slice(1).map(s => s.at + (s.n >> 1)), ca = cuts(A), cb = cuts(B), k = B.fps / A.fps, hit = ca.filter(x => cb.some(y => Math.abs(y - x * k) <= 3)).length, rows = A.scenes.map((s, i) => { const f = []; for (let q = s.at + s.n; q < s.at + s.len; q++) { const p = Math.round(q * k); if (q < A.total && p < B.total) f.push([q, p]) } if (!f.length) return { i, at: s.at, shape: 0, light: 0, color: 0, gone: true }; const g = (R, x, key) => R.m.stat[x][key]; return { i, at: s.at, shape: mean(f.map(([x, y]) => A.m.Y[x].length === B.m.Y[y].length ? shape(A.m, x, B.m, y) : 0)), light: mean(f.map(([x, y]) => g(B, y, 'light') - g(A, x, 'light'))), color: mean(f.map(([x, y]) => g(B, y, 'color') - g(A, x, 'color'))) } })
  const V = { frames: [A.total, B.total], size: [A.size, B.size], fps: [A.fps, B.fps], cuts: [ca.length, cb.length, hit], shape: mean(rows.map(r => r.shape)), light: mean(rows.map(r => Math.abs(r.light))), color: mean(rows.map(r => Math.abs(r.color))), rows, sound: [A.sound, B.sound], look: [A.look, B.look] }
  const p = x => `${x > 0 ? '+' : ''}${x.toFixed(0)}`; console.log(`frames      ${A.total} and ${B.total}\nsize        ${A.size.join('x')} and ${B.size.join('x')}, ${A.fps} and ${B.fps} fps\nchanges     ${hit} of ${ca.length} are at the same moment, to 3 frames\npicture     ${(V.shape * 100).toFixed(0)}% alike in shape\nlight       ${V.light.toFixed(1)} of 255 apart\ncolour      ${(V.color * 100).toFixed(1)}% apart in strength`); if (A.sound?.lufs != null && B.sound?.lufs != null) console.log(`sound       ${A.sound.lufs} and ${B.sound.lufs} LUFS`)
  const far = [...rows].sort((x, y) => x.shape - y.shape).slice(0, 5); console.log(`\nfurthest scenes of ${path.basename(a)}:`); for (const r of far) console.log(`  ${String(r.i + 1).padStart(3)}  at ${sec(r.at, A.fps).padEnd(7)} ${r.gone ? 'is missing' : `${(r.shape * 100).toFixed(0)}% alike, light ${p(r.light)}, colour ${p(r.color * 100)}%`}`); return V
}
function shape(P, i, Q, j) { const a = P.Y[i], b = Q.Y[j], n = a.length; let ma = 0, mb = 0; for (let k = 0; k < n; k++) { ma += a[k]; mb += b[k] } ma /= n; mb /= n; let x = 0, u = 0, v = 0; for (let k = 0; k < n; k++) { const p = a[k] - ma, q = b[k] - mb; x += p * q; u += p * p; v += q * q } return u < n && v < n ? 1 : u < n || v < n ? 0 : Math.max(0, x / Math.sqrt(u * v)) }
