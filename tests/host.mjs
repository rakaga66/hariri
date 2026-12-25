// استضافة ملفات مثل GitHub Pages: الموقع داخل مجلد، والمجلد يتحول لعنوان آخره شرطة، وما ترسل أي ترويسة من عندك. slow يأخّر ملف، وcut يقطعه عدد مرات
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { mime } from '../src/runtime/node.js'
export const host = (dir, folder) => new Promise(ok => {
  const D = path.resolve(dir), at = f => { try { return fs.statSync(f) } catch { return null } }
  const s = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname), end = (c, h, b) => { r.writeHead(c, h); r.end(q.method === 'HEAD' ? undefined : b) }; s.asked.push(p); const late = s.slow[p]; if (s.cut[p] > 0) { s.cut[p]--; return q.socket.destroy() }
    if (p !== folder && !p.startsWith(folder + '/')) return end(404, { 'content-type': 'text/plain' }, 'There is no site here')
    let f = path.join(D, p.slice(folder.length)), c = 200; if (at(f)?.isDirectory()) { if (!p.endsWith('/')) return end(301, { location: u.pathname + '/' + u.search }); f = path.join(f, 'index.html') }
    if (!at(f)?.isFile()) { f = path.join(D, '404.html'); c = 404 } setTimeout(() => end(c, { 'content-type': mime(f) }, fs.readFileSync(f)), late || 0)
  }); s.asked = []; s.slow = {}; s.cut = {}; s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, asked: s.asked, slow: s.slow, cut: s.cut, close: () => new Promise(y => { s.closeAllConnections(); s.close(y) }) }))
})
