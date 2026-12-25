// هل الشرط مبني على صاحب الطلب؟ وقتها ما ينطبق على زائر ما سجّل دخوله، لأن صف بدون صاحب يساوي «ما فيه me». السؤال عن الدخول نفسه (not me) مستثنى
// مكان واحد للجواب: يستخدمه المولّد لما يكتب الحارس، والفاحص لما يقول مين اللي يوصل بدون حساب
import { kids } from './tree.js'
export const isMe = q => q.k === 'Id' && q.sym?.kind === 'me'
export function needsMe(q) {
  if (isMe(q)) return true; const d = q.fnc || (q.k === 'Id' && q.sym?.kind === 'fn' && q.sym.d); if (d && fnMe(d)) return true
  if (q.k === 'Not' && isMe(q.x)) return false; if (q.k === 'Bin') { if (['==', '!='].includes(q.op) && ((isMe(q.a) && q.b.k === 'None') || (isMe(q.b) && q.a.k === 'None'))) return false; if (q.op === 'and' || q.op === 'or') return [q.a, q.b].some(z => !isMe(z) && needsMe(z)) }
  return kids(q).some(z => needsMe(z))
}
// دالة تسأل عن me: لو كانت تعبير واحد نشوف داخله، ولو كانت جمل نعتبرها تحتاجه
export function fnMe(d) { if (!d.asksMe) return false; if (d.fnMe !== undefined) return d.fnMe; d.fnMe = true; return d.fnMe = !d.expr || needsMe(d.expr) || d.params.some(p => p.init && needsMe(p.init)) }
// كل طرف من or شرط لحاله
export const alts = q => q.k === 'Bin' && q.op === 'or' ? [...alts(q.a), ...alts(q.b)] : [q]
// جواب الشرط لزائر بدون حساب، لو نقدر نثبته: never يعني «لا» دايمًا، وalways يعني «إيه» دايمًا
const none = (q, op) => q.k === 'Bin' && q.op === op && ((isMe(q.a) && q.b.k === 'None') || (isMe(q.b) && q.a.k === 'None')), two = (q, f, any, all) => q.k === 'Bin' && ((q.op === any && (f(q.a) || f(q.b))) || (q.op === all && f(q.a) && f(q.b)))
const inside = (q, f) => { const d = q.fnc || (q.k === 'Id' && q.sym?.kind === 'fn' && q.sym.d); if (!d?.expr || d.proving) return false; d.proving = true; try { return f(d.expr) } finally { d.proving = false } } // fn signedIn() = me != none
const never = q => isMe(q) || (q.k === 'Flag' && q.v === false) || none(q, '!=') || (q.k === 'Not' && always(q.x)) || two(q, never, 'and', 'or') || inside(q, never)
const always = q => (q.k === 'Flag' && q.v === true) || none(q, '==') || (q.k === 'Not' && never(q.x)) || two(q, always, 'or', 'and') || inside(q, always)
// ما يمر منه إلا مسجّل دخوله، ونقدر نثبتها. اللي ما نقدر نثبتها تنحسب مفتوحة
export const signed = q => alts(q).every(z => never(z) || needsMe(z) || (z.k === 'Bin' && z.op === 'and' && (signed(z.a) || signed(z.b))))
// المعاملات اللي يسأل عنها الشرط، ومعها اللي تنحسب منها
export function asked(needs, params) { const o = new Set(), says = (q, p) => (q.k === 'Id' && q.sym === p.sym) || kids(q).some(z => says(z, p)), add = q => { for (const p of params) if (!o.has(p) && says(q, p)) { o.add(p); if (p.init) add(p.init) } }; if (needs) add(needs); return o }
