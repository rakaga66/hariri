// يكتب عنوان المستودع على GitHub في كل مكان يحتاجه، ثم يولّد الملفات من جديد:  node tools/repo.mjs owner/name
// تعيده لو تغيّر الاسم أو نسخت المستودع لحسابك
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const R = fileURLToPath(new URL('..', import.meta.url)), at = f => path.join(R, f), to = process.argv[2]
if (!/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9._-]+$/.test(to || '')) { console.log('Write the owner and the name, for example: node tools/repo.mjs someone/hariri'); process.exit(1) }
const pack = JSON.parse(fs.readFileSync(at('package.json'), 'utf8')), was = /github\.com\/(.+?)\.git$/.exec(pack.repository?.url || '')?.[1] || '<owner>/<repo>'; let n = 0
const site = r => r.toLowerCase().replace('/', '.github.io/')
for (const f of ['README.md', 'README.en.md', 'PROGRESS.md', 'docs/ar/start.md', 'docs/en/start.md']) { let s = fs.readFileSync(at(f), 'utf8'), k = 0; for (const [a, b] of [[was, to], [site(was), site(to)]]) { const o = s.split(a); k += o.length - 1; s = o.join(b) } if (k) { fs.writeFileSync(at(f), s); n += k } }
const { name, version, description, ...rest } = pack; fs.writeFileSync(at('package.json'), JSON.stringify({ name, version, description, ...rest, repository: { type: 'git', url: `git+https://github.com/${to}.git` } }, null, 2) + '\n')
console.log(`${was} is now ${to} in ${n} places`); process.exit(process.argv.includes('--no-make') ? 0 : spawnSync(process.execPath, ['tools/make.mjs'], { cwd: R, stdio: 'inherit' }).status ?? 1)
