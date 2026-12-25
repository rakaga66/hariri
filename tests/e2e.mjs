// المشاريع في متصفح حقيقي: نستخدمها مثل الناس، ونفحص كل صفحة على الجوال وسطح المكتب
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { project, build, load, externs } from '../src/cli/project.js'
import { serve } from '../src/runtime/node.js'
import { sqlite } from '../src/runtime/sqlite.js'
import { launch } from './cdp.mjs'
const [kind = 'chrome', only = ''] = process.argv.slice(2), SHOTS = process.env.SHOTS, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-ex-'))
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true })
const b = await launch(kind), quiet = l => l.filter(x => !/Failed to load resource|ERR_|favicon/.test(x)); let bad = 0, n = 0
// كل صفحة: عنوان واحد، بدون تمرير أفقي، كل حقل له اسم، وكل زر له اسم
const CHECK = () => { const out = [], D = document, vis = e => e.getClientRects().length; const w = D.documentElement.scrollWidth - innerWidth; if (w > 0) out.push('page is wider than the screen by ' + w); if ([...D.querySelectorAll('h1')].filter(vis).length !== 1) out.push('h1 count ' + D.querySelectorAll('h1').length); if (!D.title) out.push('no title'); for (const e of D.querySelectorAll('button,a[href]')) if (vis(e) && !(e.getAttribute('aria-label') || e.textContent).trim()) out.push('unnamed ' + e.outerHTML.slice(0, 80)); for (const e of D.querySelectorAll('input,select,textarea')) if (vis(e) && !e.labels?.length && !e.getAttribute('aria-label')) out.push('unlabelled ' + e.outerHTML.slice(0, 80)); const ids = [...D.querySelectorAll('[id]')].map(e => e.id); if (new Set(ids).size !== ids.length) out.push('repeated id'); if (!D.querySelector('main')) out.push('no main'); return out }
const wait = ms => new Promise(r => setTimeout(r, ms))
async function look(p, name, { skipMain = false } = {}) {
  const at = await p.eval('location.pathname'); for (const [w, h, t] of [[1280, 800, 'wide'], [375, 760, 'phone']]) {
    await p.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }); await wait(120)
    const r = (await p.eval(CHECK)).filter(x => !(skipMain && x === 'no main')); if (r.length) { bad++; console.log(`FAIL ${name} ${at} ${t}: ${r.join('; ')}`) }
    if (SHOTS) { await p.eval(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)})()`); await wait(900); await p.shot(path.join(SHOTS, `${name}-${t}.png`), true) }
  }
  await p.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
}
const FIRST = 'first-password-of-tests', queue = [], app = (dir, run) => { if (!only || dir.includes(only)) queue.push([dir, run]) }
// برامج للاختبار بس، مو من الأمثلة
const OWN = {}, own = (name, src) => { OWN[name] = path.join(tmp, name); fs.mkdirSync(OWN[name]); fs.writeFileSync(path.join(OWN[name], 'main.hariri'), src) }
async function one([dir, run]) {
  n++; const t0 = Date.now(), P = project(OWN[dir] || 'examples/' + dir), o = build(P, { dev: true }), db = sqlite(path.join(tmp, dir + '.db')); let s
  try {
    if (!o.ok) throw Error('does not build'); s = await serve({ local: true, ...load(o, P), meta: o.meta, assets: o.assets, publicDir: P.public, uploadDir: path.join(tmp, dir + '-files'), ext: await externs(o, P.root), db, port: 0, secrets: k => k === 'FIRST_PASSWORD' ? FIRST : undefined, auditKey: 'a-key-for-tests-'.repeat(3), log: e => { bad++; console.log(`FAIL ${dir} on the server: ${e?.stack || e}`) } })
    const pages = [], open = async (u = '/', x) => { const p = await b.page(x); pages.push(p); await p.goto(s.url + u.replace(/^\//, s.url.endsWith('/') ? '' : '/')); return p }
    await run({ open, url: s.url }); for (const p of pages) assert.deepEqual(quiet(p.log), [], 'messages in the console'); console.log(`ok   ${dir} ${Date.now() - t0}ms`)
  } catch (e) { bad++; console.log(`FAIL ${dir}: ${String(e.stack || e).split('\n').slice(0, 9).join('\n     ')}`) } finally { if (s) await s.close(); else db.close?.() }
}

app('01-hello', async ({ open }) => { const p = await open(); await look(p, '01-hello') })

app('02-calculator', async ({ open }) => {
  const p = await open(); for (const k of ['7', 'Multiply', '8']) await p.click(k); await p.click('Equals'); await p.sees('56'); await look(p, '02-calculator')
})

app('03-tasks', async ({ open }) => {
  const p = await open(), q = await open(); assert.equal(await p.eval('document.documentElement.dir'), 'rtl'); await look(p, '03-tasks-empty')
  await p.fill('المهمة', 'أكتب التقرير'); await p.press('Enter'); await p.sees('أكتب التقرير'); await q.sees('أكتب التقرير')
  await p.fill('المهمة', 'أتصل بالمورد'); await p.press('Enter'); await q.sees('أتصل بالمورد'); await look(p, '03-tasks')
})

app('04-landing', async ({ open }) => {
  const p = await open('/', { height: 800 }); assert.equal(await p.eval('document.documentElement.dir'), 'rtl'); await p.sees('40'); await look(p, '04-landing-ar')
  await p.click('English'); await p.sees('Lights off'); assert.equal(await p.eval('document.documentElement.dir + location.pathname'), 'ltr/en'); await p.fill('Name', 'Noura'); await p.fill('Email', 'noura@example.com'); await p.click('Book')
  await p.sees('You are in, Noura'); await p.sees('39 of 40'); await look(p, '04-landing-en')
  const q = await open('/en', { reduced: true }); await q.sees('Lights off'); await q.until(`document.getAnimations().every(a=>a.playState!=='running')`, 1000, 'no motion with reduced motion')
})

app('05-shop', async ({ open }) => {
  const p = await open('/en'); await look(p, '05-shop'); await p.click('Add Dunes to cart'); await p.sees('Cart (1)'); await p.click('Cart (1)'); await p.click('More Dunes'); await p.sees('280'); await look(p, '05-shop-cart')
  await p.goto((await p.eval('location.origin')) + '/en/cart'); await p.sees('Cart (2)'); await p.sees('280') // السلة باقية بعد إعادة الفتح
  await p.fill('Name', 'Sara'); await p.fill('Mobile', '0500000000'); await p.click('Place the order'); await p.sees('We have your order, Sara'); await p.sees('Cart (0)'); await look(p, '05-shop-order')
  const q = await open('/'); await q.sees('نفود'); await look(q, '05-shop-ar')
})

app('06-dashboard', async ({ open }) => {
  const p = await open(); const a = await p.eval(`document.querySelectorAll('table tr').length`); await p.until(`document.querySelectorAll('table tr').length>${a}`, 6000, 'a new reading'); await p.choose('Show', '30'); await look(p, '06-dashboard')
  const d = await open('/', { dark: true }); if (SHOTS) await d.shot(path.join(SHOTS, '06-dashboard-dark.png'), true)
})

app('07-accounts', async ({ open }) => {
  const p = await open('/people'); assert.equal(await p.eval('location.pathname'), '/'); await look(p, '07-accounts-home')
  await p.click('Join'); await p.sees('Create account'); await look(p, '07-accounts-join'); await p.fill('Name', 'Noura'); await p.fill('Email', 'noura@example.com'); await p.fill('Password', 'correct horse'); await p.click('Create account')
  await p.until(`location.pathname==='/profile'`); await p.sees('Close account'); assert.equal(await p.eval(`(document.cookie+JSON.stringify({...localStorage})).includes('sid')`), false)
  await p.fill('About you', 'I like tea'); await p.press('Tab'); await wait(300); await p.goto((await p.eval('location.origin')) + '/profile'); assert.equal(await p.eval(p.field('About you') + '.value'), 'I like tea'); await look(p, '07-accounts-profile')
  await p.click('People'); await p.sees('noura@example.com'); await look(p, '07-accounts-people')
  const q = await open('/join'); await q.fill('Name', 'Badr'); await q.fill('Email', 'badr@example.com'); await q.fill('Password', 'password-b'); await q.click('Create account'); await q.sees('Close account'); assert.equal((await q.text()).includes('People'), false); await p.sees('badr@example.com')
  await p.choose('Role of Badr', 'Admin'); await q.sees('People', 8000)
  await p.click('Sign out'); await p.sees('One account'); await p.goto((await p.eval('location.origin')) + '/profile'); assert.equal(await p.eval('location.pathname'), '/login')
})

app('08-chat', async ({ open }) => {
  const join = async (p, name) => { await p.click('I am new here'); await p.fill('Name', name); await p.fill('Email', name + '@example.com'); await p.fill('Password', 'password-' + name); await p.click('Join'); await p.sees('New room') }
  const p = await open(), q = await open(); await look(p, '08-chat-login'); await join(p, 'Aziz'); await join(q, 'Badr'); await p.click('general'); await q.click('general'); await p.sees('Badr'); await q.sees('Aziz')
  await p.fill('Message', 'salam'); await p.press('Enter'); await q.sees('salam'); await q.fill('Message', 'wa alaykum as-salam'); await q.press('Enter'); await p.sees('wa alaykum'); assert.equal(await p.eval(p.field('Message') + '.value'), ''); await look(p, '08-chat-room')
  await p.click('Delete message: salam'); await q.gone('\nsalam')
})

app('09-library', async ({ open }) => {
  const p = await open(); await p.sees('14 books'); await look(p, '09-library'); await p.fill('Search', 'ibn'); await p.sees('5 books'); await p.click('Staff'); await p.sees('Set up the library'); await p.fill('Name', 'Huda'); await p.fill('Email', 'h@example.com'); await p.fill('Password', 'password-h'); await p.click('Create the first account')
  await p.sees('Loans'); await p.click('Members'); await p.fill('Name', 'Omar'); await p.fill('Mobile', '0500000001'); await p.click('Add member'); await p.sees('0500000001')
  await p.click('Books'); await p.until(`location.pathname==='/'`); await p.click('css:article a'); await p.sees('on the shelf'); const { root } = await p.cmd('DOM.getDocument'), { nodeId } = await p.cmd('DOM.querySelector', { nodeId: root.nodeId, selector: 'input[type=file]' })
  await p.cmd('DOM.setFileInputFiles', { nodeId, files: [path.resolve('site/public/icon-180.png')] }); await p.until(`(()=>{const i=document.querySelector('main img');return i&&i.complete&&i.naturalWidth===180})()`, 6000, 'the uploaded cover')
  await p.choose('Member', 'Omar'); await p.click('Lend for 21 days'); await p.sees('1 of 2 on the shelf'); await look(p, '09-library-book'); await p.click('Loans'); await p.sees('Omar'); await look(p, '09-library-loans')
  await p.eval(`(()=>{const c=URL.createObjectURL;window.$csv=null;URL.createObjectURL=b=>{b.text().then(t=>window.$csv=t);return c.call(URL,b)}})()`); await p.click('Download CSV'); await p.until('window.$csv'); assert.match(await p.eval('window.$csv'), /^book,member,out,due,back\n".+","Omar",\d{4}-/)
})

app('10-teams', async ({ open }) => {
  const join = async (p, name, done) => { await p.click('I am new here'); await p.fill('Name', name); await p.fill('Email', name.toLowerCase() + '@example.com'); await p.fill('Password', 'password-' + name); await p.click('Create account'); await p.sees(done) }
  const p = await open(); await join(p, 'Aziz', 'Your workspaces'); await p.fill('New workspace', 'Alpha'); await p.click('Open workspace'); await p.sees('To do (0)'); for (const t of ['Fix the door', 'Order paint', 'Call the plumber']) { await p.fill('New issue', t); await p.click('Add'); await p.sees(t) }
  await p.click('Move Order paint to Doing'); await p.sees('Doing (1)'); await p.choose('Holder of Order paint', 'Aziz'); await look(p, '10-teams-board'); await p.click('People'); await p.fill('Email', 'badr@example.com'); await p.click('Create invite'); await p.sees('/join/'); await look(p, '10-teams-people')
  const link = (await p.text()).match(/\/join\/\S+/)[0], q = await open(link); await join(q, 'Badr', 'Join the workspace'); await q.click('Accept the invite'); await q.sees('To do (2)'); await q.click('Move Fix the door to Done'); await p.sees('Badr'); await p.click('Back to the board'); await p.sees('Done (1)')
  await p.click('People'); await p.click('Remove Badr'); await q.until(`!document.body.innerText.includes('Fix the door')`, 8000, 'the board is closed for someone removed')
})

app('14-company', async ({ open, url }) => {
  const enter = async (p, mail, pw) => { await p.until(`location.pathname==='/login'`); await p.fill('الإيميل', mail); await p.fill('كلمة السر', pw); await p.click('دخول'); await p.sees('طلباتي') }, hr = await open(); await look(hr, '14-company-login'); await enter(hr, 'people@example.com', FIRST)
  await hr.click('الموظفون'); await hr.fill('الاسم', 'علي'); await hr.fill('الإيميل', 'ali@example.com'); await hr.fill('كلمة سر مؤقتة، 12 حرف أو أكثر', 'short'); await hr.fill('الراتب', '9000'); await hr.click('أضفه'); await hr.sees('12'); assert.ok(!(await hr.text()).includes('ali@example.com'), 'a short password is refused'); await hr.fill('كلمة سر مؤقتة، 12 حرف أو أكثر', 'password-of-ali'); await hr.click('أضفه'); await hr.sees('ali@example.com'); await look(hr, '14-company-people')
  const ali = await open(); await enter(ali, 'ali@example.com', 'password-of-ali'); await ali.sees('أهلًا علي'); const { root } = await ali.cmd('DOM.getDocument'), { nodeId } = await ali.cmd('DOM.querySelector', { nodeId: root.nodeId, selector: 'input[type=file]' })
  await ali.cmd('DOM.setFileInputFiles', { nodeId, files: [path.resolve('site/public/icon-180.png')] }); await wait(500); await ali.fill('عدد الأيام', '3'); await ali.fill('السبب', 'سفر'); await ali.click('أرسل الطلب'); await ali.sees('ينتظر'); await hr.click('مدار'); await hr.sees('تنتظر قرارك (1)'); await look(hr, '14-company-home')
  const at = await hr.eval(`document.querySelector('a[href*="/_f/"]').href`), st = (p, u) => p.eval(`fetch(${JSON.stringify(u)}).then(r=>r.status)`); assert.match(at, /\?/); assert.deepEqual([await st(hr, at), await st(ali, at), (await fetch(at)).status, await st(hr, at.split('?')[0])], [200, 404, 404, 404], 'the paper of a leave opens for whoever may read it')
  await hr.click('اقبل إجازة علي'); await ali.sees('مقبولة'); await hr.click('السجل'); await hr.sees('state'); await look(hr, '14-company-log'); assert.ok(!(await hr.text()).includes('password-of-ali'))
})

for (const lay of [true, false]) {
  const name = lay ? 'closed-with-layout' : 'closed-plain'; own(name, `app "Firm"
  strict
    everyone page /login

store User
  email email unique
  password password
  login by email

seed
  add User {email: "ann@x.co", password: "password-of-ann"}

layout
  header
    if me
      link "PAYROLL" to /pay
      button "Out"
        on click
          logout()
          go /login
    else
      text "Welcome"
  main
    slot

page /login${lay ? '' : ' bare'}
  title "Sign in"
  var email = ""
  var password = ""
  h1 "Sign in"
  form
    field email "Email"
    field password "Password"
    button "Enter" primary
    on submit
      login(email, password)
      go /pay

page /pay needs me
  title "Pay"
  var n = 0
  h1 "FALCON salaries"
  button "Count {n}" -> n += 1
`)
  // الزائر: ملفه ما فيه الصفحات المقفولة، والصفحة اللي ما يوصلها تنرسم وتشتغل بدون ما تكشف شي. وبعد الدخول كل شي يشتغل
  app(name, async ({ open }) => {
    const src = p => p.eval(`document.querySelector('script[src]').src`), js = p => p.eval(`fetch(document.querySelector('script[src]').src).then(r=>r.text())`), all = p => p.eval(`document.documentElement.outerHTML`), hid = lay ? /FALCON/ : /FALCON|PAYROLL/ // اللي في التخطيط يكون في ملف الزائر لو صفحة مفتوحة تستخدمه
    for (const u of ['/pay', '/nope']) { const v = await open(u); await wait(300); assert.ok(!hid.test(await all(v)) && !hid.test(await js(v)), u); assert.equal((await v.text()).includes('Welcome'), lay, u + ': ' + await v.text()); assert.ok((await v.text()).trim().length > 5, 'it says something') }
    const p = await open('/login'), a = await src(p); assert.ok(!hid.test(await js(p))); await p.fill('Email', 'ann@x.co'); await p.fill('Password', 'password-of-ann'); await p.click('Enter'); await p.sees('FALCON salaries'); assert.notEqual(await src(p), a, 'the whole file comes after the sign-in'); await p.click('Count 0'); await p.sees('Count 1'); await p.click('Out'); await p.until(`location.pathname==='/login'`); await p.sees('Sign in')
    const q = await open('/login'); assert.equal(await src(q), a, 'signed out, back to the first file')
  })
}

app('11-planets', async ({ open }) => {
  const p = await open('/en'); await look(p, '11-planets'); assert.equal(await p.eval('[...document.scripts].filter(s=>s.src).length'), 0, 'the first page has no JavaScript'); const [e, j] = await p.eval(`['earth','jupiter'].map(k=>document.querySelector('a[href$="/world/'+k+'"] ._c ._c').getBoundingClientRect().width)`); assert.ok(Math.abs(j / e - 142984 / 12756) < .1, `one scale: ${j / e}`)
  await p.click('css:a[href$="/world/saturn"]'); await p.sees('274'); await look(p, '11-planets-saturn'); await p.eval(`(i=>{i.value='1990-06-15';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))})(document.querySelector('input[type=date]'))`); const age = String(+((Date.now() - new Date(1990, 5, 15)) / 864e5 / 10747).toFixed(1)); await p.sees('years on Saturn'); assert.equal(await p.eval(`document.querySelector('[aria-live] p').textContent`), age, 'the age there')
  await p.click('Next: Uranus'); await p.sees('Tilted so far'); assert.equal(await p.eval('location.pathname'), '/en/world/uranus'); const f = await open('/', { width: 375, height: 812, mobile: true }), row = await f.eval(`[...document.querySelectorAll('main section')[1].querySelectorAll('a')].map(a=>a.querySelector('._c ._c').getBoundingClientRect()).map(q=>q.width>0&&q.left>=0&&q.right<=innerWidth)`); assert.deepEqual(row, Array(8).fill(true), 'on a phone all eight are on the screen'); const d = await open('/world/mars', { dark: true }); await d.sees('المريخ'); assert.equal(await d.eval('document.dir'), 'rtl'); if (SHOTS) await d.shot(path.join(SHOTS, '11-planets-dark.png'), true)
})

app('12-dot', async ({ open }) => {
  const p = await open(); await look(p, '12-dot'); assert.equal(await p.eval('[...document.scripts].filter(s=>s.src).length'), 0, 'a scroll story with no JavaScript')
  const seen = async (part, want) => { await p.eval(`(s=>{const r=s.getBoundingClientRect(),y=r.top+scrollY;scrollTo(0,y+(r.height-innerHeight)*${part})})(document.querySelectorAll('main section')[1])`); const now = () => p.eval(`[...document.querySelectorAll('main section')[1].querySelectorAll('svg g')].map(g=>+getComputedStyle(g).opacity>.9?g.children.length:0).join('')`); let v; for (let i = 0; i < 40; i++) { await wait(150); v = await now(); if (v === want) break } return v }
  const want = ['000000', '010000', '002000', '000300', '000010', '000002'], got = []; for (const [i, w] of want.entries()) got.push(await seen(i / 5, w)); assert.deepEqual(got, want, 'one body, five letters')
  const r = await open('/en', { reduced: true }); assert.equal(await r.eval(`[...document.querySelectorAll('svg g')].filter(g=>getComputedStyle(g).animationName!=='none').length`), 0); await r.sees('Two below: y')
  assert.deepEqual(await r.eval(`JSON.stringify([...document.querySelectorAll('main section')[1].querySelectorAll('article')].map(a=>[...a.querySelectorAll('polygon')].filter(x=>x.getBoundingClientRect().height>0&&x.checkVisibility({opacityProperty:true})).length))`), '[0,1,2,3,1,2]', 'without motion every letter shows its own dots'); assert.equal(await r.eval(`[...document.querySelectorAll('polygon')].filter(x=>x.checkVisibility({opacityProperty:true})).length`), 16, 'and the ruler shows all seven')
})

app('13-pattern', async ({ open }) => {
  const p = await open('/en'); await look(p, '13-pattern'); const m = (type, x, y, o = {}) => p.cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...o }), px = () => p.eval(`(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0,n=new Set();for(let i=0;i<d.length;i+=1604){h=(h*31+d[i]+d[i+1]*3)|0;n.add(d[i]+','+d[i+1]+','+d[i+2])}return[h,n.size]})(document.getElementById('board'))`)
  const [a, k] = await px(); assert.ok(k > 3, 'a drawing in more than three colours'); const r = await p.eval(`(r=>({x:r.x,y:r.y,w:r.width}))(document.getElementById('board').getBoundingClientRect())`), x = r.x + r.w / 2, y = r.y + 200; await m('mousePressed', x, y); await m('mouseMoved', x - 60, y, { buttons: 1 }); await m('mouseMoved', x - 120, y, { buttons: 1 }); await m('mouseReleased', x - 120, y); await wait(500)
  const angle = +(await p.text()).match(/Angle: (\d+)/)[1]; assert.ok(angle < 60 && angle >= 10, `dragging turned it to ${angle}`); assert.notEqual((await px())[0], a, 'the drawing followed'); await p.cmd('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: -240 }); await p.sees('Size: 82')
  await p.eval(`(()=>{const c=URL.createObjectURL;window.$svg=null;URL.createObjectURL=b=>{b.text().then(t=>window.$svg=t);return c.call(URL,b)}})()`); await p.click('Download as SVG'); await p.until('window.$svg'); assert.deepEqual(await p.eval(`(d=>[d.documentElement.localName,d.querySelector('parsererror')===null,d.querySelectorAll('path').length>40])(new DOMParser().parseFromString(window.$svg,'image/svg+xml'))`), ['svg', true, true])
  await p.click('Hexagons'); await p.click('Cobalt'); await wait(400); await p.goto((await p.eval('location.origin')) + '/en'); assert.equal(await p.eval(`[...document.querySelectorAll('input:checked')].map(i=>i.closest('label').textContent.trim()).join()`), 'Hexagons,Cobalt', 'the pattern is still there after a reload')
})

await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()) }))
await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); console.log(`${bad ? 'FAIL' : 'PASS'} ${n} projects in ${b.version}${bad ? ', ' + bad + ' problems' : ''}`); process.exit(bad ? 1 : 0)
