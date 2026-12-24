// يكتب مراجع سكل Claude (skills/hariri) من المواصفة والوثائق نفسها، عشان ما تختلف عنها. SKILL.md مكتوب باليد.
// ومنها llms-full.txt: اللغة كلها في ملف واحد، لأي وكيل ما يفتح المستودع، وllms.txt فهرسها
// node tools/skill.mjs   أو   node tools/skill.mjs --check   (يفحص إنها مطابقة بدون كتابة)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { toSite } from './links.mjs'
const R = fileURLToPath(new URL('..', import.meta.url)), rd = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/\r/g, ''), check = process.argv.includes('--check'); let bad = 0
const HERE = { films: 'films.md', api: 'words.md', errors: 'errors.md', reference: 'language.md', recipes: 'recipes.md' }
const links = s => s.replace(/\]\(\/(\w+)(#[^)]*)?\)/g, (m, p, h = '') => HERE[p] ? `](${HERE[p]}${h})` : m).replace(/\]\(docs\/en\/films\.md\)/g, '](films.md)').replace(/\[([^\]]+)\]\((\/(?!\/)[^)]*|GRAMMAR\.ebnf)\)/g, '$1')
// كل ملف طويل يبدأ بفهرس، عشان ينقرا منه القسم المطلوب بس
const BODY = {}, save = (f, out) => { const p = path.join(R, f), now = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; if (now === out) return; if (check) { bad++; console.log(`${f} is behind its source. Run: node tools/skill.mjs`) } else { fs.writeFileSync(p, out); console.log(`${f}  ${(Buffer.byteLength(out) / 1024).toFixed(1)} KB`) } }
const put = (f, title, about, body) => {
  BODY[f] = [title, about.replace(/,? for example `grep[^`]*`/, ''), links(body).trim()]
  const heads = [...body.replace(/^```[\s\S]*?^```$/gm, '').matchAll(/^## (.*)$/gm)].map(m => m[1].replace(/`/g, '')), out = `<!-- Written by tools/skill.mjs. Change the source, not this file -->\n# ${title}\n\n${about}\n\n${heads.length > 6 ? `In this file: ${heads.join(' · ')}\n\n` : ''}${links(body).trim()}\n`, at = path.join(R, 'skills/hariri', f)
  const now = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : ''; if (now === out) return; if (check) { bad++; console.log(`skills/hariri/${f} is behind its source. Run: node tools/skill.mjs`) } else { fs.writeFileSync(at, out); console.log(`skills/hariri/${f}  ${(Buffer.byteLength(out) / 1024).toFixed(1)} KB`) }
}
const spec = rd('LANGUAGE_SPEC.md').replace(/<!-- \/?\w+ -->\n?/g, ''), noTitle = s => s.replace(/^# .*\n+/, ''), G = f => { const p = `site/gen/doc/en/${f}.md`; if (!fs.existsSync(path.join(R, p))) { console.log(`${p} is missing. Run: node tools/site.mjs`); process.exit(1) } return rd(p) }
put('language.md', 'The Hariri language', 'The specification. A block marked `act` stands inside an action, `view` inside a page, and `wrong` does not compile on purpose.', spec.slice(spec.indexOf('## 1. ')))
put('films.md', 'Films in Hariri', 'Videos written as code, and finished clips turned into code.', noTitle(toSite(rd('docs/en/films.md'), 'docs/en/films.md')))
put('recipes.md', 'Short recipes', 'Each one is a complete program.', noTitle(toSite(rd('docs/en/recipes.md'), 'docs/en/recipes.md')).replace(/^Each recipe is[^\n]*\n+/, ''))
put('words.md', 'Every word of Hariri', 'Keywords, elements, styles, events, motions, library, commands and settings. Search it for a meaning, for example `grep -i "round corner" words.md`.', noTitle(G('api')))
put('errors.md', 'Every message of the compiler', 'Search it for a code, for example `grep T022 errors.md`.', noTitle(G('errors')))
{ // ملف واحد: الصفحة الأساسية ثم المراجع بنفس ترتيبها في السكل
  const here = s => s.replace(/\[([\w-]+\.md)\]\(\1\)/g, (m, f) => BODY[f] ? `the part "${BODY[f][0]}" below` : m).replace(/\[([^\]]+)\]\(([\w-]+\.md)(#[^)]*)?\)/g, (m, t, f) => BODY[f] ? `${t} (the part "${BODY[f][0]}" below)` : m).replace('look it up here or in the files below', 'look it up in this file'), order = ['language.md', 'words.md', 'recipes.md', 'films.md', 'errors.md'], [first, ...more] = rd('skills/hariri/SKILL.md').replace(/^---\n[\s\S]*?\n---\n+/, '').split(/^(?=## )/m)
  const about = 'Hariri is a small language for whole websites and for films. Its files end in .hariri. No model has seen it in training, so do not guess a word of it: everything that exists is in this file.'
  const full = `<!-- Written by tools/skill.mjs from the documentation. Change the source, not this file -->\n# Hariri: the whole language in one file\n\n${about}\n\nIf you cannot run commands, write the program, then ask the person to run \`hariri check\` and to paste what it prints. Each message says what is wrong, where, and how to fix it.\n\nThe parts: ${['Writing Hariri', ...order.map(f => BODY[f][0])].join(' · ')}\n\n${here(first + more.join('')).trim()}\n\n${order.map(f => `# ${BODY[f][0]}\n\n${BODY[f][1]}\n\n${here(BODY[f][2])}`).join('\n\n')}\n`
  const list = (a, b) => `# Hariri\n\n> ${about}\n\n## The language\n\n- [The whole language in one file](${a}): read this if you can read only one thing\n${b}`
  const page = (u, t, d) => `- [${t}](${u}): ${d}\n`, S = 'skills/hariri/'
  save('llms-full.txt', full); save('llms.txt', list('llms-full.txt', page(S + 'SKILL.md', 'Writing Hariri', 'how to work, whole programs, and what is easy to guess wrong') + page(S + 'language.md', BODY['language.md'][0], 'the specification') + page(S + 'words.md', BODY['words.md'][0], 'elements, styles, motions, functions, commands and settings') + page(S + 'recipes.md', BODY['recipes.md'][0], 'small complete programs') + page(S + 'films.md', BODY['films.md'][0], 'videos written as code') + page(S + 'errors.md', BODY['errors.md'][0], 'each with its fix') + `\n## Optional\n\n- [GRAMMAR.ebnf](GRAMMAR.ebnf): the formal grammar\n- [examples](examples): ten complete projects\n- [AGENTS.md](AGENTS.md): how to change the language itself\n`))
  if (!check) { save('site/public/llms-full.txt', full); save('site/public/llms.txt', list('/llms-full.txt', page('/en/start', 'Install and start', 'for a person') + page('/en/reference', BODY['language.md'][0], 'the specification') + page('/en/api', BODY['words.md'][0], 'elements, styles, motions, functions, commands and settings') + page('/en/errors', BODY['errors.md'][0], 'each with its fix'))) }
}
if (check) console.log(bad ? `FAIL ${bad} skill files are behind` : 'PASS the skill says what the documentation says'); process.exit(bad ? 1 : 0)
