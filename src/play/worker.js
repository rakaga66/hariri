// عامل المتصفح: يترجم بعيدًا عن الواجهة، فالكتابة ما تتقطع
import { build, ship, ast, neat, Help } from './engine.js'
const rt = globalThis.$RT, enc = new TextEncoder(), squeeze = async t => { if (!t || typeof CompressionStream === 'undefined') return 0; const s = new Blob([t]).stream().pipeThrough(new CompressionStream('gzip')); return (await new Response(s).arrayBuffer()).byteLength }
let help = null, seen = ''
const jobs = {
  async build({ files, entry, lang }) {
    const t = performance.now(), r = build(files, entry, rt, { lang }); r.ms = performance.now() - t; if (!r.ok) return r
    const s = ship(files, entry, rt); r.size = { js: enc.encode(s.js).length, css: enc.encode(s.css).length, jsz: await squeeze(s.js), cssz: await squeeze(s.css) }; return r
  },
  ast: ({ files, entry }) => ast(files, entry), format: ({ files, entry }) => neat(files[entry]),
  complete({ files, entry, lang, at }) { const k = lang + files[entry]; if (k !== seen || !help) { help = new Help(files, entry, lang); seen = k } return help.complete(at) },
  hover({ files, entry, lang, at }) { const k = lang + files[entry]; if (k !== seen || !help) { help = new Help(files, entry, lang); seen = k } return help.hover(at) }
}
postMessage({ up: 1 }) // وصل المترجم، ومن هنا تبدأ المهلة
onmessage = async e => { const { id, job } = e.data; try { postMessage({ id, value: await jobs[job](e.data) }) } catch (x) { postMessage({ id, error: String(x?.stack || x) }) } }
