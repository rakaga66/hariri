## الاختبارات

الاختبار يفتح الصفحة ويضغط ويكتب مثل الزائر، على قاعدة بيانات فاضية:

```hariri
store Entry
  name text 2..40
  read, create everyone

page /
  title "الدفتر"
  var name = ""
  form
    field name "اسمك"
    button "وقّع"
    on submit -> add Entry {name: name}
  for e in Entry
    text e.name

test "زائر يوقّع"
  let p = visit /
  p.fill("اسمك", "نورة")
  p.click("وقّع")
  expect p.sees("نورة")
  expect Entry.count == 1

test "الاسم القصير ينرفض"
  expect add Entry {name: "ن"} fails
```

`fails` تقول إن الشي لازم ينرفض. وتجي بعد نداء دالة أو تغيير أو حذف: `expect delete entry fails`.

شغّلها بـ `hariri test`. وللدوال الصغيرة اكتب مثال تحتها، وينفحص مع كل ترجمة:

```hariri
fn vat(price num) num = (price * 0.15).round(2)
  expect vat(100) == 15
```

## النسخة النهائية

```sh
hariri build
hariri run
```

`build` يطلّع مجلد `dist` فيه كل شي: الصفحات، والخادم، وملف `start.js`. و`run` يشغّله عندك عشان تتأكد.

* **موقع بدون بيانات:** `hariri build --static` يطلّع ملفات عادية ترفعها على أي استضافة ملفات. لو الموقع بيفتح من داخل مجلد، مثل GitHub Pages، عطه عنوانه عشان كل رابط يبدأ من المكان الصح: `hariri build --static --url https://me.github.io/my-site`.
* **موقع فيه بيانات:** يحتاج جهاز أو سيرفر فيه Node.js 24. انسخ `dist` له وشغّل `node start.js`.

## إعدادات الخادم

كلها متغيرات بيئة:

| المتغير | وش يسوي | لو ما حطيته |
|---|---|---|
| `PORT` | رقم المنفذ | 3000 |
| `HOST` | العنوان اللي يسمع عليه. حط `0.0.0.0` عشان يوصله غير جهازك | 127.0.0.1 |
| `HARIRI_DATA` | مجلد قاعدة البيانات والملفات المرفوعة | `data` جنب مجلد dist |
| `TRUST_PROXY` | حط `1` لو قدامه nginx أو Caddy أو Cloudflare | مطفي |

والأسرار اللي كتبتها بـ `secret` تنقرأ من البيئة بنفس الاسم. وقت التطوير حطها في ملف `.env`، ولا ترفعه مع الكود.

قبل ما تفتحه للناس:

1. حط قدامه خادم يعطيك https، مثل Caddy.
2. خذ نسخة من مجلد البيانات كل يوم. هو ملف SQLite واحد مع مجلد الملفات.
3. شغّل `hariri test` قبل كل نسخة.

## وين تروح بعد كذا

* [الأمثلة](/examples): ثلاث عشر مشروع كامل تفتحها وتعدّل عليها.
* [المرجع](/reference): كل شي في اللغة.
* [كل الكلمات والأوامر](/api).
