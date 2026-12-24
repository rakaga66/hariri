// كاتب الكود: نص + مواقع المصدر ← خريطة مصدر V3
import { r } from './types.js'
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const vlq = v => { let o = ''; v = v < 0 ? (-v << 1) | 1 : v << 1; do { let d = v & 31; v >>>= 5; if (v) d |= 32; o += B64[d] } while (v); return o }
// العلامة \u0002file:pos\u0003 تنحط داخل النص، وتنشال هنا
export const mark = (m, n) => `\u0002${m.idx}:${n.s}\u0003`
export function finish(text, mods, file) {
  const maps = []; let out = '', line = 0, col = 0, seg = [], ps = 0, pl = 0, pc = 0, pcol = 0
  const starts = mods.map(m => { const a = [0]; for (let i = 0; i < m.src.length; i++) if (m.src[i] === '\n') a.push(i + 1); return a })
  const re = /\u0002(\d+):(\d+)\u0003|\n|[^\u0002\n]+/g; let m
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) {
      const f = +m[1], p = +m[2], a = starts[f]; let lo = 0, hi = a.length - 1; while (lo < hi) { const q = (lo + hi + 1) >> 1; a[q] <= p ? lo = q : hi = q - 1 }
      const c = p - a[lo]; if (seg.length && seg.at(-1)[0] === col) seg.pop(); seg.push([col, f, lo, c])
    } else if (m[0] === '\n') { maps.push(seg); seg = []; out += '\n'; line++; col = 0 } else { out += m[0]; col += m[0].length }
  }
  maps.push(seg)
  const mappings = maps.map(l => { pcol = 0; return l.map(([c, f, sl, sc]) => { const s = vlq(c - pcol) + vlq(f - ps) + vlq(sl - pl) + vlq(sc - pc); pcol = c; ps = f; pl = sl; pc = sc; return s }).join(',') }).join(';')
  return { code: out, map: { version: 3, file, sources: mods.map(m => m.file), sourcesContent: mods.map(m => m.src), names: [], mappings } }
}
export function showExpr(v, t) { t = t ? r(t) : {}; if (v === null || v === undefined) return 'none'; if (v === true) return 'yes'; if (v === false) return 'no'; if (typeof v === 'string') return t.k === 'kind' ? v : JSON.stringify(v); if (Array.isArray(v)) return '[' + v.map(x => showExpr(x, t.of)).join(', ') + ']'; if (typeof v === 'object') return v.$ ? `${v.$}(${Object.entries(v).filter(([k]) => k !== '$').map(([, x]) => showExpr(x)).join(', ')})` : '{' + Object.entries(v).map(([k, x]) => k + ': ' + showExpr(x)).join(', ') + '}'; return String(Math.round(v * 1e10) / 1e10) }
