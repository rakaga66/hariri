// Real readings from this computer. Nothing here is made up
import os from 'node:os'
let last = null
const read = () => os.cpus().reduce((a, c) => { const t = c.times, all = t.user + t.nice + t.sys + t.idle + t.irq; return { idle: a.idle + t.idle, all: a.all + all } }, { idle: 0, all: 0 })
export function cpu() { const n = read(), p = last || { idle: 0, all: 0 }; last = n; const all = n.all - p.all; return all ? Math.round((1 - (n.idle - p.idle) / all) * 1000) / 10 : 0 }
export function memory() { return Math.round((1 - os.freemem() / os.totalmem()) * 1000) / 10 }
export function app_memory() { return Math.round(process.memoryUsage().rss / 1048576) }
export function machine() { return { cpu: os.cpus()[0]?.model.trim() || 'unknown', cores: os.cpus().length, memory: Math.round(os.totalmem() / 1073741824), system: `${os.type()} ${os.release()}`, up: Math.round(os.uptime() * 1000) } }
