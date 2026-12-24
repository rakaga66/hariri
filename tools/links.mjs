// روابط الوثائق: في docs مكتوبة كملفات عشان تنفتح من GitHub، وفي الموقع كصفحات. هنا التحويل بينهم
import { posix } from 'node:path'
const PAGE = { 'docs/en/words.md': '/api', 'docs/ar/words.md': '/api', 'LANGUAGE_SPEC.md': '/reference', examples: '/examples', bench: '/compare' }, code = (s, f) => s.split(/(```[\s\S]*?```)/).map((x, i) => i % 2 ? x : f(x)).join('')
const page = p => PAGE[p] || /^docs\/(?:ar|en)\/(.+)\.md$/.exec(p)?.[1].replace(/^/, '/')
// file: مكان الملف من جذر المستودع، مثل docs/ar/learn/7.md
export const toSite = (text, file) => code(text, s => s.replace(/\]\((?!https?:|mailto:|\/|#)([^)\s#]+)(#[^)]*)?\)/g, (m, u, h = '') => { const to = page(posix.join(posix.dirname(file), u).replace(/\/$/, '')); if (!to) throw Error(`${file}: the site has no page for ${u}`); return `](${to}${h})` }))
export const toRepo = (text, file, l) => code(text, s => s.replace(/\]\(\/([^)#]*)(#[^)]*)?\)/g, (m, u, h = '') => { const p = { api: `docs/${l}/words.md`, reference: l === 'en' ? 'LANGUAGE_SPEC.md' : 'docs/ar/reference.md', examples: 'examples', compare: 'bench' }[u] || `docs/${l}/${u}.md`; return `](${posix.relative(posix.dirname(file), p)}${h})` }))
