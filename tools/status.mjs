// يكتب FEATURES_STATUS.md. الناتج ينقرأ من tests/report.json، والميزة اللي ما نجح اختبارها تنزل من نفسها
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MESSAGES } from '../src/compiler/messages.js'
const R = fileURLToPath(new URL('..', import.meta.url)), rep = JSON.parse(fs.readFileSync(path.join(R, 'tests/report.json'), 'utf8')), S = new Map(rep.suites.map(s => [s.name, s]))
// [القسم, [الميزة, مجموعات الاختبار, ملاحظة]]. بدون مجموعة = ما لها اختبار آلي
const F = [
  ['المترجم', [
    ['Lexer وParser يكمل بعد الخطأ', ['language', 'invalid programs']], ['استنتاج الأنواع والأنواع العامة و none', ['language', 'invalid programs']], ['مطابقة الأنماط `match` مع فحص اكتمال الحالات', ['language', 'invalid programs']],
    [`${Object.keys(MESSAGES).length} رسالة خطأ بلغتين، لكل وحدة برنامج يطلعها`, ['error codes', 'invalid programs']], ['ما ينهار على ملف خربان', ['invalid programs', 'broken programs'], 'تخريب عشوائي ببذرة ثابتة'], ['الكلمات الجديدة ما تكسر برنامج قديم سمّى فيها شي', ['old programs'], 'كل كلمة انضافت بعد 0.1 تنجرب اسم في 18 مكان، والناتج يطلع نفسه'], ['`GRAMMAR.ebnf` تصف نفس اللي يقبله المترجم', ['grammar'], 'برامج مولّدة من القواعد، وبرامج مخربة، وكل ملفات المشروع'], ['وقت الترجمة على مشروع من 200 ملف', ['compile speed']], ['أمثلة `expect` وقت الترجمة', ['language', 'documentation']],
    ['تقسيم الكود بين المتصفح والخادم', ['language', 'server security', 'acceptance in chrome']], ['الأسرار ما توصل للمتصفح', ['language', 'server security', 'invalid programs', 'attacks']], ['كلمات السر وحقول `secret` ما تنقرا مع صفّها: لو انخرب القص، ما يطلع معه سر', ['secrets stay in the store']], ['خرائط المصدر في المتصفح والخادم', ['project settings', 'command line']],
    ['المنسّق، والتحويل بين الكلمات العربية والإنجليزية', ['arabic keywords', 'command line', 'language server']], ['كل أمثلة التوثيق تترجم', ['documentation']], ['نفس الحساب يعطي نفس الناتج وقت الترجمة وفي الخادم وفي المتصفح', ['same answer everywhere']]]],
  ['وقت التشغيل والبيانات', [
    ['المخازن والقواعد والاستعلامات على SQLite والذاكرة', ['language', 'examples']], ['التحديث المباشر بين نافذتين', ['acceptance in chrome', 'acceptance in edge', 'examples in chrome']], ['الحسابات وتسجيل الدخول والأدوار', ['server security', 'examples', 'examples in chrome']],
    ['رفع الصور والفيديو والملفات، وتشغيل الفيديو بالأجزاء', ['server security']], ['المهام المجدولة و`seed`', ['jobs and stores']], ['سجل التدقيق: سطر مختوم لكل تغيير، وكشف التلاعب في السجل والصفوف', ['audit log'], 'اللي عنده القاعدة والمفتاح سوا يقدر يزوّر'], ['الوضع الصارم: المفتوح والمواقع وملفات JavaScript بالاسم، والخادم يلتزم فيها', ['strict mode', 'attacks'], 'ما فحصته جهة أمنية مستقلة'], ['كل عملية خطوة وحدة أو ولا شي، و`try` ترجّع اللي قبل الفشل', ['jobs and stores', 'attacks']], ['تغيير شكل المخزن مع نسخة احتياطية', ['jobs and stores']], ['نداءات `api`', ['server security', 'jobs and stores', 'project settings']],
    ['الأمان: حقن SQL وHTML، وCSRF، والحدود، والترويسات، والملفات المرفوعة، والجلسات', ['server security', 'project settings', 'attacks']], ['الرسم الأول في الخادم، وصفحة بدون JavaScript', ['acceptance in chrome', 'website in chrome']], ['ملفات ثابتة `build --static`', ['command line', 'website in chrome']]]],
  ['الواجهة', [
    ['الأنماط والمقاسات والوضع الداكن', ['language', 'examples in chrome', 'website in chrome']], ['عربي وإنجليزي واتجاه الصفحة', ['project settings', 'website in chrome']], ['البرنامج بالكلمات العربية يعطي نفس الناتج حرفًا بحرف', ['arabic keywords'], 'عدد الكلمات المستخدمة في البرامج المجربة مكتوب في آخر سطر من المجموعة تحت. الباقي متحقق إن له مقابل بس'], ['الحركة واحترام تقليل الحركة', ['examples in chrome', 'design in chrome', 'design in edge']], ['التدرجات والطبقات والشبكات بأسماء وحالات العنصر والمكان', ['design in chrome', 'design in edge', 'web coverage']], ['الحركة مع التمرير، والانتقال بين الصفحات، والسحب والعجلة، ولوحة الرسم', ['design in chrome', 'design in edge', 'examples in chrome']], ['كل سطر في جدول HTML وCSS وJavaScript يترجم ومقابله موجود في الناتج', ['web coverage']], ['فحص التباين وأسماء العناصر والروابط وقت الترجمة', ['invalid programs', 'website in chrome']],
    ['استخدام مكتبات JavaScript', ['language', 'command line']]]],
  ['الأدوات', [
    ['`hariri new dev check test build run format`', ['command line', 'live reload in chrome', 'live reload in edge']], ['`hariri add remove install pack` من مجلد وعنوان وملف وgit', ['command line'], 'git تجرّب بمستودع على الجهاز. GitHub وnpm يحتاجان إنترنت فما تجربوا'], ['التحديث وقت الكتابة مع بقاء الحالة', ['live reload in chrome', 'live reload in edge']],
    ['خادم اللغة LSP', ['language server']], ['إضافة المحرر والتصحيح بنقطة توقف', ['editor extension'], 'داخل VS Code 1.151.1، وقبله داخل Antigravity 1.107.0'], ['مثبّت ويندوز وإلغاء التثبيت', ['windows installer'], 'في مجلد تجريبي ومفتاح تسجيل تجريبي']]],
  ['الأفلام', [
    ['المشاهد والانتقالات والطبقات والحركات', ['film graphics', 'film camera', 'film rules']], ['لقطات الفيديو: قص وسرعة وزوم وقناع', ['film footage']], ['الصوت: مزج ومستوى وخفض تحت الكلام', ['film sound']], ['التوقيت من الكلام والكابشن', ['film words']], ['نفس الفيلم بأكثر من هوية، وبقيم من ملف', ['film themes']], ['المعاينة الحية', ['film live', 'film server']], ['فحص الوميض والسواد والكلام السريع والمنطقة الآمنة', ['film rules', 'film late']],
    ['قواعد الفحص في `hariri.json`: السواد، الهامش الآمن، السكون، الكلمات، وألوان اللقطات', ['film limits', 'film words', 'film sound']], ['`hariri read` و`hariri compare`', ['read a clip'], 'على مقاطع نعرف أرقامها. حركة الكاميرا في اللقطات المعقدة تنكتب «غير مؤكدة» بدل رقم مخمّن']]],
  ['وكلاء الذكاء', [
    ['السكل و`hariri guide` و`llms-full.txt` مطابقة للمواصفة والوثائق', ['skill for Claude', 'documentation']], ['`AGENTS.md` و`CLAUDE.md` و`GEMINI.md` في كل مشروع جديد، والأمر يشتغل من Git Bash', ['windows installer']]]],
  ['المشاريع والموقع', [
    ['14 مشروع كامل', ['examples', 'examples in chrome', 'examples in edge']], ['الموقع الرسمي بلغتين', ['website in chrome', 'website in edge']], ['موقع ثابت داخل مجلد وبدون ترويسات، مثل GitHub Pages', ['website in a folder', 'command line']], ['الـ Playground: كتابة وتشغيل وأخطاء وكود ناتج وAST وتنزيل وعزل', ['website in chrome', 'website in edge']]]]]
const BENCH = JSON.parse(fs.readFileSync(path.join(R, 'bench/results.json'), 'utf8'))
// كل قياس تفوز فيه نسخة React، من الأرقام نفسها: ما نكتب القائمة باليد عشان ما ننسى وحدة
const LOST = (() => { const B = BENCH, row = (w, g, unit = 'ms', more = 0) => { const a = g(k => k.hariri), b = g(k => k.react); return (more ? b > a : b < a) ? `${w} (${b} مقابل ${a} ${unit})` : null }, l = [
  row('سطور الكود', f => f(B.size).lines, 'سطر'), row('حجم JavaScript المضغوط', f => f(B.size).js.br, 'بايت'), row('حجم CSS المضغوط', f => f(B.size).css.br, 'بايت'), row('مساحة الأدوات', f => f(B.size).installed, 'بايت'),
  row('أول ظهور على جوال بطيء', f => f(B.page).fcp), row('استجابة القائمة على جوال بطيء', f => f(B.page).live), row('كل اللي ينزل', f => f(B.page).bytes, 'بايت'),
  ...[['create', 'إنشاء 1000 صف'], ['replace', 'استبدالها كلها'], ['update', 'تعديل صف من كل عشرة'], ['swap', 'تبديل صفين'], ['remove', 'حذف صف'], ['clear', 'تفريغ الجدول']].map(([k, w]) => row(w, f => f(B.rows)[k])), row('ذاكرة المتصفح', f => f(B.rows).heap, 'MB'),
  row('طلبات API في الثانية', f => f(B.server).rps, 'طلب', 1), row('زمن الطلب المتوسط', f => f(B.server).p50), row('أبطأ 1% من الطلبات', f => f(B.server).p99), row('ذاكرة الخادم وهو فاضي', f => f(B.server).idle, 'MB'), row('ذاكرة الخادم تحت الضغط', f => f(B.server).busy, 'MB'), row('وقت البناء', f => f(B.build))].filter(Boolean); return l.length ? 'نسخة React أحسن منا في: ' + l.join('، ') + '. والقياس لتطبيق واحد صغير، فلا تعمم أرقامه.' : 'ما فيه قياس تفوز فيه نسخة React. والقياس لتطبيق واحد صغير، فلا تعمم أرقامه.' })()
let n = 0, bad = 0; const used = new Set(), row = ([f, ts, note = '']) => { const xs = ts.map(t => { used.add(t); return S.get(t) || { name: t, ok: null, last: 'ما اشتغل في آخر تقرير' } }), ok = xs.every(x => x.ok), any = xs.some(x => x.ok); n++; if (!ok) bad++; return `| ${f} | ${ok ? 'verified' : any ? 'partial' : 'blocked'} | ${xs.map(x => x.name).join('، ')} | ${xs.filter(x => !x.ok).map(x => `${x.name}: ${x.last}`).join('؛ ')}${note} |` }
const body = F.map(([h, rows]) => `## ${h}\n\n| الميزة | الحالة | الاختبار | ملاحظة |\n|---|---|---|---|\n${rows.map(row).join('\n')}`).join('\n\n')
const out = `# حالة الميزات

هذا الملف يكتبه \`node tools/status.mjs\` من \`tests/report.json\`. ما فيه نتيجة مكتوبة باليد: الميزة اللي ما ينجح اختبارها تنزل إلى partial أو blocked من نفسها.

آخر تشغيل: ${rep.suites.filter(s => s.ok).length} من ${rep.suites.length} مجموعة ناجحة، على ${rep.platform} و Node ${rep.node}، في ${rep.when || 'وقت غير مسجل'}.

${body}

## ناتج كل مجموعة

| المجموعة | النتيجة | الثواني | آخر سطر |
|---|---|---|---|
${rep.suites.map(s => `| ${s.name} | ${s.ok ? 'PASS' : 'FAIL'} | ${s.seconds} | ${s.last.replace(/\|/g, '/')} |`).join('\n')}

## القياسات

مقيسة على الجهاز نفسه يوم ${BENCH.when} بـ \`node bench/run.mjs\`، والأرقام كلها في \`bench/results.json\` وصفحة المقارنة. المقارنة مع React ${BENCH.versions.react} وExpress ${BENCH.versions.express} وesbuild ${BENCH.versions.esbuild} بس.

${LOST}

## ما تحقق منه

- **\`npx skills add\`، وحريري داخل Codex وCursor وCopilot وGemini CLI وChatGPT**: مكتوبة على حسب وثائق هالأدوات، وما تجربت فيها.
- **إضافة Claude Code وهي مركّبة**: الملفات نجحت في \`claude plugin validate\`، وتحميلها داخل جلسة واتصال خادم اللغة فيها ما تجربوا.
- **VS Code نفسه**، لأنه مو مثبت على الجهاز. التجربة كانت على محرر مبني عليه.
- **macOS وLinux وFirefox وSafari**: ما جربنا أي وحدة منها.
- **المثبّت على PATH الحقيقي**: تجرب في مجلد مؤقت ومفتاح تسجيل تجريبي بس.
- **حزم من GitHub أو npm**: الكود موجود وما تجرّب، لأنه يحتاج إنترنت. الاختبار يغطي المجلد والعنوان والملف ومستودع git على الجهاز.
- **سرعة الخادم والجدول على آخر تعديل**: أرقامهم من قياس قبل آخر إصلاحات بساعات، على جهاز هادي. أعدناها والجهاز مشغول فطلعت النسختين أبطأ، والنسبة بينهم نفسها تقريبًا في الجدول، فما اعتمدناها.
- **مشروع كبير بآلاف الملفات، أو خادم عليه زوار حقيقيين**.

## مو موجودة في 0.1

PostgreSQL، وأكثر من خادم للموقع الواحد، وإعادة تسمية حقل بدون حذفه، وبريد ودفع جاهزة، ودخول بحساب Google أو Apple، ومكان عام للحزم، وتطبيقات جوال. القائمة كاملة في [ROADMAP.md](ROADMAP.md).
`
fs.writeFileSync(path.join(R, 'FEATURES_STATUS.md'), out); console.log(`FEATURES_STATUS.md ${n} features, ${n - bad} verified, ${bad} not`); const free = rep.suites.filter(s => !used.has(s.name)).map(s => s.name); if (free.length) console.log('suites no feature mentions: ' + free.join(', ')); if (process.argv.includes('--check') && bad) process.exitCode = 1
