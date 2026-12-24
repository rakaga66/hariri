// hariri read: نصنع مقطع نعرف كل أرقامه، ونقراه، ونقارن اللي انقاس بالحقيقة
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'hariri-read-')); let n = 0; const rgbOf = h => [1, 3, 5].reduce((s, i) => s + parseInt(h.slice(i, i + 2), 16), 0) / 3, ok = (c, m) => { assert.ok(c, m); n++ }, near = (a, b, d, m) => ok(Math.abs(a - b) <= d, `${m}: ${a}, and it should be ${b} (${d} apart at most)`)
if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) { console.log('SKIP  ffmpeg is not here'); process.exit(0) }
const H = (cwd, ...a) => new Promise(r => { const p = spawn(process.execPath, [path.join(ROOT, 'bin/hariri.js'), ...a], { cwd, env: { ...process.env, NO_COLOR: '1' } }); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => r({ code, out })) })
try {
  const src = path.join(T, 'src'); fs.mkdirSync(path.join(src, 'sound'), { recursive: true })
  // ثلاث ضربات معروفة: 0.5 ثانية، و2 ثانية، و4 ثواني
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='0.5*sin(2*PI*440*t)*(between(t,.5,.7)+between(t,2,2.2)+between(t,4,4.2))':s=48000:d=6", path.join(src, 'sound/hits.wav')])
  fs.writeFileSync(path.join(src, 'main.hariri'), `app "Known"

theme
  brand #e01b24
  paper #101418
  ink #ffffff

look heavy = weight 900

-- A picture with something everywhere, so a move of the camera can be seen
view Picture(seed num, a color, b color, c color)
  box place 0px 0px width 100% height 100% bg (a)
    for i in 0..90
      box place (noise(i, seed) * 700px - 80px) (noise(i, seed + 1) * 1150px - 90px) width (40px + noise(i, seed + 2) * 130px) height (40px + noise(i, seed + 3) * 130px) round bg (if noise(i, seed + 4) < .5 then b else c)

film known
  size 540 960
  fps 30
  voice "sound/hits.wav"

  over
    box place 90px 60px width 360px height 34px bg #000000
      text "always the same line here" size 24px weight 700 lead 1.4 align center color white nowrap

  scene 40f
    box place 0px 0px width 100% height 100% scale (1 + .1 * clock / 1.3333)
      Picture(1, #20364a, #35566f, #4f7a94)

  scene 40f
    Picture(20, #3a2a1c, #5a4430, #7a6248)
    box place 60px 380px width 420px height 120px
      text "HELLO" heavy size 120px lead 1 align center color white nowrap

  scene 48f via push 8f
    Picture(40, #b9c4b0, #8fa083, #dfe6d8)

  scene 50f dissolve 10f
    box place 0px 0px width 100% height 100% scale (1.12 - .12 * clock / 1.6667)
      Picture(60, #2c1d38, #4b3560, #6d548a)
    box place 60px 700px width 300px height 120px bg brand

  scene 48f via blinds 8f
    Picture(80, #d8c9a8, #b8a27a, #efe6cf)
    box place 100px 640px width 200px height 90px bg brand

  scene 48f via blocks 8f
    Picture(100, #14383a, #24595c, #3f8184)
    box place 300px 300px width 160px height 160px bg brand
`)
  // فيلم ثاني: الصورة توصل من قريب وتستقر وبعدها تقرّب بهدوء، والثاني تطلع فوقه ومضات ما تنحسب حركة
  fs.appendFileSync(path.join(src, 'main.hariri'), `
motion Land
  from scale 1.3
  to scale 1

film land
  size 540 960
  fps 30
  scene 45f
    box place 0px 0px width 100% height 100% play Land 9f ease linear
      box place 0px 0px width 100% height 100% scale (1 + .1 * clock / 1.5)
        Picture(7, #20364a, #35566f, #4f7a94)
  scene 45f
    box place 0px 0px width 100% height 100% scale (1.1 - .1 * clock / 1.5)
      Picture(27, #3a2a1c, #5a4430, #7a6248)
    box place 0px 0px width 100% height 100% bg #ffffff after 15f until 17f
    box place 0px 0px width 100% height 100% bg #000000 after 30f until 32f
`)
  // ثالث: يفتح من أسود، يغمق لأسود بين مشهدين، يبيّض بين مشهدين، ويختم بأسود. ورابع: الكاميرا تمشي بسرعة وحدة على صورة عرضها ثلاث شاشات
  fs.appendFileSync(path.join(src, 'main.hariri'), `
film dips
  size 540 960
  fps 30
  scene 11f bg #000000
    box
  scene 50f dissolve 10f
    Picture(1, #20364a, #35566f, #4f7a94)
  scene 21f dissolve 10f bg #000000
    box
  scene 50f dissolve 10f
    Picture(20, #b9c4b0, #8fa083, #dfe6d8)
  scene 17f dissolve 8f bg #ffffff
    box
  scene 50f dissolve 8f
    Picture(60, #2c1d38, #4b3560, #6d548a)
  scene 13f dissolve 12f bg #000000
    box

film pan
  size 540 960
  fps 30
  scene 80f
    box place (0px - 540px * .027 * 30 * clock) 0px width 540px height 100%
      Picture(1, #20364a, #35566f, #4f7a94)
      box place 540px 0px width 540px height 960px
        Picture(20, #b9c4b0, #8fa083, #dfe6d8)
      box place 1080px 0px width 540px height 960px
        Picture(60, #2c1d38, #4b3560, #6d548a)
`)
  const [e, l, ...more] = await Promise.all(['known', 'land', 'dips', 'pan'].map(f => H(src, 'film', 'export', f))); ok(e.code === 0 && l.code === 0 && more.every(m => m.code === 0), e.out + l.out + more.map(m => m.out)); const clip = path.join(src, 'films/known.mp4')
  const r = await H(T, 'read', clip, 'got'); ok(r.code === 0, r.out); const D = path.join(T, 'got'), A = JSON.parse(fs.readFileSync(path.join(D, 'read/analysis.json'), 'utf8')), S = A.scenes, code = fs.readFileSync(path.join(D, 'main.hariri'), 'utf8')
  ok(A.size.join() === '540,960' && A.fps === 30 && A.total === 240, `size, speed and length: ${A.size} ${A.fps} ${A.total}`); ok(S.length === 6, 'six scenes, and it found ' + S.length)
  // بداية كل مشهد ونوع دخوله
  const at = [0, 40, 72, 110, 152, 192], via = ['start', 'cut', 'push', 'dissolve', 'blinds', 'blocks'], len = [0, 0, 8, 10, 8, 8]; at.forEach((a, i) => { near(S[i].at, a, i < 2 ? 0 : 2, `scene ${i + 1} starts`); ok(S[i].via === via[i], `scene ${i + 1} comes in with ${via[i]}, and it said ${S[i].via}`); if (len[i]) near(S[i].n, len[i], 3, `scene ${i + 1} change lasts`) }); ok(S[2].dir === 'up', 'the push goes up')
  // حركة الكاميرا. جزء من الحركة ينقاس لأن أول المشهد وآخره داخل الانتقال
  near(S[0].move.zoom, 1.1, .012, 'zoom in'); ok(S[0].move.sure, 'and it is sure of it'); near(S[1].move.zoom, 1, .006, 'a still camera'); near(S[3].move.zoom, (1.12 - .12 * 42 / 50) / (1.12 - .12 * 10 / 50), .02, 'zoom out')
  const lr = await H(T, 'read', path.join(src, 'films/land.mp4'), 'landed'); ok(lr.code === 0, lr.out); const M = JSON.parse(fs.readFileSync(path.join(T, 'landed/read/analysis.json'), 'utf8')).scenes, lc = fs.readFileSync(path.join(T, 'landed/main.hariri'), 'utf8')
  ok(M.length === 2, 'the flashes are not cuts: ' + M.length); near(M[0].move.enter, 1.3, .06, 'the picture lands from closer'); near(M[0].move.zoom, 1.1 / (1 + .1 * 10 / 45), .015, 'then it moves in slowly'); near(M[1].move.zoom, 1 / 1.1, .015, 'the flashes do not change the zoom'); ok(M[0].move.sure && M[1].move.sure && !M[1].move.enter, 'and it is sure'); ok(/play Arrive1(25|30|35) 8f landing/.test(lc), 'the landing is in the code')
  // التعتيم مشهد بلون سادة بين ذوبانين، والمشي السريع مو دفع ولا تبعيد، والصوت بقناة وحدة ينقاس مثل ما ينسمع
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', clip, '-c:v', 'copy', '-af', 'pan=mono|c0=c0', path.join(T, 'mono.mp4')]); const seen = async (f, d) => { const q = await H(T, 'read', f, d); ok(q.code === 0, q.out); return JSON.parse(fs.readFileSync(path.join(T, d, 'read/analysis.json'), 'utf8')) }, [B, N, O] = await Promise.all([seen(path.join(src, 'films/dips.mp4'), 'dipped'), seen(path.join(src, 'films/pan.mp4'), 'panned'), seen('mono.mp4', 'one')])
  // كل مشهد يبدأ قبل نهاية اللي قبله بطول ذوبانه
  const want = [[0, 0, 1], [1, 10], [41, 10, 1], [52, 10], [94, 8, 1], [103, 8], [141, 12, 1]]; ok(B.scenes.length === 7, 'four pictures of plain colour and three scenes: ' + B.scenes.map(s => s.at)); want.forEach(([a, k, flat], i) => { const s = B.scenes[i]; near(s.at, a, 1, `dip scene ${i + 1} starts`); near(s.n, k, 1, `dip ${i + 1} lasts`); ok(!!s.flat === !!flat && s.sure && (!i || s.via === 'dissolve'), `scene ${i + 1} is ${flat ? 'a plain colour' : 'a picture'}`) }); ok(rgbOf(B.scenes[2].tone) < 6 && rgbOf(B.scenes[4].tone) > 249, 'black and white: ' + B.scenes.map(s => s.tone)); const dc = fs.readFileSync(path.join(T, 'dipped/main.hariri'), 'utf8'); ok(/scene \d+f bg #0\w0\w0\w dissolve \d+f\n {4}box/.test(dc) && (await H(path.join(T, 'dipped'), 'film', 'check', 'mine')).code === 0, 'and it is written so')
  ok(N.scenes.length === 1, 'a moving camera is one scene: ' + N.scenes.map(s => s.at + s.via)); const mv = N.scenes[0].move; ok(!mv.sure || Math.abs(mv.zoom - 1) < .02 && Math.abs(mv.right + .027 * 79) < .15, 'and its move is right: ' + JSON.stringify(mv)); near(O.sound.lufs, A.sound.lufs, .3, 'one channel is as loud as the same sound in two')
  // الكتابة
  const t = S[1].texts.sort((a, b) => b.w * b.h - a.w * a.h)[0]; ok(t, 'the big word is found'); near(t.x + t.w / 2, 270, 12, 'its middle, across'); near(t.y + t.h / 2, 440, 14, 'its middle, down'); near(t.h, 87, 12, 'its height'); ok(/^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/.test(t.color), 'its colour ' + t.color); ok(A.over.length === 1, 'the line that stays is found once: ' + A.over.length); near(A.over[0].y + A.over[0].h / 2, 77, 8, 'its place'); ok(S.reduce((a, s) => a + s.texts.length, 0) <= 3, 'and little is marked that is not writing')
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), d = (a, b) => Math.max(...rgb(a).map((x, i) => Math.abs(x - rgb(b)[i]))); ok(A.colors.brand && d(A.colors.brand, '#e01b24') < 30, 'the accent colour ' + A.colors.brand); ok(d(A.colors.ink, '#ffffff') < 24, 'the colour of words ' + A.colors.ink)
  ok(A.sound.hits.length === 3, 'three hits: ' + A.sound.hits); [15, 60, 120].forEach((x, i) => near(A.sound.hits[i], x, 1, 'a hit')); ok(A.sound.quiet.length >= 3, 'the pauses are found')
  // اللي انكتب شغال، ومرتب، ونفس القراءة تعطي نفس الناتج
  for (const c of [['check'], ['format', '--check'], ['film', 'check', 'mine'], ['film', 'check', 'copy']]) { const q = await H(D, ...c); ok(q.code === 0, c.join(' ') + ': ' + q.out) } ok(/scene 48f via push 8f/.test(code) || /via push \d+f/.test(code), 'the change is in the code'); ok(/theme\n {2}brand #/.test(code), 'and the colours are a theme'); ok(fs.existsSync(path.join(D, 'read/sheet-01.png')) && /\| 6 \|/.test(fs.readFileSync(path.join(D, 'READ.md'), 'utf8')), 'pictures and notes are there')
  const [x, y] = await Promise.all([H(T, 'read', clip, 'again', '--lang', 'ar'), H(D, 'film', 'export', 'copy')]); ok(x.code === 0 && y.code === 0, x.out + y.out); ok(fs.readFileSync(path.join(T, 'again/main.hariri'), 'utf8') === code, 'reading twice writes the same film'); ok(/كيف تخصصه/.test(fs.readFileSync(path.join(T, 'again/READ.md'), 'utf8')), 'notes in Arabic')
  // نسخة copy هي المقطع نفسه، والمقارنة تعرف الفرق
  const same = await H(T, 'compare', clip, path.join(D, 'films/copy.mp4')); ok(same.code === 0 && /5 of 5 are at the same moment/.test(same.out) && /(99|100)% alike/.test(same.out), same.out); spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', clip, '-vf', 'eq=brightness=.12,trim=start_frame=20', '-an', path.join(T, 'off.mp4')]); const off = await H(T, 'compare', clip, 'off.mp4'); ok(off.code === 0 && !/5 of 5/.test(off.out) && +/light +([\d.]+)/.exec(off.out)[1] > 15, off.out)
  for (const [a, re] of [[['read'], /Which clip/], [['read', 'none.mp4'], /no file/], [['read', clip, 'got'], /not empty/], [['read', path.join(src, 'sound/hits.wav'), 'w'], /no picture/], [['compare', clip], /two clips/]]) { const q = await H(T, ...a); ok(q.code === 1 && re.test(q.out), a.join(' ') + ': ' + q.out) }
  console.log(`PASS  ${n} checks: a clip with known numbers was read back`)
} finally { for (let i = 0; i < 10; i++) try { fs.rmSync(T, { recursive: true, force: true }); break } catch { await new Promise(r => setTimeout(r, 300)) } }
