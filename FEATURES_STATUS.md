# حالة الميزات

هذا الملف يكتبه `node tools/status.mjs` من `tests/report.json`. ما فيه نتيجة مكتوبة باليد: الميزة اللي ما ينجح اختبارها تنزل إلى partial أو blocked من نفسها.

آخر تشغيل: 43 من 43 مجموعة ناجحة، على win32 و Node v24.21.0، في 2026-12-25 15:29.

## المترجم

| الميزة | الحالة | الاختبار | ملاحظة |
|---|---|---|---|
| Lexer وParser يكمل بعد الخطأ | verified | language، invalid programs |  |
| استنتاج الأنواع والأنواع العامة و none | verified | language، invalid programs |  |
| مطابقة الأنماط `match` مع فحص اكتمال الحالات | verified | language، invalid programs |  |
| 208 رسالة خطأ بلغتين، لكل وحدة برنامج يطلعها | verified | error codes، invalid programs |  |
| ما ينهار على ملف خربان | verified | invalid programs، broken programs | تخريب عشوائي ببذرة ثابتة |
| `GRAMMAR.ebnf` تصف نفس اللي يقبله المترجم | verified | grammar | برامج مولّدة من القواعد، وبرامج مخربة، وكل ملفات المشروع |
| وقت الترجمة على مشروع من 200 ملف | verified | compile speed |  |
| أمثلة `expect` وقت الترجمة | verified | language، documentation |  |
| تقسيم الكود بين المتصفح والخادم | verified | language، server security، acceptance in chrome |  |
| الأسرار ما توصل للمتصفح | verified | language، server security، invalid programs، attacks |  |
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
| إضافة المحرر والتصحيح بنقطة توقف | verified | editor extension | داخل Antigravity 1.107.0 المبني على VS Code. VS Code نفسه مو مثبت على الجهاز فما تجرب |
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
| ثلاث عشر مشروع كامل | verified | examples، examples in chrome، examples in edge |  |
| الموقع الرسمي بلغتين | verified | website in chrome، website in edge |  |
| موقع ثابت داخل مجلد وبدون ترويسات، مثل GitHub Pages | verified | website in a folder، command line |  |
| الـ Playground: كتابة وتشغيل وأخطاء وكود ناتج وAST وتنزيل وعزل | verified | website in chrome، website in edge |  |

## ناتج كل مجموعة

| المجموعة | النتيجة | الثواني | آخر سطر |
|---|---|---|---|
| error codes | PASS | 0.1 | missing [] unused [] incomplete [] |
| web coverage | PASS | 2.5 | PASS 116 lines about HTML, CSS and JavaScript, 0 wrong |
| documentation | PASS | 4.3 | PASS 234 documentation examples, 0 bad |
| language | PASS | 7.1 | ok   memory late rules hold on the server 120ms |
| grammar | PASS | 3.7 | PASS the grammar file describes the language |
| invalid programs | PASS | 11.1 | PASS 218 invalid programs |
| attacks | PASS | 8.8 | PASS 638 guard checks |
| compile speed | PASS | 3.8 | PASS 5 speed checks |
| arabic keywords | PASS | 3.5 | PASS 1149 checks: 38 programs give the same output in Arabic, using 369 of 459 words |
| server security | PASS | 1.4 | PASS 79 security checks |
| same answer everywhere | PASS | 27.7 | PASS 4110 answers are the same everywhere, 0 programs refused, seed 7, 27 s |
| broken programs | PASS | 29.5 | PASS 13038 programs, no crash |
| command line | PASS | 17.1 | PASS 120 command line checks |
| language server | PASS | 2.8 | PASS 65 language server checks |
| project settings | PASS | 1.3 | PASS 23 configuration checks |
| examples | PASS | 8.4 | PASS 35 checks on 13 examples |
| film rules | PASS | 1.6 | PASS rules: 28 checks |
| skill for Claude | PASS | 0.1 | PASS the skill says what the documentation says |
| jobs and stores | PASS | 10.3 | PASS 45 checks of jobs, first data and changed stores |
| windows installer | PASS | 14 | PASS 31 installer checks |
| read a clip | PASS | 25.5 | PASS  94 checks: a clip with known numbers was read back |
| film graphics | PASS | 7.4 | PASS graphics: 20 checks |
| film footage | PASS | 5.9 | PASS footage: 21 checks |
| film live | PASS | 11.8 | PASS live: 40 checks |
| film words | PASS | 10.1 | PASS words: 12 checks |
| film late | PASS | 37.1 | PASS late: 13 checks |
| film themes | PASS | 4 | PASS themes: 9 checks |
| film camera | PASS | 8.2 | PASS camera: 13 checks |
| film sound | PASS | 6.9 | PASS sound: 16 checks |
| film server | PASS | 3.3 | PASS server: 18 checks |
| film limits | PASS | 6 | PASS limits: 15 checks |
| acceptance in chrome | PASS | 20.8 | PASS accept on Chrome/159.0.8154.113 |
| design in chrome | PASS | 8.1 | PASS design 111 measurements on Chrome/159.0.8154.113 |
| live reload in chrome | PASS | 2.3 | PASS dev reload keeps state (411 ms from save to screen) |
| examples in chrome | PASS | 9.5 | PASS 13 projects in Chrome/159.0.8154.113 |
| website in chrome | PASS | 16.5 | PASS site in chrome: 3716 checks |
| acceptance in edge | PASS | 21.4 | PASS accept on Edg/159.0.4402.78 |
| design in edge | PASS | 8.1 | PASS design 111 measurements on Edg/159.0.4402.78 |
| live reload in edge | PASS | 2.7 | PASS dev reload keeps state (425 ms from save to screen) |
| examples in edge | PASS | 16.1 | PASS 13 projects in Edg/159.0.4402.78 |
| website in edge | PASS | 18.2 | PASS site in edge: 3716 checks |
| website in a folder | PASS | 40.5 | PASS site in a folder: 3724 checks |
| editor extension | PASS | 50.9 | PASS editor extension |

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
