// كل أوامر التوزيع بترتيبها الصحيح: node tools/make.mjs
// بيانات الموقع تنولد قبل ملف التنزيل عشان يحملها، وبعده مرة ثانية عشان الموقع يعرف حجمه وبصمته
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const R = fileURLToPath(new URL('..', import.meta.url))
for (const a of [['tools/spec.mjs'], ['tools/guide.mjs'], ['tools/vscode.mjs'], ['tools/site.mjs'], ['tools/skill.mjs'], ['tools/release.mjs'], ['tools/site.mjs'], ['bin/hariri.js', 'build', 'site', '--static']]) {
  console.log('\n> node ' + a.join(' ')); if (spawnSync(process.execPath, a, { cwd: R, stdio: 'inherit' }).status) { console.log('stopped'); process.exit(1) }
}
