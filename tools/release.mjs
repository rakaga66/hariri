// ملف التنزيل: المشروع كامل ومعه المثبّت وإضافة المحرر. يشتغل بعد tools/vscode.mjs وtools/site.mjs. الترتيب كله في tools/make.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { zip } from './zip.mjs'
const R = fileURLToPath(new URL('..', import.meta.url)), V = JSON.parse(fs.readFileSync(path.join(R, 'package.json'))).version, D = path.join(R, 'site/public/download'), files = []
const no = /(^|\/)(\.hariri|dist|node_modules|hariri_modules|data)(\/|$)|^site\/public\/download\/|^\.git\/|\.env$/
// قائمة التنزيل فيها بصمة هذا الملف نفسه، فما تقدر تكون داخله. اللي داخله قائمة فاضية
const none = p => Buffer.from(fs.readFileSync(p, 'utf8').replace(/(let files list File = \[)[\s\S]*\]/, '$1]'))
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { const p = path.join(d, e.name), r = path.relative(R, p).split(path.sep).join('/'); if (no.test(r)) continue; e.isDirectory() ? walk(p) : files.push([`hariri-${V}/${r}`, r === 'site/gen/files.hariri' ? none(p) : fs.readFileSync(p)]) } }
walk(R); for (const need of ['install.ps1', 'uninstall.ps1', 'README.md', 'LICENSE', `editor/hariri-${V}.vsix`]) if (!files.some(f => f[0] === `hariri-${V}/${need}`)) throw Error('release: missing ' + need)
fs.mkdirSync(D, { recursive: true }); for (const f of fs.readdirSync(D)) if (/^hariri-.*\.(zip|vsix)$/.test(f)) fs.rmSync(path.join(D, f))
const z = zip(files); fs.writeFileSync(path.join(D, `hariri-${V}.zip`), z); fs.copyFileSync(path.join(R, `editor/hariri-${V}.vsix`), path.join(D, `hariri-${V}.vsix`)); console.log(`hariri-${V}.zip  ${files.length} files  ${(z.length / 1048576).toFixed(2)} MB`)
