# دليل حريري بالعربي

من التركيب لين النشر، بدون خبرة سابقة. نفس فصول الموقع في ملف واحد، ويتولد من `docs/ar` بالأمر `node tools/guide.mjs`.

- [التركيب والبداية](#التركيب-والبداية)
- [أول صفحة](#أول-صفحة)
- [الشكل](#الشكل)
- [التفاعل](#التفاعل)
- [البيانات](#البيانات)
- [الحسابات والصلاحيات](#الحسابات-والصلاحيات)
- [أكثر من صفحة وأكثر من ملف](#أكثر-من-صفحة-وأكثر-من-ملف)
- [اختبره وانشره](#اختبره-وانشره)
- [وصفات قصيرة](#وصفات-قصيرة)

## التركيب والبداية

### وش تحتاج

* ويندوز 10 أو 11. وماك ولينكس يشتغلون بنفس الملفات، بس ما جرّبناها عليهم للحين.
* [Node.js](https://nodejs.org) نسخة 24 أو أحدث. حريري يستخدم قاعدة بيانات SQLite اللي جاية معه.

تأكد من النسخة:

```sh
node --version
```

### ركّب حريري

1. نزّل `hariri-0.2.0.zip` من [صفحة النسخ على GitHub](https://github.com/rakaga66/hariri/releases/latest) وفكّه.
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

### المحرر

الإضافة تعطيك تلوين، وإكمال، والأخطاء تحت السطر وأنت تكتب، والذهاب للتعريف، والترتيب عند الحفظ. موجودة في مجلد `editor` داخل نفس الملف المضغوط باسم `hariri-0.2.0.vsix`. بدونها يفتح المحرر ملفات `.hariri` كنص عادي.

لـ VS Code وAntigravity، المثبّت يركّبها معه:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Editor
```

أو ركّبها بيدك:

1. افتح تبويب الإضافات في المحرر.
2. من قائمة النقاط الثلاث اختر Install from VSIX.
3. اختر الملف.

بعدها افتح ملف `.hariri` واضغط زر التشغيل فوق يمين المحرر، والصفحة تفتح جنبه.

### Claude والمساعدات الثانية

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

### أول مشروع

```sh
hariri new my-site
cd my-site
hariri dev
```

افتح `http://localhost:3000`. عدّل `main.hariri` واحفظ، والصفحة تتحدّث لحالها.

تبي تبدأ من مثال جاهز؟ اكتب `hariri new shop --from 05-shop`. الأسماء كلها في [صفحة الأمثلة](examples).

الخطوة الجاية: [الفصل الأول](#أول-صفحة).

---

## أول صفحة

ما تحتاج تعرف أي لغة قبل حريري. تحتاج جهاز، ومحرر نصوص، ونص ساعة لكل فصل.

### جهّز المشروع

بعد [التركيب](#التركيب-والبداية) افتح الطرفية واكتب:

```sh
hariri new my-site
cd my-site
hariri dev
```

افتح `http://localhost:3000` في المتصفح، وافتح الملف `main.hariri` في محررك. خلهم جنب بعض: كل ما تحفظ الملف تتحدّث الصفحة لحالها.

### اكتب صفحتك

امسح كل اللي في الملف واكتب هذا:

```hariri
app "محل القهوة"
  languages ar

page /
  title "الرئيسية"
  h1 "قهوة تتحمّص كل صباح"
  text "نفتح من 6 الصباح لين 11 الليل."
  link "شف المكان على الخريطة" to "https://maps.example.com"
```

احفظ، وشف الصفحة.

### وش اللي كتبته

* `app` اسم موقعك. و`languages ar` تقول إنه عربي، فالصفحة تصير من اليمين لليسار لحالها.
* `page /` صفحة عنوانها `/`، يعني الرئيسية.
* `title` الاسم اللي يطلع في تبويب المتصفح وفي قوقل.
* `h1` العنوان الكبير، و`text` فقرة، و`link` رابط.

**المسافة في أول السطر مهمة.** الأسطر اللي تحت `page` داخلة مسافتين، وهذا اللي يقول إنها تابعة لها. الأمر `hariri format` يخلي كل مستوى مسافتين. والسطر اللي ما يطابق أي مستوى تطلع له رسالة تقول كم مسافة يقبل المكان، لأن التخمين ممكن يغيّر معنى البرنامج.

### الكلمات بالعربي

لو تحب تكتب الكلمات نفسها بالعربي، هذا نفس البرنامج بالضبط:

```hariri
تطبيق "محل القهوة"
  لغات ar

صفحة /
  عنوان_الصفحة "الرئيسية"
  عنوان "قهوة تتحمّص كل صباح"
  نص "نفتح من 6 الصباح لين 11 الليل."
```

الأمر `hariri format --ar` يحوّل ملفك لكلمات عربية، و`hariri format --en` يرجعها إنجليزية. باقي الفصول بالكلمات الإنجليزية لأنها أقصر على لوحة المفاتيح.

### لو غلطت

اكتب `titel` بدل `title` واحفظ. تطلع لك رسالة تقول وين الغلط ووش قصدك:

```hariri wrong
page /
  titel "الرئيسية"
  h1 "أهلًا"
```

ما تحتاج تحفظ شي. الرسالة تكفيك.

> جرّب: أضف قسم «المنيو» بعنوان `h2` وثلاث فقرات تحته.

---

## الشكل

في حريري تكتب الشكل جنب العنصر نفسه. ما فيه ملف ثاني ولا أسماء كلاسات.

### كلمات الشكل

```hariri
page /
  title "المنيو"
  h1 "المنيو" size 2rem..3.5rem
  text "كل المشروبات تنعمل قدامك." muted
  card pad 6 gap 2
    h2 "قهوة سعودية"
    text "هيل وزعفران" muted
    strong "12 ريال" color brand
```

* `size 2rem..3.5rem` مقاس يكبر ويصغر مع الشاشة. النقطتين تعني «من كذا إلى كذا».
* `muted` لون أخف، و`color brand` لون موقعك.
* `pad` المسافة داخل الصندوق، و`gap` المسافة بين اللي داخله. الرقم درجات، وكل درجة ربع rem.

### جنب بعض أو تحت بعض

`column` يحط العناصر تحت بعض، و`row` جنب بعض، و`grid` في أعمدة:

```hariri
shape Drink
  name text
  price money

let drinks = [Drink("قهوة سعودية", money(12)), Drink("فلات وايت", money(17)), Drink("شاي كرك", money(8))]

page /
  title "المنيو"
  h1 "المنيو"
  grid min 14rem gap 4
    for d in drinks
      card
        row between
          strong d.name
          text d.price.format
```

`grid min 14rem` تقول: كل عمود 14rem على الأقل. على الجوال يصير عمود واحد، وعلى الشاشة الكبيرة يصير أكثر، بدون ما تكتب شي زيادة.

### ألوان موقعك

حط ألوانك مرة وحدة فوق في `theme`:

```hariri
theme
  brand #7a4b24 dark #e0b48a
  radius 10px

page /
  title "الألوان"
  button "اطلب الآن" primary
```

اللون الثاني بعد `dark` للوضع الداكن. ولو اخترت لونين ما ينقرون فوق بعض، المترجم ينبهك ويقول لك كم التباين.

### حالات خاصة

```hariri view
box pad 8 bg surface radius 12px phone(pad 4) hover(shadow 2)
  text "على الجوال الحشوة أصغر، ولما يمر المؤشر يطلع ظل."
```

`phone(…)` للجوال، و`wide(…)` للشاشة العريضة، و`hover(…)` لما يمر المؤشر، و`dark(…)` للوضع الداكن.

التدرجات والشبكات والحركة مع التمرير والرسم في [التصميم والحركة](docs/ar/design.md). ولو تعرف CSS من قبل، [هذا الجدول](docs/ar/from-html.md) يعطيك الكلمة المقابلة لكل شي.

> جرّب: غيّر `brand` للون محلك، وأضف مشروب رابع في القائمة.

---

## التفاعل

الصفحة تتفاعل لما يكون فيها شي يتغير. الشي اللي يتغير اسمه `var`.

### عدّاد

```hariri
page /
  title "العدّاد"
  var cups = 1
  let price = cups * 12
  h1 "{cups} فنجال"
  row
    button "أنقص" disabled if cups == 1 -> cups -= 1
    button "زد" primary -> cups += 1
  text "المجموع {price} ريال"
```

* `var cups = 1` قيمة تتغير، وتبدأ من 1.
* `let price = cups * 12` قيمة محسوبة. كل ما تغيرت `cups` تغيرت لحالها.
* `->` معناها «لما ينضغط سوّ كذا».
* الأقواس `{ }` داخل النص تحط القيمة مكانها.

ما تكتب كود يحدّث الشاشة. تغيّر القيمة، والشاشة تتبعها.

### خانات

```hariri
page /
  title "الطلب"
  var name = ""
  var size = "وسط"
  var sugar = no
  field name "اسمك"
  pick size "الحجم" from ["صغير", "وسط", "كبير"]
  check sugar "مع سكر"
  if name.trim.empty
    text "اكتب اسمك عشان نناديك." muted
  else
    text "{name}، {size}{if sugar then " مع سكر" else ""}"
```

الخانة مربوطة بالمتغير: تكتب فيها فيتغير، ويتغير فتتحدث. والنص الثاني بعد المتغير هو اسم الخانة، ويقراه قارئ الشاشة للي ما يشوف. لو نسيته المترجم يذكرك.

### التكرار والقوائم

```hariri
var cart list text = [] saved

page /
  title "السلة"
  var item = ""
  form
    field item "صنف"
    button "أضف" primary
    on submit
      cart.add(item)
      item = ""
  for c, i in cart
    row between
      text "{i + 1}. {c}"
      button "شيله" quiet -> cart.removeat(i)
  else
    text "السلة فاضية" muted
```

المتغير اللي فوق الصفحات تشترك فيه كل الصفحات. و`saved` تخليه محفوظ في متصفح الزائر حتى لو سكّر الصفحة. و`else` بعد `for` تطلع لما تكون القائمة فاضية.

### حركة بسيطة

```hariri view
var open = no
button "التفاصيل" -> open = not open
if open
  card enter rise exit fade
    text "نحمّص 5 كيلو كل صباح."
```

`enter` حركة الظهور، و`exit` حركة الاختفاء. واللي طالب من جهازه يقلل الحركة ما تطلع له.

> جرّب: خلّ زر «أنقص» في العدّاد يطلع رسالة `notice "أقل شي فنجال"` بدل ما يتعطل.

---

## البيانات

لين الحين كل شي يعيش في متصفح الزائر. عشان تحفظ بيانات للكل تحتاج `store`، وهو جدول محفوظ في الخادم.

### دفتر الزوار

```hariri
app "دفتر الزوار"
  languages ar

store Entry
  name text 2..40
  words text 1..200
  at time = now
  read, create everyone

page /
  title "دفتر الزوار"
  var name = ""
  var words = ""
  h1 "وقّع في الدفتر"
  form
    field name "اسمك"
    area words "كلمتك"
    button "وقّع" primary
    on submit
      add Entry {name: name, words: words}
      words = ""
      notice "وصلت كلمتك" good
  for e in Entry by at desc limit 50
    card gap 1 enter rise
      strong e.name
      text e.words
      small e.at.ago muted
```

افتح الصفحة في نافذتين واكتب في وحدة. تطلع في الثانية لحالها.

### وش صار هنا

* `store Entry` جدول اسمه Entry، وكل سطر تحته حقل ونوعه.
* `text 2..40` يعني نص من حرفين إلى 40. هذا الشرط ينفحص في الخانة، وفي الخادم، وداخل قاعدة البيانات. كتبته مرة وحدة.
* `= now` القيمة لو ما أرسلتها.
* `add Entry {…}` يضيف صف.
* `Entry by at desc limit 50` آخر خمسين، الأحدث فوق.

ما كتبت API، ولا اتصال بقاعدة بيانات، ولا كود يحدّث القائمة. المترجم سوّاها.

### مين يقدر يسوي وش

`read, create everyone` هي القواعد. أي شي ما كتبت له قاعدة ممنوع على الكل. جرّب تضيف زر حذف بدون قاعدة:

```hariri wrong
store Entry
  name text
  read, create everyone

page /
  title "الدفتر"
  for e in Entry
    button "احذف {e.name}" -> delete e
```

المترجم يوقفك، لأن محد يقدر يحذف.

### البحث والترتيب

```hariri act
let cheap = Post where price < money(20) by price
let found = Post where title.has("قهوة")
let total = Post.count
let sum = Post.sum(.price)
print [cheap.count, found.count, total]
print sum.format
```

### بيانات البداية

`seed` تشتغل مرة وحدة لما تكون قاعدة البيانات جديدة:

```hariri
store Drink
  name text unique
  price money
  read everyone

seed
  add Drink {name: "قهوة سعودية", price: money(12)}
  add Drink {name: "شاي كرك", price: money(8)}

page /
  title "المنيو"
  for d in Drink by price
    text "{d.name}، {d.price.format}"
```

وين تنحفظ؟ وأنت تطوّر: في الملف `.hariri/dev.db` داخل مشروعك. وقّف `hariri dev` وامسح الملف وتبدأ من جديد.

> جرّب: أضف حقل `stars int 1..5 = 5` وخانة `slider` له، وارسم النجوم بـ `"★".repeat(e.stars)`.

---

## الحسابات والصلاحيات

تضيف تسجيل ودخول، وتكتب مين يشوف كل سجل ومين يعدله جنب البيانات نفسها.

### التسجيل والدخول

```hariri
app "مذكراتي"
  languages ar

store User
  email email unique
  password password
  name text 2..40
  login by email
  read when it == me

store Diary
  body text 1..2000
  owner User = me
  at time = now
  read when owner == me
  create when me
  delete when owner == me

page /
  title "مذكراتي"
  if me
    Mine()
  else
    Door()

view Door()
  var email = ""
  var password = ""
  var name = ""
  var fresh = no
  h1 (if fresh then "حساب جديد" else "ادخل")
  form
    field email "البريد" name "email"
    field password "كلمة السر" name "password"
    if fresh
      field name "اسمك"
    button (if fresh then "سجّل" else "ادخل") primary
    on submit
      if fresh
        signup({email: email, password: password, name: name})
      else
        login(email, password)
  button (if fresh then "عندي حساب" else "ما عندي حساب") quiet -> fresh = not fresh

view Mine()
  var body = ""
  row between
    h1 "أهلًا {me?.name ?? ""}"
    button "اطلع" quiet -> logout()
  form
    area body "وش صار اليوم؟"
    button "احفظ" primary
    on submit
      add Diary {body: body}
      body = ""
  for d in Diary by at desc
    card
      text d.body prewrap
      row between
        small d.at.date muted
        button "احذف" quiet little -> delete d
```

* `login by email` تخلي هذا المخزن هو مخزن الحسابات، وتعطيك `me` و`signup` و`login` و`logout`.
* `password password` نوع خاص: ينحفظ مشفّر، ومستحيل تعرضه في صفحة. لو حاولت يوقفك المترجم. والخانة في الصفحة تخفي المكتوب لحالها، لأن نصها رايح لكلمة سر.
* `owner User = me` كل مذكرة لها صاحب، ويتعبّى لحاله.

### القاعدة هي الحماية

`read when owner == me` ما هي للشكل. الخادم يطبقها على كل طلب، وتدخل في استعلام قاعدة البيانات نفسه. حتى لو أحد فتح أدوات المتصفح وأرسل طلب بيده، ما توصله مذكرة غيره.

### صفحات لناس معينين

```hariri
store User
  email email unique
  password password
  role member | admin = member
  login by email
  read when it == me or me.role == admin

page /
  title "الرئيسية"
  text "للجميع"

page /admin needs me.role == admin else /
  title "الإدارة"
  for u in User
    text u.email
```

اللي ما تنطبق عليه `needs` يروح للصفحة اللي بعد `else`، وبيانات الصفحة ما تطلع من الخادم أصلًا.

### لما تحتاج أكثر من قاعدة

لو العملية تلمس أكثر من شي، أو فيها شرط ما يكفيه `when`، سوّها دالة موثوقة:

```hariri
store Coupon
  code text unique
  left int 0..

trusted fn redeem(typed text) text needs everyone
  let c = (Coupon where code == typed).first
  if not c
    fail "الكوبون غير صحيح"
  if c.left == 0
    fail "خلص الكوبون"
  c.left -= 1
  return "تم الخصم"

page /
  title "الكوبون"
  var code = ""
  form
    field code "الكوبون"
    button "طبّقه"
    on submit
      notice redeem(code) good
```

`trusted` تتجاوز القواعد، عشان كذا لازم تكتب `needs` وتقول مين يناديها. و`fail` توقف العملية، وترجع كل شي مثل ما كان، وتوصل الرسالة للزائر.

> جرّب: أضف حقل `mood` من نوع `kind` بثلاث حالات، وخلّ صاحب المذكرة يختاره بـ `pick`.

---

## أكثر من صفحة وأكثر من ملف

لما يكبر الموقع تقسمه صفحات وقطع وملفات، والمترجم يفحص الروابط بينها.

### صفحات وروابط

```hariri
store Drink
  name text
  about text = ""
  read everyone

page /
  title "المنيو"
  for d in Drink
    link d.name to /drink/{d.id}

page /drink/{id text}
  let drink = Drink(id) else missing
  title drink.name
  h1 drink.name
  text drink.about
  link "رجوع للمنيو" to /
```

`{id text}` جزء من العنوان يتغير. و`else missing` تعرض صفحة «غير موجود» لو الصف مو موجود. ولو كتبت رابط لصفحة ما هي موجودة، المترجم يعلمك قبل الزائر.

### الإطار المشترك

```hariri
layout
  header edge bottom
    row between pad 4
      strong "محل القهوة"
      nav
        row
          link "المنيو" to /
          link "عن المحل" to /about
  main
    slot
  footer pad 6
    small "الرياض، حي النخيل" muted

page /
  title "المنيو"
  h1 "المنيو"

page /about
  title "عن المحل"
  h1 "عن المحل"
```

`layout` يلف كل الصفحات، و`slot` مكان الصفحة داخله. والصفحة اللي ما تبيها داخل الإطار اكتب بعد عنوانها `bare`.

### عنصر من صنعك

لما تتكرر قطعة، سمّها:

```hariri
view Price(amount money, was money? = none)
  row gap 2 items baseline
    strong amount.format color brand
    if was
      small was.format strike muted

page /
  title "العروض"
  Price(money(12))
  Price(money(9), was: money(14))
```

### قسّم الملفات

الملف الواحد يكفي لين مئات الأسطر. لما يكبر، انقل قطعة لملف ثاني:

```hariri part
-- parts.hariri
view Logo()
  strong "محل القهوة"

-- main.hariri
use Logo from "./parts"
```

كل شي في الملف الثاني متاح، تاخذ اللي تبي باسمه.

### لغتين

```hariri
app ar"محل القهوة" en"The coffee shop"
  languages ar en
  currency SAR

layout
  header
    link (if lang == "ar" then "English" else "العربية") to here(if lang == "ar" then "en" else "ar")
  main
    slot

page /
  title ar"المنيو" en"Menu"
  h1 ar"قهوة اليوم" en"Coffee of the day"
  text money(12).format
```

العربي على `/` والإنجليزي على `/en`. الاتجاه والأرقام والتواريخ والعملة تتبع اللغة. ولو نسيت ترجمة وحدة، المترجم يقول لك أي وحدة.

> جرّب: انقل `Price` لملف `parts.hariri` واستخدمه من صفحتين.

---

## اختبره وانشره

### الاختبارات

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

### النسخة النهائية

```sh
hariri build
hariri run
```

`build` يطلّع مجلد `dist` فيه كل شي: الصفحات، والخادم، وملف `start.js`. و`run` يشغّله عندك عشان تتأكد.

* **موقع بدون بيانات:** `hariri build --static` يطلّع ملفات عادية ترفعها على أي استضافة ملفات. لو الموقع بيفتح من داخل مجلد، مثل GitHub Pages، عطه عنوانه عشان كل رابط يبدأ من المكان الصح: `hariri build --static --url https://me.github.io/my-site`.
* **موقع فيه بيانات:** يحتاج جهاز أو سيرفر فيه Node.js 24. انسخ `dist` له وشغّل `node start.js`.

### إعدادات الخادم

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

### وين تروح بعد كذا

* [الأمثلة](examples): ثلاث عشر مشروع كامل تفتحها وتعدّل عليها.
* [المرجع](docs/ar/reference.md): كل شي في اللغة.
* [كل الكلمات والأوامر](docs/ar/words.md).

---

## وصفات قصيرة

كل وصفة برنامج كامل. انسخها في `main.hariri` وشغّلها.

### بحث وأنت تكتب

```hariri
store Product
  name text
  read everyone

seed
  for n in ["شاي أسود", "شاي أخضر", "قهوة", "كاكاو"]
    add Product {name: n}

page /
  title "المنتجات"
  var q = ""
  h1 "المنتجات"
  field q "ابحث"
  for p in Product where name.has(q) by name limit 50
    text p.name
  else
    text "ما لقينا «{q}»" muted
```

البحث يصير في قاعدة البيانات، مو في المتصفح. فلو عندك عشرة آلاف منتج، يوصل للزائر خمسين بس.

### عرض المزيد

```hariri
store Post
  title text
  at time = now
  read everyone

page /
  title "المدونة"
  var shown = 10
  h1 "المدونة"
  for p in Post by at desc limit shown
    text p.title
  if Post.count > shown
    button "عرض المزيد" quiet -> shown += 10
```

### رفع صورة

```hariri
store Photo
  picture image
  words text 1..120
  at time = now
  read, create everyone

page /
  title "الألبوم"
  var picture image? = none
  var words = ""
  h1 "الألبوم"
  form
    pick picture "الصورة"
    field words "وصفها"
    button "ارفعها" primary disabled if not picture
    on submit
      if picture
        add Photo {picture: picture, words: words}
        picture = none
        words = ""
  grid min 12rem gap 4
    for p in Photo by at desc limit 60
      image p.picture alt p.words ratio 1 cover radius 8px
```

الخادم يتأكد إن الملف صورة فعلًا من محتواه، مو من اسمه.

### وضع داكن بزر

```hariri
page /
  title "الوضع الداكن"
  h1 "الإعدادات"
  toggle dark "الوضع الداكن"
```

الألوان لها نسخة داكنة جاهزة، وأول مرة تتبع إعداد جهاز الزائر.

### رقم حي من بيانات الكل

```hariri
store Vote
  choice text
  read, create everyone

page /
  title "تصويت"
  let total = Vote.count
  h1 "شاي ولا قهوة؟"
  for c in ["شاي", "قهوة"]
    let n = (Vote where choice == c).count
    row between items center
      button c -> add Vote {choice: c}
      progress (if total == 0 then 0 else n / total) spoken "نصيب {c}" grow
      text "{n}"
```

افتحها في جهازين وصوّت من واحد.

### كلام مع خدمة خارجية

```hariri
shape Weather
  degrees num

server fn weather(city text) Weather
  let r = http.get("https://weather.example/api?city={city.slug}")
  if not r.ok
    fail "خدمة الطقس ما ردت"
  return Weather(r.json.get("degrees")?.num ?? 0)

page /
  title "الطقس"
  var city = "الرياض"
  var now_ num? = none
  field city "المدينة"
  button "كم الحرارة؟" -> now_ = weather(city).degrees
  if now_
    h1 "{now_} درجة"
```

الطلب يطلع من الخادم، فلو تحتاج مفتاح حطه بـ `secret` وما يشوفه أحد.

### شغل كل يوم

```hariri
store Basket
  made time = now
  read, create everyone

every 1d
  for b in Basket where made < now - 7d
    delete b

page /
  title "السلال"
  text "{Basket.count} سلة هذا الأسبوع"
```

### API لتطبيق ثاني

```hariri
store Book
  title text 1..200
  year int 0..3000
  read, create everyone

api GET /api/books(limit int 1..100 = 20)
  return Book by title limit limit

api POST /api/books(title text 1..200, year int 0..3000)
  return add Book {title: title, year: year}

page /
  title "الكتب"
  text "{Book.count} كتاب"
```

المدخلات تنفحص بنفس الأنواع. طلب ناقص يرجع 400 ومعه السبب.

### حجوزات: وقت واحد لشخص واحد

```hariri
app "الحلاق"
  languages ar

store User
  email email unique
  password password
  owner flag = User.count == 0
  login by email
  read when it == me

-- "2027-01-05 14" ما تنكتب إلا مرة، فما ينحجز الوقت مرتين
store Booking
  slot text unique
  by User = me
  read, delete when by == me or me.owner

trusted fn book(day text, hour int) needs me
  if hour < 10 or hour > 21
    fail "المحل مقفل في هالساعة"
  let wanted = "{day} {hour}"
  if (Booking where slot == wanted).count > 0
    fail "هالوقت محجوز"
  add Booking {slot: wanted}

page / needs me else /in
  title "المواعيد"
  var hour = 10
  h1 "المواعيد"
  field hour "الساعة"
  button "احجز" -> book("2027-01-05", hour)
  for b in Booking by slot
    text b.slot

page /in
  title "حساب جديد"
  h1 "حساب جديد"
  var email = ""
  var password = ""
  form
    field email "البريد"
    field password "كلمة السر"
    button "سجّل"
    on submit
      signup({email: email, password: password})
      go /

test "الوقت ينحجز مرة، وما يحذفه إلا صاحبه"
  let sam = add User {email: "sam@a.co", password: "long-enough-1"}
  let ali = add User {email: "ali@a.co", password: "long-enough-1"}
  as sam
    book("2027-01-05", 14)
  as ali
    expect book("2027-01-05", 14) fails "محجوز"
    expect Booking.count == 0
  let b = Booking.first
  if b
    as ali
      expect delete b fails
      expect ali.owner = yes fails
    as sam
      delete b
  expect Booking.count == 0

test "أول حساب هو المالك، وهو بس"
  for who in ["sam@a.co", "ali@a.co", "lia@a.co"]
    as none
      let p = visit /in
      p.fill("البريد", who)
      p.fill("كلمة السر", "long-enough-1")
      p.click("سجّل")
      expect p.sees("المواعيد")
  expect (User where owner).map(u => u.email).join(" ") == "sam@a.co"
```

اللي يضمن هو `unique`، حتى لو ضغط اثنين في نفس اللحظة. والفحص اللي قبله عشان تطلع رسالة واضحة. و`owner` تبدأ بـ«نعم» لما ما يكون فيه ولا حساب، فأول واحد يسجّل هو المالك: سجّل أنت قبل ما تعطي العنوان لأحد.

ولو المحل يستخدم `today` أو `now.hour`، اكتب توقيته في `hariri.json`، مثل `"timezone": "Asia/Riyadh"`. أغلب الخوادم المستأجرة على توقيت لندن.

### نافذة تأكيد قبل الحذف

```hariri
store Note
  body text
  read, delete everyone

page /
  title "الملاحظات"
  for n in Note
    row between
      text n.body
      button "احذف" danger little
        on click
          if confirm("تحذفها؟ ما ترجع.")
            delete n
```

### مكتبة JavaScript

حط الملف `clock.js` جنب `main.hariri`:

```js
export function clock(box, zone) {
  const draw = () => { box.textContent = new Date().toLocaleTimeString('ar', { timeZone: zone() }) }
  const t = setInterval(draw, 1000)
  box.watch(draw)
  return () => clearInterval(t)
}
```

```hariri part
use js "./clock.js"
  client fn clock(zone text)

page /
  title "الساعة"
  var zone = "Asia/Riyadh"
  choice zone "المدينة" from ["Asia/Riyadh", "Europe/London"]
  native clock(zone)
```
