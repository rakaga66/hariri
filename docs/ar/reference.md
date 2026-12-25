<!-- Written by tools/site.mjs. Change the source, not this file: site/reference.ar.md -->
# مرجع اللغة

## 1. البرنامج

البرنامج ملف `.hariri` واحد، أو أكثر من ملف تجمعهم `use`. الملف الواحد فيه الواجهة وشكلها، والبيانات، وقواعد مين يلمسها، وكود الخادم. والمترجم يقرر وش يشتغل في المتصفح ووش يشتغل في الخادم.

```hariri
app "Notes"

store Note
  body text 1..200
  at time = now
  read, create, delete everyone

page /
  title "Notes"
  var draft = ""
  form
    field draft "New note"
    button "Add" primary
    on submit
      add Note {body: draft}
      draft = ""
  for n in Note by at desc
    row between
      text n.body
      button "Delete" quiet -> delete n
  else
    text "Nothing yet" muted
```

## 2. كتابة البرنامج

* الأجزاء تتحدد بالمسافة: مسافتين لكل مستوى. والأمر `hariri format` يرتبها، إلا السطر اللي ما يطابق أي مستوى: هذا خطأ يقول لك كم مسافة يقبل المكان.
* `--` تبدأ تعليق. و`---` تعليق توثيق يظهر في المحرر.
* السطر اللي يبدأ بـ `~` أو `|>` تكملة للي فوقه.
* الأسماء بأي لغة. وكل كلمة في حريري لها مرادف عربي بنفس المعنى (القسم 19).
* الرموز `،` و`؟` والأرقام من `٠` إلى `٩` تنقرأ مثل `,` و`?` و`0` إلى `9`.

### القيم

```hariri act
let a = 12
let b = 3.5
let c = "text with {a + 1} inside"
let d = yes
let e = none
let f = [1, 2, 3]
let g = {name: "Sam", age: 30}
let h = 1h + 30m
let i = """
  several
  lines
  """
let j = money(19.99)
let k = time(2025, 3, 9)
let l = #0a6b52
print [a, b, f.count, g.age, i.length]
print [c, j.format, k.iso, h.text]
print d and e == none and l == l
```

داخل علامات النص، `{…}` فيها عملية، والرموز الخاصة هي `\n \t \" \\ \{ \u{1F600}`. والنص اللي قدامه لغة، مثل `ar"مرحبا" en"Hello"`، يطلع بلغة الزائر.

### الأنواع

| النوع | المعنى |
|---|---|
| `text` و`text 1..80` | نص، وتقدر تحدد طوله |
| `int` و`num` و`int 0..10` | رقم صحيح أو عشري، وتقدر تحدد مداه |
| `money` | مبلغ دقيق بعملة التطبيق |
| `flag` | `yes` أو `no` |
| `time` و`duration` | لحظة، ومدة |
| `email` `url` `password` `image` `video` `file` `color` `json` | نصوص وملفات تنفحص عنك |
| `list T` و`map T` و`{name text, age int}` | قوائم وقواميس وسجلات |
| `T?` | قيمة من نوع `T` أو `none` |
| `secret T` | قيمة ممنوع توصل المتصفح |
| `fn(int) text` | دالة |

المترجم يستنتج النوع لحاله. تكتبه لمدخلات الدوال والمكونات وحقول المخزن، وفي أي مكان ثاني تحب.

الحد المكتوب في النوع، مثل `int 0..10`، يفحصه المترجم للقيمة المكتوبة في الكود، وينفحص وقت التشغيل لكل شي جاي من المتصفح ولكل قيمة تنحفظ. أما رقم حسبه كودك ومرّره بين دواله فما ينفحص مرة ثانية.

## 3. المتغيرات

`let` تسمّي قيمة. و`var` تسمّي قيمة تتغير. وفي الصفحة، أي `let` تقرا شي يتغير تبقى محدّثة، فما فيه كلمة خاصة للقيم المحسوبة.

```hariri view
var price = 10
let withTax = price * 1.15
text "{withTax}"
button "Raise" -> price += 1
```

الـ `var` اللي في أعلى الملف مشترك بين كل الصفحات. ولو أضفت `saved` يبقى في متصفح الزائر بعد ما يسكّر الصفحة، ويتزامن بين التبويبات المفتوحة:

```hariri
var cart map int = {} saved

page /
  title "Cart"
  button "Add" -> cart.set("tea", (cart.get("tea") ?? 0) + 1)
  text "{cart.count} products"
```

## 4. الدوال

```hariri
fn area(w num, h num) num = w * h
  expect area(2, 3) == 6

fn initials(name text) text
  let parts = name.words
  return parts.map(p => p.slice(0, 1)).join("")
  expect initials("Ada Lovelace") == "AL"

fn first<T>(items list T, other T) T = items.first ?? other
  expect first([], 7) == 7
```

أسطر `expect` تحت الدالة أمثلة تشتغل وقت الترجمة. المثال الغلط خطأ ترجمة، وما يكلف شي وقت التشغيل.
الدالة كقيمة تنكتب `x => x * 2` أو `(a, b) => a + b`. و`.name` اختصار لـ `x => x.name`. و`a |> f(b)` معناها `f(a, b)`. وتقدر تسمّي المدخلات: `area(h: 2, w: 3)`. والقيمة الافتراضية لمدخل ما تقدر تستخدم مدخل ثاني. وبعد `|>` يجي نداء واحد، فـ `5 |> inc(1) == 6` تقارن ناتجه.
والدالة تقدر تعطيها لمكوّن أو لـ `native`، ولو كانت تشتغل في الخادم ترسل طلبها وقت ما تنتادى. وفي الخادم نفسه، الدالة اللي تنتظر ما تتمرر كقيمة: نادِها.

## 5. الشروط والتكرار والمطابقة

```hariri act
let n = 7
if n > 5 and n mod 2 == 1
  print "odd and big"
else if n == 0
  print "zero"
else
  print "other"

for i in 1..3
  if i == 2
    skip
  print i
for word, at in ["a", "b"]
  if at > 5
    stop
  print "{at}: {word}"

var left = 3
while left > 0
  left -= 1

let size = if n > 5 then "big" else "small"
let grade = match n
  0 => "none"
  1..5 => "few"
  6 | 7 => "some"
  x if x > 100 => "huge {x}"
  _ => "many"
print size + grade
```

ترتيب العمليات من الأضعف للأقوى: `or`، ثم `and`، ثم `not`، ثم المقارنة (`== != < <= > >= in is`)، ثم `??`، ثم `..`، ثم `+ -`، ثم `* / mod`، ثم السالب، ثم النداء والحقول. ومبلغ `money` رقم: `price * count` و`price + 5` مبالغ بعد.

`is` تسأل هل القيمة تطابق نمط، بنفس أنماط `match`: مثل `n is 1..5` و`answer is got(_)` و`x is not none`. وجوابها نعم أو لا بس: لو تبي اللي داخل الحالة استخدم `match`. والمدى يقدر ينفتح من فوق: `5..` يعني خمسة وفوق. وفي حدود النوع ينفتح من أي جهة: `int 5..` و`text ..80`.

القسمة على صفر، بـ `/` أو `mod`، فشل رسالته `division by zero`. ما تعطيك رقم لا نهائي ولا فاضي.

```hariri act
let a = [1, 2]
let name = "Sam"
print [0, ...a, 3]
print {name, "full name": "Sam Lee"}
print 7 is 5.. and not (7 is 1..5)
print (try 7 / a.count) ?? 0
```

`[...a, 3]` تحط عناصر قائمة داخل ثانية. وفي السجل `{name}` اختصار `{name: name}`، والمفتاح اللي فيه مسافة ينكتب بين علامتين.

## 6. الأنواع والأشكال

`kind` اختيار من حالات لها أسماء، والحالة ممكن تحمل قيم. و`match` عليها لازم تغطي كل الحالات. و`shape` سجل له اسم. والاثنين يقبلون نوع عام، ويقدرون يحملون نفسهم: `shape Node` فيه حقل `kids list Node` شجرة. والقيمة الافتراضية لحقل في الشكل قيمة ثابتة: ما تقرا بيانات ولا الوقت. ولو نوعين فيهم حالة بنفس الاسم، المكان هو اللي يحدد المقصودة، و`Payment.cash` تقولها صراحة.

```hariri
kind Payment
  cash
  card(last4 text)
  later "Pay later"

shape Line
  name text
  qty int = 1

kind Answer<T>
  got(value T)
  nothing

fn say(p Payment) text = match p
  cash => "Cash"
  card(last4) => "Card ending {last4}"
  later => p.label
  expect say(card("4242")) == "Card ending 4242"
  expect say(later) == "Pay later"

fn open<T>(a Answer<T>, other T) T = match a
  got(v) => v
  nothing => other
  expect open(got(3), 0) == 3
```

الشكل ينبني باسمه `Line("Milk", qty: 2)`، أو ينكتب كسجل في مكان نوعه معروف `let l Line = {name: "Milk"}`. الحقل اللي له قيمة افتراضية تقدر تتركه، و`{...l, qty: 3}` نسخة مع تغيير. وحقول `json` ما تنعرف وقت الترجمة، فـ `{...j}` ما تدخل في شكل ولا مخزن (T041): عطها شكل أول بـ `j.as(Line)`. ومثلها معامل نوعه حرف أو ما انكتب نوعه، لأن حقوله ما تنعرف بعد.

اكتب الحالة باسمها `got(3)`، أو باسم نوعها قبلها `Answer.got(3)`. الثانية تحتاجها لو نوعين فيهم حالة بنفس الاسم. `Payment.all` كل الحالات اللي ما تحمل قيم. و`.label` النص اللي يقراه الناس، و`.name` الكلمة اللي في الكود.

## 7. الفراغ والفشل

القيمة من نوع `T?` ممكن تكون `none`. واستخدامها بدون فحص خطأ ترجمة:

```hariri wrong
store Post
  title text
  read everyone

page /
  title "X"
  text Post.first.title
```

```hariri act
let names = ["Sam", "Lee"]
let found = names.find(n => n == "Zed")
print found ?? "nobody"
print found?.length ?? 0
if found
  print found.length
```

اللي عرفته `if` عن القيمة يبقى لين يمكن تتغير: بعد ما تعطيها أو تعطي صفها قيمة جديدة، وفي تكرار يغيّرها، وبعد نداء دالة ممكن تغيّرها، وبعد `delete` أو `login` أو `logout`، وفي دالة تنحفظ لوقت ثاني، ترجع القيمة ممكن تكون `none`. والـ `let` ما تتغير، فاللي عرفته عنها يبقى.

`fail "رسالة"` توقف الشغل الحالي وترجّع تغييرات قاعدة البيانات. والرسالة توصل للشخص اللي سببها. `try` تحوّل الفشل إلى `none`، وكتلة `try` تلتقطه.

```hariri
fn half(n int) int
  if n mod 2 == 1
    fail "{n} is odd"
  return (n / 2).floor

test "failure"
  expect half(3) fails "odd"
  expect (try half(3)) ?? 0 == 0
  try
    half(5)
  catch e
    expect e.message == "5 is odd"
```

## 8. البيانات

`store` جدول محفوظ. كل حقل له نوع، والنوع ينفحص أربع مرات من نفس السطر: وقت الترجمة، وفي النموذج، وفي الخادم، وداخل قاعدة البيانات.

```hariri
store User
  email email unique
  password password
  name text 1..40
  role member | editor | admin = member
  login by email
  read when it == me or me.role == admin
  change name when it == me
  change role when me.role == admin

store Post
  title text 1..80
  body text = ""
  author User = me
  price money 0.. = 0
  tags list text = []
  open flag = no
  at time = now
  read when open or author == me
  create when me
  change, delete when author == me
```

كلمات الحقول: `= قيمة` افتراضية، و`unique` ما يتكرر (إلا على `json` أو `map`، لأن ترتيبهم مو ثابت)، و`index` فهرس للسرعة، و`secret`، و`?` اختياري. والحقل اللي نوعه مخزن ثاني علاقة. لو المخزن الثاني يقراه الكل فالعلاقة موجودة دايم. ولو لا، ممكن يكون صفها مخفي عن اللي يسأل، فممكن تكون فاضية: `b.by?.name`. والقيمة الافتراضية تقدر تقرا بيانات، ويحسبها التطبيق نفسه مو بقواعد الزائر: `owner flag = User.count == 0` تخلي أول حساب هو المالك.

**نفس الصف.** `==` بين صفين تسأل: هل هم نفس الصف؟ ومثلها `!=` و`in` و`has` و`index`. وفي الخمسة كلها، حساب ناقص ما يساوي حساب ناقص ثاني. فلما ما يكون فيه أحد مسجل دخوله، `me` ما تساوي أي صف، و`d.owner == me` جوابها `no` للزائر، سواء `d.owner` فاضي أو مستور عنه، وحتى لو `me` وصلت من متغير أو معامل. ونفس الشي لأرقامهم، مثل `d.owner?.id == me?.id`. وعشان تسأل هل فيه أحد مسجل، اكتب `me == none`، وعشان تلقى الصفوف اللي ما فيها حساب، اكتب `where helper == none`. وفي المخازن الثانية، علاقتين فاضيتين يتساوون بس لو الثنتين مكتوبة بـ `?`، وبهذا `where parent == p` تلقى أول الشجرة. وعلاقة تسترها عن الشخص قاعدة `read` حقتها ما تساوي شي لما تقارن الحقل نفسه. وفي متغير، وفي اللي انرسل للصفحة، هي `none` عادية، ورقمين محفوظين كلهم في متغيرات نصوص عادية. وقائمتين كاملتين أو سجلين كاملين يتقارنون باللي داخلهم، و`none` هناك تساوي `none`، فـ `[d.owner] == [me]` ما تسأل من صاحب الصف. قارن الصفوف نفسها.

**القواعد.** `read` أو `create` أو `change` أو `delete`، أو أكثر من وحدة، وبعدها `everyone` أو `nobody` أو `when شرط`. اسم حقل بعد الفعل يخلي القاعدة له وحده: قاعدة `read` العادية تحدد أي صفوف يشوفها الشخص أصلًا، و`read email when it == me` تضيّق حقل واحد منها. وتقدر تكتب أكثر من حقل: `change title, stage when …`. وقاعدة `change` لازم تنطبق مرتين: على الصف قبل التغيير وعليه بعده، فما أحد ينقل صف لمكان ما له حق فيه. الفعل اللي ما له قاعدة ممنوع على الكل. القواعد تشتغل في الخادم مع كل طلب، وقواعد القراءة تصير جزء من SQL. والقاعدة اللي تسأل عن `me`، بنفسها أو عن طريق دالة تناديها، ما تنطبق أبدًا على زائر ما سجّل دخوله. والاستثناء الوحيد السؤال عن الدخول نفسه: `not me` و`me == none` و`me != none`. و`needs` في الدالة والصفحة و`api` لها نفس القاعدة. والقاعدة تجاوب نعم أو لا بس: ما تنتظر الشبكة وما تغيّر بيانات. ولو عطيت صف لمكان يبي سجل عادي، ينقص الصف للحقول اللي سمّاها السجل، وما يمشي معه شي ثاني. ولو واحد منها له قاعدة قراءة لحاله ينرفض الصف، لأن السجل بيشيل الحقل بدون قاعدته: اكتب الحقول اللي تحتاجها. وداخل قائمة حوّل الصفوف لسجلات بنفسك بـ `map`. و`seed` و`every` هم التطبيق نفسه، فما توقفهم قاعدة.

**الحسابات.** `login by حقل` تخلي المخزن مخزن الحسابات. وتعطيك `me` و`signup({…})` و`login(email, password)` و`logout()`. كلمات السر تنحفظ بـ scrypt، ونوعها سري. المتصفح ما يقدر يطلب دخول أو تسجيل أو خروج إلا لو فيه صفحة عندك تسويها. ولو ما تسويها إلا دالة خادم، فطريقها الوحيد الدالة وشرط `needs` حقها. و`signup` باب التطبيق نفسه، فقاعدة `create` في مخزن الحسابات ما توقفها.

**وش يبان من الجواب.** `unique` لازم تقول إن القيمة مأخوذة، حتى لو الحقل مخفي. والصف اللي ترجّعه `add` فيه الحقول اللي يستخدمها كودك، حتى لو المخزن يخفي الصف بعدها، والحقل اللي له قاعدة قراءة لحاله يبقى مخفي. وحذف صف يفضّي العلاقات الاختيارية اللي تأشر عليه، مهما كان صاحبها، والصف اللي تأشر عليه علاقة مطلوبة ما ينحذف. والرسالة تقول كم صف ومن أي مخزن بس للي يحق له يقراها.

**القراءة.** الكلمات `where` و`by` و`desc` و`limit` و`skip` تشتغل على المخازن والقوائم. داخل `where` الأسماء هي الحقول، و`it` هو الصف نفسه.

```hariri act
let open = Post where open and price > money(5) by at desc limit 10
let total = Post.count
let one = Post("some-id")
let mine = (Post where title.has("news")).map(.title)
print [total, open.count, mine.count]
print one?.title ?? "gone"
```

**الكتابة.**

```hariri
fn rename(p Post, title text)
  p.title = title

fn write(title text) Post
  let p = add Post {title: title}
  p.tags.add("new")
  return p

fn erase(p Post)
  delete p
```

الدالة اللي تشتغل في الخادم خطوة وحدة: كل تغييراتها تنحفظ أو ولا شي. ومثلها المهمة `every` و`seed` ونداء `api`. أما اللي تنتظر شي (`http` أو `wait` أو `together` أو `signup` أو `login` أو `logout` أو دالة خادم من JavaScript) فلا، لأن الخادم يخدم غيرك وهي تنتظر: كل تغيير ينحفظ وقت ما يصير. و`try` نفس الشي: لو فشلت رجع كل اللي داخلها، إلا لو فيها شي ينتظر فما يرجع شي. والدخول والخروج ما يرجعون أبدًا. فحط التغييرات اللي لازم تصير مع بعض في دالة لحالها ما تنتظر، ونادِها: هذا النداء ينحفظ كله أو ما ينحفظ منه شي. واللي داخل `background` ما ينتظره أحد: يبدأ بعد الحفظ، وما يبدأ لو فشلت الدالة، وهو خطوة لحاله بنفس القاعدة. `trusted fn` تتجاوز القواعد، ولو صفحة تقدر تناديها لازم تقول مين المسموح: `trusted fn like(p Post) needs me`، أو `needs everyone`. واللي ترجّعه ينرسل مثل ما هو، فرجّع اللي تحتاجه الصفحة مو الصف كله. والحقول السرية ما تطلع حتى منها.

رسم الصفحة قراءة بس. الدالة اللي تغيّر البيانات ما تقدر تناديها وقت الرسم، لأن مجرد فتح الصفحة بيغيّر. نادِها من حدث مثل `on click` أو `on start`.

**الملفات.** الحقل اللي نوعه `image` أو `video` أو `file` ياخذ ملف انرفع لهذا التطبيق وبس، والعنوان المخترع ينرفض. نوع الملف يعرفه الخادم من أول بايتات فيه، وحجمه من اللي وصل فعلًا. التطبيق اللي ما فيه حقل كذا ما يستقبل ملفات، واللي فيه حسابات ما يرفع فيه إلا اللي سجّل دخوله، والملف اللي ما يستخدمه أي صف ينحذف بعد ساعة: اللي ما انحفظ أصلًا، واللي انحذف صفه، واللي تبدّل بغيره. المتصفح اللي سبق وعرضه ممكن يحتفظ بنسخته. عنوان الملف فيه اسم عشوائي طويل، وما ينرسل إلا مع صفه، فالزائر اللي ما يقدر يقرأ الصف ما يوصله العنوان. بس الملف نفسه ما عليه قاعدة: أي أحد معه العنوان يفتحه بدون تسجيل دخول، فلا تحط فيه شي لازم يبقى مقفول عن شخص معه الرابط.

**تغيير المخزن.** عدّل الحقول وشغّل من جديد. الصفوف تبقى، والحقل الجديد ياخذ قيمته الافتراضية في الصفوف القديمة، واللي شلته يروح. والقيمة المحسوبة مثل `now` تنحسب مرة وحدة لها كلها. وقبل أي تغيير ينحفظ لك ملف احتياطي جنب القاعدة. ولو فيه صفوف قديمة ناقصها حقل مطلوب، أو تخالف حد جديد، ما يشتغل الموقع ويقول لك أي حقل، والبيانات تبقى مثل ما هي.

**أول بيانات.** `seed` تشتغل مرة وحدة لكل قاعدة بيانات، قبل أول زائر. ولو فشلت ما يبقى منها شي.

```hariri
store City
  name text unique
  read everyone

seed
  for name in ["Riyadh", "Jeddah", "Abha"]
    add City {name: name}
```

**التحديث المباشر.** أي قائمة على صفحة تتحدّث لحالها في كل نافذة مفتوحة لما تتغير البيانات.

## 9. الصفحات

```hariri
app "Shop"

page /
  title "Home"
  description "What we sell"
  link "Product 7" to /product/7

page /product/{id int}
  title "Product {id}"
  text "Number {id}"

page /account needs me else /
  title "Account"
  text me.name

store User
  email email unique
  password password
  name text
  login by email
  read when it == me

layout
  header
    nav
      link "Shop" to /
  main
    slot
```

`needs` تحرس الصفحة في الخادم والمتصفح. وتنسأل قبل ما توصل أي بيانات، فتستخدم `me` والعنوان والقيم الثابتة، والبيانات فيها خطأ (S021): لو تسأل عن صف، اسأل داخل الصفحة. و`layout` يلف كل الصفحات، والصفحة اللي عليها `bare` تتجاوزه. و`let x = Post(id) else missing` تعرض صفحة 404، و`else go /` توديه لصفحة ثانية. والرابط لصفحة مو موجودة خطأ ترجمة.

الصفحة اللي ما فيها تفاعل تنرسل HTML عادي بدون أي JavaScript. والحركة وتأثيرات التمرير والحالات والقوائم المنبثقة ما تحتاجه بعد.

الصفحة تاخذ إطار مريح للقراءة: عرض 48rem ومسافة حولها. والصفحة اللي فيها `main` أو `section` من عندها، أو عنصرها الوحيد عليه `hcenter` و`pad`، ترسم إطارها بنفسها.

`page /city/{name text} for ["riyadh", "jeddah"]` تعطي `build --static` العناوين اللي يكتبها كملفات. البرنامج يكتب عناوينه دايمًا من `/`. ولو الملفات بتفتح من داخل مجلد في موقع، `--url https://me.github.io/my-site` أو `url` في `app` يحط المجلد قبل كل رابط وصورة وخط.

## 10. العناصر

`عنصر محتوى شكل… -> فعل`، وتحته أبناؤه بمسافة.

| المجموعة | العناصر |
|---|---|
| صناديق | `column row grid stack center box card spacer divider figure caption` |
| أجزاء الصفحة | `header nav main section article aside footer` |
| كلام | `h1 h2 h3 h4 text span small strong em quote code pre kbd marked sub sup datetime address badge markdown` |
| أفعال | `button link menu` |
| وسائط | `image video audio icon canvas embed` |
| رسومات | `svg g path circle ellipse rect line polyline polygon label` |
| قوائم | `list numbered item terms term detail fold` |
| جداول | `table caption thead tr th td tfoot` |
| نماذج | `form fields field area check toggle choice pick slider progress meter` |
| فوق الصفحة | `dialog` |

```hariri view
var name = ""
var agree = no
var open = no
var volume = 3
form
  field name "Name" hint "As on your card"
  check agree "I agree"
  slider volume "Volume" within 0..10
  button "Save" primary disabled if not agree
  on submit
    notice "Saved {name}" good
button "More" -> open = yes
dialog open "Details"
  text "Volume {volume}"
```

الخانة مربوطة بـ `var` أو بحقل في صف. نوعها وحدودها وهل هي مطلوبة تجي من النوع، فـ `field user.email "البريد"` خانة بريد ترفض العناوين الغلط، و`var due time? = none` تطلع لها خانة تاريخ وساعة. و`var` اللي نصه عادي ياخذ نوعه من المكان اللي يروح له: لو وصلت قيمته لكلمة سر ينخفي المكتوب، ومعه الخانة اللي تتقارن فيها. `choice` تعرض حالات `kind`، أو العناصر اللي بعد `from`. و`pick` نفس الخيارات بس كلها ظاهرة جنب بعض. وعلى حقل صورة أو فيديو أو ملف تاخذه من جهاز الزائر وترفعه. القيمة الثانية هي اسم الخانة، ويقراها قارئ الشاشة، ونسيانها خطأ.

العنصر الكتابي اللي كلامه كله في عناصر داخله ياخذ نص فاضي أول: `h1 "" size 3rem`، والقطع في السطور اللي تحته. `menu "المزيد"` زر يفتح الروابط والأزرار اللي تحته. و`tip "…"` تطلع كلمتين عند المرور أو التركيز. و`suggest` تقترح قيم وقت الكتابة، و`dateonly` تطلب يوم بدون ساعة. و`across` و`down` تدمج خانات الجدول. و`embed` تعرض صفحة من موقع ثاني: عنوانها يبدأ بموقع `https` ثابت (P056)، والمتصفح ما يفتح إطارات إلا من المواقع المكتوبة في البرنامج. والـ Playground ما يفتحها، والفيلم ما يقبلها.

الشروط والتكرار و`match` تشتغل بين العناصر مثل الدوال. و`for … else` ترسم `else` لما تكون القائمة فاضية.

## 11. الأحداث

```hariri view
var q = ""
var log list text = []
button "Go" -> log.add("click")
box
  text "Point at me"
  on hover -> log.add("in")
  on leave -> log.add("out")
field q "Search"
  on enter -> log.add("search {q}")
on key "ctrl+k" -> focus("q")
on change of q -> log.add(q)
every 5s
  log.clear()
text "{log.count}"
```

الأحداث: `click submit input change enter key hover leave focus blur start stop drop`. الحدث `start` يشتغل لما تنفتح الصفحة في المتصفح، و`stop` لما تتسكر. و`seen` و`unseen` لما يدخل العنصر الشاشة أو يطلع منها، و`finished` لما ينتهي فيديو أو صوت. و`on key` تحت `page` مباشرة تسمع في الصفحة كلها، وتحت عنصر تسمع بس والزائر يكتب أو واقف داخل هالعنصر.

وفيه أحداث تعطيك تفاصيل لو سميتها:

| الحدث | وش في الاسم |
|---|---|
| `move grab drag release click doubleclick rightclick` | `x y` من زاوية العنصر، و`along down` جزء منه من 0 إلى 1 (و`along` تبدأ من جهة بداية القراءة)، و`dx dy` من وقت الضغط، أو من آخر `move` |
| `wheel` | `dx dy` |
| `scroll` | `x y` بالبكسل، و`along down` جزء من 0 إلى 1 |
| `resize` | `width height` |
| `draw` | قلم اللوحة `canvas` |

```hariri view
var at = 0.0
var size = 40.0
var angle = 20.0
let shown = tween(size, 300ms)
box height 6rem bg surface cursor across
  on drag p -> at = p.dx
  on wheel w -> size = (size - w.dy / 20).clamp(10, 90)
canvas 400 200 width 100% spoken "A turning line"
  on draw pen ->
    pen.ring(200, 100, shown, brand, 2)
    pen.line(200, 100, 200 + cos(angle) * shown, 100 + sin(angle) * shown, ink, 3)
every frame dt -> angle += dt.seconds * 30
text "{at.round()}, {shown.round()}"
```

`drag` تشتغل بالماوس والإصبع والقلم، وتكمل حتى لو طلعت برا العنصر لين تترك. و`canvas 400 200` لها وحداتها، فالرسمة تحتفظ بشكلها على أي مقاس وتبقى حادة، و`x y` في أحداثها بنفس الوحدات. و`draw` تعيد الرسم كل ما تغيرت قيمة تقراها. و`every frame` تشتغل قبل كل صورة تعرضها الشاشة ومعها الوقت من الصورة اللي قبلها، وترتاح لما تكون الصفحة مخفية. و`let shown = tween(value, 300ms)` رقم ينساب لقيمته الجديدة. والزوايا بالدرجات.

## 12. المكونات

`view` عنصر من صنعك. المدخل `var` يمشي في الاتجاهين. و`slot` مكان أبنائه.

```hariri
view Panel(heading text, tone color = brand)
  card
    h3 heading color tone
    slot

view Stepper(var value int, step int = 1)
  row
    button "Less" -> value -= step
    text "{value}"
    button "More" -> value += step

page /
  title "Views"
  var n = 1
  Panel("Amount")
    Stepper(n, step: 5)
```

## 13. الشكل

كلمات الشكل تجي بعد المحتوى. ما فيه أسماء كلاسات ولا ملف ثاني. الأرقام درجات كل وحدة 0.25rem، و`px rem em ch % vw vh vmin vmax fr` شغّالة بعد.

| المجموعة | الكلمات |
|---|---|
| المسافات | `gap pad margin width height tall` مع الجهات `x y top bottom start end` |
| الكلام | `size weight bold italic mono display upper strike underline plain nowrap prewrap asis balance pretty lines track lead align tabular vertical textcolumns textstroke family features axis ltr rtl` |
| اللون | `color bg border edge outline radius round shadow textshadow opacity inputcolor caret` |
| القص والمؤثرات | `cut crop mask feather pattern vignette blurred bright contrast saturate gray hue invert tint curve blend backdrop` |
| المكان | `middle centered items between push self hcenter tight order grow fixed min columns heights span cell zones zone subgrid ratio cover contain sticky pin place relative layer isolate scroll snap bars clip hide` |
| اللف والعمق | `rotate scale shift lift skew turn deep solid depth oneside` |
| المؤشر | `cursor through noselect resizable` |
| أشكال جاهزة | `primary quiet danger big little muted` |

```hariri
theme
  brand #0a6b52 dark #55d6b0
  radius 10px

look panel = pad 6 bg surface radius 3 border

page /
  title "Style"
  box panel width 20rem..60rem phone(pad 3) hover(shadow 2) dark(border line)
    h1 "Big" size 1.5rem..3rem
    text "Red when late" color bad if 2 > 1
```

```hariri
theme
  brand #0a6b52 dark #55d6b0
  title "Georgia"
  travel fade 200ms

page /
  title "Paint"
  main gap 6
    h1 "Paint" family title size 2rem..4rem color linear(end, brand, ink)
    box height 8rem radius 2rem 0 bg radial(at 20% 30%, fade(brand, 0.5) 0%, clear 60%) surface
    grid zones "side main" "side foot" columns 12rem 1 gap 4 below(700px, zones "main" "side" "foot" columns 1)
      box zone "side" pad 4 border
        text "Side"
      box zone "main" room pad 4 border
        text "Grows with its own box" room(30rem, size 1.5rem)
      box zone "foot" pad 4 behind(bg brand opacity 0.1) front(say "New" pin top end 2)
        text "Foot"
    list group
      for n in 1..3
        item "Row {n}" not(last(edge bottom)) group(hover(color brand))
```

* التلوين ينكتب مكان اللون في `bg` و`color` و`mask`: `linear(الاتجاه, ألوان…)` و`radial(at x y, …)` و`conic(زاوية, …)` و`picture("/a.webp", cover)`. الاتجاه `up down start end` أو زاوية. وكل لون يقدر يقول وين يبدأ ووين ينتهي: `brand 0% 40%`. و`bg` تاخذ أكثر من طبقة، والأمامية أول، والأخيرة ممكن تكون لون محسوب: `bg linear(down, clear, black) (if hot then bad else good)`. و`linear(repeat, …)` تكرر.
* `shadow 0 2px 6px 0 fade(ink, 0.2)` ظل من عندك: أفقي، عمودي، تغبيش، انتشار، لون، و`inset`. واكتب `shadow` مرة ثانية لظل زيادة.
* الحالات والشاشات كلمات وداخل قوسها أنماط. الحالات: `hover press focus checked disabled invalid open current empty first last odd even`، وتعكسها `not(…)`، وتسأل عن العنصر اللي عليه `group` بـ `group(…)`. والشاشات: `phone wide above(900px, …) below(500px, …) landscape touch print dark still rtl ltr`. و`room(30rem, …)` تسأل عن عرض العنصر اللي عليه `room`. والأجزاء: `behind front letter marker placeholder selection backdrop`. وتدخل في بعض، والجزء آخر شي: `hover(front(opacity 1))`.
* `zones` ترسم شبكة بأسماء، كل نص سطر، والنقطة خانة فاضية. و`columns` تبقى للعرض.
* `20rem..60rem` مدى يتبع الشاشة، لعرض أو لمقاس خط.
* قيمة الشكل اللي فيها عملية تنحط بين قوسين: `width (step * 2rem)` أو `color (if late then bad else ink)`. والمقاسات تنجمع وتنضرب، حتى لو وحداتها مختلفة: `(100% - 4rem)`.
* الصفوف تلف لحالها، و`grid min 16rem` تعطيك أعمدة بقد المكان. والباقي على `phone(…)` و`wide(…)` و`hover(…)` و`press(…)` و`focus(…)` و`dark(…)`.
* أي اسم في `theme` بعده نص يصير خط: `title "Georgia"`، وبعدها `family title`. و`font "Name" from "/fonts/a-400.woff2", "/fonts/a-700.woff2"` تحمّل ملفاتك من `public`. السماكة تنقرأ من اسم الملف، والملف اللي في اسمه `arabic` أو `latin` ما ينزل إلا في صفحة تحتاج ذيك الحروف.
* الألوان: `brand ink paper surface muted line good bad warn white black`. ولكل واحد نسخة داكنة. ولو لونين صعب ينقرون فوق بعض يطلع تنبيه.
* `start` و`end` بدل يسار ويمين، فالصفحة العربية تنعكس بدون شغل زيادة.

## 14. الحركة

```hariri
motion wobble
  from rotate 0
  50% rotate 3
  to rotate 0

page /
  title "Motion"
  var show = yes
  h1 "Hello" enter rise
  button "Toggle" -> show = not show
  if show
    card enter pop exit fade
      text "Bye"
  list stagger 60ms
    for n in 1..4
      item "Row {n}" reveal rise
  box loop wobble 3s
    text "Wobble"
```

`enter` لما يظهر العنصر، و`exit` قبل ما يختفي، و`reveal` لما توصله وأنت تنزل، و`loop` على طول، و`move` تنقل الصفوف لمكانها الجديد بنعومة. الحركات الجاهزة: `fade rise drop slide pop blur flip draw float pulse spin sway marquee blink grow`. و`stagger` تعطي كل ابن دوره، و`bywords` كل كلمة. واللي طالب من جهازه يقلل الحركة ما يشوفها. و`look` و`motion` ينكتبون في ملف التنسيق، فما يقرون بيانات (S022): اختر الشكل في الصفحة.

```hariri
motion widen
  from scale 0.5 1
  to scale 1 1

page /
  title "Scroll"
  main gap 10
    h1 "Eight worlds" bywords enter rise shared "title"
    box height 4px bg brand pin screen top start width 100% scrub widen page
    section story height 300vh
      box sticky 0 height 100vh still(height auto)
        text "First half" scrub rise story 0% 50%
        text "Second half" scrub rise story 50% 100%
```

`scrub` تربط الحركة بالتمرير نفسه، رايح وراجع، وبدون JavaScript: `enter` والعنصر داخل، و`leave` وهو طالع، و`cross` لكل طريقه على الشاشة، و`page` للصفحة كلها، و`story` للطريق داخل العنصر اللي عليه `story`. والنسبتين تختار جزء من الطريق. والمتصفح اللي ما يدعمها، والزائر اللي يطلب حركة أقل، يشوفون كل عنصر واقف مثل ما تقول أنماطه. و`still(…)` فيها أنماط الاثنين.

`travel fade 200ms` في `theme` هي الحركة بين صفحتين. والعنصر اللي عليه نفس `shared "اسم"` في الصفحتين ينتقل من مكانه في الأولى لمكانه في الثانية.

## 15. شغل الخادم

```hariri
secret MAIL_KEY

server fn send(to email, body text)
  let r = http.post("https://mail.example/send", {to: to, body: body}, {headers: {authorization: "Bearer {MAIL_KEY}"}})
  if not r.ok
    fail "Mail was not sent"

store Visit
  at time = now
  read, create everyone

every 1h
  for v in Visit where at < now - 30d
    delete v

api GET /api/visits(limit int = 10)
  return {count: Visit.count, limit: limit}

page /
  title "Mail"
  button "Send" -> send("a@b.co", "Hi")
```

`secret` تقرا متغير بيئة في الخادم. والسر، وأي شي مصنوع منه، ما يقدر يمشي لصفحة ولا رد ولا سجل. وهذا خطأ ترجمة، مو تنبيه:

```hariri wrong
secret KEY

server fn leak() text = KEY

page /
  title "X"
  text leak()
```

الدوال `sign` و`hash` و`same` تستخدم السر بدون ما تكشفه، و`http` تقدر ترسله للخدمة اللي هو لها.

المترجم يتبع السر نفسه: في المتغيرات والقوائم والسجلات والدوال و`json` و`join`. والصفحة ما تقرأ حقل سري أبدًا، حتى داخل `if` أو شكل أو `where` أو `by`: خانة بحث على `where pin == q` تخلي الزائر يخمّنه. اسأل عنه في دالة، والدالة وقتها تشتغل على الخادم. واللي ما يتبعه المترجم هو المعلومة اللي ترجعها هالدالة: نتيجة مقارنة، أو طوله، أو أي طريق مشت فيه `if`. قارن بـ `same(a, b)` لأنها تاخذ نفس الوقت مهما كان الجواب. والدالة اللي من `use js` نصدّق سطرها، فلو ترجّع سر اكتب نوعها `secret text`. ولو فشلت هالدالة، الزائر يشوف «خطأ في الخادم» بس، والرسالة كاملة تروح لسجل الخادم عندك بكل اللي كتبته المكتبة فيها.

**السر ما هو في الصف.** الصف اللي يشتغل عليه الخادم ما فيه الحقل السري أصلًا. القيمة تنقرا من القاعدة لحظة ما يسميها كودك، مثل `u.pin`. فطباعة صف، أو `json(u)`، أو دالة JavaScript، أو `api` يرجّع الصف كامل، ما عندها سر تعطيه، حتى لو كان في الجزء اللي يقص الصفوف في حريري خطأ. وهاش كلمة السر ينقرا للتحقق من الدخول، ولمعرفة المتصفح مرة ثانية مع `strict`، ولبصمته في سجل التدقيق، وفي المكان اللي يسميه كودك بنفسه. وينبني على هذا شيئين: القيمة هي المحفوظة الحين، مو اللي كانت وقت ما انقرا الصف، ولو نفس الطلب حذف الصف يبقى `u.pin` يجاوب، وكلمة السر لا. والحلقة أو `sort` أو `by` اللي تسمي سر تسأل القاعدة مرة لكل صف، فخل `where` يسويها لما تقدر.

`api GET` تقرا بس: المتصفحات ومحركات البحث ومعاينات الروابط تفتح هالعناوين لحالها، فالتغيير فيها خطأ (S023). استخدم `api POST`. والصف في المعاملات ينجاب بـ `id` حقه وتحت قاعدة القراءة، واللي ما له وجود جوابه 404.

**الحدود.** لكل عنوان عدد طلبات في الدقيقة: 6000 قراءة، و1200 نداء `api`، و600 تغيير، و60 رفع. تغيّرها أو تطفيها من `limits` في `hariri.json`. والدالة اللي عليها `needs` تشتغل في الخادم دايمًا، حتى لو ما تلمس بيانات، فما أحد يلف حول السؤال. وفي الخادم ما يشتغل شي من `api` ولا من دالة كذا قبل `needs` حقها، ولا حتى قيمة افتراضية. والقيمة الافتراضية اللي يسأل عنها `needs` نفسه تنحسب أول، فممنوع تلمس شي برا الدالة: لا مخزن ولا موقع ولا سر (S035). والقيمة الافتراضية تنحسب دايم بصلاحية اللي ينادي، حتى في `trusted fn`. والتسجيل والدخول ينحسبون من التغييرات، والخروج ما ينرفض أبدًا. والتسجيل محدود بـ 20 حساب من نفس العنوان كل 10 دقايق. والرقم اللي يرسله زائر ما يحجز الخادم: المدى فيه مليون رقم بالكثير، و`repeat` و`pad` يطلعون 10 ملايين حرف بالكثير، وJSON ينزل 500 مستوى بالكثير.

نداء دالة خادم من صفحة شكله مثل أي نداء. والمترجم يكتب الطلب والفحص والتعامل مع الأخطاء. `together` تشغّل أسطرها في نفس الوقت، و`background` تبدأ شغل وما تنتظره.

## 16. اللغات

```hariri
app "مرحبا"
  languages ar en
  currency SAR

page /
  title ar"الرئيسية" en"Home"
  text ar"أهلًا" en"Welcome"
  button "English" -> lang = "en"
```

اللغة الأولى على `/`، والباقي على `/en/…`. والاتجاه والتواريخ والأرقام والفلوس والروابط اللي تقراها محركات البحث كلها تتبع اللغة. والنص الناقص في لغة خطأ ترجمة.

`here("en")` عنوان نفس الصفحة بلغة ثانية، فرابط اللغة ما يحتاج JavaScript: `link "English" to here("en")`.

## 17. الملفات والحزم وJavaScript

`use Panel, Stepper from "./ui"` تاخذ أسماء من ملف ثاني، و`use "./ui"` تاخذها كلها. و`use Panel from "my-kit"` تاخذها من حزمة مكتوبة في `hariri.json`.

`include("./about.md")` محتوى ملف نصي، ينقرأ وقت الترجمة. و`include("./docs/{lang}.md")` فيه ملف لكل لغة. ومع `markdown` يصير صفحة: `markdown include("./about.md")`. والملفات برا مجلد المشروع ما تنضاف، إلا لو كتبت مجلدها في `hariri.json`: `"include": ["../shared"]`. والحزمة ما تضيف إلا من ملفاتها. وملفات الإعدادات والمفاتيح والبيانات مثل `.env` و`server.key` و`id_rsa` و`credentials.json` و`app.db` ما تنضاف أبدًا.

الـ `let` اللي في أعلى الملف قيمتها وحدة لكل الزوار، فتستخدم قيم ثابتة ودوال تحسب بس. البيانات والزائر والشبكة والوقت و`uid()` و`random()` خطأ هناك (S014)، حتى لو استخدمتها دالة تناديها. ونفس الملفات تطلّع دايم نفس الناتج بالضبط، إلا لو صفحة تنرسم وقت البناء تعرض شي جديد كل مرة مثل `uid()` أو `random()` أو `now`.

مكتبة JavaScript توصفها بأنواعها، وبعدها دوالها تنفحص مثل غيرها:

```
use js "./chart.js"
  client fn draw(json) text
  server fn render(text) text
```

`client fn` تشتغل في المتصفح بس، والصفحة أول رسمة لها في الخادم. فنادها من حدث واحفظ الناتج في `var`. ووقت الرسم هي خطأ (S033). والفعل اللي تحفظه في اسم، مثل `let save = () => copy(t)`، ما ننظر داخله: نادِه من حدث بس.

وفي الخادم، الصف اللي يدخل JavaScript يترك وراه أسراره والحقول اللي ما يحق للشخص يقراها. وهذا في كل طريق يوصل منه: معامل، أو قيمة افتراضية، أو `list.map(render)`، أو ناتج دالة تعطيها لها. والدالة اللي يعطيك إياها JavaScript، مثل `template("card")`، يوصلها نفس الصف الناقص لما تناديها. والصف اللي يرجع من JavaScript ينأخذ مثل ما سواه، فتقدر `mask(users)` تخفي أكثر، و`change` تبقى تسأل القواعد عن الصف اللي في المخزن. ولو كتبت سر على صف مثل هذا، ينحفظ في المخزن وما ينكتب على الكائن نفسه، لأن JavaScript ممكن يكون ماسكه. والتاريخ و`Map` وكائن الكلاس ترجع لـ JavaScript مثل ما كانت.

والدالة تبقى معها صلاحية المكان اللي انكتبت فيه: اللي تطلّعها `trusted fn` تشوف الحقول اللي تشوفها `trusted fn`. والأسرار ما توصلها هناك بعد.

والمكان اللي نوعه `fn()` يقبل دالة ترجّع شي، بس قيمتها تنرمى: ما يطلع شي من `job()`.

`native` تعطي المكتبة صندوقها الخاص في الصفحة. كل قيمة توصل كدالة ترجع القيمة الحالية، والـ `var` لها بعد `.set(value)`، و`box.watch(f)` تعيد تشغيل `f` لما تتغير قيمة قرتها. والدالة اللي ترجعها المكتبة تشتغل لما يختفي الصندوق:

```
use js "./map.js"
  client fn map(place text, zoom int)

page /
  title "Map"
  var place = "Riyadh"
  field place "City"
  native map(place, 12)
```

```js
export function map(box, place, zoom) {
  const m = new SomeMap(box)
  box.watch(() => m.show(place(), zoom()))
  return () => m.remove()
}
```

## 18. الاختبارات

```hariri
store Item
  name text 1..50
  read, create everyone

page /
  title "Items"
  var name = ""
  form
    field name "Name"
    button "Add"
    on submit -> add Item {name: name}
  for i in Item
    text i.name

test "adding an item"
  let p = visit /
  p.fill("Name", "Milk")
  p.click("Add")
  expect p.sees("Milk")
  expect Item.count == 1
  expect add Item {name: ""} fails
```

`visit` تفتح صفحة فعلية على كود الخادم الفعلي وقاعدة بيانات جديدة فاضية: `seed` ما تشتغل في الاختبار. والصف اللي في `let` هو اللي انقرا وقتها، فلو غيّرته صفحة اقراه من جديد: `expect Order(o.id)?.ready == yes` أو `expect (Order where ready).count == 1`. الصفحة تفهم `click fill check pick press submit go sees count text path title status`. و`as user` تشغّل اللي تحتها كأنها هالمستخدم، و`as none` كزائر. وبرا `as` الاختبار يتصرف كأنه التطبيق نفسه، مثل `seed`، فما توقفه قاعدة: اختبر القواعد داخل `as`. و`fails` تجي بعد نداء دالة أو `add` أو `delete` أو تغيير، وتقول إنه لازم ينرفض: `expect delete note fails` و`expect note.title = "x" fails`. ولو كتبت بعدها نص، لازم الرسالة يكون فيها: `fails "محجوز"`.

## 19. الكلمات العربية

| عربي | English | عربي | English | عربي | English |
|---|---|---|---|---|---|
| تطبيق | `app` | لغات | `languages` | عملة | `currency` |
| هوية | `theme` | تعبئة | `seed` | استخدم | `use` |
| من | `from` | مخزن | `store` | شكل | `shape` |
| نوع | `kind` | دالة | `fn` | مكون | `view` |
| صفحة | `page` | إطار | `layout` | مظهر | `look` |
| حركة | `motion` | اختبار | `test` | سر | `secret` |
| موثوقة | `trusted` | يتطلب | `needs` | ثابت | `let` |
| متغير | `var` | إذا | `if` | ثم | `then` |
| وإلا | `else` | لكل | `for` | في | `in` |
| طالما | `while` | طابق | `match` | أرجع | `return` |
| أضف | `add` | احذف | `delete` | اذهب | `go` |
| نبه | `notice` | حيث | `where` | حسب | `by` |
| تنازلي | `desc` | حد | `limit` | عند | `on` |
| توقع | `expect` | معا | `together` | و | `and` |
| أو | `or` | ليس | `not` | نعم | `yes` |
| لا | `no` | فارغ | `none` | أنا | `me` |
| الآن | `now` | اقرأ | `read` | أنشئ | `create` |
| غير | `change` | امسح | `remove` | الجميع | `everyone` |
| متى | `when` | عمود | `column` | صف | `row` |
| شبكة | `grid` | بطاقة | `card` | قسم | `section` |
| عنوان | `h1` | عنوان٢ | `h2` | عنوان٣ | `h3` |
| نص | `text` | زر | `button` | رابط | `link` |
| إلى | `to` | صورة | `image` | حقل | `field` |
| خانة | `check` | نموذج | `form` | إرسال | `submit` |
| رئيسي | `primary` | هادئ | `quiet` | خطر | `danger` |
| فجوة | `gap` | حشوة | `pad` | عرض | `width` |
| خلفية | `bg` | لون | `color` | عريض | `bold` |
| وسط | `center` | مقاس | `size` | عدد | `int` |
| رقم | `num` | مال | `money` | علامة | `flag` |
| وقت | `time` | قائمة | `list` | اليوم | `today` |
| عنصر | `item` | خيار | `choice` | شارة | `badge` |
| صغير | `little` | خافت | `muted` | ينمو | `grow` |
| بين | `between` | يظهر | `enter` | يختفي | `exit` |
| ضغطة | `click` | كتابة | `input` | مفتاح | `key` |
| مرور | `hover` | خروج | `leave` | تركيز | `focus` |
| بداية | `start` | نهاية | `end` | فوق | `top` |
| تحت | `bottom` | أفقي | `x` | عمودي | `y` |
| توقف | `stop` | هبوط | `drop` | تلاش | `fade` |
| صعود | `rise` | انزلاق | `slide` | بروز | `pop` |
| ضباب | `blur` | انقلاب | `flip` | رسم | `draw` |
| طفو | `float` | نبض | `pulse` | دوران | `spin` |
| تمايل | `sway` | شريط | `marquee` | وميض | `blink` |
| هامش | `margin` | ارتفاع | `height` | بطول_الشاشة | `tall` |
| سماكة | `weight` | مائل | `italic` | خط_الكود | `mono` |
| خط_العناوين | `display` | خط_الكتابة | `font` | أحرف_كبيرة | `upper` |
| مشطوب | `strike` | مسطر | `underline` | سادة | `plain` |
| سطر_واحد | `nowrap` | بأسطره | `prewrap` | كما_هو | `asis` |
| متوازن | `balance` | تباعد | `track` | تباعد_الأسطر | `lead` |
| محاذاة | `align` | برواز | `border` | حافة | `edge` |
| تدوير | `radius` | دائري | `round` | ظل | `shadow` |
| شفافية | `opacity` | مغبش | `blurred` | بالنص | `middle` |
| متوسط | `centered` | العناصر | `items` | دفع | `push` |
| نفسه | `self` | وسط_أفقي | `hcenter` | متراص | `tight` |
| ثابت_الحجم | `fixed` | أدنى | `min` | أعمدة | `columns` |
| امتداد | `span` | نسبة | `ratio` | يغطي | `cover` |
| يحتوي | `contain` | ملتصق | `sticky` | مثبت | `pin` |
| نسبي | `relative` | طبقة | `layer` | تمرير | `scroll` |
| قص | `clip` | مخفي | `hide` | لف | `rotate` |
| تكبير | `scale` | إزاحة | `shift` | ارفع | `lift` |
| ناعم | `smooth` | يكشف | `reveal` | باستمرار | `loop` |
| بعد | `after` | تسارع | `ease` | تتابع | `stagger` |
| ينتقل | `move` | يتبع | `follow` | كبير | `big` |
| وصف | `alt` | تلميح | `hint` | مثال | `placeholder` |
| معرف | `id` | اسم | `name` | منطوق | `spoken` |
| معطل | `disabled` | مطلوب | `required` | جاهز | `autofocus` |
| تبويب_جديد | `newtab` | أسطر | `rows` | ضمن | `within` |
| تسمية_مخفية | `hidelabel` | أزرار | `controls` | تلقائي | `autoplay` |
| غلاف | `poster` | تنزيل | `download` | يقبل | `accept` |
| معلن | `live` | يسار_يمين | `ltr` | يمين_يسار | `rtl` |
| زينة | `decorative` | فورا | `eager` | طبقات | `stack` |
| صندوق | `box` | فراغ | `spacer` | رأس | `header` |
| تذييل | `footer` | محتوى | `main` | تنقل | `nav` |
| جانب | `aside` | مقال | `article` | عنوان٤ | `h4` |
| نص_صغير | `small` | مهم | `strong` | تشديد | `em` |
| اقتباس | `quote` | كود | `code` | نص_خام | `pre` |
| فاصل | `divider` | فيديو | `video` | صوت | `audio` |
| أيقونة | `icon` | جدول | `table` | سطر | `tr` |
| رأس_عمود | `th` | خلية | `td` | مساحة | `area` |
| تبديل | `toggle` | منزلق | `slider` | انتقاء | `pick` |
| نافذة | `dialog` | طية | `fold` | تقدم | `progress` |
| ماركداون | `markdown` | أصلي | `native` | رسمة | `svg` |
| مجموعة | `g` | مسار | `path` | دائرة | `circle` |
| مستطيل | `rect` | خط | `line` | خط_منكسر | `polyline` |
| تسمية | `label` | عنوان_الصفحة | `title` | وصف_الصفحة | `description` |
| مدة | `duration` | بريد | `email` | عنوان_ويب | `url` |
| كلمة_سر | `password` | ملف | `file` | بيانات_حرة | `json` |
| قاموس | `map` | ضغط | `press` | جوال | `phone` |
| شاشة_عريضة | `wide` | داكن | `dark` | خادم | `server` |
| متصفح | `client` | محل_المحتوى | `slot` | كل | `every` |
| واجهة | `api` | افشل | `fail` | حاول | `try` |
| التقط | `catch` | اطبع | `print` | تخط | `skip` |
| قف_هنا | `pause` | بالخلفية | `background` | يفشل | `fails` |
| بصفة | `as` | افتح | `visit` | بدون_إطار | `bare` |
| غير_موجود | `missing` | فريد | `unique` | مفهرس | `index` |
| لا_أحد | `nobody` | دخول | `login` | هو | `it` |
| اللغة | `lang` | العنوان_الحالي | `route` | باقي_القسمة | `mod` |
| فيلم | `film` | مشهد | `scene` | فوق_المشاهد | `over` |
| لقطة | `footage` | كابشن | `captions` | تعليق_صوتي | `voice` |
| مؤثر_صوتي | `sound` | شغل | `play` | حتى | `until` |
| موضع | `place` | تداخل | `dissolve` | تقريب | `zoom` |
| توجيه | `aim` | سرعة | `speed` | مستوى_الصوت | `volume` |
| صامت | `mute` | كلمات | `words` | لحظة | `at` |
| تمييز | `mark` | فريمات | `fps` | جهارة | `loudness` |
| لغة | `language` | ساعة | `clock` | إضاءة | `bright` |
| تباين | `contrast` | تشبع | `saturate` | رمادي | `gray` |
| معكوس | `invert` | صبغة | `tint` | منحنى | `curve` |
| امزج | `blend` | خلفه | `backdrop` | تنعيم_الأطراف | `feather` |
| اقتطع | `crop` | لف_بعمق | `turn` | ميلان | `skew` |
| درجة_اللون | `hue` | نقش | `pattern` | تعتيم_الأطراف | `vignette` |
| يسعه | `fit` | عبر | `via` | يقول | `says` |
| قبلها | `early` | اخفض | `duck` | كلام_المشهد | `said` |
| لحظة_قول | `moment` | قبل_النهاية | `ending` | رسم_توضيحي | `figure` |
| قائمة_منبثقة | `menu` | حقول | `fields` | تعليق | `caption` |
| زر_لوحة | `kbd` | مظلل | `marked` | منخفض | `sub` |
| مرتفع | `sup` | تاريخ | `datetime` | عنوان_تواصل | `address` |
| تضمين | `embed` | لوحة | `canvas` | قائمة_مرقمة | `numbered` |
| مصطلحات | `terms` | مصطلح | `term` | شرح | `detail` |
| رأس_الجدول | `thead` | ذيل_الجدول | `tfoot` | مقياس | `meter` |
| مضلع | `polygon` | بيضاوي | `ellipse` | قناع | `mask` |
| ظل_الكلام | `textshadow` | إطار_خارجي | `outline` | لون_الحقول | `inputcolor` |
| لون_المؤشر | `caret` | قص_بشكل | `cut` | ترتيب | `order` |
| ارتفاعات | `heights` | موقع_الخلية | `cell` | مناطق | `zones` |
| منطقة | `zone` | صفوف_الأب | `subgrid` | معزول | `isolate` |
| يلقط | `snap` | أشرطة_التمرير | `bars` | مؤشر | `cursor` |
| يمر_الضغط | `through` | بدون_تحديد | `noselect` | يتغير_حجمه | `resizable` |
| أقصى_أسطر | `lines` | أنيق | `pretty` | أرقام_متساوية | `tabular` |
| كتابة_عمودية | `vertical` | أعمدة_الكلام | `textcolumns` | لا_ينقسم | `unbroken` |
| حدود_الكلام | `textstroke` | عائلة_الخط | `family` | ميزات_الخط | `features` |
| محور_الخط | `axis` | يكتب | `say` | منظور | `deep` |
| مجسم | `solid` | وجه_واحد | `oneside` | عمق | `depth` |
| الأب | `group` | المكان | `room` | قصة | `story` |
| مع_التمرير | `scrub` | كلمة_كلمة | `bywords` | مشترك | `shared` |
| تلميحة | `tip` | عرضا | `across` | للأسفل | `down` |
| للأعلى | `up` | يقترح | `suggest` | تاريخ_فقط | `dateonly` |
| مختار | `checked` | غير_صالح | `invalid` | مفتوح | `open` |
| الحالي | `current` | خال | `empty` | الأول | `first` |
| الأخير | `last` | فردي | `odd` | زوجي | `even` |
| أعرض_من | `above` | أضيق_من | `below` | وضع_عرضي | `landscape` |
| لمس | `touch` | بلا_حركة | `still` | وراء | `behind` |
| أمام | `front` | أول_حرف | `letter` | علامة_البند | `marker` |
| التحديد | `selection` | إمساك | `grab` | سحب | `drag` |
| إفلات | `release` | ضغطتان | `doubleclick` | ضغطة_يمين | `rightclick` |
| عجلة | `wheel` | ظهر | `seen` | غاب | `unseen` |
| تغير_المقاس | `resize` | انتهى | `finished` | فريم | `frame` |
| انتقال | `travel` | تدرج | `linear` | تدرج_دائري | `radial` |
| تدرج_مخروطي | `conic` | من_صورة | `picture` | مكرر | `repeat` |
| بلاط | `tile` | للداخل | `inset` | سداسي | `hexagon` |
| مثمن | `octagon` | معين | `diamond` | مثلث | `triangle` |
| نجمة | `star` | قوس | `arch` | منحرف | `slant` |
| بيضة | `oval` | يد | `hand` | تصويب | `cross` |
| أساسي | `brand` | حبر | `ink` | ورق | `paper` |
| سطح | `surface` | ناجح | `good` | سيئ | `bad` |
| تحذير | `warn` | أبيض | `white` | أسود | `black` |
| تدقيق | `audit` | أظهر | `show` | صارم | `strict` |

## 20. المكتبة

الحروف `a` و`b` تعني أي نوع. و`=` بعد النوع تعني إن المدخل تقدر تتركه. والأسماء `now` و`today` و`me` و`lang` و`dark` و`route` متاحة دايم.

**text** `length int` `upper text` `lower text` `trim text` `empty flag` `has(text) flag` `starts(text) flag` `ends(text) flag` `split(text) list text` `replace(text, text) text` `slice(int, int=) text` `lines list text` `words list text` `repeat(int) text` `pad(int, text=) text` `number num?` `int int?` `reverse text` `capital text` `slug text` `index(text) int`

**num** `round(int=) num` `floor int` `ceil int` `abs num` `clamp(num, num) num` `format text` `text text` `percent text` `sqrt num` `power(num) num`

**int** `round(int=) num` `floor int` `ceil int` `abs int` `clamp(int, int) int` `format text` `text text` `percent text` `pad(int) text` `sqrt num` `power(num) num` `odd flag` `even flag`

**money** `format text` `num num` `abs money`

**time** `ago text` `date text` `clock text` `year int` `month int` `day int` `weekday int` `hour int` `minute int` `iso text` `startofday time` `monthname text`

**duration** `seconds num` `minutes num` `hours num` `days num` `text text`

**list** `count int` `empty flag` `first a?` `last a?` `map(fn(a) b) list b` `keep(fn(a) flag) list a` `drop(fn(a) flag) list a` `find(fn(a) flag) a?` `any(fn(a) flag) flag` `all(fn(a) flag) flag` `sum(fn(a) b=) b` `avg(fn(a) b=) num` `min(fn(a) b=) b?` `max(fn(a) b=) b?` `sort(fn(a) b=) list a` `sortdesc(fn(a) b=) list a` `join(text) text` `has(a) flag` `index(a) int` `take(int) list a` `skip(int) list a` `reverse list a` `unique list a` `group(fn(a) b) list {key b, items list a}` `plus(a) list a` `at(int) a?` `chunks(int) list list a` `reduce(b, fn(b, a) b) b` `add(a)` `remove(a)` `removeat(int)` `clear` `insert(int, a)` `toggle(a)`

**map** `get(text) a?` `has(text) flag` `keys list text` `values list a` `count int` `set(text, a)` `remove(text)` `clear`

**kind** `label text` `name text`

**json** `get(text) json?` `text text?` `num num?` `list list json`

**file** `url text` `name text` `size int` `type text`

**pen** `width num` `height num` `rect(num, num, num, num, color, num=)` `circle(num, num, num, color)` `ring(num, num, num, color, num=)` `line(num, num, num, num, color, num=)` `text(num, num, text, color, num=)` `centered(num, num, text, color, num=)` `path(list list num, color, num=)` `area(list list num, color)` `image(text, num, num, num, num)`

**functions** `uid() text` `include(text) text` `here(text) text` `random(int, int) int` `noise(num, num=) num` `said(text=) list {text text, at duration, until duration}` `moment(text) duration` `ending(duration=) duration` `min(a, a) a` `max(a, a) a` `percent(num) size` `rem(num) size` `px(num) size` `mix(color, color, num) color` `fade(color, num) color` `json(a) text` `parse(text) json?` `money(num) money` `map() map a` `rgb(int, int, int) color` `wait(duration)` `hash(secret text) text` `sign(text, secret text) text` `same(secret text, secret text) flag` `copy(text)` `download(text, text)` `scrollto(text)` `focus(text)` `confirm(text) flag` `reload()` `sin(num) num` `cos(num) num` `atan(num, num) num` `lerp(num, num, num) num` `tween(num, duration=) num` `playback(text, flag)` `seek(text, duration)` `fullscreen(text)` `share(text, text)` `login(text, text)` `logout()` `time(int, int, int) time`

**http** `http.get(text, {headers map secret text}=) {status int, ok flag, text text, json json}` `http.post(text, secret json, {headers map secret text}=) {status int, ok flag, text text, json json}`

## 21. وش يضمن لك المترجم

1. السر ما يوصل المتصفح أبدًا، لا لحاله ولا داخل شي يحمله.
2. الصفحة ما يوصلها إلا الحقول اللي تستخدمها.
3. الخادم ما يقبل إلا الاستعلامات والتغييرات المكتوبة في الصفحات.
4. `none` ما ينتسى، و`match` على `kind` تغطي كل الحالات.
5. نفس الكود يعطي نفس الناتج حرف بحرف كل مرة، إلا لو `let` في أعلى الملف تطلب قيمة جديدة كل مرة.

## 22. الأفلام

```hariri
film sale(name text = "Desk lamp", price text = "240 SAR")
  size 1080 1920
  fps 30
  over
    small "example.com" pin bottom 60px
  scene 2s
    h1 name enter rise
    text "{(clock * 10).floor}" until 1500ms
  scene 1500ms via push 7f
    text price size 6rem after 200ms play pop 300ms
```

الفيلم ينرسم فريم فريم، وكل فريم يعتمد على رقمه بس. فيه بالترتيب: إعداداته (`size` و`fps` و`language` و`theme` و`loudness`)، وبعدها `voice` و`sound` و`over` و`scene`. واللي بين القوسين ينعطى بـ `--set`.

`scene` تاخذ طول، أو طول لقطتها `footage`، أو الوقت اللي ينقال فيه كلام `says`. و`dissolve D` و`via push | blinds | blocks D` تركّب بدايتها فوق نهاية اللي قبلها، فمشهدين كل واحد ثانيتين وبينهم `dissolve 8f` طولهم 4 ثواني ناقص 8 فريمات. وداخل المشهد `after` و`until` و`enter` و`exit` و`play` تنحسب من بدايته، و`clock` كم ثانية مرت، و`duration` طوله، و`ending(4f)` تعد من نهايته لورا. و`6f` ست فريمات، وما لها معنى إلا في فيلم (F018).

`footage "file"` تاخذ `from to speed volume mute zoom aim words` ومكان. و`captions N` تعرض كلامها، N كلمات كل مرة. ومع `voice "file" words "file.json"` تعطيك `said()` كلمات المشهد بتوقيتها، و`moment("word")` وقت كلمة وحدة.

الفيلم ما يقرا المخازن ولا `me` ولا الشبكة ولا الوقت ولا رقم عشوائي (S024). و`noise(a, b)` تعطي رقم من 0 إلى 1 ثابت دايم لنفس الرقمين.

`theme NAME` تغيّر بعض ألوان `theme` الأساسية. اخترها بـ `theme NAME` في الفيلم أو بـ `--theme NAME`. و[دليل الأفلام](films.md) يوريك كل هذا وهو يشتغل.

## 23. الوضع الصارم وسجل التدقيق

```hariri
app "Payroll"
  strict
    everyone page /login
    http "https://api.bank.example"

store User
  email email unique
  password password
  role member | admin = member
  salary money = 0
  login by email
  read when me
  read salary when it == me or me.role == admin
  change salary when me.role == admin and it != me

audit
  show User.salary
  read when me.role == admin

fn pay(u User) needs me.role == admin
  let r = http.post("https://api.bank.example/pay", {to: u.email, amount: u.salary})
  if not r.ok
    fail "The bank refused"

page /login
  title "Sign in"
  var email = ""
  var password = ""
  form
    field email "Email"
    field password "Password"
    button "Sign in" primary
    on submit
      login(email, password)
      go /

page / needs me.role == admin else /login
  title "Payroll"
  for u in User
    row between
      field u.salary "Salary of {u.email}"
      button "Pay" -> pay(u)
  for a in Audit by n desc limit 20
    text "{a.at.clock} {a.who} {a.verb} {a.store}"
```

للبرامج اللي الغلطة فيها تكلّف: رواتب، عقود، مرضى. `strict` يخلي المترجم والخادم يرفضون الشي الخطر إلا لو البرنامج قاله بصوت واضح، و`audit` يكتب مين غيّر وش.

**القائمة.** تحت `strict` ينكتب كل شي يوصل له واحد ما سجّل دخوله، وكل موقع برا موقعك. والقائمة مضبوطة بالضبط: شي مفتوح ومو فيها خطأ (S025)، وسطر ما يحتاجه شي خطأ بعد (S030). فاللي يراجع البرنامج يبدأ بالقائمة. و`hariri strict` يكتبها لك.

| السطر | يسمح بـ |
|---|---|
| `everyone page /login, read Notice, signup, GET /api/health, apply` | صفحة، أو قاعدة مخزن، أو فتح حساب، أو `api`، أو دالة خادم، مفتوحة لأي زائر |
| `http "https://api.example.com"` | طلبات من خادمك لهذا الموقع |
| `image` و`video` و`audio` و`embed` و`font "https://cdn.example.com"` | اللي تحمّله الصفحة من هذا الموقع |
| `js "./chart.js"` | ملف JavaScript. فحوص اللغة توقف عند بابه، فاقراه بنفسك. واللي يفتح صفحة تستخدمه يوصله الملف كامل |
| `everyone total from "./lib"` و`total from "kit"` | لو دالتين خادم بنفس الاسم: الاسم لحاله هو اللي في الملف الرئيسي، والباقي ينكتب معه ملفه أو حزمته. سطر واحد ما يفتح دالتين أبدًا |

القاعدة تنحسب مقفولة بس لو المترجم يقدر يثبت إنها ما تصير بدون حساب: `when me` و`when owner == me` و`when me.role == admin`. وقاعدة مثل `when public` مفتوحة للزوار، ومكانها في القائمة. والموقع `https` واسمه بس. و`http://` العادي مقبول لطلبات خادمك لجهاز داخل شبكتك بس، مثل `http://hr.internal:8080` أو `http://10.0.0.5`. والقاعدة المفتوحة للزوار تنكتب في القائمة حتى لو كل صفوفها مقفولة الحين.

**وش يسوي الخادم مع `strict`**

- يرسل الطلبات للمواقع المكتوبة بس. والعنوان اللي يتركب وقت التشغيل ينفحص قبل ما ينستخدم، وكل تحويل بعده.
- يعطي المتصفح نفس القائمة في `content-security-policy`.
- ما يرد إلا على `https`. حطه ورا proxy يخدم `https`، وشغّله بـ `TRUST_PROXY=1`. ولازم الـ proxy يكتب `x-forwarded-proto` و`x-forwarded-for` بنفسه مهما أرسل الزائر، وما يوصل لمنفذ التطبيق غيره. وبدون `TRUST_PROXY=1` ما يشتغل التطبيق، إلا لو أضفت `--local` عشان تجربه على جهازك. ولا تستخدم `--local` على خادم أبدًا.
- يعطي الزائر ملف JavaScript فيه الصفحات المفتوحة واللي تستخدمه، ولا شي غيرها. والملف الكامل، وفيه نص الصفحات المقفولة، ما يروح إلا للي سجّل دخوله، مهما كان دوره: كلام صفحة المدراء وكودها موجودين في ملف كل موظف، وبياناتها تبقى ورا القواعد. والزائر يقدر يعرف إن فيه صفحة مقفولة، لأنها ترد غير رد الصفحة الناقصة. واللي مكتوب في صفحة مفتوحة يكون في ملف الزائر حتى لو تحت `if me`، ومثله التخطيط لو صفحة مفتوحة تستخدمه. وملف الشكل واحد للكل، ومثله الصور اللي يسميها البرنامج. فالزائر اللي يفتحه يقدر يقرا هذي من صفحة مقفولة بعد: أسماء خطوطها ومناطقها، وعناوين صورها، والنص المكتوب بـ `say` داخل `behind` أو `front`.
- يعلّم كل صفحة `private, no-store`، عشان ما يحفظ أحد في الطريق نسخة منها.
- ينهي الدخول بعد 12 ساعة بدل 30 يوم، وكلمة السر الجديدة 12 حرف أو أكثر. والقديمة الأقصر تبقى تدخل.
- يبطّئ التخمين على حساب واحد من عناوين كثيرة: 10 محاولات كل 10 دقايق. والمتصفح اللي دخل هذا الحساب قبل معه كوكي تقول كذا، وما يعطّله تخمين غيره. ولو الصفحة نفسها تنادي `login`، ما يعطّله بعد غريب على نفس العنوان يرسل طلبات كثيرة. أما دالة من عندك تنادي `login` فتنحسب على العنوان، مثل أي تغيير. وكل متصفحات الحساب الواحد لها سوا 40 محاولة كل 10 دقايق. والكوكي تنتهي مع كلمة السر: بعد تغييرها ما يبقى معروف إلا المتصفح اللي غيّرها. والمتصفح الجديد ينتظر زي غيره، فاللي يخمّن بدون توقف يقدر يأخر أول دخول من جهاز جديد. والدخول الناجح ما ينحسب محاولة تخمين، فمكتب كامل ورا عنوان واحد ما يتأثر. والمتصفح يتذكر حساب واحد بس، آخر واحد دخل منه.
- يحسب حدود التغييرات والدوال والرفع لكل شخص مسجّل دخوله، مو لكل عنوان.
- يفتح الملف المرفوع بالإثبات اللي يجي مع صفّه بس، يعني لشخص يحق له يقرا الصف. الإثبات باسم الشخص نفسه، ويعيش يوم أو يومين. فملف انشال عنك صفّه ممكن يفتح لك لين اليوم الجاي لو احتفظت بعنوانه. والرفع للمسجّلين بس. وملفات `public/` مفتوحة للكل زي دايم. والملف ما يدخل جوا `json` أبدًا: `j.as(Paper)` مرفوضة لو `Paper` فيه ملف (S032)، و`j.as(Box)` لو ما فيه شي يقول وش داخل الصندوق (S036). ورجّع من الدالة الملف نفسه، مو `url` حقه، لأن العنوان ينعمل لشخص واحد.
- يرفض `csp` و`limits` الأوسع، والترويسات اللي تلمس أي شي من هذا في `hariri.json`، ويرفض `hariri build --maps` لأنه ينشر المصدر.

و`hariri dev` لجهازك أنت: يرد بدون `https`، ويعرض الأخطاء كاملة، ويعطي المصدر مع السكربت. لا تفتحه لغيرك.

`strict` ما يحكم على معنى قواعدك. `read when me` يخلي كل موظف يقرا كل الصفوف، بكل حقل ما له قاعدة لحاله، و`trusted fn` تتخطى القواعد، فـ `hariri strict` يسميها لك عشان تقراها.

**سجل التدقيق.** `audit` يحفظ سطر لكل صف ينضاف أو يتغير أو ينحذف، ولكل دخول ومحاولة دخول فاشلة وخروج: `n at who person ip via verb store row changes`. و`via` الدالة أو الصفحة أو الـ `api` اللي جا منها. وكل واحد من `changes` فيه `{field, before, after, hidden}`. السطر ينحفظ مع التغيير سوا، أو ما ينحفظ ولا واحد. ومع `strict` هو موجود دايم، وما تكتب الكلمة إلا لو احتجت السطور اللي تحتها:

| السطر | المعنى |
|---|---|
| `read when me.role == admin` | مين يقرا `Audit` في صفحة. بدونه محد |
| `skip Visit, Post.body` | يترك مخزن أو حقل برا السجل |
| `show User.salary` | يكتب قيم حقل له قاعدة قراءة لحاله. بدونه السجل يقول إنه تغيّر، وما يقول لوش. وقيم حقول `password` و`secret` ما تنكتب أبدًا |

ما فيه كود يقدر يكتب في `Audit`، ولا حتى `trusted fn` (S026). كل سطر مختوم بالمفتاح اللي في `HARIRI_AUDIT_KEY` ومربوط باللي قبله، والتطبيق المنشور ما يشتغل بدون المفتاح (32 حرف أو أكثر). و`hariri dev` يسوي مفتاح لنفسه.

```
hariri audit                       who changed what, and when
hariri audit check                 was the log or the data changed behind the app?
hariri audit check --seal 1204:3fa9…    and is it still the log of that day?
hariri audit accept --why "…"      keep rows that were put right by hand. The log says so
```

`check` يمر على السجل كله ويقارنه بالصفوف زي ما هي الحين، فيلقى حتى راتب غيّره أحد في ملف القاعدة. والقيمة المحفوظة بنوع ثاني، مثل نص في مكان رقم، تنحسب متغيّرة، ومثلها trigger تركه أحد في الملف. ويلقى بعد view مكان الجدول، وجدول انعمل من جديد بحيث يتكرر رقم الصف أو تنقارن الحروف بشكل ثاني، وصفين بنفس الرقم، وفهرس يودّي لصف ثاني، لأن التطبيق وقتها ممكن يقرا غير اللي ينفحص. وهذي حلها ترجّع نسخة من القاعدة: `accept` تقبل صفوف، مو جداول. والتطبيق يطبع آخر ختم لما يشتغل، وكل ساعة صار فيها شي جديد. احفظ هالسطور في جهاز ثاني: بواحد منها يكشف `check --seal` لو أحد قص آخر السجل أو رجّع نسخة قديمة.

واللي ما يقدر عليه: اللي عنده القاعدة والمفتاح سوا يقدر يكتب سجل مزوّر، فخل المفتاح بعيد عن القاعدة. و`check` يقارن صفوف مخازنك وحقولها، وما ينتبه لترتيب صفوف تغيّر، ولا لعمود أو جدول أضافه أحد في الملف وبرنامجك ما يعرفه. والقراءة ما تنكتب. ومثلها الرفع لحاله، ينكتب الصف اللي يستخدم الملف بس، ومحاولة كلمة سر ردّها الحد قبل ما تنفحص. واللي صار و`audit` مقفول مو في السجل، و`check` يقول إن الصفوف تختلف. وعلى جهازنا أخذ السطر حوالي 0.1 ملي ثانية زيادة مع كل حفظ.
