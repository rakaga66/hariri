import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { project, build, load, externs, secretsFor, Oops, HOME, walk, isF, source } from './project.js'
import { render, message, lineCol } from '../compiler/diag.js'
import { format } from '../compiler/format.js'
import { $coded } from '../runtime/std.js'
import { agents } from './agents.js'

const VERSION = JSON.parse(fs.readFileSync(path.join(HOME, 'package.json'), 'utf8')).version, tty = process.stdout.isTTY && !process.env.NO_COLOR, C = (n, s) => tty ? `\x1b[${n}m${s}\x1b[0m` : s
const HELP = `Hariri ${VERSION}

  hariri new <name> [--from <template>]   start a project
  hariri dev [path] [--port 3000]         run it and refresh the page on save
  hariri check [path]                     find problems without running
  hariri test [path] [--only text]        run the tests written in the project
  hariri build [path] [--out dist]        make the production files. --static for plain files
                                          --url https://me.github.io/my-site when it opens in a folder
  hariri run [path] [--port 3000]         run the production build. --local when the app is strict and you
                                          only try it on this computer, without https
  hariri strict [path]                    write the strict list: everything a visitor can reach, every outside site
  hariri audit [check | accept] [path]    the audit log: read it, or find out if anyone changed it. --help says more
  hariri format [paths] [--check] [--ar | --en]
  hariri add <package> | remove <name> | install [--frozen] | pack
  hariri show [path] [--js | --ast | --tokens]   what the compiler made of it
  hariri film                             the films in this project
  hariri film play | check | sheet | export [name]    preview, find problems, contact sheet, video file
  hariri film frame [name] <time ...>     pictures of these moments, such as 1.5s
                                          --theme name, --set input=value, --with values.json, --out file
  hariri read <clip> [folder]             measure a finished clip frame by frame and write it as a film
  hariri compare <clip> <clip>            how close the second clip is to the first
  hariri guide [topic]                    the language on one page, for you or for an AI assistant
                                          topics: language, words, films, recipes, errors
  hariri lsp                              language server for editors
  hariri version

Options for any command: --help shows this text, --lang ar shows errors and warnings in Arabic.`
function args(a) { const o = { _: [] }, flags = new Set(['check', 'ar', 'en', 'frozen', 'help', 'json', 'maps', 'inspect', 'open', 'static', 'local', 'quiet', 'text', 'tokens', 'ast', 'js']); for (let i = 0; i < a.length; i++) { const m = /^--([\w-]+)(?:=(.*))?$/.exec(a[i]); if (!m) { o._.push(a[i]); continue } const v = m[2] ?? (flags.has(m[1]) ? true : a[++i] ?? true); if (m[1] === 'set') (o.set ||= []).push(v); else o[m[1]] = v } return o }
const human = n => n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB'
function say(o, lang) { const by = f => o.mods.find(m => m.file === f)?.src || ''; for (const d of o.diags) console.log(render(d, by(d.file), { color: tty, lang })); const e = o.diags.filter(d => d.sev === 'error').length, w = o.diags.length - e; return { e, w } }
const count = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`
export async function main(argv) {
  const cmd = argv[0], o = args(argv.slice(1)), at = o._[0] || '.', lang = o.lang || process.env.HARIRI_LANG || 'en'
  if (cmd === 'audit') return await audit(argv.slice(1))
  if (cmd === 'strict') return await strict(argv.slice(1))
  if (cmd && (o.help || argv.includes('-h'))) return console.log(HELP)
  try {
    switch (cmd) {
      case 'new': return create(o)
      case 'dev': { const { dev } = await import('./dev.js'); const d = await dev(at, { port: +(o.port || process.env.PORT || 3000), host: o.host || '127.0.0.1', lang }); const stop = async () => { await d.close(); process.exit(0) }; process.on('SIGINT', stop); process.on('SIGTERM', stop); return }
      case 'check': { const P = project(at), r = build(P, {}); if (r.ck?.films.length) { const { filmDiags } = await import('./film.js'), k = d => `${d.code} ${d.file} ${d.s} ${d.e}`, had = new Map(r.diags.map(d => [k(d), d])); for (const d of filmDiags(P, r.ck.films)) { const q = had.get(k(d)); if (!q) { had.set(k(d), d); r.diags.push(d) } else if (d.sev === 'error') q.sev = 'error' } if (r.diags.some(d => d.sev === 'error')) r.ok = false } if (o.json) { console.log(JSON.stringify(r.diags.map(d => { const src = r.mods.find(m => m.file === d.file)?.src || '', a = lineCol(src, d.s), b = lineCol(src, d.e), m = message(d, lang); return { severity: d.sev, code: d.code, file: d.file, line: a.line, column: a.col, endLine: b.line, endColumn: b.col, message: m.title, fix: m.fix } }))); process.exitCode = r.ok ? 0 : 1; return } const { e, w } = say(r, lang); if (e) { console.log(count(e, 'error') + (w ? ', ' + count(w, 'warning') : '')); process.exitCode = 1 } else console.log(`${C(32, 'No errors')}${w ? ', ' + count(w, 'warning') : ''} in ${count(r.mods.length, 'file')}`); return }
      case 'test': return await test(at, o, lang) // await لازم، عشان رسالة الفشل توصل للي تحت
      case 'build': return void await bundle(project(at), o, lang)
      case 'run': return await run(at, o)
      case 'format': return fmt(o)
      case 'install': { const { install } = await import('./packages.js'); const r = await install(project('.'), { frozen: o.frozen, log: s => console.log('  ' + s) }); console.log(r.count ? `${count(r.count, 'package')} ready, ${r.changed} changed` : 'No packages are listed in hariri.json'); return }
      case 'add': { if (!o._[0]) throw new Oops('Which package? For example: hariri add file:../my-ui'); const { add } = await import('./packages.js'); const r = await add(project('.'), o._[0], o._[1], { log: s => console.log('  ' + s) }); console.log(`Added ${r.name}. Use it with: use Name from "${r.name}"`); return }
      case 'remove': { if (!o._[0]) throw new Oops('Which package? For example: hariri remove my-ui'); const { remove } = await import('./packages.js'); await remove(project('.'), o._[0], {}); console.log(`Removed ${o._[0]}`); return }
      case 'pack': { const { pack } = await import('./packages.js'); const P = project('.'), b = pack(P), f = `${P.conf.name || path.basename(P.root)}-${P.conf.version || '0.1.0'}.tgz`; fs.writeFileSync(path.join(P.root, f), b); console.log(`${f}  ${human(b.length)}`); return }
      case 'film': { const { film } = await import('./film.js'); await film(o, { lang, tty, color: C }); return }
      case 'read': case 'compare': { const R = await import('./read.js'); await R[cmd](o, { lang, tty }); return }
      case 'guide': { const { guide } = await import('./agents.js'); return console.log(guide(o._[0])) }
      case 'lsp': return void (await import('../lsp/server.js')).start()
      case 'show': return await show(at, o, lang)
      case 'version': case '--version': case '-v': return console.log(VERSION)
      case undefined: case 'help': case '--help': case '-h': return console.log(HELP)
      default: if (/\.hariri$/.test(cmd) && isF(cmd)) return main(['dev', ...argv]); console.error(`Unknown command: ${cmd}\n\n${HELP}`); process.exitCode = 2
    }
  } catch (e) { if (e instanceof Oops || e.hariri) { console.error(C(31, 'error ') + e.message); process.exitCode = 1 } else if (e.code === 'EADDRINUSE') { console.error(`Port ${e.port} is busy. Pick another one with --port`); process.exitCode = 1 } else throw e }
}
function create(o) {
  const name = o._[0]; if (!name) throw new Oops('Give it a name: hariri new my-app'); const dir = path.resolve(name), has = b => fs.existsSync(path.join(HOME, b)) ? fs.readdirSync(path.join(HOME, b)).filter(d => isF(path.join(HOME, b, d, 'main.hariri'))) : [], list = [...has('templates'), ...has('examples')], from = o.from || 'start', T = path.join(HOME, has('templates').includes(from) ? 'templates' : 'examples'); if (!list.includes(from)) throw new Oops(`No template called ${from}. There are: ${list.join(', ')}`); if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Oops(`${name} already exists and is not empty`)
  for (const f of walk(path.join(T, from))) { if (/^(dist|data|\.hariri|node_modules)\//.test(f) || f === '.env') continue; const t = path.join(dir, f === 'gitignore' ? '.gitignore' : f); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(path.join(T, from, f), t) }
  const c = path.join(dir, 'hariri.json'); fs.writeFileSync(c, JSON.stringify({ name: path.basename(dir).toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'app', version: '0.1.0', entry: 'main.hariri', ...(isF(c) ? (({ name, version, ...r }) => r)(JSON.parse(fs.readFileSync(c, 'utf8'))) : {}) }, null, 2) + '\n'); if (!isF(path.join(dir, '.gitignore'))) fs.writeFileSync(path.join(dir, '.gitignore'), '.hariri/\ndist/\nhariri_modules/\nnode_modules/\n.env\n# what the running app keeps\ndata/*.db*\ndata/uploads/\n')
  const main = fs.readFileSync(path.join(dir, 'main.hariri'), 'utf8'), only = /^film\s/m.test(main) && !/^page\s/m.test(main); agents(dir, path.basename(dir), only); console.log(`Created ${name}\n\n  cd ${name}\n  hariri ${only ? 'film play' : 'dev'}\n`)
}
// ملف القاعدة: نسخة النشر، أو قاعدة التطوير مع --dev، أو أي ملف .db مثل نسخة احتياطية
// القائمة تطلع لحالها على stdout، والكلام عنها على stderr، فتنحفظ في ملف زي ما هي
async function strict(argv) {
  const o = args(argv), P = project(o._[0] || '.'), { ready } = await import('./strict.js'), r = ready(P); if (r.diags) { say({ diags: r.diags, mods: r.mods }, o.lang); process.exitCode = 1; return }
  process.stdout.write(r.text); for (const t of r.notes) console.error('note  ' + t); console.error(r.same ? 'The list in the program says exactly this already.' : r.has ? 'Put these lines in place of the strict block under app.' : `Put these lines under app. ${count(r.open, 'thing')} open to anyone: close what should not be, with "when me" or "needs me", and run this again.`)
}
async function audit(argv) {
  try {
    const A = await import('../runtime/auditor.js'), o = A.parse(argv.map(a => a === '-h' ? '--help' : a)); if (o.help) return console.log('The audit log\n\n' + A.HELP.replace(/^ {2}audit/gm, '  hariri audit')); o.lang ||= process.env.HARIRI_LANG
    const db = /\.db$/.test(o.path || '') && o.path, root = db ? process.cwd() : project(o.path || '.').root, home = path.join(root, '.hariri'), kf = path.join(home, 'audit.key'); process.exitCode = A.main(o, { file: db ? path.resolve(db) : o.dev ? path.join(home, 'dev.db') : path.join(process.env.HARIRI_DATA || path.join(root, 'data'), 'app.db'), key: o.dev ? isF(kf) && fs.readFileSync(kf, 'utf8').trim() : secretsFor(root)([])('HARIRI_AUDIT_KEY') })
  } catch (e) { if (!(e instanceof Oops || e.hariri)) throw e; console.error(C(31, 'error ') + e.message); process.exitCode = 1 }
}
async function test(at, o, lang) {
  const P = project(at), r = build(P, { tests: 1 }); const { e } = say(r, lang); if (e) { process.exitCode = 1; return } const { runTests } = await import('../runtime/testing.js'), { nodeHost } = await import('../runtime/node.js'), { sqlite } = await import('../runtime/sqlite.js'), t0 = performance.now()
  const src = f => r.mods.find(m => m.file === f)?.src || '', res = await runTests({ ...load(r, P), meta: r.meta, makeDb: () => sqlite(':memory:'), filter: typeof o.only === 'string' ? o.only : null, host: nodeHost({ ext: await externs(r, P.root), secrets: secretsFor(P.root)(r.secrets), sites: r.meta.strict ? r.meta.strict.http : null }), report(t) { console.log(`${t.ok ? C(32, 'pass') : C(31, 'FAIL')}  ${t.name}  ${C(90, t.ms.toFixed(0) + ' ms')}`); if (!t.ok) { console.log('  ' + t.error.message.replace(/\n/g, '\n  ')); if (t.error.at) { const s = src(t.error.at[0]).slice(0, t.error.at[1]).split('\n'); console.log(C(90, `  at ${t.error.at[0]}:${s.length}`)) } if (t.error.stack) console.log(C(90, t.error.stack.split('\n').slice(1, 5).join('\n'))) } } })
  const bad = res.filter(t => !t.ok).length; console.log(res.length ? `\n${res.length - bad} passed, ${bad} failed, ${r.ck.exprs?.length || 0} compile-time examples held  (${((performance.now() - t0) / 1000).toFixed(1)} s)` : 'No tests yet. Write one: test "home works"'); if (bad) process.exitCode = 1; setTimeout(() => process.exit(process.exitCode), 50).unref()
}
// عنوان الموقع بعد النشر. لو فيه مجلد، كل رابط في الملفات الثابتة يبدأ به
function address(u, soft) { let a; try { a = new URL(u) } catch {} if (!a || !/^https?:$/.test(a.protocol) || a.search || a.hash || a.username) { if (soft) return { url: u, base: '' }; throw new Oops('--url needs the full address of the site, such as https://me.github.io/my-site') } const base = a.pathname.replace(/\/+$/, ''); return { url: a.origin + base, base } }
export async function bundle(P, o, lang) {
  const t0 = performance.now(), to = o.url === undefined ? null : address(o.url); let r = build(P, { maps: o.maps, base: to?.base }); const { e } = say(r, lang); if (e) { process.exitCode = 1; return null } if (o.maps && r.meta.strict) throw new Oops('--maps puts the whole source next to the app for browsers to read, server code too, so it does not go with strict'); const out = o.out ? path.resolve(o.out) : path.join(P.root, 'dist'); if (out === P.root || P.root.startsWith(out + path.sep)) throw new Oops('The output folder cannot contain the project')
  if (o.static && r.needsServer) throw new Oops('This app has data or server code, so it cannot be a folder of plain files. Build it without --static.')
  const site = to || address(r.meta.url, 1), flat = !r.needsServer; if (!flat && to?.base) throw new Oops('An app with data or server code runs at an address of its own, not in a folder of another site. Give --url without the folder.')
  if (flat) { if (site.base && !to) r = build(P, { maps: o.maps, base: site.base }); r.meta.base = site.base } if (to) r.meta.url = to.url
  if (fs.existsSync(out) && fs.readdirSync(out).length && !isF(path.join(out, '.hariri-build')) ) throw new Oops(`${path.relative(process.cwd(), out)} exists and was not made by Hariri. Choose another folder with --out`); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true })
  const w = (f, b) => { const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b) }; w('.hariri-build', VERSION + '\n' + (r.meta.base ? r.meta.base + '\n' : '')); if (flat) w('.nojekyll', '') // بدونه GitHub Pages يتجاهل مجلد _a
  if (!r.pages.length && r.ck.films.length) console.log(`There is no page here, only a film. The video comes from: hariri film export ${r.ck.films[0].name}\n`)
  const pub = r.needsServer && !o.static ? 'public/' : ''; for (const f of walk(P.public)) w(pub + f, fs.readFileSync(path.join(P.public, f)))
  if (pub === '') { const s = await statics(P, r); for (const [f, b] of s) w(f, b); if (P.conf.headers) w('_headers', Object.entries(P.conf.headers).map(([u, h]) => u + '\n' + Object.entries(h).map(([k, v]) => `  ${k}: ${v}\n`).join('')).join('\n')) } else {
    for (const [u, a] of r.assets) w('assets' + u.slice(3), a.body); const x = r.externs.names.filter(n => n.side !== 'client' && r.externs.server.includes(n.from)); for (const f of new Set(x.map(n => n.from))) if (!/node_modules/.test(f)) copyJs(P, f, w)
    w('app.json', JSON.stringify({ hariri: VERSION, tz: P.conf.timezone, meta: r.meta, secrets: r.secrets, externs: x, assets: Object.fromEntries([...r.assets].map(([u, a]) => [u, a.type])), csp: P.conf.csp || {}, headers: P.conf.headers || {}, limits: P.conf.limits ?? {} }, null, 1)); w('ssr.js', r.ssr); w('server.js', r.server); w('ssr.js.map', JSON.stringify(r.ssrMap)); w('server.js.map', JSON.stringify(r.serverMap)); for (const f of ['node.js', 'server.js', 'sqlite.js', 'dom.js', 'std.js', 'core.js', 'audit.js', 'auditor.js']) w('hariri/' + f, fs.readFileSync(path.join(HOME, 'src', 'runtime', f))); w('package.json', '{"type":"module","private":true,"scripts":{"start":"node start.js"}}\n'); w('start.js', START)
  }
  const js = r.meta.js ? r.assets.get(r.meta.js).body : null, see = r.meta.visitor?.js && r.assets.get(r.meta.visitor.js).body, css = r.assets.get(r.meta.css).body, z = await import('node:zlib'), br = b => z.brotliCompressSync(b).length; console.log(`Built ${path.relative(process.cwd(), out) || out} in ${(performance.now() - t0).toFixed(0)} ms\n  ${count(r.pages.length, 'page')}, ${r.pages.filter(p => p.live).length} with JavaScript\n  JavaScript ${js ? `${human(js.length)} (${human(br(js))} compressed)` : 'none'}${r.meta.visitor ? `, and ${see ? `${human(see.length)} (${human(br(see))} compressed)` : 'none'} for whoever has not signed in` : ''}\n  CSS ${human(css.length)} (${human(br(css))} compressed)\n  Run it: ${pub ? `node ${path.relative(process.cwd(), path.join(out, 'start.js'))}${r.meta.strict ? ' --local   (to try it on this computer. On the server: behind https, with TRUST_PROXY=1)' : ''}` : r.meta.base ? `upload the folder so that it opens at ${r.meta.url}` : 'upload the folder to any web host. If it opens in a folder there, such as on GitHub Pages, build with --url'}`); return r
}
function copyJs(P, f, w, seen = new Set()) { if (seen.has(f)) return; seen.add(f); const a = path.resolve(P.root, f), s = fs.readFileSync(a, 'utf8'); if (f.startsWith('..')) throw new Oops(`${f} is outside the project folder. Move it inside to build.`); w('lib/' + f, s); for (const m of s.matchAll(/\b(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)) { const t = P.rel(path.resolve(path.dirname(a), m[1])); if (isF(path.resolve(P.root, t))) copyJs(P, t, w, seen) } }
const START = `// Made by Hariri. Start with: node start.js
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import { serve } from './hariri/node.js'
import { sqlite } from './hariri/sqlite.js'
const D = path.dirname(fileURLToPath(import.meta.url)), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), A = JSON.parse(rd('app.json')), ext = {}
const envf = [path.join(D, '.env'), path.join(D, '..', '.env')].find(f => fs.existsSync(f)); if (envf) process.loadEnvFile(envf); if (A.tz) process.env.TZ ||= A.tz; const data = path.resolve(process.env.HARIRI_DATA || path.join(D, '..', 'data'))
const told = e => { if (!e.hariri) throw e; console.error('error ' + e.message); process.exitCode = 1 } // رسالة مفهومة بدل مسار الكود
if (process.argv[2] === 'audit') { // node start.js audit check: يفحص سجل هذا التطبيق
  const { main, parse, HELP } = await import('./hariri/auditor.js'); try { const o = parse(process.argv.slice(3)); if (o.help) console.log(HELP.replace(/^ {2}audit/gm, '  node start.js audit')); else process.exitCode = main(o, { file: o.path ? path.resolve(o.path) : path.join(data, 'app.db'), key: process.env.HARIRI_AUDIT_KEY }) } catch (e) { told(e) }
} else try {
for (const x of A.externs) { const m = await import('./lib/' + x.from).catch(() => import(x.from.replace(/^node_modules\\//, ''))); ext[x.js] = m[x.name] }
const miss = A.secrets.filter(s => !process.env[s[1]]); if (miss.length) console.warn('Missing settings: ' + miss.map(s => s[1]).join(', ') + '. Set them as environment variables.')
process.setSourceMapsEnabled(true); process.on('unhandledRejection', e => console.error(e)) // مكتبة نست خطأ بدون من يمسكه ما توقف الموقع
const fn = (a, f) => vm.runInThisContext('((' + a + ')=>{' + rd(f) + '\\n})\\n//# sourceMappingURL=' + f + '.map', { filename: path.join(D, f) }), assets = new Map(Object.entries(A.assets).map(([u, t]) => [u, { type: t, body: fs.readFileSync(path.join(D, 'assets', u.slice(4))) }]))
const s = await serve({ client: fn('E', 'ssr.js'), server: fn('$rt', 'server.js'), meta: A.meta, assets, db: sqlite(path.join(data, 'app.db')), uploadDir: path.join(data, 'uploads'), publicDir: path.join(D, 'public'), port: +(process.env.PORT || 3000), hostName: process.env.HOST || '127.0.0.1', trustProxy: process.env.TRUST_PROXY === '1', local: process.argv.includes('--local'), auditKey: process.env.HARIRI_AUDIT_KEY, csp: A.csp, headers: A.headers, limits: A.limits, ext, secrets: n => process.env[(A.secrets.find(x => x[0] === n) || [n, n])[1]] })
console.log('Running on ' + s.url); for (const k of ['SIGINT', 'SIGTERM']) process.on(k, async () => { await s.close(); process.exit(0) })
if (s.app.audit) { let was = ''; const seal = () => { const h = s.app.audit.head(); if (h !== was) console.log('audit ' + (was = h)) }; seal(); setInterval(seal, 36e5).unref() } // ختم السجل يطلع في اللوق كل ساعة: مكان ثاني غير القاعدة، وينعطى لـ audit check --seal
} catch (e) { told(e) }
`
// كل صفحة ملف HTML جاهز
export async function statics(P, r) {
  const { serve } = await import('../runtime/node.js'), { memdb } = await import('../runtime/memdb.js'), L = load(r, P), out = new Map(), s = await serve({ ...L, meta: r.meta, assets: r.assets, db: memdb(), port: 0, ext: await externs(r, P.root), publicDir: P.public }), app = s.app, base = r.meta.url
  try {
    const paths = []; for (const lang of r.meta.langs.length ? r.meta.langs : [r.meta.lang]) for (const p of r.pages) { const pre = lang === app.langs[0] ? '' : '/' + lang; if (!p.params) { paths.push([pre + p.path, lang]); continue } if (!p.each) { console.log(`  Skipped ${p.path}: add "for" to the page to list its addresses`); continue } const c = new app.Ctx({ lang }); for (const v of await app.prog(lang).each[p.path](c)) paths.push([pre + (Array.isArray(v) ? v : [v]).reduce((u, x) => u.replace(/\{[^}]*\}/, encodeURIComponent(x)), p.path), lang]) }
    for (const [u] of paths) { const c = new app.Ctx({}), g = await app.page(c, u); if (g.to) continue; const f = u.replace(/^\/|\/$/g, '').split('/').map(x => { let d = x; try { d = decodeURIComponent(x) } catch {} return /[\\/:*?"<>|\u0000-\u001f]|^\.+$/.test(d) ? x : d }).join('/'); out.set((f ? f + '/' : '') + 'index.html', app.shell(g, { origin: base })) }
    // صفحة العنوان الغلط بكل لغة. أغلب الاستضافات ترسل الملف اللي في الجذر لأي عنوان، فيحمل معه باقي اللغات ويختار من العنوان
    const lost = async l => app.shell(await app.page(new app.Ctx({ lang: l }), (l === app.langs[0] ? '' : '/' + l) + '/_missing_'), { origin: base }), all = r.meta.langs.length ? r.meta.langs : [r.meta.lang], [first, ...more] = await Promise.all(all.map(lost)); let main = first
    if (more.length) {
      const js = `{const l=location.pathname.slice(${(r.meta.base || '').length}).split('/')[1],t=[...document.querySelectorAll('template[lang]')].find(t=>t.lang===l),h=document.documentElement;if(t){h.lang=l;h.dir=t.dir;document.title=t.title;document.body.replaceChildren(t.content)}}\n`, at = `/_a/404.${createHash('sha256').update(js).digest('hex').slice(0, 8)}.js`; out.set(at.slice(1), js)
      more.forEach((h, i) => out.set(all[i + 1] + '/404.html', h)); main = first.replace('</body>', () => more.map((h, i) => `<template lang="${all[i + 1]}" dir="${/<html[^>]* dir="(\w+)"/.exec(h)[1]}" title="${/<title>([^]*?)<\/title>/.exec(h)[1]}">${/<body>([^]*)<\/body>/.exec(h)[1]}</template>`).join('') + `<script src="${r.meta.base || ''}${at}"></script></body>`)
    } out.set('404.html', main); for (const [u, a] of r.assets) out.set(u.slice(1), a.body)
    if (base) { out.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(([u]) => `<url><loc>${base}${$coded(u).replace(/&/g, '&amp;')}</loc></url>`).join('')}</urlset>\n`); if (!r.files.includes('/robots.txt')) out.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`) }
  } finally { await s.close() } return out
}
async function run(at, o) {
  let d = path.resolve(at); if (!isF(path.join(d, '.hariri-build'))) { const P = project(at), r = await bundle(P, o, o.lang); if (!r) return; d = o.out ? path.resolve(o.out) : path.join(P.root, 'dist'); process.env.HARIRI_DATA ||= path.join(P.root, 'data'); if (isF(path.join(P.root, '.env'))) process.loadEnvFile(path.join(P.root, '.env')) }
  if (o.port) process.env.PORT = o.port; if (isF(path.join(d, 'start.js'))) return void await import('file://' + path.join(d, 'start.js').replace(/\\/g, '/')); const { files } = await import('./static.js'); const s = await files(d, +(o.port || process.env.PORT || 3000)); console.log('Running on ' + s.url)
}
function fmt(o) {
  const list = (o._.length ? o._ : ['.']).flatMap(p => { if (isF(p)) return [path.resolve(p)]; const d = path.resolve(p); if (!fs.existsSync(d)) throw new Oops(`No file ${p}`); return walk(d).filter(f => /\.hariri$/.test(f) && !/(^|\/)(hariri_modules|node_modules|dist|\.hariri)\//.test(f)).map(f => path.join(d, f)) }); let n = 0, bad = 0
  for (const f of list) { let s; try { s = source(f) } catch (e) { if (!(e instanceof Oops)) throw e; console.log(e.message); bad++; continue } const t = format(s, { keywords: o.ar ? 'ar' : o.en ? 'en' : undefined }); if (t === null) { console.log(`${path.relative('.', f)}: not formatted, fix its errors first`); bad++; continue } if (t !== s) { n++; if (o.check) console.log(path.relative('.', f)); else fs.writeFileSync(f, t) } } console.log(o.check ? (n ? `${count(n, 'file')} need formatting` : 'All files are formatted') : `${count(n, 'file')} changed`); if (bad || (o.check && n)) process.exitCode = 1
}
async function show(at, o, lang) { const P = project(at); if (o.tokens) { const { lex } = await import('../compiler/lexer.js'); for (const t of lex(fs.readFileSync(P.entry, 'utf8'), { err() {}, warn() {} })) console.log(t.t, typeof t.v === 'object' ? '' : t.v ?? '', t.s, t.e); return } const r = build(P, {}); if (!r.ok) { say(r, lang); process.exitCode = 1; return } if (o.ast) { const { tree } = await import('../compiler/tree.js'); return console.log(tree(r.mods.find(m => m.file === P.rel(P.entry)).ast)) } console.log(o.js ? r.browser || '' : r.server) }
