# وصفات قصيرة

كل وصفة برنامج كامل. انسخها في `main.hariri` وشغّلها.

## بحث وأنت تكتب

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

## عرض المزيد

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

## رفع صورة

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

## وضع داكن بزر

```hariri
page /
  title "الوضع الداكن"
  h1 "الإعدادات"
  toggle dark "الوضع الداكن"
```

الألوان لها نسخة داكنة جاهزة، وأول مرة تتبع إعداد جهاز الزائر.

## رقم حي من بيانات الكل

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

## كلام مع خدمة خارجية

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

## شغل كل يوم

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

## API لتطبيق ثاني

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

## حجوزات: وقت واحد لشخص واحد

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

## نافذة تأكيد قبل الحذف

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

## مكتبة JavaScript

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
