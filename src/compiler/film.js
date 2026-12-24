// مدخلات الفيلم من سطر الأوامر أو من ملف JSON: كل قيمة تنفحص على نوعها قبل ما تدخل الكود
import { r, show, fieldsOf } from './types.js'
const U = { ms: 1, s: 1000, m: 60000 }
export const inputOf = p => `${p.name} ${show(p.ty)}`
export function give(t, v) {
  t = r(t); const bad = w => ({ bad: `expected ${w}, got ${JSON.stringify(v)}` }), num = typeof v === 'number' ? v : typeof v === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(v) ? +v : null, lim = n => (t.lo !== undefined && n < t.lo) || (t.hi !== undefined && n > t.hi)
  switch (t.k) {
    case 'text': { const s = typeof v === 'number' ? String(v) : v; return typeof s !== 'string' ? bad('text') : lim([...s].length) ? bad(`text of ${t.lo ?? 0} to ${t.hi ?? 'any number of'} letters`) : { v: s } }
    case 'int': return num === null || !Number.isInteger(num) ? bad('a whole number') : lim(num) ? bad(`${t.lo ?? ''}..${t.hi ?? ''}`) : { v: num }
    case 'num': return num === null ? bad('a number') : lim(num) ? bad(`${t.lo ?? ''}..${t.hi ?? ''}`) : { v: num }
    case 'flag': return [true, 'yes', 'true'].includes(v) ? { v: true } : [false, 'no', 'false'].includes(v) ? { v: false } : bad('yes or no')
    case 'dur': { const m = typeof v === 'string' && /^\s*(\d+(?:\.\d+)?)(ms|s|m)\s*$/.exec(v); return m ? { v: Math.round(m[1] * U[m[2]]) } : bad('a duration such as 2s or 400ms') }
    case 'color': return typeof v === 'string' && /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ? { v } : bad('a colour such as #0a7d5a')
    case 'opt': return v === null || v === undefined || v === '' ? { v: null } : give(t.of, v)
    case 'list': { if (typeof v === 'string') try { v = JSON.parse(v) } catch { return bad('a JSON list') } if (!Array.isArray(v)) return bad('a list'); const o = []; for (let i = 0; i < v.length; i++) { const q = give(t.of, v[i]); if (q.bad) return { bad: `item ${i + 1}: ${q.bad}` }; o.push(q.v) } return { v: o } }
    case 'rec': case 'shape': { if (typeof v === 'string') try { v = JSON.parse(v) } catch { return bad('a JSON object') } if (!v || typeof v !== 'object' || Array.isArray(v)) return bad('an object'); const F = fieldsOf(t), o = {}; for (const k of Object.keys(v)) if (!Object.hasOwn(F, k)) return { bad: `there is no field "${k}". Fields: ${Object.keys(F).join(', ')}` }; for (const k in F) { const q = give(F[k], v[k]); if (q.bad) return { bad: `${k}: ${q.bad}` }; o[k] = q.v } return { v: o } }
  }
  return bad(show(t))
}
