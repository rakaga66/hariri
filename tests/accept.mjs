// اختبار القبول الأول: صفحة + زر + مخزن، في متصفح حقيقي، والبيانات تبقى بعد إعادة التشغيل
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { project, build, load } from '../src/cli/project.js'
import { serve } from '../src/runtime/node.js'
import { sqlite } from '../src/runtime/sqlite.js'
import { launch } from './cdp.mjs'
const F = path.join(os.tmpdir(), `hariri-accept-${process.pid}.db`); for (const x of ['', '-wal', '-shm']) fs.rmSync(F + x, { force: true })
const P = project('tests/fix/accept.hariri'), o = build(P), up = port => serve({ ...load(o, P), meta: o.meta, assets: o.assets, db: sqlite(F), port }); let s = await up(0)
const b = await launch(process.argv[2] || 'chrome'); try {
  const p = await b.page(), q = await b.page(); await p.goto(s.url); await q.goto(s.url); assert.deepEqual(p.log, [])
  await p.eval('window.$mark=document.querySelector("h1");1'); await p.click('Add one'); await p.click('Add one'); await p.sees('Count 2'); await p.sees('Twice 4, OK!'); assert.equal(await p.eval('window.$mark===document.querySelector("h1")'), true, 'hydration keeps server nodes')
  await p.fill('Note', 'مرحبا <b>عالم</b>'); await p.click('Save'); await p.sees('مرحبا <b>عالم</b>'); assert.equal(await p.eval(p.field('Note') + '.value'), '')
  await q.sees('مرحبا <b>عالم</b>'); assert.equal(await q.eval('document.querySelectorAll("main b").length'), 0)
  await p.fill('Note', 'second'); await p.press('Enter'); await q.sees('second'); assert.deepEqual(await q.eval('[...document.querySelectorAll("._r p")].map(n=>n.textContent)'), ['second', 'مرحبا <b>عالم</b>'])
  const port = s.port; await s.close(); s = await up(port); await p.goto(s.url); await p.sees('second'); await p.click('Remove second'); await p.gone('second'); await q.gone('second', 8000)
  assert.deepEqual(p.log.filter(x => !/ERR_|Failed to load/.test(x)), [])
  { // دالة تنعطى لعرض: تشتغل من الزر، وخطأها يطلع للزائر
    const P2 = project('tests/fix/handed.hariri'), o2 = build(P2), app = load(o2, P2), s2 = await serve({ ...app, meta: o2.meta, assets: o2.assets, db: sqlite(':memory:'), port: 0 }), w = await b.page(); await w.goto(s2.url); await w.sees('Rows 3')
    await w.click('Drop one'); await w.gone('Drop one'); await w.sees('Rows 2'); await w.click('More two'); await w.sees('two!'); await w.sees('Rows 3'); await w.click('Drop two!'); await w.gone('two!'); await w.click('Drop three'); await w.sees('not this one'); await w.sees('Drop three'); await w.click('From JS'); await w.sees('The server says 3'); await w.sees('Drop js')
    // else go: من العنوان مباشرة، ومن رابط، ولما ينحذف العنصر والصفحة مفتوحة
    const r = await fetch(s2.url + '/p/nope', { redirect: 'manual' }); assert.deepEqual([r.status, r.headers.get('location')], [302, '/all']); await w.goto(s2.url + '/p/nope'); await w.sees('Open two'); assert.equal(await w.eval('location.pathname'), '/all'); await w.click('Nowhere'); await w.sees('Open two'); assert.equal(await w.eval('location.pathname'), '/all')
    await w.click('Open two'); await w.sees('Item two'); await w.click('Erase'); await w.sees('Nowhere'); await w.gone('Open two'); assert.equal(await w.eval('location.pathname'), '/all'); assert.deepEqual(w.log.filter(x => !/ERR_|Failed to load/.test(x)), []); await s2.close()
  }
  { // عناوين عربية: من العنوان، ومن رابط، ومن تحويل، ورجوع المتصفح، والرابط الحالي معلّم
    const P3 = project('tests/fix/address.hariri'), o3 = build(P3), s3 = await serve({ ...load(o3, P3), meta: o3.meta, assets: o3.assets, db: sqlite(':memory:'), port: 0 }), w = await b.page(), at = () => w.eval('decodeURIComponent(location.pathname)'), cur = () => w.eval('[...document.querySelectorAll("nav [aria-current]")].map(n=>n.textContent).join()'); assert.ok(o3.ok, JSON.stringify(o3.diags))
    await w.goto(s3.url + '/' + encodeURIComponent('أماكن') + '/' + encodeURIComponent('الرياض')); await w.sees('City الرياض'); assert.equal(await cur(), 'Riyadh'); await w.eval('window.$same=1'); await w.click('Count'); await w.sees('n 1'); await w.click('Places'); await w.sees('to 50%'); assert.equal(await cur(), 'Places')
    for (const c of ['a b', '50%', 'x/y', 'الرياض']) { await w.click('to ' + c); await w.sees('City ' + c); assert.equal(await at(), '/أماكن/' + c); await w.eval('history.back()'); await w.sees('to 50%') } assert.equal(await w.eval('window.$same'), 1, 'no full page load')
    await w.click('Home'); await w.sees('Start'); await w.click('Go'); await w.sees('City جدة'); await w.goto(s3.url + '/' + encodeURIComponent('خاص')); await w.sees('City زائر'); assert.equal(await at(), '/أماكن/زائر')
    for (const x of ['%2Fexample.com', '%5Cexample.com', '%09%2Fexample.com']) { await w.goto(s3.url + '/sent/' + x); assert.equal(await w.eval('location.origin'), s3.url.replace(/\/$/, ''), x) } assert.deepEqual(w.log.filter(x => !/ERR_|Failed to load/.test(x)), []); await s3.close()
  }
  { // الاتصال الحي ما يفتح إلا بعد ما تنطلب الصفحة، والصفحة تتأخر 900ms: الصفحة الجديدة لازم توصلها تغييرات غيرها
    const P4 = project('tests/fix/early.hariri'), o4 = build(P4), s4 = await serve({ ...load(o4, P4), meta: o4.meta, assets: o4.assets, db: sqlite(':memory:'), port: 0 }), w = await b.page(), v = await b.page(); assert.ok(o4.ok, JSON.stringify(o4.diags))
    await w.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `{const F=window.fetch,ES=window.EventSource,wait=t=>new Promise(r=>setTimeout(r,t));window.fetch=async(u,o)=>{const r=await F(u,o);if(String(u).includes('/_h/page')){window.$asked=u;await wait(900)}return r};window.EventSource=class{constructor(u){this.h=[];const go=()=>{if(!window.$asked)return setTimeout(go,20);const e=this.e=new ES(u);e.onmessage=m=>this.onmessage?.(m);e.onerror=m=>this.onerror?.(m);for(const[k,f]of this.h)e.addEventListener(k,f)};go()}addEventListener(k,f){this.h.push([k,f])}close(){this.e?.close()}}}` })
    await w.goto(s4.url); await w.click('List'); await w.sees('All'); assert.match(await w.eval('window.$asked'), /[?&]c=&/, 'the page was asked for before the connection'); await v.goto(s4.url + '/list'); await v.click('Add'); await v.sees('fresh'); await w.sees('fresh', 3000)
    // رجعة لنفس الصفحة بعد ما انلغت متابعتها: الإلغاء المتأخر ما يلغي المتابعة الجديدة
    await w.click('Home'); await w.sees('1 notes'); await new Promise(r => setTimeout(r, 4300)); await w.click('List'); await w.sees('All 1'); await w.click('Add'); await w.sees('All 2', 3000); await v.click('Add'); await w.sees('All 3', 3000)
    // والإلغاء ينرسل والصفحة في الطريق
    await w.click('Home'); await w.sees('3 notes'); await new Promise(r => setTimeout(r, 4300)); await w.click('List'); await new Promise(r => setTimeout(r, 400)); await w.click('Ping'); await w.sees('All 3'); await v.click('Add'); await w.sees('All 4', 3000)
    assert.deepEqual(w.log.filter(x => !/ERR_|Failed to load/.test(x)), []); await s4.close()
  }
  console.log('PASS accept on', b.version)
} finally { await b.close(); await s.close(); for (const x of ['', '-wal', '-shm']) fs.rmSync(F + x, { force: true }) }
