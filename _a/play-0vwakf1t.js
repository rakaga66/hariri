// محرر الـ Playground ونافذة المعاينة. المنطق والواجهة نفسها مكتوبة بحريري في play.hariri
import { $hl } from './hl-0vb8pjt4.js' // نفس تلوين صفحات التوثيق، يولّده tools/site.mjs

// ─── العامل ───
const near = f => new URL('../play/' + f, import.meta.url).href // الموقع ممكن يكون داخل مجلد
let W = null, seq = 0
function start() {
  const w = W = new Worker(near('worker.js')), wait = w.wait = new Map(); let here, gone
  w.up = new Promise((ok, no) => { here = ok; gone = no }); w.up.catch(() => {})
  w.stop = (m, lost) => { if (W === w) W = null; w.terminate(); const e = Object.assign(new Error(m), { lost }); gone(e); for (const q of wait.values()) { clearTimeout(q.t); q.no(e) } wait.clear() }
  w.onmessage = e => { if (e.data.up) return here(); const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); clearTimeout(q.t); e.data.error ? q.no(new Error(e.data.error)) : q.ok(e.data.value) }
  w.onerror = e => w.stop(e.message || 'The compiler did not load', true); return w
}
// نزول المترجم على حسب نت الزائر، فما له مهلة، ولو انقطع نعيده مرتين. المهلة للترجمة نفسها، وطويلة لأن الجهاز المشغول يبطّئها عشر مرات
async function ask(job, x, left = 2) {
  const w = W || start()
  try {
    await w.up; const id = ++seq
    return await new Promise((ok, no) => { w.wait.set(id, { ok, no, t: setTimeout(() => w.stop('The compiler took more than 40 seconds and was restarted'), 40000) }); w.postMessage({ id, job, entry: 'main.hariri', ...x }) })
  } catch (e) { if (!e.lost || !left) { console.error(e); throw e } await new Promise(r => setTimeout(r, 700)); return ask(job, x, left - 1) }
}
const files = code => ({ 'main.hariri': code })
export async function compile(code, lang) {
  const r = await ask('build', { files: files(code), lang }), s = r.size || { js: 0, css: 0, jsz: 0, cssz: 0 }
  return { ok: !!r.ok, ms: Math.round((r.ms || 0) * 10) / 10, problems: (r.problems || []).map(p => ({ line: p.line, col: p.col, at: p.s, till: p.e, bad: p.sev !== 'warn', words: p.text, fix: p.fix, code: p.code })).concat(r.crash ? [{ line: 1, col: 1, at: 0, till: 1, bad: true, words: r.crash.split('\n')[0], fix: '', code: 'BUG' }] : []), sides: r.sides || [], js: s.js, css: s.css, jsz: s.jsz, cssz: s.cssz, page_code: r.code?.client || '', server_code: r.code?.server || '', style_code: r.code?.css || '', raw: r.ok ? { css: r.css, client: r.client, server: r.server, meta: r.meta } : null }
}
export const tree = code => ask('ast', { files: files(code) })
export const tidy = code => ask('format', { files: files(code) })

// ─── المحرر ───
const CSS = `
.hj{--ed-bg:var(--c-paper);--ed-ink:var(--c-ink);--ed-dim:var(--c-muted);--ed-line:var(--c-line);--ed-pop:var(--c-paper);--ed-sel:color-mix(in srgb,var(--c-brand) 22%,transparent);--ed-key:var(--c-brand);--ed-str:var(--c-warn);--ed-num:var(--ed-str);--ed-bad:var(--c-bad);--ed-amber:var(--c-amber);--ed-green:var(--c-brand);display:flex;height:100%;min-height:0;font:400 .875rem/1.6 var(--f-mono);background:var(--ed-bg);color:var(--ed-ink);position:relative;overflow:hidden;tab-size:2}
.hj-g{flex:none;overflow:hidden;padding:.75rem 0;text-align:end;user-select:none;color:var(--ed-dim)}
.hj-g div{padding-inline:.6rem .6rem;border-inline-end:3px solid transparent;font-variant-numeric:tabular-nums}
.hj-g .browser{border-color:var(--ed-amber)}.hj-g .server{border-color:var(--ed-green)}.hj-g .both{border-image:linear-gradient(var(--ed-amber) 50%,var(--ed-green) 50%) 1}
.hj-g .bad{color:var(--ed-bad);font-weight:500}
.hj-w{flex:1;position:relative;min-width:0}
.hj-w pre,.hj-w textarea{position:absolute;inset:0;margin:0;padding:.75rem .75rem 3rem;border:0;font:inherit;letter-spacing:0;white-space:pre;tab-size:2;text-align:start;overflow:auto;background:none;border-radius:0}
.hj-w pre{overflow:hidden;pointer-events:none;color:inherit}
.hj-w pre i{font-style:normal}.hj-w pre ._hc{color:var(--ed-dim)}.hj-w pre ._hs{color:var(--ed-str)}.hj-w pre ._hn{color:var(--ed-num)}.hj-w pre ._hk{color:var(--ed-key);font-weight:500}
.hj-w textarea{color:transparent;caret-color:var(--ed-ink);resize:none;outline:0}
.hj-w textarea::selection{background:var(--ed-sel)}
.hj:focus-within{box-shadow:inset 0 0 0 2px var(--ed-key)}
.hj-m{position:absolute;height:3px;pointer-events:none;background:repeating-linear-gradient(90deg,var(--ed-bad) 0 3px,transparent 3px 5px)}.hj-m.warn{background:repeating-linear-gradient(90deg,var(--ed-amber) 0 3px,transparent 3px 5px)}
.hj-l{position:absolute;z-index:5;margin:0;padding:.25rem;list-style:none;min-width:14rem;max-width:min(26rem,90%);max-height:13rem;overflow:auto;background:var(--ed-pop);border:1px solid var(--ed-line);border-radius:6px;font-size:.8125rem}
.hj-l li{display:flex;gap:1rem;justify-content:space-between;padding:.15rem .5rem;border-radius:4px;cursor:pointer;white-space:nowrap}.hj-l li span{color:var(--ed-dim);overflow:hidden;text-overflow:ellipsis}.hj-l li[aria-selected=true]{background:var(--ed-sel)}`
const OPENS = /^\s*(app|theme|store|shape|kind|page|view|layout|motion|test|every|seed|together|background|form|row|column|grid|card|box|center|stack|section|header|footer|main|nav|aside|article|list|table|tr|item|svg|g|if|else|for|while|match|try|catch|as|on|fn|trusted|server|look|تطبيق|هوية|مخزن|صفحة|مكون|إذا|وإلا|لكل|طالما|نموذج|صف|عمود|شبكة|بطاقة|قسم|عند|اختبار|دالة|موثوقة)(?=\s|$)(?!.*(->|=>|\s=\s).*\S)|(->|=>)\s*$/
let live = null
export function editor(el, code, problems, sides, label, hint, lang) {
  if (!document.getElementById('hj-css')) { const s = new CSSStyleSheet(); s.replaceSync(CSS); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s] }
  const mk = (t, c, p) => { const n = document.createElement(t); if (c) n.className = c; p && p.append(n); return n }
  el.dir = 'ltr'; el.style.height = '100%'; const box = mk('div', 'hj', el), gut = mk('div', 'hj-g', box), wrap = mk('div', 'hj-w', box), pre = mk('pre', '', wrap), marks = mk('div', '', wrap), ta = mk('textarea', '', wrap), pop = mk('ul', 'hj-l', wrap); el.style.minHeight = 0
  gut.setAttribute('aria-hidden', 'true'); pre.setAttribute('aria-hidden', 'true'); pop.hidden = true; pop.setAttribute('role', 'listbox'); pop.id = 'hj-list'; ta.spellcheck = false; ta.autocapitalize = 'off'; ta.setAttribute('autocomplete', 'off'); ta.setAttribute('autocorrect', 'off'); ta.wrap = 'off'; ta.setAttribute('aria-controls', 'hj-list'); ta.setAttribute('aria-autocomplete', 'list')
  let items = [], sel = 0, from = 0, turn = 0, timer = 0, escaped = false
  const lineH = () => parseFloat(getComputedStyle(ta).lineHeight), off = i => { const w = document.createTreeWalker(pre, 4); let n, a = i; while ((n = w.nextNode())) { if (a <= n.length) return [n, a]; a -= n.length } return [pre, pre.childNodes.length] }
  const rects = (a, b) => { const r = document.createRange(); r.setStart(...off(a)); r.setEnd(...off(Math.max(a, b))); return [...r.getClientRects()] }
  const paint = () => { const v = ta.value; box.dir = /^\s*(?:--[^\n]*\s+)*[\u0600-\u06ff]/.test(v) ? 'rtl' : 'ltr'; pre.innerHTML = $hl(v, 'hariri') + '\n'; scroll() }
  const scroll = () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; note() }
  const side = () => { const n = ta.value.split('\n').length, S = sides(), bad = new Set(problems().filter(p => p.bad).map(p => p.line)); let h = ''; for (let i = 0; i < n; i++) h += `<div class="${S[i] || ''}${bad.has(i + 1) ? ' bad' : ''}">${i + 1}</div>`; gut.innerHTML = h + '<div style="height:3rem"></div>'; gut.scrollTop = ta.scrollTop }
  const note = () => { marks.textContent = ''; const o = wrap.getBoundingClientRect(); for (const p of problems().slice(0, 30)) { if (p.at > ta.value.length) continue; const a = p.at, nl = ta.value.indexOf('\n', a), b = Math.min(p.till, nl < 0 ? ta.value.length : Math.max(nl, a + 1)); for (const r of rects(a, b).slice(0, 4)) { const m = mk('div', 'hj-m' + (p.bad ? '' : ' warn'), marks); m.style.cssText = `left:${r.left - o.left}px;top:${r.bottom - o.top - 2}px;width:${Math.max(6, r.width)}px` } } }
  const put = (t, a = ta.selectionStart, b = ta.selectionEnd) => { ta.setSelectionRange(a, b); if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, a, b, 'end'); ta.dispatchEvent(new Event('input')) } }
  const shut = () => { pop.hidden = true; items = []; ta.removeAttribute('aria-activedescendant') }
  const list = () => { if (!items.length) return shut(); pop.innerHTML = ''; items.forEach((x, i) => { const l = mk('li', '', pop); l.id = 'hj-o' + i; l.setAttribute('role', 'option'); l.setAttribute('aria-selected', i === sel); l.append(x.label); const d = mk('span', '', l); d.textContent = (x.detail || '').slice(0, 60); l.onmousedown = e => { e.preventDefault(); sel = i; take() } }); pop.hidden = false; ta.setAttribute('aria-activedescendant', 'hj-o' + sel); const q = rects(from, from)[0], o = wrap.getBoundingClientRect(); if (q) { const y = q.bottom - o.top + 4, h = pop.offsetHeight; pop.style.left = Math.max(4, Math.min(q.left - o.left, o.width - pop.offsetWidth - 8)) + 'px'; pop.style.top = (y + h > o.height && q.top - o.top > h ? q.top - o.top - h - 4 : y) + 'px' } pop.children[sel].scrollIntoView({ block: 'nearest' }) }
  const take = () => { const x = items[sel]; shut(); if (x) put((x.insertText || x.label).replace(/\$\{\d+:([^}]*)\}|\$\d+/g, '$1'), from, ta.selectionStart) }
  const suggest = async force => { const at = ta.selectionStart, v = ta.value, m = /[\p{L}_][\p{L}\p{N}_]*$/u.exec(v.slice(0, at)); from = m ? at - m[0].length : at; if (!force && (!m || m[0].length < 2)) return shut(); const n = ++turn; let r; try { r = await ask('complete', { files: files(v), lang: lang(), at }) } catch { return } if (n !== turn || ta.value !== v || ta.selectionStart !== at || document.activeElement !== ta) return; const w = (m ? m[0] : '').toLowerCase(); items = r.filter(x => x.label.toLowerCase().startsWith(w) && x.label !== (m && m[0])).slice(0, 40); sel = 0; list() }
  ta.addEventListener('input', () => { code.set(ta.value); paint(); side(); clearTimeout(timer); timer = setTimeout(() => suggest(false), 90) })
  ta.addEventListener('scroll', () => { scroll(); shut() }); ta.addEventListener('blur', shut); ta.addEventListener('click', shut)
  ta.addEventListener('keydown', e => {
    if (e.isComposing) return
    if (!pop.hidden) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; return list() } if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return take() } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return shut() } }
    if (e.key === ' ' && e.ctrlKey) { e.preventDefault(); return suggest(true) } if (e.key === 'Escape') { escaped = true; return }
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, ls = v.lastIndexOf('\n', a - 1) + 1
    if (e.key === 'Tab' && !escaped && !e.altKey && !e.ctrlKey) { e.preventDefault(); if (a === b && !e.shiftKey) return put('  '); const le = v.indexOf('\n', Math.max(a, b - 1)), end = le < 0 ? v.length : le, t = v.slice(ls, end), n = t.split('\n').map(l => e.shiftKey ? l.replace(/^ {1,2}/, '') : l && '  ' + l).join('\n'); if (n !== t) { put(n, ls, end); a === b ? ta.setSelectionRange(Math.max(ls, a - (t.length - n.length)), Math.max(ls, a - (t.length - n.length))) : ta.setSelectionRange(ls, ls + n.length) } return }
    if (e.key !== 'Shift') escaped = false
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const l = v.slice(ls, a), w = /^ */.exec(l)[0]; put('\n' + w + (OPENS.test(l) ? '  ' : '')) }
    if (e.key === 'Backspace' && a === b && a > ls && /^ +$/.test(v.slice(ls, a))) { e.preventDefault(); const k = (a - ls) % 2 || 2; ta.setSelectionRange(a - k, a); document.execCommand('delete') }
  })
  const o = new ResizeObserver(() => scroll()); o.observe(wrap); document.fonts?.ready.then(() => { paint(); side() })
  el.watch(() => { const c = code(); if (c !== ta.value) { ta.value = c; shut(); paint(); side() } })
  el.watch(() => { sides(); problems(); ta.setAttribute('aria-label', label()); ta.title = hint(); side(); note() })
  live = { jump(i) { ta.focus(); ta.setSelectionRange(i, i); const n = ta.value.slice(0, i).split('\n').length; ta.scrollTop = Math.max(0, (n - 4) * lineH()); ta.scrollLeft = 0 } }; return () => { o.disconnect(); live = null }
}
export function jump(at) { live?.jump(at) }

// ─── المعاينة: كل تشغيل في iframe جديد معزول ───
let frame = null, last = null, fenced = 0; const host = { el: null, label: null, queued: null }
// الإطار ما يفتح إلا صفحة المعاينة نفسها، حتى لو حاول البرنامج ينقله لعنوان ثاني
function fence() { if (fenced) return; fenced = 1; const m = document.createElement('meta'); m.httpEquiv = 'Content-Security-Policy'; m.content = `frame-src ${near('frame.html')}`; document.head.append(m) }
export function preview(el, name, on) {
  el.dataset.box = 'preview'; const s = el.style; s.position = 'relative'; s.height = '100%'; s.minHeight = 0
  const hear = e => { const d = e.data; if (!d || d.hariri !== 1) return; const f = [...el.children].find(x => x.contentWindow === e.source); if (!f) return; if (d.type === 'hello') { if (f.$run) f.contentWindow.postMessage({ hariri: 1, type: 'run', ...f.$run }, '*'); return } if (d.type === 'ready' || d.type === 'error') { if (f !== frame) return; for (const x of [...el.children]) if (x !== f) x.remove(); f.style.visibility = 'visible' } if (f !== frame) return; const asked = navigator.userActivation?.isActive // بعد ضغطة من الشخص بس: برنامج جاي من رابط ما ينسخ ولا ينزّل ملف من نفسه
    if (d.type === 'copy' && asked) navigator.clipboard?.writeText(d.text); if (d.type === 'download' && asked) give(d.name, new Blob([d.text])); if (d.type === 'reload') return open(last); on(d.type, d.text || '', d.type === 'data' ? d.tables : d.stack || '') }
  addEventListener('message', hear); host.el = el; host.label = name; const q = host.queued || last; host.queued = null; if (q) open(q); return () => { removeEventListener('message', hear); host.el = frame = null }
}
export function run(raw, path, mode) { if (raw) open({ ...raw, path, mode }) }
function open(m) {
  const el = host.el; if (!el) { host.queued = m; return } fence(); last = m; const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals'); f.title = host.label(); f.src = near('frame.html'); f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff;visibility:' + (el.children.length ? 'hidden' : 'visible'); f.$run = m; while (el.children.length > 1) el.lastChild.remove(); el.append(f); frame = f
  let n = 0; f.onload = () => { if (++n > 1) { f.remove(); if (frame === f) frame = null } } // إطار راح لعنوان ثاني؟ ينشال
}
export function send(type, path) { frame?.contentWindow?.postMessage({ hariri: 1, type, path }, '*') }
export function halt() { if (!host.el) return; host.el.textContent = ''; frame = last = null }

let book = null
export async function sample(id) { book ||= (await fetch(near('examples.json'))).json(); const v = (await book)[id] ?? ''; return typeof v === 'string' ? v : v[document.documentElement.lang] ?? v.en }
let calls = 0
export async function calm(ms) { const n = ++calls; await new Promise(r => setTimeout(r, ms)); return n === calls }
export const rows = t => Object.entries(t || {}).map(([name, x]) => { const c = [...new Set(x.rows.flatMap(r => Object.keys(r)))]; return { name, count: x.count, columns: c, rows: x.rows.map(r => c.map(k => r[k] == null ? '' : typeof r[k] === 'object' ? JSON.stringify(r[k]) : typeof r[k] === 'number' && r[k] > 1e12 ? new Date(r[k]).toISOString().slice(0, 16).replace('T', ' ') : String(r[k]).slice(0, 60))) } })

// ─── رابط ومجلد ───
const flow = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer()), b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
export async function share(code) { const u = location.origin + location.pathname + '#code=' + b64(await flow(new TextEncoder().encode(code), new CompressionStream('deflate-raw'))); history.replaceState(null, '', u); await navigator.clipboard?.writeText(u).catch(() => {}); return u }
export async function shared() { const m = /^#code=([\w-]+)/.exec(location.hash); if (!m) return null; try { const t = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), u = await flow(Uint8Array.from(t, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')); return u.length < 3e5 ? new TextDecoder().decode(u) : null } catch { return null } }
export const wanted = () => new URLSearchParams(location.search).get('example')
let T = null; const crc = b => { if (!T) T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 }); let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 }
export function zip(list) {
  const e = new TextEncoder(), out = [], dir = []; let at = 0; for (const [n, t] of list) { const nb = e.encode(n), b = typeof t === 'string' ? e.encode(t) : t, h = new DataView(new ArrayBuffer(30)), c = crc(b); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, nb.length, true); const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, b.length, true); d.setUint32(24, b.length, true); d.setUint16(28, nb.length, true); d.setUint32(42, at, true); out.push(h.buffer, nb, b); dir.push(d.buffer, nb); at += 30 + nb.length + b.length }
  const size = dir.reduce((a, x) => a + x.byteLength, 0), z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, true); z.setUint16(8, list.length, true); z.setUint16(10, list.length, true); z.setUint32(12, size, true); z.setUint32(16, at, true); return new Blob([...out, ...dir, z.buffer], { type: 'application/zip' })
}
function give(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/[\\/:*?"<>|]/g, '_'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
export function save(code, readme) { give('my-app.zip', zip([['my-app/main.hariri', code], ['my-app/hariri.json', '{\n  "name": "my-app",\n  "version": "0.1.0"\n}\n'], ['my-app/README.md', readme]])) }
