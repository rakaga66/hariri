// المنسّق: يشتغل على tokens، وما يغيّر المعنى. لو اختلفت الـtokens بعد التنسيق يرجّع الملف كما هو
import { lex } from './lexer.js'
import { AR, AR_REV } from './arabic.js'
import { Parser } from './parser.js'
import { METHODS, FNS, HTTP } from './types.js'
import { COLORS } from './vocab.js'
import { MOTION } from './css.js'

const TIGHT = new Set(['.', '?.', '..', '...']), BIN = new Set(['=', '==', '!=', '<=', '>=', '+=', '-=', '*=', '->', '=>', '??', '|>', '+', '*', '/', '|', '&'])
const flat = t => JSON.stringify(t.filter(x => x.t !== 'eof').map(x => [x.t === 'in' || x.t === 'de' ? x.t : x.t + ':' + (typeof x.v === 'object' && x.v ? JSON.stringify(x.v, (k, v) => k === 's' || k === 'e' || k === 'sb' ? undefined : v) : x.kw || x.v) + (x.u || '') + (x.lang || '')]))
// كلمات المكتبة: تتترجم إلا لو المبرمج سمّى فيها شي في نفس الملف
const STD = new Set([...Object.values(METHODS).flatMap(Object.keys), ...Object.keys(HTTP), ...Object.keys(FNS), ...COLORS, ...Object.keys(MOTION), ...'radius font mono http signup me it now today lang dark route request all label status ok click fill check pick press submit go sees count path'.split(' ')])
function chosen(src) {
  const T = lex(src, { err() {}, warn() {} }); try { new Parser(T, { errs: 0, err() { this.errs++ }, warn() {} }, src).program() } catch {}
  const D = new Set(T.filter(t => t.nm === 1).map(t => t.v)); return new Set(T.filter(t => t.nm === 1 || (t.nm === 2 && (D.has(t.v) || !STD.has(t.kw || t.v)))).map(t => t.s))
}
export function format(src, { keywords } = {}) {
  src = src.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); const bad = { errs: 0, err() { this.errs++ }, warn() {} }; let T; try { T = lex(src, bad) } catch (e) { if (e instanceof RangeError) return null; throw e } if (bad.errs) return null
  const lineOf = (() => { const a = [0]; for (let i = 0; i < src.length; i++) if (src[i] === '\n') a.push(i + 1); return p => { let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; a[m] <= p ? lo = m : hi = m - 1 } return lo } })()
  const mine = keywords ? chosen(src) : null, raw = t => { if (t.t === 'id' && keywords && !mine.has(t.s)) return keywords === 'ar' ? AR_REV[t.kw || t.v] || t.raw || t.v : t.kw || t.v; if (t.t === 'color') return t.v; return src.slice(t.s, t.e) }
  const items = [...T.filter(t => !['eof', 'nl'].includes(t.t)), ...T.comments.map(c => ({ ...c, t: 'comment' }))].sort((a, b) => a.s - b.s || (a.t === 'comment' ? 1 : b.t === 'comment' ? -1 : 0))
  const out = [], stack = [0]; let line = -1, cur = null, prev = null, depth = 0, end = 0, un = false
  const open = (lv, text) => { cur = { lv, text }; out.push(cur) }
  for (let i = 0; i < items.length; i++) {
    const t = items[i]
    if (t.t === 'in') { stack.push(t.v); continue } if (t.t === 'de') { stack.pop(); continue }
    const ln = lineOf(t.s)
    if (ln !== line) {
      if (line >= 0 && ln - end > 1) out.push(null)
      let lv
      if (t.t === 'comment') { lv = stack.filter(c => c <= t.col).length - 1; if (t.col > stack.at(-1)) { const nx = items.slice(i + 1).find(x => x.t !== 'comment'); lv = nx?.t === 'in' ? stack.length : stack.length - 1 } if (depth) lv = stack.length } else { const cont = src[t.s] === '|' || /~\s*$/.test(src.slice(src.lastIndexOf('\n', t.s - 1) + 1, t.s)); lv = stack.length - 1 + (depth ? (/^[)\]}]$/.test(t.v) && t.t === 'op' ? depth - 1 : depth) : cont ? 1 : 0); if (cont && src[t.s] !== '|') { open(lv, '~ ' + raw(t)); line = ln; end = lineOf(t.e); if (t.t === 'op' && '([{'.includes(t.v)) depth++; prev = t; continue } }
      open(lv, t.t === 'comment' ? cmt(t.text) : raw(t)); line = ln; un = t.t === 'op' && t.v === '-'
    } else if (t.t === 'comment') cur.text += '  ' + cmt(t.text)
    else { const g = gap(prev, t, items[i + 1]); cur.text += (g ? ' ' : '') + raw(t) }
    end = lineOf(Math.max(t.s, t.e - 1)); line = end; if (t.t === 'op') { if ('([{'.includes(t.v)) depth++; else if (')]}'.includes(t.v)) depth = Math.max(0, depth - 1) } if (t.t !== 'comment') prev = t
  }
  function cmt(s) { return s.replace(/^(-{2,3})(?=[^\s-])/, '$1 ') }
  function gap(p, t, n) {
    if (!p) return false; const P = p.t === 'op' ? p.v : null, V = t.t === 'op' ? t.v : null, unary = un; un = false
    if (P === '-' && unary) return false
    if (V === '-') { const val = !P || ')]}'.includes(P); if (!val) { un = true; return !(P && '([{'.includes(P)) && !TIGHT.has(P) } if (t.sb && n && !n.sb) { un = true; return true } return true }
    if (P === '-') return true
    if (P === '..' && t.t === 'op' && BIN.has(V)) return true; if (P === '..' && t.t === 'id' && t.sb) return true; if (P && TIGHT.has(P)) return false; if (V && TIGHT.has(V)) return V === '...' ? !(P && '([{'.includes(P)) : V === '..' ? t.sb && !P && p.t === 'id' && !(n && !n.sb) : t.sb && V === '.' && n && !n.sb
    if (P && '([{'.includes(P)) return false; if (V && ')]}'.includes(V)) return false
    if (V === ',' || V === ':') return false; if (P === ',' || P === ':') return true
    if (V === '?') return false; if (V === '<' || V === '>' || P === '<' || P === '>') { const q = V === '<' || V === '>' ? t.sb || (n && n.sb && V === '<') : t.sb; return !!q }
    if (V && BIN.has(V)) return true; if (P && BIN.has(P)) return true
    if (V === '(' || V === '[') return t.sb; if (V === '{') return true
    return true
  }
  while (out.length && !out.at(-1)) out.pop(); while (out.length && !out[0]) out.shift()
  const text = out.map(l => l ? '  '.repeat(Math.max(0, l.lv)) + l.text.trimEnd() : '').join('\n') + '\n'
  const A = flat(T), B = flat(lex(text, bad)); return A === B && !bad.errs ? text : null
}
export { AR }
