// الحزم: شيل اللي ما ينستخدم من وقت التشغيل، تصغير محافظ، وأسماء من بصمة المحتوى
const KW = new Set('return typeof case in of delete void throw else do instanceof new await yield'.split(' '))
export function tokens(src) { // [نوع، نص]: m علامة، n سطر، i اسم، s نص، r نمط، p رمز، d رقم، ` قالب
  const out = [], st = []; let i = 0, prev = null
  const push = (t, v) => { out.push([t, v]); if (t !== 'n' && t !== 'm') prev = [t, v] }
  const tpl = () => { let s = src[i - 1] === '`' ? '`' : '}'; while (i < src.length) { const c = src[i]; if (c === '\\') { s += c + src[i + 1]; i += 2; continue } if (c === '`') { i++; push('`', s + '`'); return } if (c === '$' && src[i + 1] === '{') { i += 2; push('`', s + '${'); st.push('t'); return } s += c; i++ } }
  while (i < src.length) {
    const c = src[i]
    if (c === '\u0002') { const e = src.indexOf('\u0003', i); push('m', src.slice(i, e + 1)); i = e + 1; continue }
    if (c === '\n') { push('n', '\n'); i++; continue } if (c === ' ' || c === '\t' || c === '\r') { i++; continue }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue } if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 2; continue }
    if (c === '"' || c === "'") { let j = i + 1; while (src[j] !== c) j += src[j] === '\\' ? 2 : 1; push('s', src.slice(i, j + 1)); i = j + 1; continue }
    if (c === '`') { i++; tpl(); continue }
    if (/[\p{L}\p{M}_$]/u.test(c)) { let j = i + 1; while (j < src.length && /[\p{L}\p{M}\p{N}_$\u200c\u200d]/u.test(src[j])) j++; push('i', src.slice(i, j)); i = j; continue }
    if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1]))) { const m = /^(0x[\da-f]+|[\d.]+(e[+-]?\d+)?)n?/i.exec(src.slice(i, i + 40)); push('d', m[0]); i += m[0].length; continue }
    if (c === '/' && (!prev || (prev[0] === 'p' && !/^[)\]}]$/.test(prev[1])) || (prev[0] === 'i' && KW.has(prev[1])) || (prev[0] === '`' && prev[1].endsWith('${')))) { let j = i + 1, k = 0; while (src[j] !== '/' || k) { if (src[j] === '\\') j++; else if (src[j] === '[') k = 1; else if (src[j] === ']') k = 0; j++ } j++; while (/[a-z]/.test(src[j])) j++; push('r', src.slice(i, j)); i = j; continue }
    if (c === '{') st.push('b'); if (c === '}') { if (st.pop() === 't') { i++; tpl(); continue } }
    const m = /^(>>>=|\.\.\.|===|!==|\*\*=|<<=|>>=|>>>|&&=|\|\|=|\?\?=|=>|==|!=|<=|>=|&&|\|\||\?\?|\?\.(?!\d)|\+\+|--|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|\*\*|[^])/.exec(src.slice(i, i + 4)); push('p', m[0]); i += m[0].length
  }
  return out
}
const word = t => t[0] === 'i' || t[0] === 'd'
export function minify(src, rename) {
  const T = tokens(src); let map = null
  if (rename) {
    const all = new Set(), cnt = new Map(); T.forEach((t, i) => { if (t[0] !== 'i') return; all.add(t[1]); if (rename.has(t[1])) cnt.set(t[1], (cnt.get(t[1]) || 0) + 1) })
    map = new Map(); let n = 0; const C = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', bad = new Set('do if in of as is no'.split(' '))
    for (const [k] of [...cnt].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))) { let s; do { let q = n++; s = C[q % 52]; q = Math.floor(q / 52); while (q) { q--; s += C[q % 52]; q = Math.floor(q / 52) } } while (all.has(s) || bad.has(s)); map.set(k, s) }
  }
  const o = []; let p = null, nl = false, marks = ''
  for (let i = 0; i < T.length; i++) {
    let t = T[i]; if (t[0] === 'm') { marks = t[1]; continue } if (t[0] === 'n') { nl = true; continue }
    let v = t[1]
    if (map && t[0] === 'i' && map.has(v) && !(p && p[0] === 'p' && (p[1] === '.' || p[1] === '?.'))) { let j = i + 1; while (T[j] && (T[j][0] === 'n' || T[j][0] === 'm')) j++; const nx = T[j], short = p && p[0] === 'p' && (p[1] === '{' || p[1] === ',') && nx && nx[0] === 'p' && (nx[1] === '}' || nx[1] === ',') && T.obj?.has(i); v = short ? `${v}:${map.get(v)}` : map.get(v) }
    if (p) {
      const pe = !(p[0] === 'p' && !/^(\)|\]|\}|\+\+|--)$/.test(p[1])) && !(p[0] === '`' && p[1].endsWith('${')) && !(p[0] === 'i' && KW.has(p[1]) && p[1] !== 'return'), ns = t[0] !== 'p' ? !(t[0] === '`' && v[0] === '}') : /^(\{|!|~|\+\+|--)$/.test(v)
      if (nl && pe && ns && !(p[1] === '}' && t[0] === 'i' && /^(catch|finally)$/.test(v))) o.push('\n'); else if ((word(p) || (p[0] === 'r')) && word(t)) o.push(' '); else if ((p[1] === '+' && v[0] === '+') || (p[1] === '-' && v[0] === '-')) o.push(' ')
      else if (p[0] === 'p' && p[1] === ';' && v === '}' ) o.push(o.pop().slice(0, -1))
    }
    o.push(marks + v); marks = ''; nl = false; p = t
  }
  return o.join('')
}
// يقسم ملف وقت التشغيل إلى تعريفات علوية
export function chunks(text) {
  const out = []; let cur = null
  for (const l of text.replace(/\r/g, '').split('\n')) {
    if (/^(import |export \{|\/\/)/.test(l)) { if (cur && /^export \{|^import /.test(l)) cur = null; continue }
    if (/^[^\s}\])/]/.test(l)) { cur = { text: '' }; out.push(cur) } if (!cur || !l) continue; cur.text += l.replace(/^export (?=(async |function|const|let|class))/, '') + '\n'
  }
  for (const c of out) {
    const m = /^(?:async )?(?:function\*?|class|const|let) ([\w$]+)/.exec(c.text); c.names = m ? [m[1]] : []; if (/^(let|const) /.test(c.text)) { let d = 0; const T = tokens(c.text); T.forEach((t, i) => { if (t[0] === 'p') { if (/^[([{]$/.test(t[1])) d++; if (/^[)\]}]$/.test(t[1])) d--; if (t[1] === ',' && d === 0 && T[i + 1]?.[0] === 'i') c.names.push(T[i + 1][1]) } }) }
    c.refs = new Set(tokens(c.text).filter(t => t[0] === 'i').map(t => t[1])); if (!m) c.on = [...c.refs].find(x => x[0] === '$')
  }
  return out
}
export function shake(files, roots) {
  const all = files.flatMap(chunks), by = new Map(); for (const c of all) for (const n of c.names) by.set(n, c)
  const keep = new Set(), go = n => { const c = by.get(n); if (!c || keep.has(c)) return; keep.add(c); c.refs.forEach(go); for (const e of all) if (e.on && c.names.includes(e.on) && !keep.has(e)) { keep.add(e); e.refs.forEach(go) } }
  for (const t of tokens(roots)) if (t[0] === 'i') go(t[1])
  const k = all.filter(c => keep.has(c)); return { text: k.map(c => c.text).join(''), names: new Set(k.flatMap(c => c.names)), all: new Set(by.keys()) }
}
export function hash(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0') }
export const localNames = t => new Set([...t.matchAll(/(?:const|let) (\$[a-z]+\d+)\b/g)].map(m => m[1]))
