// ثلاث ملفات في كل مشروع جديد تعرّف أي وكيل ذكاء إن المشروع مكتوب بحريري، ووين يقرا اللغة. ما تكتب فوق ملف موجود
// AGENTS.md يقراه Codex وCursor وCopilot وغيرهم، وClaude Code يبدأ من CLAUDE.md، وGemini CLI من GEMINI.md
import fs from 'node:fs'
import path from 'node:path'
import { HOME, Oops, isF } from './project.js'
export const TOPICS = ['language', 'design', 'from-html', 'words', 'films', 'recipes', 'errors']
export function agents(dir, name, film) {
  const words = `# ${name}

This project is written in Hariri (files ending in .hariri), a young language for whole websites and for films. It was not in your training, so do not guess its words.

* Before you read or write a .hariri file, run \`hariri guide\` and read all of it. \`hariri guide design\`, \`from-html\`, \`words\`, \`films\`, \`recipes\`, \`language\` and \`errors\` print the rest.
* After each change run \`hariri check\`. It says what is wrong, where, and how to fix it.
${film ? `* \`hariri film play\` opens the preview, \`hariri film sheet\` writes a page of pictures that you can look at, and \`hariri film export\` writes the video.
* The look of footage belongs to the person who filmed it. Change its colours only when they ask.` : `* \`hariri test\` runs the tests, and \`hariri dev\` shows the site at http://localhost:3000.
* Secrets come from the environment or from \`.env\`. Never write one in a .hariri file.`}
* \`hariri format\` tidies the files.
* Say that something works only after \`hariri check\` is clean${film ? ' and you have looked at the pictures' : ' and `hariri test` passes'}.
`
  for (const [f, s] of [['AGENTS.md', words], ['CLAUDE.md', '@AGENTS.md\n'], ['GEMINI.md', '@./AGENTS.md\n']]) { const p = path.join(dir, f); if (!isF(p)) fs.writeFileSync(p, s) }
}
// hariri guide [topic]: نفس ملفات السكل، من النسخة المركّبة نفسها وبدون إنترنت
export function guide(topic) {
  const at = t => path.join(HOME, 'skills/hariri', t); if (topic && !TOPICS.includes(topic)) throw new Oops(`There is no guide called ${topic}. There are: ${TOPICS.join(', ')}`)
  const f = at(topic ? topic + '.md' : 'SKILL.md'); if (!isF(f)) throw new Oops(`The guide files are missing from ${HOME}. Install Hariri again`)
  return fs.readFileSync(f, 'utf8').replace(/\r/g, '').replace(/^---\n[\s\S]*?\n---\n+/, '').replace(/^<!--.*-->\n/, '').replace(/\[([\w-]+)\.md\]\(\1\.md\)/g, (m, t) => TOPICS.includes(t) ? `\`hariri guide ${t}\`` : m)
}
