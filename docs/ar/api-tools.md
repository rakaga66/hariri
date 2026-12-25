## الأوامر

| الأمر | وش يسوي |
|---|---|
| `hariri new <name>` | مشروع جديد. و`--from 05-shop` يبدأ من مثال جاهز |
| `hariri dev [path]` | يشغّله ويحدّث الصفحة مع كل حفظ. `--port 3000` و`--host 0.0.0.0` |
| `hariri check [path]` | يفحص بدون تشغيل. و`--json` يطلّع النتيجة لبرنامج ثاني |
| `hariri test [path]` | يشغّل الاختبارات. و`--only text` لاختبارات اسمها فيه هالكلمة |
| `hariri build [path]` | النسخة النهائية في `dist`. و`--out folder` لمجلد ثاني، و`--static` ملفات عادية، و`--url https://me.github.io/my-site` لو تفتح من داخل مجلد، و`--maps` مع خرائط المصدر |
| `hariri run [path]` | يشغّل النسخة النهائية |
| `hariri format [paths]` | يرتب الملفات. `--check` يفحص بس، و`--ar` و`--en` يحوّل الكلمات |
| `hariri add <package>` | يضيف حزمة من `file:` أو `https:` أو `github:owner/name` أو `git+https:` أو `npm:` |
| `hariri remove <name>` | يشيلها |
| `hariri install` | يركّب المكتوب في `hariri.json`. و`--frozen` يرفض أي شي يخالف `hariri.lock` |
| `hariri pack` | يحزم مشروعك كحزمة تشاركها |
| `hariri show [path]` | كود الخادم اللي طلّعه المترجم. `--js` للمتصفح، و`--ast` للشجرة، و`--tokens` للرموز |
| `hariri film` | الأفلام اللي في المشروع |
| `hariri film play [name]` | معاينة تتحدث مع كل حفظ. `--port 3100` |
| `hariri film check [name]` | يلقى المشاكل. و`--text` يرسم كل فريم ويفحص الكلام اللي على الشاشة |
| `hariri film sheet [name]` | صفحة صور من الفيلم. `--count 24` |
| `hariri film frame [name] <time ...>` | صور لحظات تختارها: `1.5s` أو `400ms` أو `45f` |
| `hariri film export [name]` | ملف الفيديو. `--out file.mp4` و`--theme name` و`--set input=value` و`--with values.json` و`--quality 17` (صفر أعلى جودة، و40 أصغر حجم) |
| `hariri read <clip> [folder]` | يقيس مقطع جاهز ويكتبه كفيلم. و`--lang ar` يكتب الشرح بالعربي |
| `hariri compare <clip> <clip>` | كم يشبه المقطع الثاني الأول |
| `hariri guide [topic]` | اللغة في صفحة وحدة بالإنجليزي، لك أو لمساعد ذكي مثل Claude. والمواضيع: `language` و`design` و`from-html` و`words` و`films` و`recipes` و`errors` |
| `hariri lsp` | خادم اللغة للمحررات |
| `hariri version` | رقم النسخة |

`--lang ar` يطلّع الأخطاء والتنبيهات بالعربي، أو حط `HARIRI_LANG=ar` في البيئة. أما كلام الأوامر عن شغلها، مثل «No errors in 3 files»، فيبقى بالإنجليزي. و`--help` بعد أي أمر يعرض القائمة وما يسوي شي ثاني.

## ملف hariri.json

اختياري. هذي كل المفاتيح:

| المفتاح | وش يسوي |
|---|---|
| `name` و`version` | اسم المشروع ورقمه، تحتاجهم الحزم |
| `entry` | الملف الأول. لو تركته فهو `main.hariri` |
| `packages` | الحزم. يعبّيها `hariri add` |
| `include` | مجلدات خارج المشروع مسموح لـ `include` يقرأ منها: `["../shared"]` |
| `headers` | ترويسات HTTP إضافية لعنوان معين، أو لكل اللي يبدأ بنفس البداية: `{"/embed": {"cache-control": "no-store"}, "/*": {"x-team": "blue"}}` |
| `csp` | مصادر تسمح لها فوق السياسة المشددة: `{"script-src": ["https://js.stripe.com"]}` |
| `limits` | كم طلب في الدقيقة من كل عنوان: `{"read": 6000, "change": 600, "api": 1200, "upload": 60}`. وهذي القيم لو ما كتبته. و`false` مكان رقم تطفي هذا الحد، و`"limits": false` تطفيها كلها |
| `timezone` | توقيت `today` و`now.hour` والتواريخ و`every` في الخادم: `"Asia/Riyadh"`. بدونه يمشي على توقيت الجهاز اللي يشتغل عليه، ومتغير البيئة `TZ` يغلبه. وفي المتصفح الأوقات تطلع بتوقيت الزائر |
| `film` | قواعد الأفلام، مثل `{"safeArea": [60, 220, 140, 420], "readFrames": 8}`. كلها في [صفحة الأفلام](films.md) |

## متغيرات البيئة

| المتغير | وش يسوي | لو ما حطيته |
|---|---|---|
| `PORT` | المنفذ | 3000 |
| `HOST` | العنوان اللي يسمع عليه | 127.0.0.1 |
| `HARIRI_DATA` | مجلد قاعدة البيانات والملفات | `data` جنب dist |
| `TRUST_PROXY` | `1` لو قدامه خادم ثاني | مطفي |
| `HARIRI_BROWSER` | ملف برنامج المتصفح اللي يرسم الأفلام | Chrome وبعده Edge |
| `HARIRI_LANG` | لغة رسائل المترجم | en |
