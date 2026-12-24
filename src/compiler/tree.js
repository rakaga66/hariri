// عرض شجرة البرنامج كنص مقروء
export const SKIP = new Set(['s', 'e', 'ns', 'ne', 'ss', 'se', 'sym', 'ty', 'uses', 'fx', 'ctx', 'mod', 'fmap', 'pt', 'rt', 'done', 'busy', 'scope', 'toks', 'ref', 'node', 'unit', 'from', 'qid', 'ds', 'de'])
// أبناء العقدة: كل كائن تحتها إلا ملاحظات المدقق. اللي يفتش عن شي داخل تعبير يمشي من هنا، فما ينسى نوع عقدة
const NOTES = new Set([...SKIP, 'fnc', 'itsym', 'st', 'ext', 'given', 'gives', 'get', 'shape', 'ccase', 'kcase', 'kall', 'case', 'kd', 'pick', 'store', 'd', 'vt', 'at', 'argv', 'fill', 'signF', 'proj', 'diag', 'type', 'ret', 'cv', 'inits', 'gen', 'gate', 'rel', 'cast', 'n', 'bind', 'binds'])
export function kids(n) { const o = []; for (const k in n) { const v = n[k]; if (!v || typeof v !== 'object' || NOTES.has(k)) continue; if (Array.isArray(v)) { for (const x of v) if (x && typeof x === 'object') o.push(x) } else if (k === 'langs') o.push(...Object.values(v)); else o.push(v) } return o }
export function tree(n, pad = '', name = '', deep = 0) {
  if (n === null || n === undefined || deep > 40) return ''; if (Array.isArray(n)) return n.length ? `${pad}${name}\n${n.map(x => tree(x, pad + '  ', '', deep + 1)).filter(Boolean).join('\n')}` : ''; if (typeof n !== 'object') return `${pad}${name ? name + ': ' : ''}${JSON.stringify(n)}`; if (n instanceof Map || n instanceof Set) return ''
  const flat = [], kids = []; for (const k in n) { if (SKIP.has(k) || k === 'k' || typeof n[k] === 'function') continue; const v = n[k]; if (v === null || v === undefined || v === false) continue; if (typeof v !== 'object') flat.push(`${k}=${typeof v === 'string' ? JSON.stringify(v) : v}`); else if (Array.isArray(v) && v.every(x => typeof x !== 'object')) { if (v.length) flat.push(`${k}=[${v.join(' ')}]`) } else { const t = tree(v, pad + '  ', k, deep + 1); if (t) kids.push(t) } }
  return `${pad}${name ? name + ' ' : ''}${n.k || ''}${flat.length ? ' ' + flat.join(' ') : ''}${kids.length ? '\n' + kids.join('\n') : ''}`
}
