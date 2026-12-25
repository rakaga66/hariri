// التشخيص: جمع الأخطاء، اقتراح أقرب اسم، وعرضها مع المكان والحل
import { bare } from './bare.js'
import { MESSAGES } from './messages.js'

export function near(w, pool) {
  if (typeof w !== 'string') return null
  let best = null, bd = w.length < 3 ? 0.5 : Math.max(1, Math.floor(w.length / 3)) + 0.5
  for (const p of new Set(pool)) { if (p === w) continue; const d = p.toLowerCase() === w.toLowerCase() ? 0.1 : dist(w, p); if (d < bd) { bd = d; best = p } }
  return best
}
function dist(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9
  let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1) } p2 = p; p = c }
  return p[b.length]
}
export class Diag {
  constructor(file, src) { this.file = file; this.src = src; this.list = [] }
  add(sev, span, code, x) { const s = Math.min(span[0], this.src.length), e = Math.max(s, Math.min(span[1], this.src.length)); if (this.list.some(d => d.code === code && d.s === s && d.e === e)) return; this.list.push({ sev, code, s, e, x: x || {}, file: this.file }) }
  err(span, code, x) { this.add('error', span, code, x) }
  warn(span, code, x) { this.add('warning', span, code, x) }
}
const fill = (t, x) => t.replace(/\{\{([^{}]*)\}\}/g, (_, k) => '{' + (Object.hasOwn(x, k) ? x[k] : k) + '}').replace(/\{(\w+)\}/g, (m, k) => k in x ? (Array.isArray(x[k]) ? x[k].join(', ') : String(x[k] ?? '')) : m)
const WHERE = { log: ['the log', 'السجل'], page: ['the page', 'الصفحة'], api: ['an API response', 'رد الـ API'], notice: ['a notice', 'رسالة التنبيه'], json: ['JSON text', 'نص JSON'], any: ['a value of any kind', 'قيمة من أي نوع'], rule: ['rule', 'القاعدة'], default: ['default', 'القيمة الافتراضية'] }
// الأسماء اللي يذكرها المحلل داخل الرسالة، بالعربي
export const NAMES = { motion: 'حركة', '300ms': '300ms', 'font name': 'اسم الخط', 'end of line': 'نهاية السطر', 'indented block': 'كتلة داخلة', 'end of block': 'نهاية الكتلة', 'end of file': 'نهاية الملف', text: 'نص', number: 'رقم', color: 'لون', path: 'مسار', name: 'اسم', type: 'نوع', pattern: 'نمط', event: 'حدث', 'field name': 'اسم حقل', 'read, skip or show': 'read أو skip أو show', 'everyone, http, image, video, audio, embed, font or js': 'everyone أو http أو image أو video أو audio أو embed أو font أو js', 'parameter name': 'اسم معامل', 'view name': 'اسم view', 'store name': 'اسم مخزن', 'theme name': 'اسم هوية', 'film name': 'اسم فيلم', 'motion name': 'اسم حركة', 'item name': 'اسم عنصر', 'index name': 'اسم الترتيب', 'function name': 'اسم دالة', 'case name': 'اسم حالة', 'currency code': 'رمز عملة', 'text in quotes': 'نص بين علامتين', 'from, to or a percentage': 'from أو to أو نسبة', 'color, font or number': 'لون أو خط أو رقم', 'a path such as /about': 'مسار مثل /about', '")" or ","': '")" أو ","', '"->" or an indented block': '"->" أو كتلة داخلة', 'language code': 'رمز لغة مثل ar', 'a record': 'سجل', 'GET, POST, PUT, PATCH or DELETE': 'GET أو POST أو PUT أو PATCH أو DELETE' }, SAYS = new Set(['P001', 'P002', 'P003', 'P005', 'P016', 'P022'])
export function message(d, lang = 'en') {
  const m = MESSAGES[d.code]; if (!m) return { title: d.code, fix: '' }
  let [title, fix] = (m[lang] || m.en).map(t => fill(t, d.code === 'S001' ? { ...d.x, what: WHERE[d.x.what]?.[lang === 'ar' ? 1 : 0] || d.x.what } : d.x))
  if (lang === 'ar' && SAYS.has(d.code)) { const x = { ...d.x }; for (const k of ['got', 'want']) if (NAMES[x[k]]) x[k] = NAMES[x[k]]; title = fill(m.ar[0], x) }
  if (d.x.near) fix = (lang === 'ar' ? `تقصد «${d.x.near}»؟ ` : `Did you mean "${d.x.near}"? `) + fix
  return { title, fix }
}
export function lineCol(src, i) { const b = src.slice(0, i), l = b.split('\n').length; return { line: l, col: i - (b.lastIndexOf('\n') + 1) + 1 } }
export function render(d, src, { lang = 'en', color = false } = {}) {
  const c = (n, s) => color ? `\u001b[${n}m${s}\u001b[0m` : s, m = message(d, lang), { line, col } = lineCol(src, d.s)
  const text = src.split('\n')[line - 1]?.replace(/\r$/, '') ?? '', len = Math.max(1, Math.min(d.e - d.s, text.length - col + 1)), g = String(line).length
  const word = d.sev === 'error' ? (lang === 'ar' ? 'خطأ' : 'error') : (lang === 'ar' ? 'تنبيه' : 'warning')
  return [`${c(d.sev === 'error' ? '1;31' : '1;33', `${word} ${d.code}`)}  ${c(1, m.title)}`, `${' '.repeat(g)} ${c(2, '╭─')} ${d.file}:${line}:${col}`, `${c(2, line + ' │')} ${text}`, `${' '.repeat(g)} ${c(2, '│')} ${' '.repeat(col - 1)}${c(d.sev === 'error' ? 31 : 33, '^'.repeat(len))}`, `${' '.repeat(g)} ${c(2, '╰─')} ${m.fix}`].join('\n')
}
bare(NAMES)
