لما يكبر الموقع تقسمه صفحات وقطع وملفات، والمترجم يفحص الروابط بينها.

## صفحات وروابط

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

## الإطار المشترك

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

## عنصر من صنعك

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

## قسّم الملفات

الملف الواحد يكفي لين مئات الأسطر. لما يكبر، انقل قطعة لملف ثاني:

```hariri part
-- parts.hariri
view Logo()
  strong "محل القهوة"

-- main.hariri
use Logo from "./parts"
```

كل شي في الملف الثاني متاح، تاخذ اللي تبي باسمه.

## لغتين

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
