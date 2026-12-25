// تشغيل سريع لملف واحد: node tests/smoke.mjs file.hariri [port]
import { project, build, load, externs } from '../src/cli/project.js'
import { serve } from '../src/runtime/node.js'
import { sqlite } from '../src/runtime/sqlite.js'
import { render } from '../src/compiler/diag.js'
const P = project(process.argv[2]), o = build(P, {}); for (const d of o.diags) console.log(render(d, o.mods.find(m => m.file === d.file).src))
if (o.ok) { const s = await serve({ local: true, ...load(o, P), meta: o.meta, assets: o.assets, db: sqlite(':memory:'), publicDir: P.public, port: +(process.argv[3] || 0), ext: await externs(o, P.root), secrets: () => undefined }); console.log('READY', s.url, 'js', o.browser?.length, 'css', o.css.length) } else process.exit(1)
