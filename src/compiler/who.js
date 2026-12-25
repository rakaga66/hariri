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
// ما يمر منه إلا مسجّل دخوله، ونقدر نثبتها. اللي ما نقدر نثبتها تنحسب مفتوحة
export const signed = q => alts(q).every(z => z.k === 'Flag' ? z.v === false : isMe(z) || needsMe(z) || (z.k === 'Bin' && ((z.op === 'and' && (signed(z.a) || signed(z.b))) || (z.op === '!=' && ((isMe(z.a) && z.b.k === 'None') || (isMe(z.b) && z.a.k === 'None'))))))
