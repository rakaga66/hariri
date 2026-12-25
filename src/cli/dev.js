// خادم التطوير: يراقب الملفات، يعيد البناء، ويحدّث الصفحة وهي محتفظة بحالتها
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { project, build, load, externs, secretsFor, Oops, walk } from './project.js'
import { render, message, lineCol } from '../compiler/diag.js'
import { serve } from '../runtime/node.js'
import { sqlite } from '../runtime/sqlite.js'

const CLIENT = `(()=>{let id=null,box=null;const S=new EventSource('/_h/dev'),esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const show=e=>{hide();box=document.createElement('div');const r=box.attachShadow({mode:'open'});r.innerHTML='<style>:host{all:initial}section{position:fixed;inset:0;z-index:2147483647;background:#14171c;color:#e9e6df;overflow:auto;padding:4vmin;font:15px/1.65 ui-monospace,Consolas,monospace;direction:ltr}h1{font:600 20px/1.3 system-ui;margin:0 0 20px;color:#ff9b7a}pre{margin:0 0 28px;white-space:pre-wrap}p{font:14px system-ui;color:#9aa1ab}</style><section role=alert><h1>'+e.length+(e.length>1?' problems':' problem')+' to fix</h1>'+e.map(x=>'<pre>'+esc(x)+'</pre>').join('')+'<p>This closes by itself when the file is fixed.</p></section>';document.documentElement.appendChild(box)},hide=()=>{if(box){box.remove();box=null}};
S.addEventListener('state',m=>{const s=JSON.parse(m.data);if(s.errors){show(s.errors);return}hide();if(id===null){id=s.id;if(window.__stale)location.reload();return}if(s.id===id)return;const L=document.querySelector('link[rel=stylesheet][href^="/_a/app"]');if(s.only==='css'&&L){id=s.id;const n=L.cloneNode();n.href=s.css;n.onload=()=>L.remove();L.after(n);return}try{if(window.$hariri)sessionStorage.setItem('hariri-keep',JSON.stringify({p:location.pathname,c:$hariri.cells(),y:scrollY}))}catch{}location.reload()})})()`
export async function dev(at, { port = 3000, host = '127.0.0.1', log = console.log, dbFile, quiet, lang = 'en' } = {}) {
  const P = project(at), color = process.stdout.isTTY && !process.env.NO_COLOR, clients = new Set(); let state = { id: Date.now() }, srv = null, last = null, watched = [], timer = null, busy = false, again = false, want = port
  const push = () => { for (const s of clients) s.write(`event: state\ndata: ${JSON.stringify(state)}\n\n`) }
  const hook = { head: '<script src="/_h/dev.js"></script>', handle(q, s, u) { if (u.pathname === '/_h/dev.js') { s.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' }); s.end(CLIENT); return true } if (u.pathname === '/_h/dev') { s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); s.write(`retry: 300\nevent: state\ndata: ${JSON.stringify(state)}\n\n`); clients.add(s); q.on('close', () => clients.delete(s)); return true } return false } }
  const db = dbFile || path.join(P.root, '.hariri', 'dev.db'), fail = (list, plain) => { log(plain ?? list.join('\n')); state = { ...state, errors: list }; push(); if (!srv) return placeholder() }
  async function placeholder() { const http = await import('node:http'); const h = http.createServer((q, s) => { if (hook.handle(q, s, new URL(q.url, 'http://x'))) return; s.writeHead(500, { 'content-type': 'text/html' }); s.end('<!doctype html><title>Hariri</title><script>__stale=1</script>' + hook.head) }); await listen(p => new Promise((ok, no) => { h.once('error', no); h.listen(p, host, ok) })); srv = { port: h.address().port, close: () => new Promise(r => { h.closeAllConnections(); h.close(r) }) } }
  async function listen(f) { for (let i = 0; ; i++) try { return await f(want) } catch (e) { if (e.code !== 'EADDRINUSE' || srv || i > 20) throw e; want++ } }
  async function run() {
    if (busy) { again = true; return } busy = true
    try {
      const t = performance.now(); let o; try { o = build(P, { dev: true }) } catch (e) { if (!(e instanceof Oops) && e.code !== 'ENOENT') throw e; await fail([e.message]); return }
      watch(o.reads); const by = f => o.mods.find(m => m.file === f)?.src || '', txt = o.diags.map(d => render(d, by(d.file), { color, lang })); if (!o.ok) { await fail(o.diags.filter(d => d.sev === 'error').map(d => render(d, by(d.file), { lang })), txt.join('\n')); return } if (txt.length) log(txt.join('\n'))
      const sig = o.server + o.ssr, same = last && last.sig === sig && last.js === o.meta.js && JSON.stringify(last.files) === JSON.stringify(o.files); if (same && last.css === o.meta.css) { if (state.errors) { state = { id: state.id }; push() } return }
      if (srv) { await srv.close(); srv = null; }
      const ext = await externs(o, P.root); srv = await listen(p => serve({ ...load(o, P), meta: o.meta, assets: o.assets, db: sqlite(db), publicDir: P.public, uploadDir: path.join(P.root, '.hariri', 'uploads'), dev: true, devHook: hook, port: p, hostName: host, secrets: secretsFor(P.root)(o.secrets), ext, csp: P.conf.csp, headers: P.conf.headers, limits: P.conf.limits, ...(o.ck.audit && { auditKey: auditKey() }), log: e => log(String(e && e.stack || e)) }))
      want = srv.port; const only = last && last.sig.replace(/_a\/app-\w+\.css/g, '') === sig.replace(/_a\/app-\w+\.css/g, '') && last.js === o.meta.js ? 'css' : undefined; last = { sig, js: o.meta.js, css: o.meta.css, files: o.files }; state = { id: Date.now(), only, css: o.meta.css }; push(); log(`${quiet ? '' : 'Ready  '}${srv.url}  (${(performance.now() - t).toFixed(0)} ms)`)
    } catch (e) { const m = e.hariri || e instanceof Oops ? e.message : String(e.stack || e); await fail([m]) } finally { busy = false; if (again) { again = false; run() } }
  }
  // مفتاح السجل وقت التطوير: ينولد لحاله ويبقى في .hariri. النسخة المنشورة لها مفتاحها
  const auditKey = () => { const f = path.join(P.root, '.hariri', 'audit.key'); try { const k = fs.readFileSync(f, 'utf8').trim(); if (k) return k } catch {} const k = randomBytes(32).toString('hex'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, k + '\n', { mode: 0o600 }); return k }
  const poke = () => { clearTimeout(timer); timer = setTimeout(run, 40) }
  function watch(files) { for (const w of watched) w.close(); watched = []; const dirs = new Set([P.root, ...[...files].map(f => path.dirname(f))]); if (fs.existsSync(P.public)) dirs.add(P.public); for (const d of dirs) try { watched.push(fs.watch(d, { recursive: d === P.public }, (e, f) => { if (f && (/\.(hariri|js|mjs|json|env)$/.test(f) || f === '.env' || d === P.public)) poke() })) } catch {} }
  watch([P.entry]); await run(); return { get url() { return `http://${host === '0.0.0.0' ? 'localhost' : host}:${srv?.port ?? want}` }, get state() { return state }, close: async () => { for (const w of watched) w.close(); clearTimeout(timer); for (const c of clients) c.end(); await srv?.close() } }
}
