# حريري · Hariri

[English](README.en.md)

الموقع: [rakaga66.github.io/hariri](https://rakaga66.github.io/hariri/). تجرّبها من المتصفح بدون تركيب في [الـ Playground](https://rakaga66.github.io/hariri/play/).

لغة وحدة لتطبيق الويب كامل: الصفحة وشكلها وحركتها، والبيانات وقواعد من يلمسها، وكود الخادم. تكتبها في ملف `.hariri`، والمترجم يقرر وش يشتغل في المتصفح ووش يشتغل في الخادم.

```hariri
app "Notes"

store Note
  body text 1..200
  at time = now
  read, create, delete everyone

page /
  title "Notes"
  var draft = ""
  h1 "Notes"
  form
    field draft "New note"
    button "Add" primary
    on submit
      add Note {body: draft}
      draft = ""
  list
    for n in Note by at desc
      item
        text n.body
```

هذا تطبيق كامل: قاعدة بيانات، وفحص للمدخلات في الطرفين، وتحديث مباشر بين النوافذ.

## التركيب على ويندوز

يحتاج [Node.js](https://nodejs.org) نسخة 24 أو أحدث، وما يحتاج أي حزمة ثانية ولا إنترنت.

نزّل `hariri-0.3.0.zip` من [صفحة النسخ](https://github.com/rakaga66/hariri/releases/latest)، فكّه، وافتح الطرفية داخل مجلده:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

بعدها افتح طرفية جديدة:

```powershell
hariri new my-site
cd my-site
hariri dev
```

إضافة المحرر (VS Code وAntigravity) في `editor/hariri-0.3.0.vsix`: ركّبها مع المثبّت بإضافة `-Editor`، أو من تبويب Extensions اختر Install from VSIX.

## فيديو بالكود

```powershell
hariri new my-film --from story
cd my-film
hariri film play
```

ومقطع جاهز يتحول لكود تعدّله: `hariri read clip.mp4 my-version`. التفاصيل في [دليل الأفلام](docs/ar/films.md). يحتاج ffmpeg وChrome أو Edge.

## تعلّمها

ابدأ من [التركيب والبداية](docs/ar/start.md)، وبعده سبعة فصول قصيرة أولها [أول صفحة](docs/ar/learn/1.md). وللشكل [التصميم والحركة](docs/ar/design.md)، ولو جاي من الويب [HTML وCSS وJavaScript في حريري](docs/ar/from-html.md). وبعدها [المرجع](docs/ar/reference.md) و[كل الكلمات والأوامر](docs/ar/words.md). و14 مشروع كامل في `examples/`، والموقع فيه Playground يشتغل داخل المتصفح.

## للشركات

`strict` تحت `app` يخلي المترجم يرفض أي شي مفتوح لزائر، وأي موقع برا، وأي ملف JavaScript، إلا لو انكتب باسمه. و`audit` يحفظ مين غيّر وش ومتى، والتلاعب فيه ينكشف. و`hariri strict` يكتب لك القائمة من برنامجك. التفاصيل واللي ما يقدر عليه في [المرجع](docs/ar/reference.md#23-الوضع-الصارم-وسجل-التدقيق)، والمثال في [examples/14-company](examples/14-company/main.hariri). وما فحصته للحين جهة أمنية مستقلة.

## خل وكيل الذكاء حقك يفهمها

ما فيه نموذج تدرّب على حريري، فاللي يخمّنها بيغلط. أعطه اللغة بالطريقة اللي تناسبه:

<div dir="rtl">

| وش تستخدم | وش تسوي |
|---|---|
| أي وكيل، في مشروع سواه `hariri new` | ولا شي. ملفات `AGENTS.md` و`CLAUDE.md` و`GEMINI.md` في المشروع تدله على `hariri guide` |
| Codex أو Cursor أو Copilot أو Gemini CLI أو Claude Code، لكل مشاريعك | `npx skills add rakaga66/hariri --skill hariri -g` |
| Claude Code، ومعها أخطاء المترجم بعد كل تعديل | `claude plugin marketplace add rakaga66/hariri` وبعدها `claude plugin install hariri@hariri` |
| ChatGPT أو Claude أو Gemini في المتصفح | أعطه هذا الملف: `https://raw.githubusercontent.com/rakaga66/hariri/main/llms-full.txt` |

</div>

والوكيل يشغّل `hariri check` بعد كل تعديل، وكل رسالة تقول وش الغلط ووينه وكيف يتصلح. الصف الثاني والثالث على حسب وثائق هالأدوات، وما تجرّبوا للحين. واللي يبي يعدّل اللغة نفسها يبدأ من [AGENTS.md](AGENTS.md).

## وين تلقى الأشياء

<div dir="rtl">

| المجلد أو الملف | وش فيه |
|---|---|
| [docs/ar](docs/ar/start.md) | الدليل من الصفر، سبعة فصول، والوصفات والمرجع بالعربي |
| [GUIDE_AR.md](GUIDE_AR.md) | نفس الدليل العربي في ملف واحد |
| [docs/en](docs/en/start.md) | The same documentation in English. The reference in English is [LANGUAGE_SPEC.md](LANGUAGE_SPEC.md) |
| [LANGUAGE_SPEC.md](LANGUAGE_SPEC.md) و[GRAMMAR.ebnf](GRAMMAR.ebnf) | المواصفة والقواعد الرسمية |
| [ARCHITECTURE.md](ARCHITECTURE.md) | كيف ينبني المترجم والـ runtime |
| [skills/hariri](skills/hariri/SKILL.md) و[llms-full.txt](llms-full.txt) | اللغة مكتوبة لوكلاء الذكاء: صفحة أساسية والمراجع جنبها، أو كلها في ملف واحد |
| `src/` | المترجم والـ runtime وسطر الأوامر وخادم اللغة، JavaScript بدون اعتماديات |
| `examples/` | 14 مشروع كامل |
| `site/` | الموقع الرسمي والـ Playground، مكتوبة بحريري |
| `bench/` | القياسات مقابل React وExpress، وتعيدها بـ `node bench/run.mjs` |
| `tests/` | كل الاختبارات: `node tests/all.mjs` |
| [FEATURES_STATUS.md](FEATURES_STATUS.md) | وش تحقق منه ووش باقي، مع الدليل |

</div>

## الموقع والـ Playground على جهازك

نفس الموقع المنشور، ويشتغل بدون إنترنت:

```powershell
node bin\hariri.js dev site
```

## الحالة

نسخة 0.3، تجربتها على ويندوز 11 مع Chrome وEdge. ما تجرّبت على macOS وLinux وFirefox وSafari. خادم واحد وقاعدة SQLite. التفاصيل في [ROADMAP.md](ROADMAP.md).

الترخيص [MIT](LICENSE). خطوط الموقع IBM Plex بترخيص [OFL](site/public/fonts/OFL.txt). واسم حريري وعنوان الصفحة الرئيسية رسم بخط ثمانية، وما يدخلون في ترخيص MIT.
