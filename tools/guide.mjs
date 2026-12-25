// يجمع الدليل العربي في ملف واحد (GUIDE_AR.md)، ويكتب ROADMAP.md من صفحة الموقع. المصدر docs/ar
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { toSite } from './links.mjs'
const R = fileURLToPath(new URL('..', import.meta.url)), rd = f => toSite(fs.readFileSync(path.join(R, 'docs/ar', f), 'utf8').replace(/\r/g, '').trim(), 'docs/ar/' + f), parts = [['start', 'start.md'], ...fs.readdirSync(path.join(R, 'docs/ar/learn')).sort((a, b) => parseInt(a) - parseInt(b)).map(f => ['learn/' + parseInt(f), 'learn/' + f]), ['recipes', 'recipes.md']]
const title = s => /^# (.*)$/m.exec(s)[1], code = (s, f) => s.split(/(```[\s\S]*?```)/).map((x, i) => i % 2 ? x : f(x)).join(''), FILES = { reference: 'docs/ar/reference.md', api: 'docs/ar/words.md', films: 'docs/ar/films.md', design: 'docs/ar/design.md', 'from-html': 'docs/ar/from-html.md', errors: 'src/compiler/messages.js', examples: 'examples', compare: 'bench', roadmap: 'ROADMAP.md', philosophy: 'docs/ar/philosophy.md', download: 'README.md', play: 'site', learn: 'GUIDE_AR.md' }
const slug = s => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-'), here = new Map(parts.map(([u, f]) => ['/' + u, slug(title(rd(f)))]))
const links = guide => s => s.replace(/\]\((\/[^)#]*)(#[^)]*)?\)/g, (m, u) => guide && here.has(u) ? `](#${here.get(u)})` : `](${FILES[u.split('/')[1]] || 'README.md'})`)
const out = `# دليل حريري بالعربي\n\nمن التركيب لين النشر، بدون خبرة سابقة. نفس فصول الموقع في ملف واحد، ويتولد من \`docs/ar\` بالأمر \`node tools/guide.mjs\`.\n\n${parts.map(([, f]) => `- [${title(rd(f))}](#${slug(title(rd(f)))})`).join('\n')}\n\n${parts.map(([, f]) => code(rd(f), s => links(1)(s.replace(/^(#+) /gm, '#$1 ')))).join('\n\n---\n\n')}\n`
fs.writeFileSync(path.join(R, 'GUIDE_AR.md'), out); fs.writeFileSync(path.join(R, 'ROADMAP.md'), code(rd('roadmap.md'), links(0)) + '\n'); console.log(`GUIDE_AR.md ${out.split('\n').length} lines, ${parts.length} parts`)
