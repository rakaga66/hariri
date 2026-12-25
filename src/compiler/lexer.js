// المحلل اللفظي: نص المصدر ← tokens مع مواقعها، والمسافات البادئة ← in/de
import { AR, LATER } from './arabic.js'

const ID0 = /[\p{L}_]/u
const ID = /[\p{L}\p{M}\p{N}_]/u
const UNITS = ['ms', 's', 'm', 'h', 'd', 'w', '%', 'rem', 'px', 'em', 'vw', 'vh', 'vmin', 'vmax', 'ch', 'fr', 'deg', 'f', 'db']
const OPS = ['...', '<=', '>=', '==', '!=', '+=', '-=', '*=', '->', '=>', '?.', '??', '..', '|>',
  '+', '-', '*', '/', '<', '>', '=', '?', '.', ',', ':', '(', ')', '[', ']', '{', '}', '|', '&']
const PATH_AFTER = new Set(['page', 'to', 'go', 'visit', 'else', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH'])

const ALIEN = [['&&', 'and', 'id'], ['||', 'or', 'id'], ['===', '==', 'op'], ['!==', '!=', 'op']]
export function lex(src, diag, start = 0, end = src.length, inline = false) {
  const toks = [], comments = []
  const ind = [0]
  let i = start, depth = 0, lineStart = !inline
  const push = (t, v, s, e, x) => { const k = { t, v, s, e, sb: s === start || /\s/.test(src[s - 1] || ' ') }; if (x) Object.assign(k, x); toks.push(k); return k }
  const last = () => toks[toks.length - 1]

  const theirs = (word, use, put) => { diag && diag.err([i, i + word.length], 'P021', { word, use }); if (put) { put(); i += word.length } }
  while (i < end) {
    if (lineStart) {
      lineStart = false
      let j = i, col = 0
      while (j < end && (src[j] === ' ' || src[j] === '\t')) { if (src[j] === '\t') { diag && diag.warn([j, j + 1], 'L001', {}); col += 2 } else col++; j++ }
      if (j >= end) { i = j; break }
      if (src[j] === '\r' || src[j] === '\n') { i = src[j] === '\r' && src[j + 1] === '\n' ? j + 2 : j + 1; lineStart = true; continue }
      if (src.startsWith('//', j) || /^#(?![\p{L}\p{N}_])/u.test(src.slice(j, j + 2))) { const w = src[j] === '#' ? '#' : '//'; diag && diag.err([j, j + w.length], 'P021', { word: w, use: '--' }); while (j < end && src[j] !== '\n') j++; i = j + 1; lineStart = true; continue }
      if (src.startsWith('<!--', j) || src.startsWith('/*', j)) { const w = src[j] === '<' ? '<!--' : '/*', z = src.indexOf(w === '/*' ? '*/' : '-->', j); diag && diag.err([j, j + w.length], 'P021', { word: w, use: '--' }); j = z < 0 || z > end ? end : z; while (j < end && src[j] !== '\n') j++; i = j + 1; lineStart = true; continue }
      if (src.startsWith('--', j)) {
        const s = j; while (j < end && src[j] !== '\n') j++
        comments.push({ s, e: j, text: src.slice(s, j).trimEnd(), own: true, col }); i = j + 1; lineStart = true; continue
      }
      // ~ في أول السطر يكمل السطر اللي قبله، و|> كذلك
      if ((src[j] === '~' || src.startsWith('|>', j)) && last() && last().t !== 'in') {
        while (last() && (last().t === 'nl' || last().t === 'de')) { if (last().t === 'de') ind.push(last().v); toks.pop() }
        i = src[j] === '~' ? j + 1 : j
        continue
      }
      const cur = ind[ind.length - 1]
      if (col === cur + 1) diag && diag.err([j, j + 1], 'L002', { n: col, k: cur, m: cur + 2 }) // مسافة زايدة وحدة: ما نخمّن هل يقصد يدخل أو لا
      else if (col > cur) { ind.push(col); push('in', col, j, j) }
      else while (col < ind[ind.length - 1]) {
        const was = ind.pop(); push('de', was, j, j)
        if (col > ind[ind.length - 1]) { diag && diag.err([j, j + 1], 'L002', { n: col, m: was, k: ind[ind.length - 1] }); ind.push(col); break }
      }
      i = j; continue
    }
    const c = src[i]
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue }
    if (c === '\n') {
      i++
      if (!depth && !inline) { if (last() && last().t !== 'nl' && last().t !== 'in') push('nl', null, i - 1, i - 1); lineStart = true }
      continue
    }
    if ((c === '-' && src[i + 1] === '-' || c === '+' && src[i + 1] === '+') && last()?.t === 'id' && last().e === i && /^\s*?(\n|$)/.test(src.slice(i + 2, end))) { theirs(c + c, c + '= 1', () => { push('op', c + '=', i, i + 2); push('num', 1, i, i + 2) }); continue }
    if (c === '-' && src[i + 1] === '-') {
      const s = i; while (i < end && src[i] !== '\n') i++
      comments.push({ s, e: i, text: src.slice(s, i).trimEnd(), own: false }); continue
    }
    const pv = last()
    if (c === '/' && pv && pv.t === 'id' && PATH_AFTER.has(pv.v) && /\s/.test(src[i - 1])) { i = path(i); continue }
    if (c === '"') { i = string(i); continue }
    if ((c >= '0' && c <= '9') || (c >= '٠' && c <= '٩') || (c === '.' && /[0-9٠-٩]/.test(src[i + 1] || '') && !/[\p{L}\p{N}_)\]?.]/u.test(src[i - 1] || ''))) { i = number(i); continue }
    if (c === '؟' && (src[i + 1] === '؟' || src[i + 1] === '.')) { push('op', src[i + 1] === '.' ? '?.' : '??', i, i += 2); continue }
    if (c === '،' || c === '؟') { push('op', c === '،' ? ',' : '?', i, ++i); continue } // علامات الترقيم العربية
    if (c === '#') {
      const m = /^#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\p{L}\p{N}_])/u.exec(src.slice(i, i + 12))
      if (m) { push('color', m[0].toLowerCase(), i, i + m[0].length); i += m[0].length; continue }
      diag && diag.err([i, i + 1], 'L003', { c }); i++; continue
    }
    // رموز من لغات ثانية: نقول وش يقابلها هنا، ونكمل كأنها مكتوبة صح عشان ما تطلع أخطاء وهمية بعدها
    const alien = ALIEN.find(([a]) => src.startsWith(a, i)); if (alien) { theirs(alien[0], alien[1], () => push(alien[2], alien[1], i, i + alien[0].length)); continue }
    if (c === '!' && src[i + 1] !== '=') { theirs('!', 'not', () => push('id', 'not', i, i + 1)); continue }
    if (c === '%' && pv && (pv.t === 'id' || pv.t === 'num' || pv.v === ')')) { theirs('%', 'mod', () => push('id', 'mod', i, i + 1)); continue }
    if (c === '/' && src[i + 1] === '/' && /\s/.test(src[i - 1] || ' ')) { theirs('//', '--'); while (i < end && src[i] !== '\n') i++; continue }
    if (c === ';') { diag && diag.err([i, i + 1], 'L008', {}); i++; continue }
    if (c === "'" || c === '`') { const z = src.indexOf(c, i + 1), nl = src.indexOf('\n', i); if (z > 0 && z < end && (nl < 0 || z < nl)) { diag && diag.err([i, z + 1], 'L009', { c }); push('str', [{ text: src.slice(i + 1, z), s: i + 1, e: z }], i, z + 1, {}); i = z + 1; continue } }
    const cp = String.fromCodePoint(src.codePointAt(i))
    if (ID0.test(cp)) {
      let j = i
      while (j < end) { const q = String.fromCodePoint(src.codePointAt(j)); if (!ID.test(q)) break; j += q.length }
      const w = src.slice(i, j)
      if (src[j] === '"' && /^[a-z]{2,3}$/.test(w)) { i = string(j, w, i); continue }
      const v = Object.hasOwn(AR, w) ? AR[w] : w
      if (LATER.has(w)) push('id', w, i, j, { kw: v }); else push('id', v, i, j, v !== w ? { raw: w } : null) // kw: كلمة لو جات في مكان كلمة، واسم لو جات في مكان اسم
      i = j; continue
    }
    const op = OPS.find(o => src.startsWith(o, i))
    if (op) {
      if ('([{'.includes(op)) depth++
      if (')]}'.includes(op)) depth = Math.max(0, depth - 1)
      push('op', op, i, i + op.length); i += op.length; continue
    }
    diag && diag.err([i, i + cp.length], 'L003', { c: cp }); i += cp.length
  }
  if (!inline) {
    if (last() && last().t !== 'nl' && last().t !== 'de') push('nl', null, end, end)
    while (ind.length > 1) push('de', ind.pop(), end, end)
  }
  push('eof', null, end, end)
  toks.comments = comments
  return toks

  function number(s) {
    let j = s
    while (/[0-9_٠-٩]/.test(src[j] || '')) j++
    if (src[j] === '.' && /[0-9٠-٩]/.test(src[j + 1] || '')) { j++; while (/[0-9_٠-٩]/.test(src[j] || '')) j++ }
    const v = Number(src.slice(s, j).replace(/_/g, '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660))
    let u = ''
    const m = /^(%|[a-z]+)/.exec(src.slice(j, j + 6))
    if (m) {
      if (UNITS.includes(m[1])) u = m[1]
      else { diag && diag.err([s, j + m[1].length], 'L004', { unit: m[1], units: UNITS.join(' ') }); push('num', v, s, j); return j + m[1].length }
    }
    push('num', v, s, j + u.length, Number.isInteger(v) && src.slice(s, j).includes('.') ? { u, dec: 1 } : { u }); return j + u.length
  }
  function string(q, lang, s0 = q) {
    const triple = src.startsWith('"""', q), close = triple ? '"""' : '"'
    let j = q + close.length, buf = '', bs = j
    const parts = []
    const flush = () => { if (buf) parts.push({ text: buf, s: bs, e: j }); buf = '' }
    for (;;) {
      if (j >= end || (!triple && src[j] === '\n')) { diag && diag.err([s0, j], 'L005', {}); break }
      if (src.startsWith(close, j)) { flush(); j += close.length; break }
      const c = src[j]
      if (c === '\\') {
        const n = src[j + 1]
        const map = { n: '\n', t: '\t', '"': '"', '\\': '\\', '{': '{', '}': '}' }
        if (n === 'u' && src[j + 2] === '{') { const z = src.indexOf('}', j); buf += String.fromCodePoint(parseInt(src.slice(j + 3, z), 16) || 0xfffd); j = z + 1; continue }
        if (map[n] === undefined) diag && diag.err([j, j + 2], 'L006', { c: n })
        buf += map[n] ?? n; j += 2; continue
      }
      if (c === '{') {
        flush()
        const z = closeBrace(j + 1)
        if (z < 0) { diag && diag.err([j, j + 1], 'L007', {}); j = end; break }
        parts.push({ toks: lex(src, diag, j + 1, z, true), s: j + 1, e: z }); j = z + 1; bs = j; continue
      }
      if (!buf) bs = j
      if (c !== '\r') buf += c
      j++
    }
    if (triple) dedent(parts)
    push('str', parts, s0, j, { lang, triple }); return j
  }
  function closeBrace(j) {
    let d = 1
    while (j < end) {
      const c = src[j]
      if (c === '"') { j++; while (j < end && src[j] !== '"') { if (src[j] === '\\') j++; else if (src[j] === '{') { j = closeBrace(j + 1); if (j < 0) return -1 } j++ } }
      else if (c === '{') d++
      else if (c === '}' && !--d) return j
      else if (c === '\n') return -1
      j++
    }
    return -1
  }
  function dedent(parts) {
    const all = parts.map(p => p.text ?? '\u0000').join('')
    const lines = all.split('\n').slice(1).filter(l => l.trim())
    const n = lines.length ? Math.min(...lines.map(l => /^ */.exec(l)[0].length)) : 0
    parts.forEach((p, k) => {
      if (p.text === undefined) return
      p.text = p.text.replace(new RegExp('\n {0,' + n + '}', 'g'), '\n')
      if (k === 0) p.text = p.text.replace(/^\s*\n/, '')
      if (k === parts.length - 1) p.text = p.text.replace(/\n[ ]*$/, '')
    })
  }
  function path(s) {
    const parts = []; let j = s, buf = '', bs = s
    while (j < end && !/[\s(),]/.test(src[j])) {
      if (src[j] === '{') {
        const z = closeBrace(j + 1); if (z < 0) { diag && diag.err([j, j + 1], 'L007', {}); break }
        if (buf) parts.push({ text: buf, s: bs, e: j }); buf = ''
        parts.push({ toks: lex(src, diag, j + 1, z, true), s: j + 1, e: z }); j = z + 1; bs = j; continue
      }
      buf += src[j++]
    }
    if (buf) parts.push({ text: buf, s: bs, e: j })
    push('path', parts, s, j); return j
  }
}
