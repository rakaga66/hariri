// متصفح بدون نافذة لرسم فريمات الفيلم. يستخدم Chrome أو Edge الموجود في الجهاز، وما ينزّل شي
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Oops } from './project.js'

const isF = f => { try { return fs.statSync(f).isFile() } catch { return false } }
export function findBrowser() {
  const e = process.env, set = e.HARIRI_BROWSER; if (set) { if (isF(set)) return set; throw new Oops(`HARIRI_BROWSER points to a file that is not there: ${set}`) }
  const inPath = l => l.flatMap(n => (e.PATH || '').split(path.delimiter).map(d => path.join(d, n))), P = [e.ProgramFiles, e['ProgramFiles(x86)'], e.LOCALAPPDATA].filter(Boolean)
  const list = process.platform === 'win32' ? [...P.map(d => path.join(d, 'Google/Chrome/Application/chrome.exe')), ...P.map(d => path.join(d, 'Microsoft/Edge/Application/msedge.exe')), ...P.map(d => path.join(d, 'Chromium/Application/chrome.exe'))]
    : process.platform === 'darwin' ? ['Google Chrome', 'Microsoft Edge', 'Chromium'].flatMap(n => ['/Applications', path.join(os.homedir(), 'Applications')].map(d => `${d}/${n}.app/Contents/MacOS/${n}`))
      : inPath(['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable'])
  const f = list.find(isF); if (!f) throw new Oops('Drawing a film needs Chrome or Edge, and neither was found. Install one, or set HARIRI_BROWSER to its program file.'); return f
}
export async function openPage(url, { width, height, ready = '!!window.$film && document.documentElement.dataset.ready === "1"' }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-film-')), p = spawn(findBrowser(), ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--mute-audio', '--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars', `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' })
  let s = null, died = null; p.once('error', e => { died = e }); p.once('exit', c => { died ||= Error(`exit code ${c}`) })
  const close = async () => { try { s?.close() } catch {} if (p.exitCode === null) { p.kill(); await new Promise(r => { const t = setTimeout(r, 3000); p.once('exit', () => { clearTimeout(t); r() }) }) } p.unref(); // متصفح ما سمع أمر القفل ما يعلّق الأمر
    for (let i = 0; i < 15; i++) try { fs.rmSync(dir, { recursive: true, force: true }); break } catch { await new Promise(r => setTimeout(r, 200)) } }
  try {
    const f = path.join(dir, 'DevToolsActivePort'); let at = ''; for (let i = 0; i < 200 && !/\n./.test(at); i++) { if (died) throw new Oops(`The browser did not start: ${died.message}`); await new Promise(r => setTimeout(r, 75)); try { at = fs.readFileSync(f, 'utf8').trim() } catch {} } if (!at) throw new Oops('The browser did not start in time')
    const [port, ws] = at.split('\n'); s = new WebSocket(`ws://127.0.0.1:${port}${ws}`); await new Promise((ok, no) => { s.onopen = ok; s.onerror = () => no(new Oops('Could not reach the browser')) })
    let id = 0; const wait = new Map(), errors = [], on = new Map(); s.onclose = () => { for (const w of wait.values()) w.no(new Oops('The browser closed while drawing')); wait.clear() }
    s.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w?.no(Error(d.error.message)) : w?.ok(d.result) } else { if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value ?? a.description).join(' ')); on.get(d.method)?.() } }
    const cmd = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; wait.set(i, { ok, no }); s.send(JSON.stringify({ id: i, method, params, sessionId })) })
    const { targetId } = await cmd('Target.createTarget', { url: 'about:blank' }), { sessionId } = await cmd('Target.attachToTarget', { targetId, flatten: true }), c = (m, q) => cmd(m, q, sessionId)
    await Promise.all([c('Page.enable'), c('Runtime.enable'), c('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }), c('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] }), c('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })])
    const ev = async x => { const r = await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value }
    const up = new Promise(r => on.set('Page.loadEventFired', r)); await c('Page.navigate', { url }); await up; for (let i = 0; !await ev(ready); i++) { if (errors.length || i > 200) throw new Oops(`The film did not start: ${errors[0] || 'no answer from the page'}`); await new Promise(r => setTimeout(r, 25)) }
    return { eval: ev, errors, close, shot: async () => Buffer.from((await c('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64') }
  } catch (e) { await close(); throw e }
}
