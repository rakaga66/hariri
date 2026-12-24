تضيف تسجيل ودخول، وتكتب مين يشوف كل سجل ومين يعدله جنب البيانات نفسها.

## التسجيل والدخول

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

## القاعدة هي الحماية

`read when owner == me` ما هي للشكل. الخادم يطبقها على كل طلب، وتدخل في استعلام قاعدة البيانات نفسه. حتى لو أحد فتح أدوات المتصفح وأرسل طلب بيده، ما توصله مذكرة غيره.

## صفحات لناس معينين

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

## لما تحتاج أكثر من قاعدة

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
