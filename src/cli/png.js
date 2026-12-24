// يفك PNG من المتصفح إلى RGBA. المتصفح يكتب بشفافية أو بدونها حسب الصورة، وffmpeg يحتاج شكل واحد طول الفيلم
import zlib from 'node:zlib'
import { promisify } from 'node:util'
const inflate = promisify(zlib.inflate)
export async function rgba(b) {
  if (b.readUInt32BE(0) !== 0x89504e47) throw Error('not a PNG'); const w = b.readUInt32BE(16), h = b.readUInt32BE(20), type = b[25], ch = { 2: 3, 6: 4 }[type]; if (b[24] !== 8 || !ch || b[28]) throw Error('unexpected PNG kind')
  const parts = []; for (let p = 8; p < b.length;) { const n = b.readUInt32BE(p); if (b.toString('latin1', p + 4, p + 8) === 'IDAT') parts.push(b.subarray(p + 8, p + 8 + n)); p += n + 12 }
  const s = await inflate(parts.length === 1 ? parts[0] : Buffer.concat(parts)), L = w * ch, o = ch === 4 ? s : Buffer.alloc(w * h * 4, 255); let up = -1
  for (let y = 0; y < h; y++) {
    const f = s[y * (L + 1)], at = y * (L + 1) + 1, end = at + L
    if (f === 1) for (let i = at + ch; i < end; i++) s[i] = s[i] + s[i - ch]
    else if (f === 2) { if (up >= 0) for (let i = at, u = up; i < end; i++, u++) s[i] = s[i] + s[u] }
    else if (f === 3) for (let i = at, u = up; i < end; i++, u++) s[i] = s[i] + (((i - at < ch ? 0 : s[i - ch]) + (up >= 0 ? s[u] : 0)) >> 1)
    else if (f === 4) for (let i = at, u = up; i < end; i++, u++) { const a = i - at < ch ? 0 : s[i - ch], q = up >= 0 ? s[u] : 0, c = i - at < ch || up < 0 ? 0 : s[u - ch], p = a + q - c, pa = Math.abs(p - a), pb = Math.abs(p - q), pc = Math.abs(p - c); s[i] = s[i] + (pa <= pb && pa <= pc ? a : pb <= pc ? q : c) }
    up = at
  }
  // الصفوف تتلاصق بعد فك الترشيح: في نفس الذاكرة لو فيه شفافية، وفي نسخة ثانية لو ما فيه
  if (ch === 4) { for (let y = 0; y < h; y++) s.copy(o, y * L, y * (L + 1) + 1, y * (L + 1) + 1 + L); return { w, h, data: o.subarray(0, w * h * 4) } }
  for (let y = 0, j = 0; y < h; y++) for (let i = y * (L + 1) + 1, e = i + L; i < e; i += 3, j += 4) { o[j] = s[i]; o[j + 1] = s[i + 1]; o[j + 2] = s[i + 2] } return { w, h, data: o }
}
