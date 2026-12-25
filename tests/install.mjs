// المثبّت على ويندوز: يفك الملف في مجلد اسمه عربي وفيه مسافة، ويركّب، ويحدّث، ويشيل. PATH الفعلي ما ينلمس: نستخدم مفتاح تجربة
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
if (process.platform !== 'win32') { console.log('skip: Windows only'); process.exit(0) }
const R = fileURLToPath(new URL('..', import.meta.url)), V = JSON.parse(fs.readFileSync(path.join(R, 'package.json'))).version, T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-inst-')), KEY = 'Software\\HaririInstallTest' + process.pid
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m || 'check ' + n) }, ps = (...a) => { const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', ...a], { encoding: 'utf8', timeout: 90000 }); return { code: r.status, out: r.stdout + r.stderr } }, cmd = s => ps('-Command', '[Console]::OutputEncoding=[Text.Encoding]::UTF8; ' + s), t0 = Date.now(), T_ = m => process.env.TIMES && console.log(((Date.now() - t0) / 1000).toFixed(1), m)
const pathNow = () => cmd(`$k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('${KEY}'); $k.GetValue('Path','','DoNotExpandEnvironmentNames') + '|' + $k.GetValueKind('Path')`).out.trim()
const all = d => fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).filter(f => fs.statSync(path.join(d, f)).isFile()) : []
try {
  const un = path.join(T, 'التنزيلات my files'), to = path.join(T, 'برامج here', 'hariri'); fs.mkdirSync(un, { recursive: true })
  { const r = cmd(`Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory('${path.join(R, 'site/public/download', `hariri-${V}.zip`)}', '${un}'); [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey('${KEY}').SetValue('Path','%USERPROFILE%\\tools;C:\\Old\\bin','ExpandString')`); T_('unpacked'); ok(r.code === 0, r.out) }
  const src = path.join(un, 'hariri-' + V), inst = () => ps('-File', path.join(src, 'install.ps1'), '-Prefix', to, '-EnvKey', KEY); ok(fs.existsSync(path.join(src, 'editor', `hariri-${V}.vsix`)))
  // الملف اللي ينزله الناس هو نفس المصدر الحالي، ملف بملف. لو كان أقدم منه: node tools/make.mjs
  { const own = f => /^(\.hariri|\.git|data)[\\/]|[\\/](\.hariri|dist|node_modules|hariri_modules|data)[\\/]|^site[\\/]public[\\/]download|\.env$/.test(f), diff = [...new Set([...all(src), ...all(R)])].filter(f => !own(f) && f !== path.join('site', 'gen', 'files.hariri') && f !== path.join('tests', 'report.json') && !(fs.existsSync(path.join(src, f)) && fs.existsSync(path.join(R, f)) && fs.readFileSync(path.join(src, f)).equals(fs.readFileSync(path.join(R, f))))); ok(!diff.length, 'the zip is not this source, run node tools/make.mjs: ' + diff.slice(0, 8).join(', ')) }
  { const r = inst(); T_('installed'); ok(r.code === 0 && /is ready in/.test(r.out), r.out); ok(pathNow() === `%USERPROFILE%\\tools;C:\\Old\\bin;${to}\\bin|ExpandString`, pathNow()) }
  { fs.writeFileSync(path.join(to, 'mine.txt'), 'x'); fs.appendFileSync(path.join(to, 'src/cli/main.js'), '\n// old'); const r = inst(); ok(r.code === 0, r.out); ok(pathNow().split(';').length === 3, 'added to PATH twice'); ok(!/\/\/ old$/.test(fs.readFileSync(path.join(to, 'src/cli/main.js'), 'utf8').trim()), 'the old file stayed') }
  // كما يستخدمها المبرمج: من cmd، والاسم فقط
  const env = { ...process.env, Path: path.join(to, 'bin') + ';' + (process.env.Path || process.env.PATH), NO_COLOR: '1' }; delete env.PATH
  const H = (cwd, a) => { const r = spawnSync('cmd.exe', ['/d', '/s', '/c', `hariri ${a}`], { cwd, env, encoding: 'utf8', timeout: 90000 }); return { code: r.status, out: r.stdout + r.stderr } }, W = path.join(T, 'مشاريعي'); fs.mkdirSync(W)
  { const r = H(W, 'version'); ok(r.code === 0 && r.out.trim() === V, r.out) } { const r = H(W, 'new موقعي'); ok(r.code === 0, r.out) } const D = path.join(W, 'موقعي'); for (const c of ['check', 'test', 'build']) { const r = H(D, c); ok(r.code === 0, c + ' ' + r.out) } { const r = H(W, 'new shop --from 05-shop'); ok(r.code === 0, r.out); ok(H(path.join(W, 'shop'), 'check').code === 0) } ok(H(D, 'chekk').code === 2, 'the exit code is lost')
  // Git Bash ما يشوف ملفات .cmd، وClaude Code يشغّل أوامره فيه
  { const b = ['C:/Program Files/Git/bin/bash.exe', path.join(process.env.LOCALAPPDATA || '', 'Programs/Git/bin/bash.exe')].find(f => fs.existsSync(f)); if (b) { const r = spawnSync(b, ['-c', 'hariri version && hariri guide films | head -1'], { cwd: D, env, encoding: 'utf8', timeout: 90000 }); ok(r.status === 0 && r.stdout.startsWith(V) && /# Films in Hariri/.test(r.stdout), r.stdout + r.stderr) } else console.log('note: Git Bash is not here, so that check was left out') }
  ok(fs.readFileSync(path.join(D, 'CLAUDE.md'), 'utf8') === '@AGENTS.md\n' && fs.readFileSync(path.join(D, 'GEMINI.md'), 'utf8') === '@./AGENTS.md\n' && /hariri guide/.test(fs.readFileSync(path.join(D, 'AGENTS.md'), 'utf8')), 'a new project does not tell agents about the language')
  T_('used')
  // مجلد فيه أشياء لغيرنا
  { const x = path.join(T, 'other'); fs.mkdirSync(x); fs.writeFileSync(path.join(x, 'a.txt'), 'a'); const r = ps('-File', path.join(src, 'install.ps1'), '-Prefix', x, '-NoPath'); ok(r.code === 1 && /not from Hariri/.test(r.out), r.out); ok(all(x).length === 1) }
  // -Editor: يركّب الإضافة في أي محرر يلقاه، ويقول بصراحة لو ما لقى أو لو رفضها. المحرر هنا أمر يسجّل اللي انطلب منه
  { const ed = path.join(T, 'ed'), log = path.join(ed, 'asked.txt'), sys = path.join(process.env.SystemRoot, 'System32'), go = code => { fs.mkdirSync(ed, { recursive: true }); fs.rmSync(path.join(ed, 'antigravity-ide.cmd'), { force: true }); if (code !== null) fs.writeFileSync(path.join(ed, 'antigravity-ide.cmd'), `@echo %*> "%~dp0asked.txt"\r\n@exit /b ${code}\r\n`); const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(src, 'install.ps1'), '-Prefix', path.join(T, 'with editor'), '-NoPath', '-Editor'], { encoding: 'utf8', timeout: 90000, env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.toUpperCase() !== 'PATH')), PATH: [ed, path.dirname(process.execPath), sys, path.join(sys, 'WindowsPowerShell/v1.0')].join(';') } }); return { code: r.status, out: r.stdout + r.stderr } }
    let r = go(0); ok(r.code === 0 && /The extension is in antigravity-ide/.test(r.out) && fs.readFileSync(log, 'utf8').includes(`hariri-${V}.vsix`), 'the editor got: ' + fs.readFileSync(log, 'utf8') + r.out); r = go(1); ok(r.code === 0 && /did not take/.test(r.out) && /was not installed/.test(r.out), r.out); r = go(null); ok(r.code === 0 && /was not installed/.test(r.out) && !/The extension is in/.test(r.out), r.out) }
  T_('editor')
  // ملف ناقص: يوقف قبل ما يغيّر شي، والنسخة المركبة تبقى تشتغل. وملف كان في نسخة أقدم وما عاد موجود ينشال
  { const old = path.join(src, 'LICENSE'), away = path.join(T, 'LICENSE'), was = all(to).length; fs.renameSync(old, away); const r = inst(); ok(r.code === 1 && /Nothing was changed/.test(r.out), r.out); ok(all(to).length === was && H(W, 'version').code === 0, 'a broken zip breaks the installed version'); fs.renameSync(away, old) }
  { fs.writeFileSync(path.join(to, 'src/gone.js'), ''); fs.appendFileSync(path.join(to, '.hariri-files'), 'src\\gone.js\r\n'); const r = inst(); ok(r.code === 0 && !fs.existsSync(path.join(to, 'src/gone.js')) && fs.existsSync(path.join(to, 'mine.txt')), r.out) }
  fs.mkdirSync(path.join(to, 'my empty folder'));
  { const r = ps('-File', path.join(to, 'uninstall.ps1'), '-EnvKey', KEY); ok(r.code === 0, r.out); ok(fs.existsSync(path.join(to, 'my empty folder')) && !fs.existsSync(path.join(to, 'src')), 'folders'); ok(all(to).join() === 'mine.txt', 'left: ' + all(to).slice(0, 5)); ok(pathNow() === '%USERPROFILE%\\tools;C:\\Old\\bin|ExpandString', pathNow()); ok(fs.existsSync(path.join(D, 'main.hariri'))) }
  console.log(`PASS ${n} installer checks`)
} catch (e) { console.log('FAIL', e.message.slice(0, 1500)); process.exitCode = 1 } finally { cmd(`[Microsoft.Win32.Registry]::CurrentUser.DeleteSubKeyTree('${KEY}', $false)`); fs.rmSync(T, { recursive: true, force: true }) }
