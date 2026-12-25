// يجهّز ملفات الموقع اللي تجي من اللغة نفسها: المترجم للـ Playground، والأمثلة، والأرقام
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { toSite, toRepo } from './links.mjs'
import { pack } from './pack.mjs'
import { runtime } from '../src/cli/project.js'
import { chunks } from '../src/compiler/bundle.js'
import * as Engine from '../src/play/engine.js'
import { format } from '../src/compiler/format.js'
import { $hl, $text_slug } from '../src/runtime/std.js'
import { AR, AR_REV } from '../src/compiler/arabic.js'
import { MESSAGES } from '../src/compiler/messages.js'
import { METHODS, MUTS, FNS, HTTP } from '../src/compiler/types.js'
import { TAG_DOC, PROP_DOC, VARIANT_DOC, WORD_DOC, TYPE_DOC, EVENT_DOC, MOTION_DOC, libDoc } from '../src/lsp/words.js'
const R = fileURLToPath(new URL('..', import.meta.url)), at = (...a) => path.join(R, ...a), put = (f, t) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); if (!fs.existsSync(at(f)) || !fs.readFileSync(at(f)).equals(Buffer.from(t))) fs.writeFileSync(at(f), t) }, rd = f => fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n')

// 1. المترجم داخل عامل، ونافذة التشغيل المعزولة
put('site/public/play/worker.js', `globalThis.$RT=${JSON.stringify(runtime())};\n${pack(at('src/play/worker.js'))}\n`)
put('site/public/play/frame.js', pack(at('src/play/sandbox.js')) + '\n'); put('site/public/play/frame.html', rd('src/play/frame.html'))
const std = rd('src/runtime/std.js').split('\n'), cut = re => { const i = std.findIndex(l => re.test(l)); if (i < 0) throw Error('site: ' + re); let j = i; while (!/^\}|^export const .*$/.test(std[j]) && j < std.length) j++; return std.slice(i, j + 1).join('\n') }
put('site/gen/hl.js', `// من src/runtime/std.js. يولّده tools/site.mjs\n${cut(/^export function \$esc\(|^export const \$esc\b/)}\n${cut(/^export function \$hl\(/)}\n${cut(/^export const \$HK/)}\n`)

// 2. الأمثلة
const EX = JSON.parse(rd('site/examples.json')), code = {}
for (const e of EX) for (const l of ['en', 'ar']) { const file = l === 'ar' ? e.file.replace(/\.hariri$/, '.ar.hariri') : e.file; if (!fs.existsSync(at(file))) continue; const src = rd(file), o = Engine.build({ 'main.hariri': src }, 'main.hariri', runtime()); if (!o.ok) throw Error(`site: ${file} does not compile: ${o.crash || o.problems.map(p => p.text).join(', ')}`); code[e.id] = l === 'ar' ? { en: code[e.id], ar: src } : src }
const en = id => code[id].en ?? code[id]
put('site/public/play/examples.json', JSON.stringify(code))
const q = s => JSON.stringify(s).replace(/\{/g, '\\{'), two = o => `ar${q(o.ar)} en${q(o.en)}`
put('site/gen/examples.hariri', `-- يولّده tools/site.mjs من site/examples.json\nshape Example\n  id text\n  name text\n  about text\n  shown text\n  start text\n  lines int\n\nlet examples = [\n${EX.map(e => `  Example(${q(e.id)}, ${two(e.name)}, ${two(e.about)}, ${two(e.shown)}, ${q(e.start)}, ${en(e.id).trimEnd().split('\n').length})`).join(',\n')}\n]\n`)

// 3. «الطيّة» في الصفحة الرئيسية: كل سطر والجهة اللي طلع لها فعلًا في الناتج
const br = t => zlib.brotliCompressSync(Buffer.from(t)).length, both = (a, b) => a === b ? q(a) : two({ ar: b, en: a })
const bits = src => $hl(src, 'hariri').split('\n').map(l => { const o = []; for (const m of l.matchAll(/<i class="_h(\w)">([^<]*)<\/i>|([^<]+)/g)) { const w = (m[2] ?? m[3]).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'), k = m[1] || 'x', z = o.at(-1); if (z && z[0] === k) z[1] += w; else o.push([k, w]) } return o })
const foldOf = l => { const src = (l === 'ar' ? code.booking.ar : code.booking.en).trimEnd() + '\n', o = Engine.build({ 'main.hariri': src }, 'main.hariri', runtime(), { guard: false }), sh = Engine.ship({ 'main.hariri': src }, 'main.hariri', runtime()); return { lines: bits(src.trimEnd()), sides: o.sides, js: br(sh.js), css: br(sh.css), server: br(o.code.server) } }
const F = { en: foldOf('en'), ar: foldOf('ar') }; if (JSON.stringify(F.en.sides) !== JSON.stringify(F.ar.sides) || F.en.lines.some((l, i) => l.length !== F.ar.lines[i].length)) throw Error('site: the two versions of the booking sample differ')
const cutAt = F.en.lines.findIndex(l => l[0]?.[1] === 'page'); const lineOf = (l, i) => `  Row(${i + 1}, ${q(F.en.sides[i] || (i < cutAt ? 'server' : 'browser'))}, ${F.en.sides[i] ? 'yes' : 'no'}, [${l.map(([k, w], j) => `Bit(${q(k)}, ${both(w, F.ar.lines[i][j][1])})`).join(', ')}])`
put('site/gen/fold.hariri', `-- يولّده tools/site.mjs من site/samples/booking.hariri\nshape Bit\n  tint text\n  words text\n\nshape Row\n  n int\n  side text\n  used flag\n  bits list Bit\n\nlet above list Row = [\n${F.en.lines.slice(0, cutAt).map((l, i) => lineOf(l, i)).join(',\n')}\n]\n\nlet below list Row = [\n${F.en.lines.slice(cutAt).map((l, i) => lineOf(l, i + cutAt)).join(',\n')}\n]\n\nlet sent = ${F.en.js + F.en.css}\nlet kept = ${F.en.server}\n`)

// 4. رسائل المترجم كما هي
const WRONG = [
  ['secret', 'secret PAY_KEY\n\npage /\n  title "Checkout"\n  text "Key: {PAY_KEY}"\n', 5], ['none', 'store Post\n  title text\n  read everyone\n\npage /\n  title "Blog"\n  h1 Post.first.title\n', 7],
  ['link', 'page /\n  title "Home"\n  link "About us" to /abuot\n\npage /about\n  title "About"\n  text "Hi"\n', 3], ['example', 'fn half(n num) num = n / 2\n  expect half(3) == 1\n\npage /\n  title "Half"\n  text "{half(4)}"\n', 2]
]
const wrong = WRONG.map(([id, src, line]) => { const m = l => { const o = Engine.build({ 'main.hariri': src }, 'main.hariri', runtime(), { lang: l }), p = o.problems.find(p => p.line === line && p.sev === 'error'); if (o.ok || !p) throw Error('site: no message for ' + id); return p }, a = m('ar'), e = m('en'); return `  Refusal(${q(id)}, ${q(src.split('\n')[line - 1].trim())}, ${line}, ${two({ ar: a.text, en: e.text })}, ${two({ ar: a.fix, en: e.fix })})` })
put('site/gen/errors.hariri', `-- يولّده tools/site.mjs: ناتج المترجم الفعلي\nshape Refusal\n  id text\n  code text\n  line int\n  words text\n  fix text\n\nlet refusals = [\n${wrong.join(',\n')}\n]\n`)

// نفس الملف بكلمات عربية: المنسّق يحوّله، ونتأكد إن الناتج نفسه بالضبط
const pe = rd('site/samples/pair.hariri').trimEnd(), pa = format(pe + '\n', { keywords: 'ar' }).trimEnd(), shipped = s => JSON.stringify([Engine.ship({ 'main.hariri': s + '\n' }, 'main.hariri', runtime()), Engine.build({ 'main.hariri': s + '\n' }, 'main.hariri', runtime()).server?.replace(/\u0002\d+:\d+\u0003/g, '')])
if (pa === pe || shipped(pa) !== shipped(pe)) throw Error('site: the Arabic twin does not give the same output')
put('site/gen/pair.hariri', `-- يولّده tools/site.mjs\nlet pair_en = ${q('```hariri\n' + pe + '\n```')}\nlet pair_ar = ${q('```hariri\n' + pa + '\n```')}\n`)

// 5. القياسات من bench/results.json
const B = JSON.parse(rd('bench/results.json')), rec = o => typeof o === 'number' ? String(o) : typeof o === 'string' ? q(o) : Array.isArray(o) ? `[${o.map(rec).join(', ')}]` : `{${Object.entries(o).map(([k, v]) => `${k.replace(/-(\w)/g, '_$1')}: ${rec(v)}`).join(', ')}}`
put('site/gen/numbers.hariri', `-- يولّده tools/site.mjs من bench/results.json\n${Object.entries(B).map(([k, v]) => `let b_${k} = ${rec(v)}`).join('\n')}\n`)
// 6. التوثيق. الإنجليزي والعربي لازم نفس العناوين بنفس الترتيب
const docs = f => toSite(rd(f), f), spec = rd('LANGUAGE_SPEC.md'), body = spec.slice(spec.indexOf('## 1. ')).replace(/<!-- \/?\w+ -->\n?/g, '').replace(/\]\(docs\/en\/([\w-]+)\.md\)/g, '](/$1)'), fences = body.match(/^```[\s\S]*?^```$/gm)
const tables = [body.match(/## 19\.[^\n]*\n\n([\s\S]*?)\n+## 20\./)[1], body.match(/## 20\.[^\n]*\n\n([\s\S]*?)\n+`a`, `b`/)[1]]
let fi = 0, ti = 0; const refAr = rd('site/reference.ar.md').replace(/\[\[code\]\]/g, () => fences[fi++]).replace(/\[\[tables\]\]/g, () => tables[ti++]); if (fi !== fences.length || ti !== 2) throw Error(`site: the Arabic reference has ${fi} code places for ${fences.length} blocks`)
const MOVE_AR = { fade: 'يظهر بشفافية', rise: 'يطلع من تحت', drop: 'ينزل من فوق', slide: 'يدخل من الجنب', pop: 'يكبر في مكانه', blur: 'يتضح من ضباب', flip: 'ينقلب', draw: 'ينرسم خطه', float: 'يطفو فوق وتحت', pulse: 'ينبض', spin: 'يدور', sway: 'يتمايل', marquee: 'يمشي كشريط', blink: 'يومض', grow: 'يتمدد من بدايته' }
const cell = s => String(s).replace(/\|/g, '\\|'), row = (...c) => `| ${c.map(cell).join(' | ')} |`, sig = (n, t) => t === '' ? n : t.startsWith('(') ? n + t : `${n} ${t}`
const api = l => { const i = l === 'ar' ? 1 : 0, t = (e, a) => l === 'ar' ? a : e, words = (h, D) => `## ${h}\n\n${row(t('Word', 'الكلمة'), t('In Arabic', 'بالعربي'), t('Meaning', 'المعنى'))}\n|---|---|---|\n${Object.entries(D).map(([w, d]) => row('`' + w + '`', AR_REV[w] || '', Array.isArray(d) ? d[i] : l === 'ar' ? MOVE_AR[w] : d)).join('\n')}`
  const lib = (h, type, M) => `### ${h}\n\n${row(t('Name', 'الاسم'), t('Meaning', 'المعنى'))}\n|---|---|\n${Object.entries(M).map(([n, x]) => row('`' + sig(n, x) + '`', libDoc(type, type === 'fn' && M === HT ? n : n)?.[i] || '')).join('\n')}`, HT = Object.fromEntries(Object.entries(HTTP).map(([n, x]) => ['http.' + n, x]))
  const N = { text: ['Text', 'النص'], num: ['Numbers', 'الأرقام'], int: ['Whole numbers', 'الأرقام الصحيحة'], money: ['Money', 'المال'], time: ['Time', 'الوقت'], dur: ['Durations', 'المدد'], list: ['Lists', 'القوائم'], map: ['Maps', 'القواميس'], kind: ['Kinds', 'الأنواع المسماة'], json: ['JSON', 'بيانات JSON'], file: ['Files', 'الملفات'], pen: ['The pen of a canvas', 'قلم اللوحة'] }
  return [words(t('Keywords', 'كلمات اللغة'), WORD_DOC), words(t('Elements', 'العناصر'), TAG_DOC), words(t('Style', 'الشكل'), PROP_DOC), words(t('Style for a state', 'الشكل حسب الحالة'), VARIANT_DOC), words(t('Types', 'أنواع البيانات'), TYPE_DOC), words(t('Events', 'الأحداث'), EVENT_DOC), words(t('Motions', 'الحركات'), MOTION_DOC),
    `## ${t('Library', 'المكتبة')}\n\n${t('`a` and `b` stand for any type. `=` after a type marks something you may leave out.', 'الحروف `a` و`b` تعني أي نوع. و`=` بعد النوع يعني تقدر تتركه.')}`, ...Object.keys(N).map(k => lib(N[k][i], k, { ...METHODS[k], ...(MUTS[k] || {}) })), lib(t('Functions', 'دوال عامة'), 'fn', Object.fromEntries(Object.entries(FNS).map(([n, x]) => [n, x.sig]))), lib(t('Other servers', 'خوادم ثانية'), 'fn', HT), docs(`docs/${l}/api-tools.md`).trim()].join('\n\n') }
const KIN = { L: ['Letters and spaces', 'الحروف والمسافات'], P: ['Writing', 'الكتابة'], N: ['Names', 'الأسماء'], T: ['Types', 'الأنواع'], S: ['Server and permissions', 'الخادم والصلاحيات'], A: ['Reach and reading', 'الوصول وسهولة القراءة'], I: ['Languages', 'اللغات'], F: ['Films', 'الأفلام'], M: ['Files', 'الملفات'], Q: ['Work inside small functions', 'الشغل داخل الدوال الصغيرة'], X: ['Examples', 'الأمثلة'], W: ['Warnings', 'تنبيهات'] }
const errors = l => Object.entries(KIN).map(([k, h]) => [h, Object.entries(MESSAGES).filter(([c]) => c[0] === k)]).filter(([, m]) => m.length).map(([h, m]) => `## ${h[l === 'ar' ? 1 : 0]}\n\n${l === 'ar' ? '| الرمز | الرسالة | الحل |' : '| Code | Message | Fix |'}\n|---|---|---|\n${m.map(([c, x]) => row('`' + c + '`', ...x[l].map(s => s.replace(/\{\{/g, '\u0001').replace(/\{\w+\}/g, '…').replace(/\u0001/g, '{').replace(/\}\}/g, '}').replace(/\\\\/g, '\\')))).join('\n')}`).join('\n\n')
const plain = s => s.replace(/[`*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim()
const doc = (id, get, name) => { const o = {}; for (const l of ['ar', 'en']) { let t = get(l).trim(), n = name?.[l]; const m = /^# (.*)\n+/.exec(t); if (m) { n = m[1]; t = t.slice(m[0].length) } const heads = [...t.replace(/^```[\s\S]*?^```$/gm, '').matchAll(/^## (.*)$/gm)].map(x => plain(x[1])), first = plain(t.split(/\n\n/).find(p => !/^(#|\||```|\*|>)/.test(p)) || n); put(`site/gen/doc/${l}/${id}.md`, t + '\n'); o[l] = { n, heads, first: first.length > 158 ? first.slice(0, 150).replace(/\s\S*$/, '') + '…' : first } }
  if (o.ar.heads.length !== o.en.heads.length) throw Error(`site: ${id} has ${o.ar.heads.length} Arabic and ${o.en.heads.length} English headings`)
  return `Doc(${two({ ar: o.ar.n, en: o.en.n })}, ${two({ ar: o.ar.first, en: o.en.first })}, include("./doc/{lang}/${id}.md"), [${o.ar.heads.map((h, i) => `Head(${two({ ar: $text_slug(h), en: $text_slug(o.en.heads[i]) })}, ${two({ ar: h, en: o.en.heads[i] })})`).join(', ')}])` }
const file = id => l => docs(`docs/${l}/${id}.md`).replace(/^<!--.*-->\n/, '').replace(/<br>/g, ' '), LEARN = fs.readdirSync(at('docs/ar/learn')).map(f => +f.replace('.md', '')).sort((a, b) => a - b)
// المرجع العربي كامل، وكل الكلمات بلغتين، لمن يقرأ المستودع من GitHub
const made = 'Written by tools/site.mjs. Change the source, not this file'; put('docs/ar/reference.md', `<!-- ${made}: site/reference.ar.md -->\n# مرجع اللغة\n\n${toRepo(refAr.trim(), 'docs/ar/reference.md', 'ar')}\n`)
for (const [l, h] of [['ar', 'كل الكلمات والأوامر'], ['en', 'Every word and command']]) put(`docs/${l}/words.md`, `<!-- ${made} -->\n# ${h}\n\n${toRepo(api(l), `docs/${l}/words.md`, l).trim()}\n`)
put('site/gen/docs.hariri', `-- يولّده tools/site.mjs من docs والمواصفة\nshape Head\n  id text\n  name text\n\nshape Doc\n  name text\n  about text\n  body text\n  heads list Head\n\nlet chapters list Doc = [\n  ${LEARN.map(n => doc('learn-' + n, file('learn/' + n))).join(',\n  ')}\n]\n\n${['start', 'philosophy', 'roadmap', 'recipes', 'films', 'design', 'from-html'].map(id => `let doc_${id.replace('-', '_')} = ${doc(id, file(id))}`).join('\n')}\nlet doc_reference = ${doc('reference', l => l === 'ar' ? refAr : body, { ar: 'مرجع اللغة', en: 'Language reference' })}\nlet doc_api = ${doc('api', api, { ar: 'كل الكلمات والأوامر', en: 'Every word and command' })}\nlet doc_errors = ${doc('errors', errors, { ar: 'رسائل المترجم', en: 'What the compiler says' })}\n`)

// 7. ملفات التنزيل، لو انبنت
const dl = 'site/public/download', about = { zip: { ar: 'حريري كاملة مع المثبّت والأمثلة والتوثيق', en: 'All of Hariri with the installer, the examples and the documentation' }, vsix: { ar: 'إضافة المحرر لحالها، لـ VS Code واللي مبني عليه', en: 'The editor extension on its own, for VS Code and editors built on it' } }
const F7 = fs.existsSync(at(dl)) ? fs.readdirSync(at(dl)).filter(f => about[f.split('.').pop()]).sort().reverse() : []
put('site/gen/files.hariri', `-- يولّده tools/site.mjs من site/public/download\nshape File\n  name text\n  about text\n  address text\n  size int\n  sum text\n\nlet release text = ${q(JSON.parse(fs.readFileSync(at('package.json'), 'utf8')).version)}\n\nlet files list File = [${F7.map(f => { const b = fs.readFileSync(at(dl, f)); return `\n  File(${q(f)}, ${two(about[f.split('.').pop()])}, ${q('/download/' + f)}, ${b.length}, ${q(crypto.createHash('sha256').update(b).digest('hex'))})` }).join(',')}\n]\n`)
console.log(`site: worker ${(fs.statSync(at('site/public/play/worker.js')).size / 1024).toFixed(0)} KB (${(zlib.brotliCompressSync(fs.readFileSync(at('site/public/play/worker.js'))).length / 1024).toFixed(0)} KB compressed), ${EX.length} examples`)
