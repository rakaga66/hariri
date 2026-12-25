في حريري تكتب الشكل جنب العنصر نفسه. ما فيه ملف ثاني ولا أسماء كلاسات.

## كلمات الشكل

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

## جنب بعض أو تحت بعض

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

## ألوان موقعك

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

## حالات خاصة

```hariri view
box pad 8 bg surface radius 12px phone(pad 4) hover(shadow 2)
  text "على الجوال الحشوة أصغر، ولما يمر المؤشر يطلع ظل."
```

`phone(…)` للجوال، و`wide(…)` للشاشة العريضة، و`hover(…)` لما يمر المؤشر، و`dark(…)` للوضع الداكن.

التدرجات والشبكات والحركة مع التمرير والرسم في [التصميم والحركة](/design). ولو تعرف CSS من قبل، [هذا الجدول](/from-html) يعطيك الكلمة المقابلة لكل شي.

> جرّب: غيّر `brand` للون محلك، وأضف مشروب رابع في القائمة.
