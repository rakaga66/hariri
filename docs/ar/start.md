# التركيب والبداية

## وش تحتاج

* ويندوز 10 أو 11. وماك ولينكس يشتغلون بنفس الملفات، بس ما جرّبناها عليهم للحين.
* [Node.js](https://nodejs.org) نسخة 24 أو أحدث. حريري يستخدم قاعدة بيانات SQLite اللي جاية معه.

تأكد من النسخة:

```sh
node --version
```

## ركّب حريري

1. نزّل `hariri-0.1.1.zip` من [صفحة النسخ على GitHub](https://github.com/rakaga66/hariri/releases/latest) وفكّه.
2. اضغط بالزر اليمين على `install.ps1` واختر Run with PowerShell. أو من الطرفية:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

المثبّت ينسخ حريري إلى `%USERPROFILE%\.hariri-lang` ويضيفه لـ PATH حق حسابك. ما يحتاج صلاحيات مدير، وما ينزّل شي من الإنترنت.

افتح طرفية جديدة وجرّب:

```sh
hariri version
```

لو تبي تشيله بعدين (مشاريعك تبقى):

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.hariri-lang\uninstall.ps1"
```

## المحرر

الإضافة تعطيك تلوين، وإكمال، والأخطاء تحت السطر وأنت تكتب، والذهاب للتعريف، والترتيب عند الحفظ. موجودة في مجلد `editor` داخل نفس الملف المضغوط باسم `hariri-0.1.1.vsix`. بدونها يفتح المحرر ملفات `.hariri` كنص عادي.

لـ VS Code وAntigravity، المثبّت يركّبها معه:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Editor
```

أو ركّبها بيدك:

1. افتح تبويب الإضافات في المحرر.
2. من قائمة النقاط الثلاث اختر Install from VSIX.
3. اختر الملف.

بعدها افتح ملف `.hariri` واضغط زر التشغيل فوق يمين المحرر، والصفحة تفتح جنبه.

## Claude والمساعدات الثانية

حريري أجدد من المساعدات الذكية، فلو خمّنتها بتغلط. كل مشروع يسويه `hariri new` فيه ملفات `AGENTS.md` و`CLAUDE.md` و`GEMINI.md` تدلها على `hariri guide`: اللغة كلها في صفحة وحدة، والتفصيل وراها. يطلع من النسخة اللي ركّبتها وما يحتاج إنترنت.

مستودع اللغة على GitHub هو `rakaga66/hariri`، ومنه ثلاث طرق ثانية:

* **محادثة في المتصفح مثل ChatGPT**: أعطها ملف واحد فيه اللغة كلها، `https://raw.githubusercontent.com/rakaga66/hariri/main/llms-full.txt`.
* **Codex وCursor وCopilot وGemini CLI وClaude Code**، مرة وحدة لكل مشاريعك:

```sh
npx skills add rakaga66/hariri --skill hariri -g
```

* **Claude Code**، ومعها أخطاء المترجم بعد كل تعديل:

```sh
claude plugin marketplace add rakaga66/hariri
claude plugin install hariri@hariri
```

## أول مشروع

```sh
hariri new my-site
cd my-site
hariri dev
```

افتح `http://localhost:3000`. عدّل `main.hariri` واحفظ، والصفحة تتحدّث لحالها.

تبي تبدأ من مثال جاهز؟ اكتب `hariri new shop --from 05-shop`. الأسماء كلها في [صفحة الأمثلة](../../examples).

الخطوة الجاية: [الفصل الأول](learn/1.md).
