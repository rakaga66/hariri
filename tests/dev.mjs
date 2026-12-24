// خادم التطوير: تحديث CSS بدون إعادة تحميل، تحديث الكود مع بقاء الحالة، وشاشة الخطأ تختفي بعد الإصلاح
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { dev } from '../src/cli/dev.js'
import { launch } from './cdp.mjs'
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-dev-')), f = path.join(d, 'main.hariri'), src = (t, c = 'brand', n = 'n + 1') => `app "D"\n\npage /\n  title "D"\n  var n = 0\n  h1 "${t} {n}" color ${c}\n  button "Up"\n    on click\n      n = ${n}\n`, logs = []
fs.writeFileSync(f, src('One')); const s = await dev(f, { port: 0, log: x => logs.push(x) }), b = await launch(process.argv[2] || 'chrome')
try {
  const p = await b.page(); await p.goto(s.url); await p.click('Up'); await p.click('Up'); await p.sees('One 2'); const col = `getComputedStyle(document.querySelector('h1')).color`, c0 = await p.eval(col); await p.eval('window.$same=1')
  fs.writeFileSync(f, src('One', 'bad')); await p.until(`${col}!==${JSON.stringify(c0)}`); await p.sees('One 2')
  const t0 = performance.now(); fs.writeFileSync(f, src('Two', 'bad')); await p.sees('Two 2'); const ms = performance.now() - t0
  fs.writeFileSync(f, src('Two', 'bad', 'n + "x"')); await p.until(`[...document.documentElement.children].some(n=>n.shadowRoot&&/T0\\d\\d/.test(n.shadowRoot.textContent))`, 5000, 'overlay')
  fs.writeFileSync(f, src('Three', 'bad', 'n + 10')); await p.sees('Three 2'); assert.equal(await p.eval(`[...document.documentElement.children].some(n=>n.shadowRoot)`), false); await p.until(`document.documentElement.dataset.ready==='1'`); await p.click('Up'); await p.sees('Three 12')
  console.log(`PASS dev reload keeps state (${ms.toFixed(0)} ms from save to screen)`)
} catch (e) { console.log(logs.join('\n')); throw e } finally { await b.close(); await s.close(); fs.rmSync(d, { recursive: true, force: true }) }
process.exit(0)
