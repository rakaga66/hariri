// مضيف المتصفح: شبكة، تنقل، اتصال حي
import { $Fail } from './core.js'
export function $host() {
  const D = document, d = JSON.parse(D.getElementById('_d').textContent), W = window, html = D.documentElement
  let conn = '', es = null, late = null, queue = null, gone = [], cuts = 0, pre = null, back = null
  const post = async (u, b) => {
    // اللي رجعنا نتابعه ما ينلغى. وcuts يعدّ مرات الإلغاء: صفحة انطلبت قبل إلغاء ووصلت بعده ممكن متابعتها انلغت معه
    gone = gone.filter(k => !$L.has(k)); if (gone.length) { b.un = gone; gone = []; cuts++ } if (conn) b.c = conn; let r, j
    try { r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hariri': '1' }, body: JSON.stringify(b) }) } catch { throw new $Fail(E.lang === 'ar' ? 'ما فيه اتصال' : 'No connection') }
    try { j = await r.json() } catch { throw new $Fail('HTTP ' + r.status) } if (j.e) throw new $Fail(j.e, { code: j.c, field: j.f }); return j
  }
  const E = {
    ...d, doc: D, root: D.getElementById('app'), anim: !matchMedia('(prefers-reduced-motion:reduce)').matches, cells: new Map(), keep: null,
    dark: html.dataset.mode ? html.dataset.mode === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches,
    ask(e) { if (!queue) { queue = []; queueMicrotask(async () => { const q = queue; queue = null; try { const r = await post('/_h/q', { l: D.documentElement.lang, q: q.map(x => [x.e.id, x.e.a]) }); q.forEach((x, i) => r.q[i].e ? x.no(new $Fail(r.q[i].e)) : x.ok(r.q[i])) } catch (x) { q.forEach(y => y.no(x)) } }) } return new Promise((ok, no) => queue.push({ e, ok, no })) },
    // e: سؤال جوابه جاي مع الصفحة. لو الصفحة انطلبت قبل ما يجهز الاتصال الحي، الخادم ما يدري إننا نتابعه، فنقول له
    fresh(e) { if (es) { if (!e || !conn || E.at === conn) return; if (!late) { late = []; queueMicrotask(async () => { const q = late; late = null; try { $apply(await post('/_h/sub', { l: html.lang, q: q.map(e => [e.id, e.a, e.h]) })) } catch {} }) } return void late.push(e) } if (!W.EventSource) return; es = new EventSource('/_h/live?l=' + html.lang); es.addEventListener('hi', async m => { conn = m.data; const q = [...$L.values()]; if (q.length || $me.n.v) try { const r = await post('/_h/sub', { l: html.lang, q: q.map(e => [e.id, e.a, e.h]) }); $apply(r) } catch {} }); es.onmessage = m => $apply(JSON.parse(m.data)); es.onerror = () => { conn = '' } },
    send: m => post('/_h/do', { l: html.lang, ...m }), unsub(e) { gone.push(e.k) }, later: f => setTimeout(f, 4000), reset() { if (es) { es.close(); es = null; conn = '' } if ($me.n.v || $L.size) E.fresh() },
    async up(f) { const r = await fetch('/_h/up', { method: 'POST', headers: { 'x-hariri': '1', 'x-name': encodeURIComponent(f.name), 'content-type': f.type || 'application/octet-stream' }, body: f }), j = await r.json(); if (j.e) throw new $Fail(j.e); return j },
    prime(u) { const n = pre && pre.u === u ? pre.n : cuts, sure = r => n === cuts ? r : { ...r, c: '' }; if (pre && pre.u === u && Date.now() - pre.t < 5000) { const p = pre.p; pre = null; return p.then(sure) } return fetch('/_h/page?c=' + conn + '&p=' + encodeURIComponent(u)).then(r => r.json()).then(sure).catch(() => { E.leave(u); return new Promise(() => {}) }) },
    leave(u) { location.href = $based(u) }, moved(u, push, l) { if (push) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u) } html.lang = l; html.dir = l === 'ar' || l === 'he' || l === 'fa' || l === 'ur' ? 'rtl' : 'ltr' },
    arrived(q, push) { const h = /#(.+)$/.exec(q); if (h) { const n = D.getElementById(decodeURIComponent(h[1])); if (n) return n.scrollIntoView() } if (back !== null) { scrollTo(0, back); back = null } else if (push) { scrollTo(0, 0); const m = D.querySelector('main') || E.root; if (!D.activeElement || D.activeElement === D.body || !D.activeElement.isConnected || D.activeElement.closest('a')) { m.tabIndex = -1; m.focus({ preventScroll: true }) } } },
    head(k, v) { if (k === 'title') D.title = v; else { let m = D.querySelector(`meta[name=${k}]`); if (!m) { m = D.createElement('meta'); m.name = k; D.head.appendChild(m) } m.content = v } },
    setDark(v) { html.dataset.mode = v ? 'dark' : 'light'; D.cookie = `mode=${v ? 'dark' : 'light'};path=/;max-age=31536000;samesite=lax` },
    watchSize(n, f) { const m = new MutationObserver(f); m.observe(n, { childList: true, subtree: true, characterData: true }); return () => m.disconnect() },
    disk: { get(k) { try { return localStorage.getItem('hariri:' + k) } catch { return null } }, set(k, v) { try { if (localStorage.getItem('hariri:' + k) !== v) localStorage.setItem('hariri:' + k, v) } catch {} }, on(k, f) { addEventListener('storage', e => { if (e.key === 'hariri:' + k) f(e.newValue) }) } },
    copy: t => navigator.clipboard.writeText(t), download(n, t) { const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([t])); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) },
    scroll: id => D.getElementById(id)?.scrollIntoView({ behavior: E.anim ? 'smooth' : 'auto' }), focus: id => D.getElementById(id)?.focus(), confirm: t => W.confirm(t), reload: () => location.reload()
  }
  // موقع ثابت: ما فيه خادم نسأله، فالروابط والرجوع للمتصفح نفسه
  if (d.base != null) { E.prime = u => { E.leave(u); return new Promise(() => {}) }; return E }
  const link = e => { const a = e.target.closest && e.target.closest('a[href]'); return a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && !a.pathname.startsWith('/_h/') ? a : null }
  D.addEventListener('pointerdown', e => { const a = link(e); if (a && !e.button && a.pathname !== location.pathname) { const u = a.pathname + a.search; pre = { u: u + a.hash, t: Date.now(), n: cuts, p: fetch('/_h/page?c=' + conn + '&p=' + encodeURIComponent(u)).then(r => r.json()) }; pre.p.catch(() => { pre = null }) } })
  D.addEventListener('click', e => { if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; const a = link(e); if (!a) return; if (a.pathname === location.pathname && a.hash) return; e.preventDefault(); $nav(a.pathname + a.search + a.hash, 1).catch($oops) })
  addEventListener('popstate', e => { back = e.state?.y ?? 0; $nav(location.pathname + location.search + location.hash, 0).catch($oops) })
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  return E
}
export function $boot(app) { let y = 0; if (E.dev) try { const k = JSON.parse(sessionStorage.getItem('hariri-keep')); sessionStorage.removeItem('hariri-keep'); if (k && k.p === location.pathname) { E.keep = k.c; y = k.y } } catch {} const a = $start(app); $boot.app = a; a.boot(E.root.firstChild !== null); if (E.dev) window.$hariri = a; E.keep = null; if (y) scrollTo(0, y); document.documentElement.dataset.ready = '1' }
