// SHA-256 متزامن وصغير. يستخدمه الـ Playground فقط، والخادم الحقيقي يستخدم node:crypto
const K = [], P = []; for (let n = 2; P.length < 64; n++) if (P.every(p => n % p)) { P.push(n); K.push((Math.cbrt(n) % 1) * 2 ** 32 | 0) }
const H0 = P.slice(0, 8).map(p => (Math.sqrt(p) % 1) * 2 ** 32 | 0), R = (x, n) => (x >>> n) | (x << (32 - n)), utf = s => typeof s === 'string' ? new TextEncoder().encode(s) : s
function digest(b) {
  const L = b.length, n = ((L + 8) >> 6) + 1, m = new Uint8Array(n * 64), v = new DataView(m.buffer), h = H0.slice(), w = new Int32Array(64); m.set(b); m[L] = 128; v.setUint32(n * 64 - 8, Math.floor(L / 2 ** 29)); v.setUint32(n * 64 - 4, L << 3)
  for (let o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? v.getInt32(o + i * 4) : (R(w[i - 2], 17) ^ R(w[i - 2], 19) ^ (w[i - 2] >>> 10)) + w[i - 7] + (R(w[i - 15], 7) ^ R(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 16] | 0
    let [a, c, d, e, f, g, x, y] = h
    for (let i = 0; i < 64; i++) { const t = y + (R(f, 6) ^ R(f, 11) ^ R(f, 25)) + ((f & g) ^ (~f & x)) + K[i] + w[i] | 0, u = (R(a, 2) ^ R(a, 13) ^ R(a, 22)) + ((a & c) ^ (a & d) ^ (c & d)) | 0; y = x; x = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0 }
    [a, c, d, e, f, g, x, y].forEach((q, i) => { h[i] = h[i] + q | 0 })
  }
  const o = new Uint8Array(32); h.forEach((x, i) => new DataView(o.buffer).setInt32(i * 4, x)); return o
}
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(''), cat = (a, b) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o }
export const sha256 = s => hex(digest(utf(s)))
export function hmac(k, t) { k = utf(k); if (k.length > 64) k = digest(k); const q = new Uint8Array(64); q.set(k); return hex(digest(cat(q.map(x => x ^ 0x5c), digest(cat(q.map(x => x ^ 0x36), utf(t)))))) }
