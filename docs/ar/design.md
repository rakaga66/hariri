# التصميم والحركة

كل شي في هذي الصفحة ينكتب جنب العنصر نفسه. ما فيه ملف تنسيق تفتحه ولا اسم كلاس تخترعه. انسخ أي برنامج في `main.hariri` وشغّله.

## لون أكثر من لون واحد

```hariri
theme
  brand #0b5563 dark #7cc6d6
  ink #12232a dark #e7eef0

page /
  title "المرفأ"
  main gap 8
    h1 "المرفأ" size 3rem..7rem weight 700 color linear(end, brand, ink)
    box height 14rem radius 1rem bg radial(at 78% 30%, white 0% 5%, clear 5.2%) linear(down, brand 0%, mix(brand, white, 0.6) 100%)
    image "/boats.webp" alt "قوارب راسية" height 20rem cover mask linear(down, black 70%, clear)
```

`linear` و`radial` و`conic` و`picture` تنكتب مكان اللون في `bg` و`color` و`mask`. و`bg` تاخذ أكثر من طبقة، والأمامية أول. والتدرج ينخلط بطريقة تخلي وسطه نظيف، فالأزرق إلى الأصفر ما يمر بالرمادي.

## طبقات بدون عناصر زيادة

```hariri view
box pad 6 radius 12px clip behind(pattern dots 14px 1px line) front(say "نفد" pin top end 3 color bad weight 700)
  h2 "طاولة أرز"
  text "صناعة الطائف"
box height 8rem bg brand cut slant
box height 8rem bg brand cut "0 0, 100 12, 100 100, 0 88"
```

`behind` و`front` يرسمها الشكل نفسه، فقارئ الشاشة ما يعرف عنها. لا تكتب فيها كلام إلا لو مكتوب في مكان ثاني. و`cut` لها أشكال جاهزة، وتاخذ نقاط من عندك بالنسبة المئوية.

## شبكة تشوفها في الكود

```hariri view
grid zones "top top" "side main" columns 14rem 1 gap 6 below(700px, zones "top" "main" "side" columns 1)
  header zone "top"
    h2 "الطلبات"
  aside zone "side"
    text "التصفية"
  main zone "main" pad 0
    text "القائمة"
```

كل نص سطر من الشبكة. وعلى الشاشة الضيقة نفس العناصر تاخذ رسمة ثانية.

## الحالات والمقاسات

```hariri view
list gap 0
  for name in ["الرياض", "جدة", "أبها"]
    item group pad y 4 not(last(edge bottom)) smooth 160ms hover(pad x 3)
      row between
        text name
        text "افتح" muted group(hover(color brand))
box room
  grid columns 1 gap 4 room(40rem, columns 3)
    text "واحد"
    text "اثنين"
    text "ثلاثة"
```

`group` تعلّم العنصر عشان اللي داخله يسأل عن حالته. و`room` نفس الفكرة لعرضه: الشبكة فوق تصير ثلاث أعمدة لما يكون صندوقها عريض، مهما كانت الشاشة.

## حركة تمشي مع التمرير

```hariri
theme
  brand #7a4a12

motion pass
  from opacity 0 shift 0 24px
  25% opacity 1 shift 0 0
  75% opacity 1 shift 0 0
  to opacity 0 shift 0 -24px
motion arrive
  from opacity 0 scale 0.7
  to opacity 1 scale 1

page /
  title "قصة"
  main width 100% pad 0
    h1 "كيف يوصلك التمر" pad 8 bywords enter rise
    section story height 400vh still(height auto)
      center sticky 0 height 100vh still(height auto pad y 16)
        grid zones "now" gap 4 align center size 2rem..4rem still(zones "first" "then" "last")
          text "ينضج في أغسطس." zone "now" scrub pass story 0% 35% still(zone "first")
          text "ويتغلّف في نفس اليوم." zone "now" scrub pass story 35% 70% still(zone "then")
          text "ويوصلك خلال يومين." zone "now" scrub arrive story 70% 95% still(zone "last")
```

`story` تعلّم عنصر طويل، و`sticky` تثبّت الصورة داخله، وكل `scrub` تاخذ جزءها من الطريق. والصفحة ما فيها JavaScript. واللي طالب من جهازه يقلل الحركة يشوف كل عنصر واقف، مثل ما تقول أنماطه بالضبط. و`still(…)` هي الشكل اللي يخصه، ويخص المتصفح اللي ما يعرف يربط الحركة بالتمرير: هنا الجمل الثلاث تطلع من الخانة اللي تتشارك فيها وتوقف تحت بعض. ولا تكتب `opacity 0` على عنصر عليه `scrub`: الحركة تخفيه بنفسها، وبدونها لازم ينشاف.

## من صفحة إلى صفحة

```hariri
theme
  travel fade 200ms

page /
  title "المدن"
  h1 "المدن"
  link "أبها" to /city/abha shared "abha"

page /city/{id text}
  title id
  h1 id.capital shared id
  link "رجوع" to /
```

الكلمة تنتقل من مكانها في القائمة لمكانها كعنوان. و`travel` هي طريقة تبدّل باقي الصفحة.

## الرسم بالكود

```hariri
page /
  title "الأمطار"
  let rain = [12, 30, 44, 21, 8, 3]
  var over int? = none
  main gap 4
    h1 "مطر أبها"
    canvas 600 240 width 100% spoken "أمطار ستة شهور بالمليمتر"
      on draw pen ->
        for mm, i in rain
          pen.rect(i * 100 + 10, 230 - mm * 4, 80, mm * 4, if over == i then ink else brand, 4)
          pen.centered(i * 100 + 50, 215 - mm * 4, "{mm}", ink, 14)
      on move p -> over = (p.x / 100).floor
      on leave -> over = none
```

`canvas` لها وحدات خاصة فيها، هنا 600 في 240، وتطلع حادة على كل شاشة. وتنرسم من جديد لما تتغير قيمة تقراها. ودايمًا اكتب لها `spoken`: الرسمة ما فيها كلام للي ما يشوفها.

## السحب والعجلة والانسياب

```hariri
page /
  title "التكبير"
  var zoom = 1.0
  var x = 0.0
  var from = 0.0
  let near = tween(zoom, 180ms)
  main gap 4
    h1 "التكبير"
    box height 18rem clip bg surface cursor grab noselect
      on grab -> from = x
      on drag p -> x = from + p.dx
      on wheel w -> zoom = (zoom - w.dy / 500).clamp(0.5, 4)
      box height 100% scale near shift (x * 1px) bg conic(brand, paper, brand)
    slider zoom "التكبير" within 0.5..4
    button "من جديد"
      on click
        zoom = 1
        x = 0
```

اللي تسويه اليد بالسحب لازم يقدر عليه المفتاح بعد: هنا المنزلق والزر. و`tween` تنساب للقيمة الجديدة وتوقف لما توصل.

## خطك أنت

```hariri part
theme
  display "Amiri" from "/fonts/amiri-400.woff2", "/fonts/amiri-700.woff2"
  body "IBM Plex Sans Arabic" from "/fonts/plex-arabic-400.woff2", "/fonts/plex-latin-400.woff2"
  numbers "Georgia"
```

`display` للعناوين، و`body` لباقي الكلام، وأي اسم ثاني خط تطلبه بـ `family numbers`. والاسم اللي بدون ملف ينستخدم لو كان على جهاز الزائر. وقبل ما تحط ملف خط في `public` اقرأ رخصته: فيه خطوط مجانية للصور والفيديو وممنوع تنحط في موقع.

## مواقع كاملة تفككها

* [ثمانية عوالم](../../examples/11-planets/main.hariri): صفحات تنفتح من بعض، وحلقة مرسومة بعمق حقيقي.
* [حكاية النقطة](../../examples/12-dot/main.hariri): قصة يحكيها التمرير، بدون JavaScript.
* [نقش](../../examples/13-pattern/main.hariri): أداة تسحبها بيدك، وتحفظ الرسمة SVG.

جاي من الويب؟ [HTML وCSS وJavaScript في حريري](from-html.md) فيها الكلمة المقابلة لكل شي تعرفه، واللي ما له كلمة للحين.
