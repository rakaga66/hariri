// فحص المقطع بعد ما ينرسم: نفتح الملف نفسه ونشوف اللي بيشوفه الناس. وميض خطر، سواد، فراغات بين المشاهد
// الوميض على قاعدة WCAG 2.3.1: أكثر من ثلاث ومضات في ثانية وحدة على ربع الشاشة أو أكثر ممكن تسبب نوبة صرع
export const CW = 54
const MOVES = 24
const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 })
// pix: كل فريم rgb24 بمقاس w×h ورا بعض
export function seen(pix, w, h, fps) {
  const N = w * h, L = N * 3, total = Math.floor(pix.length / L), mean = [], top = [], peak = [], still = [], up = [], hist = new Uint32Array(256)
  // لكل نقطة: آخر قاع وآخر قمة. تحوّل = بعدت عنها بالحد أو أكثر
  const track = (lim, dark) => {
    const hi = new Float32Array(N), lo = new Float32Array(N), dir = new Int8Array(N); let first = true
    return v => {
      let a = 0, b = 0; if (first) { first = false; hi.set(v); lo.set(v); return [0, 0] }
      for (let i = 0; i < N; i++) { const x = v[i], g = dir[i]; if (g !== -1 && x > hi[i]) hi[i] = x; if (g !== 1 && x < lo[i]) lo[i] = x; if (g !== 1 && x - lo[i] >= lim && lo[i] < dark) { dir[i] = 1; hi[i] = x; a++ } else if (g !== -1 && hi[i] - x >= lim && x < dark) { dir[i] = -1; lo[i] = x; b++ } }
      return [a / N, b / N]
    }
  }
  const lum = new Float32Array(N), red = new Float32Array(N), T = [track(.1, .8), track(20, 1e9)], ev = [[], []]
  for (let k = 0; k < total; k++) {
    const o = k * L; let s = 0, d = 0; hist.fill(0)
    for (let i = 0, p = o; i < N; i++, p += 3) { const R = lin[pix[p]], G = lin[pix[p + 1]], B = lin[pix[p + 2]], q = R + G + B; lum[i] = .2126 * R + .7152 * G + .0722 * B; red[i] = q > 0 && R / q >= .8 ? Math.max(0, (R - G - B) * 320) : 0; const v = (pix[p] * 54 + pix[p + 1] * 183 + pix[p + 2] * 19) >> 8; hist[v]++; s += v; if (k) { const c = Math.abs(pix[p] - pix[p - L]) + Math.abs(pix[p + 1] - pix[p + 1 - L]) + Math.abs(pix[p + 2] - pix[p + 2 - L]); if (c > d) d = c } }
    mean.push(s / N); let c = 0, t = 255; while (t > 0 && (c += hist[t]) < N * .01) t--; top.push(t); t = 255; while (t > 0 && !hist[t]) t--; peak.push(t); still.push(k ? d : 999); [lum, red].forEach((v, j) => ev[j].push(T[j](v)))
  }
  // تحوّلات متعاكسة على ربع الشاشة. تحوّل ممتد على فريمين ينجمع
  // الفريم الواحد تحوّل واحد: لو نص الشاشة ولّع ونصها طفى بنفس اللحظة فما فيه مكان شاف ومضة كاملة
  const flashes = e => { const M = []; for (let k = 1; k < total; k++) { const on = g => { const i = g > 0 ? 0 : 1; return e[k][i] >= .05 && e[k][i] + (k > 1 ? e[k - 1][i] : 0) >= .25 }, was = M.length ? M.at(-1)[1] : 0, g = was ? -was : e[k][0] >= e[k][1] ? 1 : -1; if (on(g)) M.push([k, g]) } let best = null; for (let i = 0; i < M.length; i++) { let j = i; while (j + 1 < M.length && M[j + 1][0] - M[i][0] < fps) j++; const n = Math.floor((j - i + 1) / 2); if (n > 3 && (!best || n > best.n)) best = { at: M[i][0], n } } return best }
  const black = k => top[k] <= 24, gaps = []; for (let k = 1; k < total - 1; k++) { let e = k; while (e < total && e - k < 4 && mean[e] < mean[k - 1] * .35 && top[e] < 60) e++; if (e > k && e - k < 4 && e < total && mean[k - 1] > 8 && mean[e] > 8 && mean[e - 1] < mean[e] * .35) { gaps.push([k, e - k]); k = e } }
  // سواد بأي طول وما فيه ولا نقطة منورة، بين صورتين. بداية الفيلم ونهايته لهم حساب ثاني
  const blank = []; for (let k = 0; k < total;) { let e = k; while (e < total && peak[e] <= 32) e++; if (e > k && k && e < total) blank.push([k, e - k]); k = Math.max(e, k + 1) }
  // يتحرك = نقطة وحدة على الأقل تغيّرت بوضوح، عشان رقم صغير يعد ينحسب حركة وتشويش الضغط ما ينحسب
  let long = { at: 0, n: 0 }; for (let k = 0; k < total;) { let e = k + 1; while (e < total && still[e] < MOVES) e++; if (e - k > long.n) long = { at: k, n: e - k }; k = e }
  return { total, flash: flashes(ev[0]), red: flashes(ev[1]), black: { first: total > 0 && black(0), all: mean.filter((_, k) => black(k)).length }, gaps, blank, long, mean, still }
}
