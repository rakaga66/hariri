Add sign up and sign in, and write who can see and change each record next to the data itself.

## Sign up and sign in

```hariri
app "My diary"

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
  title "My diary"
  if me
    Mine()
  else
    Door()

view Door()
  var email = ""
  var password = ""
  var name = ""
  var fresh = no
  h1 (if fresh then "New account" else "Sign in")
  form
    field email "Email" name "email"
    field password "Password" name "password"
    if fresh
      field name "Your name"
    button (if fresh then "Sign up" else "Sign in") primary
    on submit
      if fresh
        signup({email: email, password: password, name: name})
      else
        login(email, password)
  button (if fresh then "I have an account" else "I have no account") quiet -> fresh = not fresh

view Mine()
  var body = ""
  row between
    h1 "Hello {me?.name ?? ""}"
    button "Sign out" quiet -> logout()
  form
    area body "What happened today?"
    button "Save" primary
    on submit
      add Diary {body: body}
      body = ""
  for d in Diary by at desc
    card
      text d.body prewrap
      row between
        small d.at.date muted
        button "Delete" quiet little -> delete d
```

* `login by email` makes this store the account store, and gives you `me`, `signup`, `login` and `logout`.
* `password password` is a special type. It is kept as a hash and can never be shown on a page. The compiler stops you if you try. The box on the page hides what is typed by itself, because its text goes to a password.
* `owner User = me` gives every entry an owner, filled in by itself.

## The rule is the protection

`read when owner == me` is not for show. The server applies it to every request, and it becomes part of the database query itself. Somebody who opens the browser's tools and sends a request by hand still gets nobody else's diary.

## Pages for some people

```hariri
store User
  email email unique
  password password
  role member | admin = member
  login by email
  read when it == me or me.role == admin

page /
  title "Home"
  text "For everyone"

page /admin needs me.role == admin else /
  title "Admin"
  for u in User
    text u.email
```

Whoever does not meet `needs` goes to the page after `else`, and the data of the page never leaves the server.

## When a rule is not enough

If an action touches several things, or has a condition that `when` cannot say, make it a trusted function:

```hariri
store Coupon
  code text unique
  left int 0..

trusted fn redeem(typed text) text needs everyone
  let c = (Coupon where code == typed).first
  if not c
    fail "That coupon is not valid"
  if c.left == 0
    fail "The coupon is used up"
  c.left -= 1
  return "Discount added"

page /
  title "Coupon"
  var code = ""
  form
    field code "Coupon"
    button "Use it"
    on submit
      notice redeem(code) good
```

`trusted` skips the rules, so you must write `needs` and say who may call it. `fail` stops the work, puts everything back as it was, and shows the message to the visitor.

> Try it: add a field `mood` with a `kind` of three cases, and let the owner choose it with `pick`.
