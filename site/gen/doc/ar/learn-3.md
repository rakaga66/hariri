الصفحة تتفاعل لما يكون فيها شي يتغير. الشي اللي يتغير اسمه `var`.

## عدّاد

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

## خانات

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

## التكرار والقوائم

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

## حركة بسيطة

```hariri view
var open = no
button "التفاصيل" -> open = not open
if open
  card enter rise exit fade
    text "نحمّص 5 كيلو كل صباح."
```

`enter` حركة الظهور، و`exit` حركة الاختفاء. واللي طالب من جهازه يقلل الحركة ما تطلع له.

> جرّب: خلّ زر «أنقص» في العدّاد يطلع رسالة `notice "أقل شي فنجال"` بدل ما يتعطل.
