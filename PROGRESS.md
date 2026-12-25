# وين وصلنا

آخر تحديث: 2026-12-25.

| المرحلة | الحالة |
|---|---|
| دراسة وتصميم | خلصت |
| المترجم ووقت التشغيل | خلصت |
| سطر الأوامر والحزم | خلصت |
| خادم اللغة والإضافة | خلصت، وتجربتها على محرر مبني على VS Code |
| المشاريع الثلاثة عشر | خلصت |
| التصميم والحركة (0.2) | خلصت، والقياس في `tests/design.mjs` و`tests/coverage.mjs` |
| الموقع والـ Playground | خلصت، ومنشور على [rakaga66.github.io/hariri](https://rakaga66.github.io/hariri/). تنشر نسخة جديدة منه بـ `node tools/pages.mjs`، ويشتغل عندك بـ `node bin/hariri.js dev site` |
| الاختبارات والقياسات | خلصت، والناتج في [FEATURES_STATUS.md](FEATURES_STATUS.md) |
| الأفلام وقراءة المقاطع | خلصت، وتجربتها على مقطع حقيقي من 49.8 ثانية |
| ملفات تعريف Claude | خلصت، وتجربتها بوكيلين ما شافوا اللغة قبل. الإضافة نفسها ما تركبت في Claude Code |
| فحص مستقل | تم خمس مرات، والبنود في [CHANGELOG.md](CHANGELOG.md) |
| المثبّت والدليل العربي | خلصت، والمثبّت تجرب في مجلد مؤقت ومفتاح تسجيل تجريبي |

## لو بتكمل من جلسة ثانية

1. شغّل `node tests/all.mjs`. لازم كل المجموعات تنجح قبل أي تعديل. يحتاج Chrome وEdge.
2. اقرأ [ARCHITECTURE.md](ARCHITECTURE.md)، فيه وش يسوي كل ملف وترتيب أوامر البناء.
3. الشغل الجاي مرتب في [ROADMAP.md](ROADMAP.md).
4. بعد أي تعديل في المترجم أو وقت التشغيل: شغّل الاختبارات، ثم `node tools/status.mjs`، ثم `node tools/make.mjs` (يبني كل ملفات التوزيع بترتيبها)، ثم `node tests/install.mjs`.

القياسات تحتاج react وreact-dom وexpress وesbuild: `node bench/run.mjs size --modules <node_modules>`. اللغة نفسها ما تحتاج أي حزمة.
