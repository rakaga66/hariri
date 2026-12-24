// يضغط عنوان واحد لثواني ويطبع عدد الطلبات. عملية مستقلة عشان ما تزاحم الخادم
import http from 'node:http'
const [url, secs, conns] = [process.argv[2], +process.argv[3], +process.argv[4]], agent = new http.Agent({ keepAlive: true, maxSockets: conns }), times = []; let bytes = 0, bad = 0, stop = false
const one = () => new Promise(r => { const t = performance.now(); http.get(url, { agent }, s => { let n = 0; s.on('data', d => { n += d.length }); s.on('end', () => { if (s.statusCode !== 200) bad++; bytes = n; times.push(performance.now() - t); r() }) }).on('error', () => { bad++; r() }) })
setTimeout(() => { stop = true }, secs * 1000); const t0 = performance.now(); await Promise.all(Array.from({ length: conns }, async () => { while (!stop) await one() })); const s = (performance.now() - t0) / 1000; times.sort((a, b) => a - b)
console.log(JSON.stringify({ rps: Math.round(times.length / s), p50: +times[times.length >> 1].toFixed(2), p99: +times[Math.floor(times.length * 0.99)].toFixed(2), bytes, bad })); process.exit(0)
