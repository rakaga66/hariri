// ينشر الموقع على GitHub Pages:  node tools/pages.mjs
// يبنيه لعنوان المستودع اللي في package.json ويدفعه لفرع gh-pages. مجلد العمل وفرعك ما يتغيرون
// --dry يبني وما ينشر. --message "..." رسالة ثانية للـ commit
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const R = fileURLToPath(new URL('..', import.meta.url)), arg = process.argv.slice(2), out = path.join(R, '.hariri', 'pages'), pack = JSON.parse(fs.readFileSync(path.join(R, 'package.json'), 'utf8')), stop = t => { console.log(t); process.exit(1) }
const [, owner, name] = /github\.com\/([^/]+)\/(.+?)\.git$/.exec(pack.repository?.url || '') || stop('Write the repository first: node tools/repo.mjs owner/name'), url = `https://${owner.toLowerCase()}.github.io/${name}`
if (spawnSync(process.execPath, ['bin/hariri.js', 'build', 'site', '--static', '--url', url, '--out', out], { cwd: R, stdio: 'inherit' }).status) process.exit(1)
if (arg.includes('--dry')) process.exit(0)
const index = path.join(R, '.hariri', 'pages.index'); fs.rmSync(index, { force: true })
const git = (a, may, cwd = R) => { const r = spawnSync('git', ['-c', 'core.autocrlf=false', ...a], { cwd, encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE: index } }); if (r.status && !may) stop(`git ${a[0]}: ${r.stderr}`); return r.status ? '' : r.stdout.trim() }
git(['fetch', '-q', 'origin', 'gh-pages'], 1); git(['--git-dir', path.join(R, '.git'), '--work-tree', out, 'add', '-A', '-f', '.'], 0, out); const tree = git(['write-tree']), on = git(['ls-remote', 'origin', 'refs/heads/gh-pages']).split(/\s/)[0]
if (on && git(['rev-parse', on + '^{tree}'], 1) === tree) { console.log(`Nothing changed since the last time: ${url}/`); process.exit(0) }
const i = arg.indexOf('--message'), c = git(['commit-tree', tree, ...(on ? ['-p', on] : []), '-m', i < 0 ? `Publish the website of Hariri ${pack.version}` : arg[i + 1]]); git(['push', '-q', 'origin', `${c}:refs/heads/gh-pages`]); fs.rmSync(index, { force: true }); console.log(`Published ${c.slice(0, 7)}. GitHub shows it in a minute or two: ${url}/`)
