// يرسم أيقونات PNG من الشعار المتجهي عبر Chrome
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from '../tests/cdp.mjs'
const H = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), svg = fs.readFileSync(path.join(H, 'editor/vscode/file.svg'), 'utf8'), b = await launch('chrome')
try { for (const [w, f, pad, bg] of [[128, 'editor/vscode/icon.png', 18, '#eef3f0'], [180, 'site/public/icon-180.png', 26, '#fbfcfb']]) { const p = await b.page({ width: w, height: w }); await p.goto('data:text/html;base64,' + Buffer.from(`<body style="margin:0;background:${bg};display:grid;place-items:center;height:${w}px"><div style="width:${w - pad * 2}px;height:${w - pad * 2}px">${svg}</div>`).toString('base64')); await p.shot(path.join(H, f)); console.log(f) } } finally { await b.close() }
