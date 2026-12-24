لين الحين كل شي يعيش في متصفح الزائر. عشان تحفظ بيانات للكل تحتاج `store`، وهو جدول محفوظ في الخادم.

## دفتر الزوار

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

## وش صار هنا

* `store Entry` جدول اسمه Entry، وكل سطر تحته حقل ونوعه.
* `text 2..40` يعني نص من حرفين إلى 40. هذا الشرط ينفحص في الخانة، وفي الخادم، وداخل قاعدة البيانات. كتبته مرة وحدة.
* `= now` القيمة لو ما أرسلتها.
* `add Entry {…}` يضيف صف.
* `Entry by at desc limit 50` آخر خمسين، الأحدث فوق.

ما كتبت API، ولا اتصال بقاعدة بيانات، ولا كود يحدّث القائمة. المترجم سوّاها.

## مين يقدر يسوي وش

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

## البحث والترتيب

```hariri act
let cheap = Post where price < money(20) by price
let found = Post where title.has("قهوة")
let total = Post.count
let sum = Post.sum(.price)
print [cheap.count, found.count, total]
print sum.format
```

## بيانات البداية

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
