# حالة الميزات

هذا الملف يكتبه `node tools/status.mjs` من `tests/report.json`. ما فيه نتيجة مكتوبة باليد: الميزة اللي ما ينجح اختبارها تنزل إلى partial أو blocked من نفسها.

آخر تشغيل: 47 من 47 مجموعة ناجحة، على win32 و Node v24.21.0، في 2026-12-26 00:50.

## المترجم

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| Lexer وParser يكمل بعد الخطأ | verified | language، invalid programs |  |
| استنتاج الأنواع والأنواع العامة و none | verified | language، invalid programs |  |
| مطابقة الأنماط `match` مع فحص اكتمال الحالات | verified | language، invalid programs |  |
| 226 رسالة خطأ بلغتين، لكل وحدة برنامج يطلعها | verified | error codes، invalid programs |  |
| ما ينهار على ملف خربان | verified | invalid programs، broken programs | تخريب عشوائي ببذرة ثابتة |
| الكلمات الجديدة ما تكسر برنامج قديم سمّى فيها شي | verified | old programs | كل كلمة انضافت بعد 0.1 تنجرب اسم في 18 مكان، والناتج يطلع نفسه |
| `GRAMMAR.ebnf` تصف نفس اللي يقبله المترجم | verified | grammar | برامج مولّدة من القواعد، وبرامج مخربة، وكل ملفات المشروع |
| وقت الترجمة على مشروع من 200 ملف | verified | compile speed |  |
| أمثلة `expect` وقت الترجمة | verified | language، documentation |  |
| تقسيم الكود بين المتصفح والخادم | verified | language، server security، acceptance in chrome |  |
| الأسرار ما توصل للمتصفح | verified | language، server security، invalid programs، attacks |  |
| كلمات السر وحقول `secret` ما تنقرا مع صفّها: لو انخرب القص، ما يطلع معه سر | verified | secrets stay in the store |  |
| خرائط المصدر في المتصفح والخادم | verified | project settings، command line |  |
| المنسّق، والتحويل بين الكلمات العربية والإنجليزية | verified | arabic keywords، command line، language server |  |
| كل أمثلة التوثيق تترجم | verified | documentation |  |
| نفس الحساب يعطي نفس الناتج وقت الترجمة وفي الخادم وفي المتصفح | verified | same answer everywhere |  |

## وقت التشغيل والبيانات

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| المخازن والقواعد والاستعلامات على SQLite والذاكرة | verified | language، examples |  |
| التحديث المباشر بين نافذتين | verified | acceptance in chrome، acceptance in edge، examples in chrome |  |
| الحسابات وتسجيل الدخول والأدوار | verified | server security، examples، examples in chrome |  |
| رفع الصور والفيديو والملفات، وتشغيل الفيديو بالأجزاء | verified | server security |  |
| المهام المجدولة و`seed` | verified | jobs and stores |  |
| سجل التدقيق: سطر مختوم لكل تغيير، وكشف التلاعب في السجل والصفوف | verified | audit log | اللي عنده القاعدة والمفتاح سوا يقدر يزوّر |
| الوضع الصارم: المفتوح والمواقع وملفات JavaScript بالاسم، والخادم يلتزم فيها | verified | strict mode، attacks | ما فحصته جهة أمنية مستقلة |
| كل عملية خطوة وحدة أو ولا شي، و`try` ترجّع اللي قبل الفشل | verified | jobs and stores، attacks |  |
| تغيير شكل المخزن مع نسخة احتياطية | verified | jobs and stores |  |
| نداءات `api` | verified | server security، jobs and stores، project settings |  |
| الأمان: حقن SQL وHTML، وCSRF، والحدود، والترويسات، والملفات المرفوعة، والجلسات | verified | server security، project settings، attacks |  |
| الرسم الأول في الخادم، وصفحة بدون JavaScript | verified | acceptance in chrome، website in chrome |  |
| ملفات ثابتة `build --static` | verified | command line، website in chrome |  |

## الواجهة

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| الأنماط والمقاسات والوضع الداكن | verified | language، examples in chrome، website in chrome |  |
| عربي وإنجليزي واتجاه الصفحة | verified | project settings، website in chrome |  |
| البرنامج بالكلمات العربية يعطي نفس الناتج حرفًا بحرف | verified | arabic keywords | عدد الكلمات المستخدمة في البرامج المجربة مكتوب في آخر سطر من المجموعة تحت. الباقي متحقق إن له مقابل بس |
| الحركة واحترام تقليل الحركة | verified | examples in chrome، design in chrome، design in edge |  |
| التدرجات والطبقات والشبكات بأسماء وحالات العنصر والمكان | verified | design in chrome، design in edge، web coverage |  |
| الحركة مع التمرير، والانتقال بين الصفحات، والسحب والعجلة، ولوحة الرسم | verified | design in chrome، design in edge، examples in chrome |  |
| كل سطر في جدول HTML وCSS وJavaScript يترجم ومقابله موجود في الناتج | verified | web coverage |  |
| فحص التباين وأسماء العناصر والروابط وقت الترجمة | verified | invalid programs، website in chrome |  |
| استخدام مكتبات JavaScript | verified | language، command line |  |

## الأدوات

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| `hariri new dev check test build run format` | verified | command line، live reload in chrome، live reload in edge |  |
| `hariri add remove install pack` من مجلد وعنوان وملف وgit | verified | command line | git تجرّب بمستودع على الجهاز. GitHub وnpm يحتاجان إنترنت فما تجربوا |
| التحديث وقت الكتابة مع بقاء الحالة | verified | live reload in chrome، live reload in edge |  |
| خادم اللغة LSP | verified | language server |  |
| إضافة المحرر والتصحيح بنقطة توقف | verified | editor extension | داخل VS Code 1.151.1، وقبله داخل Antigravity 1.107.0 |
| مثبّت ويندوز وإلغاء التثبيت | verified | windows installer | في مجلد تجريبي ومفتاح تسجيل تجريبي |

## الأفلام

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| المشاهد والانتقالات والطبقات والحركات | verified | film graphics، film camera، film rules |  |
| لقطات الفيديو: قص وسرعة وزوم وقناع | verified | film footage |  |
| الصوت: مزج ومستوى وخفض تحت الكلام | verified | film sound |  |
| التوقيت من الكلام والكابشن | verified | film words |  |
| نفس الفيلم بأكثر من هوية، وبقيم من ملف | verified | film themes |  |
| المعاينة الحية | verified | film live، film server |  |
| فحص الوميض والسواد والكلام السريع والمنطقة الآمنة | verified | film rules، film late |  |
| قواعد الفحص في `hariri.json`: السواد، الهامش الآمن، السكون، الكلمات، وألوان اللقطات | verified | film limits، film words، film sound |  |
| `hariri read` و`hariri compare` | verified | read a clip | على مقاطع نعرف أرقامها. حركة الكاميرا في اللقطات المعقدة تنكتب «غير مؤكدة» بدل رقم مخمّن |

## وكلاء الذكاء

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| السكل و`hariri guide` و`llms-full.txt` مطابقة للمواصفة والوثائق | verified | skill for Claude، documentation |  |
| `AGENTS.md` و`CLAUDE.md` و`GEMINI.md` في كل مشروع جديد، والأمر يشتغل من Git Bash | verified | windows installer |  |

## المشاريع والموقع

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| 14 مشروع كامل | verified | examples، examples in chrome، examples in edge |  |
| الموقع الرسمي بلغتين | verified | website in chrome، website in edge |  |
| موقع ثابت داخل مجلد وبدون ترويسات، مثل GitHub Pages | verified | website in a folder، command line |  |
| الـ Playground: كتابة وتشغيل وأخطاء وكود ناتج وAST وتنزيل وعزل | verified | website in chrome، website in edge |  |

## ناتج كل مجموعة

| المجموعة | النتيجة | الثواني | آخر سطر |
|---|---|---|---|
| error codes | PASS | 0.1 | missing [] unused [] incomplete [] |
| web coverage | PASS | 2 | PASS 124 lines about HTML, CSS and JavaScript, 0 wrong |
| documentation | PASS | 4.4 | PASS 237 documentation examples, 0 bad |
| language | PASS | 6.6 | ok   memory late rules hold on the server 120ms |
| invalid programs | PASS | 10.9 | PASS 248 invalid programs |
| attacks | PASS | 12.6 | PASS 1043 guard checks |
| audit log | PASS | 16.5 | PASS audit log: 592 checks |
| secrets stay in the store | PASS | 31.6 | PASS vault: 13428 checks |
| grammar | PASS | 4.7 | PASS the grammar file describes the language |
| old programs | PASS | 35.4 | PASS 4092 of 4092 old programs mean the same: 108 new words and 118 new Arabic words as names, in 18 places |
| broken programs | PASS | 28.6 | PASS 12798 programs, no crash |
| strict mode | PASS | 54.7 | PASS strict mode: 627 checks |
| compile speed | PASS | 3.7 | PASS 5 speed checks |
| server security | PASS | 1.3 | PASS 79 security checks |
| arabic keywords | PASS | 3.1 | PASS 1164 checks: 39 programs give the same output in Arabic, using 376 of 462 words |
| language server | PASS | 4 | PASS 85 language server checks |
| same answer everywhere | PASS | 24.1 | PASS 4110 answers are the same everywhere, 0 programs refused, seed 7, 24 s |
| examples | PASS | 11.8 | PASS 38 checks on 14 examples |
| project settings | PASS | 1.6 | PASS 23 configuration checks |
| command line | PASS | 20.6 | PASS 120 command line checks |
| jobs and stores | PASS | 10.5 | PASS 45 checks of jobs, first data and changed stores |
| skill for Claude | PASS | 0.2 | PASS the skill says what the documentation says |
| film rules | PASS | 4.3 | PASS rules: 28 checks |
| windows installer | PASS | 24.8 | PASS 31 installer checks |
| read a clip | PASS | 42.4 | PASS  94 checks: a clip with known numbers was read back |
| film graphics | PASS | 10.5 | PASS graphics: 20 checks |
| film footage | PASS | 7 | PASS footage: 21 checks |
| film live | PASS | 11.1 | PASS live: 40 checks |
| film words | PASS | 7.4 | PASS words: 12 checks |
| film late | PASS | 5.7 | PASS late: 13 checks |
| film themes | PASS | 7.4 | PASS themes: 9 checks |
| film camera | PASS | 26.5 | PASS camera: 13 checks |
| film sound | PASS | 11.3 | PASS sound: 16 checks |
| film server | PASS | 3.7 | PASS server: 18 checks |
| film limits | PASS | 9.1 | PASS limits: 15 checks |
| acceptance in chrome | PASS | 21.7 | PASS accept on Chrome/159.0.8154.113 |
| design in chrome | PASS | 10.6 | PASS design 124 measurements on Chrome/159.0.8154.113 |
| live reload in chrome | PASS | 2.5 | PASS dev reload keeps state (410 ms from save to screen) |
| examples in chrome | PASS | 15.7 | PASS 16 projects in Chrome/159.0.8154.113 |
| website in chrome | PASS | 20.3 | PASS site in chrome: 3739 checks |
| acceptance in edge | PASS | 21.9 | PASS accept on Edg/159.0.4402.78 |
| design in edge | PASS | 11.4 | PASS design 124 measurements on Edg/159.0.4402.78 |
| live reload in edge | PASS | 3 | PASS dev reload keeps state (424 ms from save to screen) |
| examples in edge | PASS | 22.2 | PASS 16 projects in Edg/159.0.4402.78 |
| website in edge | PASS | 20.3 | PASS site in edge: 3739 checks |
| website in a folder | PASS | 57.9 | PASS site in a folder: 3747 checks |
| editor extension | PASS | 51.3 | PASS editor extension |

## القياسات

مقيسة على الجهاز نفسه يوم 2026-12-24 بـ `node bench/run.mjs`، والأرقام كلها في `bench/results.json` وصفحة المقارنة. المقارنة مع React 19.3.1 وExpress 5.3.0 وesbuild 0.28.2 بس.

نسخة React أحسن منا في: حجم CSS المضغوط (476 مقابل 1599 بايت)، إنشاء 1000 صف (29.2 مقابل 33 ms)، استبدالها كلها (34.7 مقابل 37.9 ms)، ذاكرة الخادم وهو فاضي (69 مقابل 69.6 MB)، ذاكرة الخادم تحت الضغط (195.5 مقابل 223.5 MB)، وقت البناء (202.9 مقابل 230.7 ms). والقياس لتطبيق واحد صغير، فلا تعمم أرقامه.

## ما تحقق منه

- **`npx skills add`، وحريري داخل Codex وCursor وCopilot وGemini CLI وChatGPT**: مكتوبة على حسب وثائق هالأدوات، وما تجربت فيها.
- **إضافة Claude Code وهي مركّبة**: الملفات نجحت في `claude plugin validate`، وتحميلها داخل جلسة واتصال خادم اللغة فيها ما تجربوا.
- **VS Code نفسه**، لأنه مو مثبت على الجهاز. التجربة كانت على محرر مبني عليه.
- **macOS وLinux وFirefox وSafari**: ما جربنا أي وحدة منها.
- **المثبّت على PATH الحقيقي**: تجرب في مجلد مؤقت ومفتاح تسجيل تجريبي بس.
- **حزم من GitHub أو npm**: الكود موجود وما تجرّب، لأنه يحتاج إنترنت. الاختبار يغطي المجلد والعنوان والملف ومستودع git على الجهاز.
- **سرعة الخادم والجدول على آخر تعديل**: أرقامهم من قياس قبل آخر إصلاحات بساعات، على جهاز هادي. أعدناها والجهاز مشغول فطلعت النسختين أبطأ، والنسبة بينهم نفسها تقريبًا في الجدول، فما اعتمدناها.
- **مشروع كبير بآلاف الملفات، أو خادم عليه زوار حقيقيين**.

## مو موجودة في 0.1

PostgreSQL، وأكثر من خادم للموقع الواحد، وإعادة تسمية حقل بدون حذفه، وبريد ودفع جاهزة، ودخول بحساب Google أو Apple، ومكان عام للحزم، وتطبيقات جوال. القائمة كاملة في [ROADMAP.md](ROADMAP.md).
