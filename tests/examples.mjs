// يفحص كل مشروع في examples: بلا أخطاء ولا تحذيرات، منسّق، واختباراته كلها ناجحة
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
const H = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = process.argv.slice(2), list = fs.readdirSync(path.join(H, 'examples')).filter(d => fs.existsSync(path.join(H, 'examples', d, 'main.hariri')) && (!only.length || only.some(o => d.includes(o)))); let bad = 0, n = 0
const cli = (...a) => { const r = spawnSync(process.execPath, [path.join(H, 'bin/hariri.js'), ...a], { cwd: H, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FIRST_PASSWORD: 'first-password-of-tests' } }); return { code: r.status, out: (r.stdout + r.stderr).trim() } }
for (const d of list) { const f = `examples/${d}`; for (const a of [['check', f], ['format', f, '--check'], ['test', f]]) { if (a[0] === 'test' && !/^(test|اختبار) /m.test(fs.readFileSync(path.join(H, f, 'main.hariri'), 'utf8'))) continue; n++; const r = cli(...a); const warn = a[0] === 'check' && /warning|W0|A0/.test(r.out); if (r.code || warn) { bad++; console.log(`FAIL ${a.join(' ')}\n${r.out.slice(0, 2600)}`) } } }
console.log(`${bad ? 'FAIL' : 'PASS'} ${n} checks on ${list.length} examples`); process.exitCode = bad ? 1 : 0
