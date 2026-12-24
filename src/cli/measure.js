// قياس مقطع موجود فريم فريم: وين القصات والانتقالات، وكيف تتحرك الكاميرا، ووش الألوان، ووين الكتابة
// كله حساب على البكسلات، بدون أي نموذج. نفس المقطع يعطي نفس الأرقام دائمًا، واللي ما ينقاس بثقة ينكتب إنه غير مؤكد
export const GX = 18, SHORT = 72
export const frameSize = (w, h) => { const e = x => Math.max(2, Math.round(x / 4) * 4); return w <= h ? [SHORT, e(SHORT * h / w)] : [e(SHORT * w / h), SHORT] }
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, median = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0 }, mean = l => l.reduce((a, b) => a + b, 0) / (l.length || 1)

// ─── حركة الكاميرا بين فريمين: تقريب وإزاحة، والأجسام اللي تتحرك لحالها ما تأثر ───
const half = (a, w, h) => { const W = w >> 1, H = h >> 1, o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; o[y * W + x] = (a[i] + a[i + 1] + a[i + w] + a[i + w + 1]) / 4 } return o }
// نبدأ بثقة في كل النقاط، وبعدها نستبعد اللي ما يمشي مع الباقي: كتابة ثابتة أو جسم يتحرك لحاله
function step(a, b, w, h, p, turns, off) {
  const cx = (w - 1) / 2, cy = (h - 1) / 2; let before = 0, after = 0, share = 0
  for (let t = 0; t < turns; t++) {
    const R = [], [z, tx, ty] = p, H = new Float64Array(6), g = new Float64Array(3); let n = 0; before = 0
    for (let y = 2; y < h - 2; y += 1) for (let x = 2; x < w - 2; x += 1) {
      const i = y * w + x; if (off && off[i]) continue; const gx = (a[i + 1] - a[i - 1]) / 2, gy = (a[i + w] - a[i - w]) / 2; if (gx * gx + gy * gy < 4) continue
      const X = cx + (1 + z) * (x - cx) + tx, Y = cy + (1 + z) * (y - cy) + ty; if (X < 0 || Y < 0 || X >= w - 1 || Y >= h - 1) continue
      const x0 = X | 0, y0 = Y | 0, u = X - x0, v = Y - y0, j = y0 * w + x0, q = (b[j] * (1 - u) + b[j + 1] * u) * (1 - v) + (b[j + w] * (1 - u) + b[j + w + 1] * u) * v; R.push(i, gx, gy, x - cx, y - cy, q - a[i]); before += Math.abs(b[i] - a[i]); n++
    }
    if (n < 60) return null; before /= n; const A = []; for (let k = 5; k < R.length; k += 30) A.push(Math.abs(R[k])); const s = Math.max(1.5, median(A) * 1.5) * Math.max(1, 12 / 2 ** t); after = 0; share = 0
    for (let k = 0; k < R.length; k += 6) { const gx = R[k + 1], gy = R[k + 2], r = R[k + 5], c = r / s, W = 1 / (1 + c * c) ** 2, jz = gx * R[k + 3] + gy * R[k + 4]; H[0] += W * jz * jz; H[1] += W * jz * gx; H[2] += W * jz * gy; H[3] += W * gx * gx; H[4] += W * gx * gy; H[5] += W * gy * gy; g[0] += W * jz * r; g[1] += W * gx * r; g[2] += W * gy * r; after += Math.abs(r) * W; share += W }
    after /= share || 1; share /= n; const [a0, b0, c0, d0, e0, f0] = H, A0 = d0 * f0 - e0 * e0, B0 = c0 * e0 - b0 * f0, C0 = b0 * e0 - c0 * d0, D = a0 * A0 + b0 * B0 + c0 * C0; if (!(Math.abs(D) > 1e-6)) return null
    const dz = (A0 * g[0] + B0 * g[1] + C0 * g[2]) / D, dx = (B0 * g[0] + (a0 * f0 - c0 * c0) * g[1] + (b0 * c0 - a0 * e0) * g[2]) / D, dy = (C0 * g[0] + (b0 * c0 - a0 * e0) * g[1] + (a0 * d0 - b0 * b0) * g[2]) / D
    p = [clamp(z - dz, -.4, .4), clamp(tx - dx, -w * .4, w * .4), clamp(ty - dy, -h * .4, h * .4)]; if (Math.abs(dz) * w < .01 && Math.abs(dx) < .01 && Math.abs(dy) < .01) break
  }
  return { p, before, after, share }
}
// كتابة فوق المقطع تبقى مكانها والصورة تحتها تتحرك، فتسحب القياس للصفر. نستبعد المربعات اللي ما تحركت عبر ستة فريمات
// بس لو أغلب مساحة الصورة تتحرك. لو أغلبها ثابت فالكاميرا ثابتة، واللي يتحرك جسم
const CELL = 6
function still(L, w, h) {
  const a = L[0], cw = Math.ceil(w / CELL), E = new Float32Array(cw * Math.ceil(h / CELL) * 2)
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x, g = Math.hypot(a[i + 1] - a[i - 1], a[i + w] - a[i - w]) / 2; if (g < 4) continue; let lo = a[i], hi = lo; for (const f of L) { const v = f[i]; if (v < lo) lo = v; if (v > hi) hi = v } E[((y / CELL | 0) * cw + (x / CELL | 0)) * 2 + (hi - lo < Math.max(1.5, g * .06) ? 1 : 0)] += g * g }
  let go = 0, stay = 0; for (let k = 0; k < E.length; k += 2) if (E[k] + E[k + 1] > 80) { if (E[k] > E[k + 1]) go++; else stay++ } if (!stay || go <= stay) return null
  const O = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y / CELL | 0) * cw + (x / CELL | 0)) * 2; if (E[k + 1] > E[k]) O[y * w + x] = 1 } return O
}
const small = (o, w, h) => { const W = w >> 1, H = h >> 1, r = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; r[y * W + x] = o[i] | o[i + 1] | o[i + w] | o[i + w + 1] } return r }
// g: من وين نبدأ، لو الخطوات الصغيرة بينهم معروفة
export function camera(a, b, w, h, off, g) {
  const A = half(a, w, h), B = half(b, w, h); let r = step(A, B, w >> 1, h >> 1, g ? [Math.exp(g.z) - 1, g.x * (w >> 1), g.y * (h >> 1)] : [0, 0, 0], 10, off && small(off, w, h)); if (!r && off) return camera(a, b, w, h, null, g); if (!r) return null; r = step(a, b, w, h, [r.p[0], r.p[1] * 2, r.p[2] * 2], 8, off); if (!r) return off ? camera(a, b, w, h, null, g) : null
  return { z: Math.log(1 + r.p[0]), x: r.p[1] / w, y: r.p[2] / h, sure: r.share > .45 && (r.before < 1.2 || r.after < r.before * .8 || r.after < 2.5) }
}

// ─── كل فريم يمر مرة وحدة: نحفظ منه نسخة صغيرة وأرقامه ───
export class Measure {
  constructor(w, h, fps) { this.w = w; this.h = h; this.fps = fps; this.gw = w / 4; this.gh = h / 4; this.C = []; this.Y = []; this.stat = []; this.move = [null]; this.five = []; this.last = [] }
  push(rgb) {
    const { w, h, gw, gh } = this, N = w * h, y = new Float32Array(N), c = new Float32Array(gw * gh * 3), hist = new Uint32Array(256); let S = 0; const m = [0, 0, 0]
    for (let i = 0, p = 0; i < N; i++, p += 3) {
      const R = rgb[p], G = rgb[p + 1], B = rgb[p + 2], v = .2126 * R + .7152 * G + .0722 * B; y[i] = v; hist[v | 0]++; const a = Math.max(R, G, B), b = Math.min(R, G, B); S += a > 8 ? (a - b) / a : 0; m[0] += R; m[1] += G; m[2] += B
      const k = (((i / w | 0) >> 2) * gw + ((i % w) >> 2)) * 3; c[k] += R; c[k + 1] += G; c[k + 2] += B
    }
    const C = new Uint8Array(c.length); for (let i = 0; i < c.length; i++) C[i] = c[i] / 16
    const at = q => { let s = 0, v = 0; while (v < 255 && (s += hist[v]) < N * q) v++; return v }; this.stat.push({ light: S === 0 && m[0] === 0 ? 0 : (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / N, black: at(.01), mid: at(.5), white: at(.99), color: S / N, rgb: m.map(x => x / N) })
    this.C.push(C); this.Y.push(Uint8Array.from(half(y, w, h))); const l = this.last, off = l.length === 5 ? still([...l, y], w, h) : null; if (l.length) this.move.push(camera(l.at(-1), y, w, h, off)); const g = l.length === 5 ? this.gone(this.move.length - 5, this.move.length) : null; this.five.push(l.length === 5 ? camera(l[0], y, w, h, off, g && Math.hypot(g.x, g.y) > .05 ? g : null) : null); l.push(y); if (l.length > 5) l.shift()
  }
  // مجموع الخطوات بين فريمين ورا بعض. لو وحدة منها غير مؤكدة ما نقول شي
  gone(a, z) { let x = 0, y = 0, k = 0; for (let n = a; n < z; n++) { const q = this.move[n]; if (!q?.sure) return null; x += q.x; y += q.y; k += q.z } return { x, y, z: k } }
  // حركة الكاميرا في مشهد: خطوات من خمسة فريمات، لأن الحركة الصغيرة بين فريمين متجاورين تنقاس بخطأ أكبر
  // أول خطوة لو أسرع من اللي بعدها بكثير فهي حركة دخول، مو حركة المشهد. والخطوة اللي ما تمشي مع جيرانها مؤثر فوق الصورة فما تنحسب
  path(a, z) {
    // والقفزة الكبيرة ممكن تطابق مكان غلط، فلازم توافق مجموع الخطوات اللي بينها
    const L = []; for (let n = a; n + 5 <= z; n += 5) { const f = this.five[n + 5], g = f && this.gone(n + 1, n + 6), far = f && Math.hypot(f.x, f.y) > .06; L.push(f && f.sure && Math.abs(f.z) < .15 && Math.hypot(f.x, f.y) < .25 && (g ? !(far || Math.hypot(g.x, g.y) > .06) || Math.hypot(f.x - g.x, f.y - g.y) < .02 && Math.abs(f.z - g.z) < .015 : !far) ? f : null) }
    const mid = (i, k, from) => { const l = []; for (let j = Math.max(from, i - 2); j <= i + 2; j++) if (j !== i && L[j]) l.push(L[j][k]); if (l.length < 2) return null; l.sort((p, q) => p - q); return l.length % 2 ? l[l.length >> 1] : (l[l.length / 2 - 1] + l[l.length / 2]) / 2 }
    let k = 0, enter = 0; const next = L[0] && L.length > 3 ? mid(0, 'z', 1) : null; if (next !== null && Math.abs(L[0].z - next) > .02 && Math.abs(L[0].z) > .025) { enter = L[0].z; k = 1; const m = L[1] && mid(1, 'z', 2); if (m != null && Math.abs(L[1].z - m) > .012 && L[1].z * enter > 0) { enter += L[1].z; k = 2 } }
    const ok = []; for (let i = k; i < L.length; i++) { if (!L[i]) continue; const m = ['z', 'x', 'y'].map(q => mid(i, q, k)); if (m[0] === null || ['z', 'x', 'y'].every((q, j) => Math.abs(L[i][q] - m[j]) <= (j ? .012 : .006) + .35 * Math.abs(m[j]))) ok.push(L[i]) }
    const rest = L.length - k, all = z - a - k * 5, sum = q => ok.length ? ok.reduce((s, l) => s + l[q], 0) / (ok.length * 5) * all : 0, third = Math.max(1, Math.round(ok.length / 3)), v = l => Math.abs(mean(l.map(q => q.z)))
    const m = median(ok.map(l => l.z)), same = ok.length > 2 && ok.every(l => Math.abs(l.z - m) <= .003 + .2 * Math.abs(m)) // ومضة تخرّب خطوتين، بس لو الباقي كله متفق فالحركة معروفة
    return { zoom: Math.exp(sum('z')), x: sum('x'), y: sum('y'), enter: enter && Math.exp(-enter), sure: rest > 1 && ok.length > 1 && ok.length >= rest * (same ? .45 : .7), fast: v(ok.slice(0, third)), slow: v(ok.slice(-third)), n: all }
  }
  // قص = كل مربعات الشاشة تغيّرت، وما فيه فريم قبله بأربعة يشبه فريم بعده بأربعة. فالومضة والقلب ما ينحسبون قصة
  jump(n) {
    const { C } = this, T = C.length, L = C[0].length, A = [], B = []; for (let k = 1; k <= 4; k++) { if (n - k >= 0) A.push(C[n - k]); if (n + k - 1 < T) B.push(C[n + k - 1]) } let s = 0, on = 0, cells = L / 3
    for (let i = 0; i < L; i += 3) { let best = 1e9; for (const a of A) for (const b of B) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (d < best) best = d } s += best; if (best > 18) on++ } return [s / cells / 765, on / cells]
  }
  like(i, j) { const a = this.Y[i], b = this.Y[j], n = a.length; let ma = 0, mb = 0; for (let k = 0; k < n; k++) { ma += a[k]; mb += b[k] } ma /= n; mb /= n; let x = 0, u = 0, v = 0; for (let k = 0; k < n; k++) { const p = a[k] - ma, q = b[k] - mb; x += p * q; u += p * p; v += q * q } return u < n && v < n ? 1 : x / (Math.sqrt(u * v) || 1) }
  dev(i) { const a = this.Y[i]; let m = 0, s = 0; for (const v of a) m += v; m /= a.length; for (const v of a) s += (v - m) ** 2; return Math.sqrt(s / a.length) }
  // تعتيم أو تبييض: الصورة تروح للون سادة وترجع منه. هذا مشهد بلون واحد بين ذوبانين، مو ذوبان من صورة لصورة
  dips() {
    const T = this.C.length, D = this.C.map((_, i) => this.dev(i)), out = [], side = (c, d) => {
      let i = c; while (i + d >= 0 && i + d < T && D[i + d] < 1.6) i += d; const hold = i; while (i + d >= 0 && i + d < T && D[i + d] > D[i] + Math.max(.15, D[i] * .008)) i += d
      const n = Math.abs(i - hold) - 1; if (n < 2 || D[i] < 5 || D[hold] > D[i] * .12 || this.far(i, hold) < .6) return { hold, n: 0, full: i }; return { hold, n, full: i, sure: this.like(i, i - d * Math.max(1, n >> 2)) > .85 }
    }
    for (let c = 0; c < T; c++) {
      if (D[c] > 6 || c && D[c - 1] < D[c] || c < T - 1 && D[c + 1] < D[c]) continue; let a = side(c, -1), b = side(c, 1); if (D[c] >= 1.6) a.hold = b.hold = c; const l = []
      if (a.n >= 2 && (b.n >= 2 || a.n >= 5 || b.hold === T - 1)) l.push({ at: a.full + 1, n: a.n, via: 'dissolve', sure: a.sure, dip: true }); if (b.n >= 2 && (a.n >= 2 || b.n >= 5 || a.hold === 0)) l.push({ at: b.hold + 1, n: b.n, via: 'dissolve', sure: b.sure, dip: true })
      if (l.length) { if (!a.n && a.hold > 0 && this.far(a.hold - 1, a.hold) > .6) l.unshift({ at: a.hold, n: 0, via: 'cut', sure: true, dip: true }); if (!b.n && b.hold < T - 1 && this.far(b.hold, b.hold + 1) > .6) l.push({ at: b.hold + 1, n: 0, via: 'cut', sure: true, dip: true }); out.push({ from: a.n ? a.full + 1 : a.hold, to: b.n ? b.full - 1 : b.hold, l }) } c = Math.max(c, b.hold)
    } return out
  }
  // الكاميرا تتحرك بسرعة وحدة فتتغير الصورة كلها وهي نفس اللقطة. الدفع يمشي شاشة وحدة بالضبط، فاللي يمشي أقل أو أكثر حركة كاميرا
  pans(c) {
    const M = this.move, ok = n => { const q = M[n]; return q?.sure && Math.hypot(q.x, q.y) > .008 && Math.abs(q.z) < .02 }, by = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) <= .35 * Math.hypot(p.x, p.y) + .003; if (!ok(c)) return false
    let a = c, b = c; while (ok(a - 1) && by(M[a], M[a - 1])) a--; while (ok(b + 1) && by(M[b], M[b + 1])) b++; if (b - a < 7) return false; const g = this.gone(a, b + 1), d = Math.max(Math.abs(g.x), Math.abs(g.y)); return d < .85 || d > 1.15
  }
  // ─── الفواصل: القصات أول، وبعدها الانتقالات اللي تاخذ أكثر من فريم ───
  far(i, j) { const a = this.C[i], b = this.C[j]; let on = 0; for (let k = 0; k < a.length; k += 3) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 18) on++; return on / (a.length / 3) }
  breaks() {
    const T = this.C.length, J = this.C.map((_, n) => n ? this.jump(n) : [0, 0]), out = [], W = 6, dips = this.dips(), dim = (a, b) => dips.some(d => a <= d.to + 1 && b >= d.from - 1)
    for (let n = 1; n < T; n++) { const [d, on] = J[n]; if (on < .6 || d < .05 || dim(n, n) || this.pans(n)) continue; let top = true; for (let k = Math.max(1, n - 4); k <= Math.min(T - 1, n + 4); k++) if (k !== n && (J[k][1] * J[k][0] > on * d || J[k][1] * J[k][0] === on * d && k < n)) top = false; if (top) out.push({ at: n, n: 0, via: 'cut', sure: on >= .7 }) }
    // قبله بستة فريمات صورة وبعده بستة صورة ثانية ما تشبهها، وما فيه قصة بينهم: انتقال بطيء
    const slow = []; for (let c = W + 1; c < T - W - 1; c++) { if (out.some(x => Math.abs(x.at - c) <= W) || dim(c - W - 1, c + W + 1) || this.pans(c)) continue; const g = Math.min(this.far(c - W, c + W), this.far(c - W - 1, c + W), this.far(c - W, c + W + 1)); if (g < .9) continue; let l = -1; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) l = Math.max(l, this.like(Math.max(0, c - W - i), Math.min(T - 1, c + W + j))); if (l < .5) slow.push(c) }
    for (let i = 0; i < slow.length;) { let j = i; while (j + 1 < slow.length && slow[j + 1] - slow[j] <= 2) j++; const c = slow[(i + j) >> 1]; let best = c; for (let k = c - 4; k <= c + 4; k++) if (J[k][0] > J[best][0]) best = k; out.push({ at: best, n: 0, via: 'cut', sure: false }); i = j + 1 }
    for (const b of this.fades(out, dim)) out.push(b); for (const d of dips) out.push(...d.l)
    out.sort((a, b) => a.at - b.at); const l = []
    for (const b of out.map((b, i) => b.n || b.dip ? b : this.kind(b, i ? out[i - 1].at + out[i - 1].n + 2 : 1, i + 1 < out.length ? out[i + 1].at - 1 : T - 2))) { const p = l.at(-1); if (p && b.at < p.at + p.n + 4 && (p.n || b.n) && !(p.dip && b.dip)) { if (b.dip || b.n > p.n && !p.dip) l[l.length - 1] = b } else l.push(b) }
    return l.map(({ dip, ...b }) => b)
  }
  // ذوبان طويل ما يبان بين فريمين قريبين: كل فريم فيه خليط بالنسبة من صورتين مختلفتين
  fades(had, dim) {
    const { Y } = this, T = Y.length, N = Y[0].length, out = []; for (let s = 2; s < T - 14; s += 2) {
      let best = null; for (const n of [12, 16, 22, 30, 45]) {
        if (s + n >= T || dim(s, s + n) || had.some(b => b.at > s - 3 && b.at < s + n + 3)) break; const A = Y[s - 1], B = Y[s + n]; let all = 0; for (let k = 0; k < N; k++) all += Math.abs(A[k] - B[k]); all /= N; if (all < 12 || this.like(s - 1, s + n) > .6) continue
        let ec = 0, ed = 0; for (const p of [.2, .35, .5, .65, .8]) { const f = s + Math.round((n - 1) * p), F = Y[f], t = (f - s + 1) / (n + 1); let a = 0, c = 0, d = 0; for (let k = 0; k < N; k++) { a += Math.abs(F[k] - A[k]); c += Math.abs(F[k] - B[k]); d += Math.abs(F[k] - A[k] - t * (B[k] - A[k])) } ec += Math.min(a, c); ed += d } const g = 1 - ed / (ec || 1); if (g > .7 && (!best || g + n * .01 > best.g + best.n * .01)) best = { g, n, s }
      }
      if (best) { const p = out.at(-1); if (p && best.s < p.at + p.n) { if (best.g + best.n * .01 > p.g + p.n * .01) out[out.length - 1] = { at: best.s, n: best.n, via: 'dissolve', sure: true, g: best.g } } else out.push({ at: best.s, n: best.n, via: 'dissolve', sure: true, g: best.g }) }
    }
    return out.map(({ g, ...b }) => b)
  }
  // وش نوعه؟ نجرب كل نموذج على الفريمات اللي بين الصورتين: ذوبان، دفع، قطع تتبدل. اللي ما يطابق شي يبقى قصة
  kind(b, lo, hi) {
    const { Y } = this, w = this.w >> 1, h = this.h >> 1, N = w * h; let best = null
    for (let n = 3; n <= 15; n++) for (let s = Math.max(lo, b.at - n); s <= Math.min(b.at, hi - n); s++) {
      const A = Y[s - 1], B = Y[s + n]; if (!A || !B) continue; let all = 0; for (let k = 0; k < N; k++) all += Math.abs(A[k] - B[k]); all /= N; if (all < 6) continue; let ec = 0, ed = 0, mid = 0, steps = 0, last = 0, ok = n <= 10
      for (let f = s; f < s + n; f++) {
        const F = Y[f], t = (f - s + 1) / (n + 1); let a = 0, c = 0, d = 0, oa = 0, ob = 0, no = 0; for (let k = 0; k < N; k++) { const x = Math.abs(F[k] - A[k]), y = Math.abs(F[k] - B[k]); a += x; c += y; d += Math.abs(F[k] - A[k] - t * (B[k] - A[k])); if (x < 12) { if (y > 20) oa++ } else if (y < 12) { if (x > 20) ob++ } else if (x > 20 && y > 20) no++ }
        const e = Math.min(a, c) / N; ec += e; ed += d / N; if (e > .12 * all) mid++; const sum = oa + ob || 1, p = ob / sum; if (p < last - .05 || no > .3 * N) ok = false; if (oa > .1 * N && ob > .1 * N && p > last + .06) steps++; last = Math.max(last, p)
      }
      ec /= n * all; ed /= n * all; if (mid < 2 || ec < .1) continue; let c = null; if (ed < .6 * ec && ed < .3) c = { via: 'dissolve', gain: 1 - ed / ec, long: n * .03 }; else if (ok && steps >= 2) c = { via: 'pieces', gain: .3 + steps * .1 - n * .01 }
      if (c && (!best || c.gain + (c.long || 0) > best.gain + (best.long || 0) + .02)) best = { ...c, at: s, n }
    }
    const P = this.slide(b, lo, hi); if (P && (!best || P.gain > best.gain - .25)) best = P; if (!best) return b
    if (best.via === 'pieces') best.via = this.strips(best)
    return { at: best.at, n: best.n, via: best.via, ...(best.dir ? { dir: best.dir } : {}), sure: best.gain > .45 }
  }
  // دفع: الأولى تطلع من جهة والثانية تدخل وراها، والإزاحة تزيد كل فريم
  slide(b, lo, hi) {
    const { Y } = this, w = this.w >> 1, h = this.h >> 1, s0 = Math.max(lo, b.at - 8), s1 = Math.min(hi, b.at + 9); if (s1 - s0 < 4) return null; const A = Y[s0 - 1] || Y[s0], B = Y[s1]; let best = null
    for (const [dir, dx, dy] of [['up', 0, 1], ['down', 0, -1], ['left', 1, 0], ['right', -1, 0]]) {
      const L = dy ? h : w, at = []; for (let f = s0; f < s1; f++) { const F = Y[f]; let e = 1e9, z = 0, a = 0, c = 0; for (let k = 0; k < w * h; k++) { a += Math.abs(F[k] - A[k]); c += Math.abs(F[k] - B[k]) } const flat = Math.min(a, c) / (w * h); for (let q = 0; q <= L; q++) { let s = 0, n = 0; for (let y = 0; y < h; y += 2) for (let x = y >> 1 & 1; x < w; x += 2) { const X = x + dx * q, Z = y + dy * q; s += Math.abs(F[y * w + x] - (X >= 0 && X < w && Z >= 0 && Z < h ? A[Z * w + X] : B[(Z - dy * h) * w + X - dx * w])); n++ } if (s / n < e) { e = s / n; z = q / L } } at.push({ f, z, e, flat }) }
      const run = []; for (const p of at) if (p.z > .04 && p.z < .97 && (!run.length || p.f === run.at(-1).f + 1 && p.z > run.at(-1).z + .015)) run.push(p); else if (run.length >= 3) break; else if (p.z > .04 && p.z < .97) { run.length = 0; run.push(p) } else run.length = 0
      if (run.length < 3) continue; const g = 1 - mean(run.map(p => p.e)) / (mean(run.map(p => p.flat)) || 1); if (g > .25 && b.at >= run[0].f - 2 && b.at <= run.at(-1).f + 2 && (!best || g > best.gain)) best = { via: 'push', dir, gain: g, at: run[0].f - (run[0].z < .3 ? 0 : 1), n: run.at(-1).f - run[0].f + 2 }
    }
    return best
  }
  // قطع تتبدل: شرايط طولية، أو مربعات
  strips({ at, n }) {
    const { Y } = this, w = this.w >> 1, h = this.h >> 1, A = Y[at - 1], B = Y[at + n]; let col = 0, row = 0, turn = 0, c = 0
    for (let f = at; f < at + n; f++) { const F = Y[f], X = new Float32Array(w), Z = new Float32Array(h), V = new Uint8Array(w * h); let on = 0; for (let k = 0; k < w * h; k++) if (Math.abs(F[k] - B[k]) < Math.abs(F[k] - A[k])) { V[k] = 1; X[k % w]++; Z[k / w | 0]++; on++ } const p = on / (w * h); if (p < .12 || p > .88) continue; const dev = (v, L) => Math.sqrt(mean([...v].map(x => (x / L - p) ** 2))) / Math.sqrt(p * (1 - p)); col += dev(X, h); row += dev(Z, w); let q = 0; for (let x = 1; x < w; x++) if ((X[x] / h > p) !== (X[x - 1] / h > p)) q++; turn += q; c++ }
    if (!c) return 'blocks'; col /= c; row /= c; turn /= c; return col > .55 && col > row * 1.4 && turn >= 5 ? 'blinds' : 'blocks'
  }
}

// ─── أماكن الكتابة بدون نموذج: لون شبه مسطح، حوافه حادة، وخطوطه رفيعة بالنسبة لطوله ───
// يقول وين الكتابة ولونها، وما يقول وش مكتوب
export function marks(rgb, w, h, join = .55) {
  const N = w * h, V = new Uint8Array(N); for (let i = 0, p = 0; i < N; i++, p += 3) V[i] = (Math.max(rgb[p], rgb[p + 1], rgb[p + 2]) + ((rgb[p] * 54 + rgb[p + 1] * 183 + rgb[p + 2] * 19) >> 8)) >> 1
  const Q = w + 1, I = new Float64Array(Q * (h + 1)); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += V[y * w + x]; I[(y + 1) * Q + x + 1] = I[y * Q + x + 1] + s } }
  const around = (x, y) => { const x0 = Math.max(0, x - 22), y0 = Math.max(0, y - 16), x1 = Math.min(w, x + 23), y1 = Math.min(h, y + 17); return (I[y1 * Q + x1] - I[y0 * Q + x1] - I[y1 * Q + x0] + I[y0 * Q + x0]) / ((x1 - x0) * (y1 - y0)) }, out = [], q = new Int32Array(N)
  for (const sign of [1, -1]) {
    const M = new Uint8Array(N); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const v = V[i]; if (sign > 0 ? v < 165 : v > 60) continue; const m = around(x, y); if (sign > 0 ? v - m > 40 : m - v > 55) M[i] = 1 }
    const L = []; for (let i0 = 0; i0 < N; i0++) {
      if (M[i0] !== 1) continue; let a = 0, b = 0, x0 = w, y0 = h, x1 = 0, y1 = 0, edge = 0, sharp = 0, sv = 0, sq = 0, R = 0, G = 0, B = 0; q[b++] = i0; M[i0] = 2
      while (a < b) { const i = q[a++], x = i % w, y = (i - x) / w, v = V[i]; sv += v; sq += v * v; R += rgb[i * 3]; G += rgb[i * 3 + 1]; B += rgb[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (let d = 0; d < 4; d++) { const X = x + (d === 0) - (d === 1), Y = y + (d === 2) - (d === 3); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (M[j]) { if (M[j] === 1) { M[j] = 2; q[b++] = j } } else { edge++; const X2 = clamp(2 * X - x, 0, w - 1), Y2 = clamp(2 * Y - y, 0, h - 1); if ((v - V[Y2 * w + X2]) * sign > 60) sharp++ } } }
      const n = b, W = x1 - x0 + 1, H = y1 - y0 + 1; if (n >= 8 && H >= 4 && H < h * .3 && W < w * .95 && sharp > .55 * edge && Math.sqrt(Math.max(0, sq / n - (sv / n) ** 2)) < 28 && n < .8 * W * H && 2 * n / edge < H * .5 + 2) L.push({ x0, y0, x1: x1 + 1, y1: y1 + 1, n, edge, k: 1, c: [R, G, B] })
    }
    // الحروف المتجاورة على نفس السطر كلمة وحدة
    const G = L.sort((a, b) => b.n - a.n).slice(0, 300); for (let again = true; again;) { again = false; for (let i = 0; i < G.length && !again; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], Ha = a.y1 - a.y0, Hb = b.y1 - b.y0, H = Math.max(Ha, Hb); if (Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1) < H * join && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > -H * .25 && Math.min(Ha, Hb) > H * .12) { G[i] = { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), n: a.n + b.n, edge: a.edge + b.edge, k: a.k + b.k, c: a.c.map((x, k) => x + b.c[k]) }; G.splice(j, 1); again = true; break } } }
    for (const g of G) { const W = g.x1 - g.x0, H = g.y1 - g.y0, fill = g.n / (W * H); if (W >= 14 && H >= 7 && fill > .12 && fill < .72 && g.edge / (W + H) > 2.2 && W > H * .7) { let s = 0, z = 0, c = 0; for (let y = g.y0; y < g.y1; y++) for (let x = g.x0; x < g.x1; x++) { const i = y * w + x; if (!M[i]) { s += V[i]; z += V[i] ** 2; c++ } } out.push({ x: g.x0, y: g.y0, w: W, h: H, k: g.k, dark: sign < 0, rough: Math.sqrt(Math.max(0, z / c - (s / c) ** 2)), c: g.c.map(x => x / g.n) }) } }
  }
  return out
}
// الكبير ينشاف أوضح في الصورة الصغيرة، والصغير يحتاج الصورة الأكبر. والصغير لازم يكون سطر فيه كم حرف، والغامق منه على خلفية هادية
export function writing(rgb, w, h) {
  const W = w >> 1, H = h >> 1, s = Buffer.alloc(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) { const i = (y * 2 * w + x * 2) * 3 + k; s[(y * W + x) * 3 + k] = (rgb[i] + rgb[i + 3] + rgb[i + w * 3] + rgb[i + w * 3 + 3]) >> 2 }
  const big = marks(s, W, H).map(b => ({ ...b, x: b.x * 2, y: b.y * 2, w: b.w * 2, h: b.h * 2 })).filter(b => b.h >= 44); return [...big, ...marks(rgb, w, h, 1.7).filter(b => b.h < 48 && b.w > b.h * 2 && b.k > 2 && (!b.dark || b.rough < 30) && !big.some(o => over(b, o) > .3 * b.w * b.h))]
}
export const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
