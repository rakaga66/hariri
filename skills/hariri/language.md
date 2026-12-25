<!-- Written by tools/skill.mjs. Change the source, not this file -->
# The Hariri language

The specification. A block marked `act` stands inside an action, `view` inside a page, and `wrong` does not compile on purpose.

In this file: 1. A program · 2. Text of a program · 3. Variables · 4. Functions · 5. Conditions, loops, matching · 6. Kinds and shapes · 7. Nothing, and failure · 8. Data · 9. Pages · 10. Elements · 11. Events · 12. Views · 13. Style · 14. Motion · 15. Server work · 16. Languages · 17. Modules, packages and JavaScript · 18. Tests · 19. Arabic keywords · 20. Standard library · 21. What the compiler promises · 22. Films · 23. Strict mode and the audit log

## 1. A program

A program is one `.hariri` file, or several joined with `use`. One file holds the interface, its style, the data, the rules about who may touch the data, and the server code. The compiler decides what runs in the browser and what runs on the server.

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

## 2. Text of a program

* Blocks are made with indentation: two spaces a level. `hariri format` makes them even. A line that fits no level, or is one space too deep, is an error that says how many spaces would fit, and nothing is guessed.
* `--` starts a comment. `---` starts a documentation comment that editors show.
* A line that starts with `~` or `|>` continues the line above.
* Names may use any script. Every keyword has an Arabic twin (section 19) with exactly the same meaning.
* `،` `؟` and the digits `٠` to `٩` are read as `,` `?` and `0` to `9`.

### Values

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

Inside quotes, `{…}` holds an expression, and `\n \t \" \\ \{ \u{1F600}` are escapes. Text tagged with a language, `en"Hello" ar"مرحبا"`, picks the visitor's language.

### Types

| Type | Meaning |
|---|---|
| `text`, `text 1..80` | text, optionally with a length range |
| `int`, `num`, `int 0..10` | whole and decimal numbers, optionally with a range |
| `money` | an exact amount in the currency of the app |
| `flag` | `yes` or `no` |
| `time`, `duration` | a moment, a length of time |
| `email`, `url`, `password`, `image`, `video`, `file`, `color`, `json` | text and files that are checked for you |
| `list T`, `map T`, `{name text, age int}` | collections and records |
| `T?` | a `T` or `none` |
| `secret T` | a value that must never reach a browser |
| `fn(int) text` | a function |

Types are inferred. You write them for function parameters, store fields and view parameters, and anywhere else you like.

The limit in a type, like `int 0..10`, is checked by the compiler for a value written in the code, and while running for whatever comes from a browser and for every value that is stored. A number your own code works out and passes between its own functions is not checked again.

## 3. Variables

`let` names a value. `var` names a value that changes. In a page, a `let` that reads something changing is always up to date, so there is no separate word for derived values.

```hariri view
var price = 10
let withTax = price * 1.15
text "{withTax}"
button "Raise" -> price += 1
```

A `var` at the top of a file is shared by all pages. Add `saved` and it stays in the visitor's browser after the page is closed, and in step between open tabs:

```hariri
var cart map int = {} saved

page /
  title "Cart"
  button "Add" -> cart.set("tea", (cart.get("tea") ?? 0) + 1)
  text "{cart.count} products"
```

## 4. Functions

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

`expect` lines under a function are examples. They run while compiling, so a wrong example is a compile error and costs nothing at run time.
A function value is written `x => x * 2` or `(a, b) => a + b`. `.name` is short for `x => x.name`. `a |> f(b)` means `f(a, b)`. Arguments may be named: `area(h: 2, w: 3)`. The default of a parameter cannot use another parameter. After `|>` comes one call, so `5 |> inc(1) == 6` compares its result.
A function can be handed to a view or to `native`, and one that runs on the server then sends its request when it is called. On the server itself, a function that waits cannot be handed around as a value: call it.

## 5. Conditions, loops, matching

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

Operators, loosest first: `or`, `and`, `not`, comparison (`== != < <= > >= in is`), `??`, `..`, `+ -`, `* / mod`, unary `-`, then calls and fields. An amount of `money` is a number: `price * count` and `price + 5` are amounts too.

`is` asks whether a value fits a pattern, the same patterns that `match` takes: `n is 1..5`, `answer is got(_)`, `x is not none`. It only answers yes or no: to use what a case holds, write `match`. A range may be open at the top: `5..` is five and up. In the limits of a type it may be open at either end: `int 5..`, `text ..80`.

Dividing by zero, with `/` or `mod`, is a failure with the message `division by zero`. It is never an infinite or an empty number.

```hariri act
let a = [1, 2]
let name = "Sam"
print [0, ...a, 3]
print {name, "full name": "Sam Lee"}
print 7 is 5.. and not (7 is 1..5)
print (try 7 / a.count) ?? 0
```

`[...a, 3]` puts the items of a list inside another. In a record, `{name}` is short for `{name: name}`, and a key with a space goes in quotes.

## 6. Kinds and shapes

A `kind` is a choice between named cases, which may carry values. `match` on a kind must cover every case. A `shape` is a named record. Both can be generic, and both can hold themselves: `shape Node` with a field `kids list Node` is a tree. The default of a field in a shape is a plain value: it cannot read data or the time. Two kinds may have a case of the same name: the place decides which one is meant, and `Payment.cash` says it outright.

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

A shape is built by its name, `Line("Milk", qty: 2)`, or written as a record where the type is known, `let l Line = {name: "Milk"}`. Fields with a default may be left out, and `{...l, qty: 3}` copies with a change. The fields of `json` are not known while compiling, so `{...j}` does not go into a shape or a store (T041): give it a shape first, with `j.as(Line)`. The same goes for a parameter whose type is a letter or was left out, since its fields are not known either.

A case is written by its name, `got(3)`, or with its kind in front, `Answer.got(3)`. The longer form is needed when two kinds share a case name and the place does not say which kind it wants. `Payment.all` lists the cases that carry nothing. `.label` is the text for people, `.name` the word in the code.

## 7. Nothing, and failure

A value of type `T?` may be `none`. Using it without checking is a compile error:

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

What an `if` found out holds until the value may have changed: after an assignment to it or to its row, in a loop that changes it, after a call that may change it, after `delete`, `login` or `logout`, and in a function kept for later, the value is optional again. A `let` never changes, so what is known about it stays.

`fail "message"` stops the current work and undoes its database changes. The message reaches the person who caused it. `try` turns a failure into `none`, and a `try` block catches it. What was changed inside the `try` before the failure is undone, in the database and in the rows you hold, and what was changed before the `try` stays.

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

## 8. Data

A `store` is a table that stays on disk. Every field has a type, and the type is enforced four times from this one line: while compiling, in the form, on the server, and inside the database.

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

Field words: `= value` default, `unique` (not on `json` or a map, whose order is not fixed), `index`, `secret`, `?` optional. A field whose type is a store is a relation. When the other store lets everyone read, the relation is always there. When it does not, the row may be hidden from the person who asks, so the relation may be none: `b.by?.name`. A default may read data, and it is worked out by the app itself, not under the rules of the visitor: `owner flag = User.count == 0` makes the first account the owner. A field cannot have a name that JavaScript gives to every object, such as `constructor`.

**The same row.** `==` between two rows asks whether they are the same row, and so do `!=`, `in`, `has` and `index`. For all five, a missing account is never the same as another missing account. So when nobody is signed in, `me` equals no row, and `d.owner == me` is `no` for a visitor, whether `d.owner` is empty or hidden, and also when `me` came through a variable or a parameter. The same holds for their ids, as in `d.owner?.id == me?.id`. To ask whether somebody is signed in, write `me == none`, and to find the rows with no account in them, write `where helper == none`. In other stores, two empty relations are equal only if both are written with `?`, which is how `where parent == p` finds the top of a tree. A relation that its own `read` rule hides from this person equals nothing when you compare the field itself. In a variable, and in what a page was sent, it is plain `none`, and two ids that were both kept in variables are plain texts. Two whole lists or records are compared by what is in them, where `none` equals `none`, so `[d.owner] == [me]` does not ask who owns the row. Compare the rows themselves.

**Rules.** `read`, `create`, `change`, `delete`, or a list of them, then `everyone`, `nobody` or `when condition`. A field name after the verb makes a rule for that field only: the plain `read` rule decides which rows a person can see at all, and `read email when it == me` then narrows one field of them. A store without a rule for a verb allows nobody. The verbs may be followed by several fields: `change title, stage when …`. A `change` rule must hold twice, for the row as it was and for the row as it would become, so nobody can hand a row to a place they have no right to. Rules run on the server for every request, and reading rules become part of the SQL. A rule that asks about `me`, itself or through a function it calls, never applies to a visitor who is not signed in. The one exception is a question about signing in itself: `not me`, `me == none`, `me != none`. The `needs` of a function, a page and an `api` follow the same rule. A rule only answers yes or no: it cannot wait for the network and cannot change data. Where a plain record is wanted, a row is cut to the fields the record names, so nothing else travels with it. If one of those fields has its own read rule, the row is refused there, because the record would carry the field without its rule: write the fields you need. Inside a list, turn the rows into records yourself with `map`. `seed` and `every` are the app itself, so no rule stops them.

**Accounts.** `login by field` makes a store the account store. That gives you `me`, `signup({…})`, `login(email, password)` and `logout()`. Passwords are stored as scrypt hashes, and their type is secret. A browser may ask to sign in, sign up or sign out only where a page of yours does it. When only a server function does, the function and its `needs` are the one way in. `signup` is the app's own door, so the `create` rule of the account store does not stop it.

**What an answer gives away.** `unique` has to say that a value is taken, even when the field is hidden. The row that `add` gives back carries the fields your code uses, even if the store hides the row afterwards; a field with its own read rule stays hidden. Deleting a row empties the optional relations that point at it, whoever owns those rows, and a row that a required relation points at is not deleted. The message says how many rows and of which store only to a person who may read them.

**Reading.** The words `where`, `by`, `desc`, `limit` and `skip` work on stores and on lists. Inside `where`, names are the fields; `it` is the row.

```hariri act
let open = Post where open and price > money(5) by at desc limit 10
let total = Post.count
let one = Post("some-id")
let mine = (Post where title.has("news")).map(.title)
print [total, open.count, mine.count]
print one?.title ?? "gone"
```

**Writing.**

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

A function that runs on the server is one transaction: all of its changes are saved, or none. The same goes for a job (`every`), for `seed`, and for an `api`. A function that waits for something (`http`, `wait`, `together`, `signup`, `login`, `logout`, or a server function from JavaScript) is not: other visitors are served while it waits, so each change is saved as it happens. A `try` follows the same rule: when it fails, everything in it is undone, unless something in it waits, and then nothing is. A sign-in or a sign-out is never undone. Put changes that belong together in a function of their own, which does not wait, and call it: that call is saved whole or not at all. Work inside `background` is not waited for: it starts after the changes are saved, does not start if they failed, and is a step of its own by the same rule. `trusted fn` skips the rules, so if a page can call it, it must say who may: `trusted fn like(p Post) needs me`, or `needs everyone`. What it returns is sent as it is, so return what the page needs and not the whole row. Fields of a secret type stay behind even then.

Drawing a page only reads. A function that changes data cannot be called while a page is drawn, since opening the page would change it: call it from an event such as `on click` or `on start`.

**Files.** A field of type `image`, `video` or `file` holds a file that was uploaded to this app and nothing else, so a made-up address is refused. The server reads the kind of the file from its first bytes and its size from what arrived. An app without such a field takes no uploads, in an app with accounts only a signed-in visitor can upload, and a file that no row uses is removed after an hour: one that was never saved, one whose row was deleted, and one that was replaced. A browser that already showed it may keep its own copy. The address of a file holds a long random name and is sent only with its row, so a visitor who may not read the row never gets it. The file itself has no rule: anyone who was given the address can open it without signing in, so do not keep there what must stay closed to a person who has the link.

**First data.** `seed` runs once for each database, before the first visitor. If it fails, nothing of it stays.

```hariri
store City
  name text unique
  read everyone

seed
  for name in ["Riyadh", "Jeddah", "Abha"]
    add City {name: name}
```

**Changing a store.** Edit the fields and start the app again. Rows stay, a new field takes its default in the old rows, and a field you removed goes. A default that is worked out, such as `now`, is worked out once for all of them. Before any change Hariri copies the database file next to the old one. If old rows have no value for a required field, or break a new limit, the app does not start, says which field, and leaves the data as it was.

**Live.** A list shown on a page updates by itself in every open window when the data changes.

## 9. Pages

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

`needs` guards a page on the server and in the browser. It is asked before any data arrives, so it uses `me`, the address and what is fixed, and data in it is an error (S021): for a row, ask inside the page. `layout` wraps every page, and a page marked `bare` skips it. `let x = Post(id) else missing` shows the 404 page, and `else go /` sends the visitor somewhere else, also when the row is deleted while the page is open. Links to a page that does not exist are compile errors. An address made from what a visitor sent, such as `else go /{next}`, never leads to another site.

A page with nothing interactive is sent as plain HTML with no JavaScript. Motion, scroll effects, states and menus do not need any either.

A page gets a readable frame: 48rem wide with space around it. A page that has its own `main` or `section`, or whose only element has both `hcenter` and `pad`, draws its own frame.

`page /city/{name text} for ["riyadh", "jeddah"]` gives `build --static` the addresses to write as files. A program always writes its addresses from `/`. When the files open in a folder of a site, `--url https://me.github.io/my-site`, or `url` in `app`, puts the folder in front of every link, picture and font.

## 10. Elements

`tag content style… -> action`, then an indented block of children.

| Group | Elements |
|---|---|
| Boxes | `column row grid stack center box card spacer divider figure caption` |
| Parts of a page | `header nav main section article aside footer` |
| Words | `h1 h2 h3 h4 text span small strong em quote code pre kbd marked sub sup datetime address badge markdown` |
| Actions | `button link menu` |
| Media | `image video audio icon canvas embed` |
| Drawings | `svg g path circle ellipse rect line polyline polygon label` |
| Lists | `list numbered item terms term detail fold` |
| Tables | `table caption thead tr th td tfoot` |
| Forms | `form fields field area check toggle choice pick slider progress meter` |
| Over the page | `dialog` |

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

An input is tied to a `var` or to a field of a row. Its kind, limits and required state come from the type, so `field user.email "Email"` is an email box that refuses bad addresses, and a `var due time? = none` gets a box for a date and an hour. A `var` that is plain text takes its kind from where it goes: when its value reaches a password, what is typed is hidden, and so is the box it is compared with. `choice` lists the cases of a kind, or the items of `from`. `pick` shows the same choices side by side, all visible. On a picture, video or file it takes one from the visitor's device and uploads it. The second value is the label, which screen readers use. Leaving it out is an error.

An element of words that only holds other elements takes an empty text first: `h1 "" size 3rem`, with the pieces on the lines under it. `menu "More"` is a button that opens the links and buttons under it. `tip "…"` shows a few words on hover and on focus. `suggest` offers values while someone types, and `dateonly` asks for a day without an hour. `across` and `down` join cells of a table. `embed` shows a page of another site: its address begins with a fixed `https` site (P056), and the browser is told to open frames from the sites the program names and from no other. The Playground opens none, and a film cannot hold one.

Conditions, loops and `match` work between elements as they do in functions. `for … else` draws the `else` part when the list is empty.

## 11. Events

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

Events: `click submit input change enter key hover leave focus blur start stop drop`. `start` runs when the page opens in a browser, `stop` when it closes. `seen` and `unseen` run when an element comes into view and leaves it, `finished` when a video or sound ends. `on key` straight under a `page` listens everywhere on that page. Under an element it listens only while the visitor is typing or standing inside that element.

Some events tell you more when you give them a name:

| Event | What the name holds |
|---|---|
| `move grab drag release click doubleclick rightclick` | `x y` from the corner of the element, `along down` as parts of it from 0 to 1 (`along` begins where reading begins), `dx dy` since the press, or since the last `move` |
| `wheel` | `dx dy` |
| `scroll` | `x y` in pixels, `along down` as parts from 0 to 1 |
| `resize` | `width height` |
| `draw` | the pen of a `canvas` |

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

`drag` works with a mouse, a finger and a pen, and goes on outside the element until it is let go. `canvas 400 200` has its own units, so a drawing keeps its shape at any size and stays sharp, and `x y` of its events use the same units. `draw` runs again whenever a value it reads changes. `every frame` runs before each picture the screen shows, with the time since the last one, and rests while the page is hidden. `let shown = tween(value, 300ms)` is a number that glides to its new value. Angles are in degrees.

## 12. Views

A `view` is an element of your own. `var` parameters are two-way. `slot` is where its children go.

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

## 13. Style

Style words follow the content. There are no class names and no separate file. Numbers are steps of 0.25rem; `px rem em ch % vw vh vmin vmax fr` work too.

| Group | Words |
|---|---|
| Space | `gap pad margin width height tall` with sides `x y top bottom start end` |
| Words | `size weight bold italic mono display upper strike underline plain nowrap prewrap asis balance pretty lines track lead align tabular vertical textcolumns textstroke family features axis ltr rtl` |
| Colour | `color bg border edge outline radius round shadow textshadow opacity inputcolor caret` |
| Shape and effects | `cut crop mask feather pattern vignette blurred bright contrast saturate gray hue invert tint curve blend backdrop` |
| Placing | `middle centered items between push self hcenter tight order grow fixed min columns heights span cell zones zone subgrid ratio cover contain sticky pin place relative layer isolate scroll snap bars clip hide` |
| Turning and depth | `rotate scale shift lift skew turn deep solid depth oneside` |
| Pointer | `cursor through noselect resizable` |
| Ready looks | `primary quiet danger big little muted` |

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

* A paint goes where a colour goes in `bg`, `color` and `mask`: `linear(direction, colours…)`, `radial(at x y, …)`, `conic(angle, …)` and `picture("/a.webp", cover)`. The direction is `up down start end` or an angle. Each colour may say where it begins and where it ends: `brand 0% 40%`. `bg` takes several layers, the front one first, and the last may be a colour you work out: `bg linear(down, clear, black) (if hot then bad else good)`. `linear(repeat, …)` repeats.
* `shadow 0 2px 6px 0 fade(ink, 0.2)` is a shadow of your own: across, down, blur, spread, colour, and `inset`. Write `shadow` again for one more.
* States and screens are words with styles in brackets. States: `hover press focus checked disabled invalid open current empty first last odd even`, turned round by `not(…)` and asked of the element marked `group` by `group(…)`. Screens: `phone wide above(900px, …) below(500px, …) landscape touch print dark still rtl ltr`. `room(30rem, …)` asks how wide the element marked `room` is. Parts: `behind front letter marker placeholder selection backdrop`. They go inside each other, a part last: `hover(front(opacity 1))`.
* `zones` draws a grid with names, one text for each row, and a dot is an empty cell. `columns` still gives the widths.
* `20rem..60rem` is a range that follows the screen, for a width or a text size.
* A style value that is worked out goes in brackets: `width (step * 2rem)`, `color (if late then bad else ink)`. Sizes can be added and multiplied, also when their units differ: `(100% - 4rem)`.
* Rows wrap by themselves, and `grid min 16rem` fits as many columns as there is room for. `phone(…)`, `wide(…)`, `hover(…)`, `press(…)`, `focus(…)` and `dark(…)` cover the rest.
* Any name in `theme` with a text is a font: `title "Georgia"`, then `family title`. `font "Name" from "/fonts/a-400.woff2", "/fonts/a-700.woff2"` loads your own files from `public`. The weight is read from the name, and a file with `arabic` or `latin` in its name is only downloaded by pages that need that script.
* Colours: `brand ink paper surface muted line good bad warn white black`. Each has a dark version. A pair that is hard to read is a compile warning.
* `start` and `end` replace left and right, so Arabic pages mirror without extra work.

## 14. Motion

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

`enter` plays when an element appears, `exit` before it leaves, `reveal` when it scrolls into view, `loop` always, and `move` glides rows to their new place. Ready motions: `fade rise drop slide pop blur flip draw float pulse spin sway marquee blink grow`. `stagger` gives each child its turn, and `bywords` each word. Visitors who ask for less motion get none. A `look` and a `motion` are written into the stylesheet, so they cannot read data (S022): choose the look in the page.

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

`scrub` ties a motion to the scroll itself, forward and back, with no JavaScript: `enter` while the element comes in, `leave` while it goes out, `cross` for its whole way over the screen, `page` for the whole page, and `story` for the way through the element marked `story`. Two percentages choose a part of that way. A browser without scroll timelines, and a visitor who asks for less motion, see each element at rest, as its styles say. `still(…)` holds the styles for both of them.

`travel fade 200ms` in `theme` is the motion between two pages. An element with the same `shared "name"` on both pages moves from its place on the first to its place on the second.

## 15. Server work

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

`secret` reads an environment variable on the server. A secret, or anything made from one, cannot flow into a page, a reply or a log: that is a compile error, not a warning:

```hariri wrong
secret KEY

server fn leak() text = KEY

page /
  title "X"
  text leak()
```

`sign`, `hash` and `same` use secrets without revealing them, and `http` may send one to the service it belongs to.

The compiler follows the secret itself, through variables, lists, records, functions, `json` and `join`. A page cannot read a secret field at all, not even in an `if`, a style, `where` or `by`: a search box over `where pin == q` would let a visitor guess it. Ask in a function, which then runs on the server. What the compiler does not follow is a fact that such a function sends back: a comparison, a length, or which way an `if` went. Compare with `same(a, b)`, which takes the same time whatever the answer is. A function from `use js` is trusted to return what its line says, so write `secret text` there when it gives back a secret. When such a function fails, the visitor sees only "Server error", and the whole message goes to the server's own log, with whatever the library wrote in it.

**A secret is not in its row.** The row that the server works with has no secret field in it at all. The value is read from the database at the moment your code names it, as in `u.pin`. So printing a row, `json(u)`, a JavaScript function, or an `api` that gives a whole row has no secret to give away, not even if the part of Hariri that cuts rows had a mistake in it. The password hash is read to check a sign-in, to know a browser again under `strict`, for its stamp in the audit log, and where your own code names the field. Two things follow. The value is the one stored now, not the one from when the row was read; for a row that the same request deleted, `u.pin` still answers, but a password does not. And a loop, `sort` or `by` that names a secret asks the database once for each row, so let `where` do it when you can.

An `api GET` only reads: browsers, search engines and link previews open such addresses on their own, so a change in one is an error (S023). Use `api POST`. A row in the parameters is looked up by its `id`, under the store's read rule, and an unknown one answers 404.

**Limits.** Each address gets a number of requests a minute: 6000 reads, 1200 calls to an `api`, 600 changes and 60 uploads. The key `limits` in `hariri.json` changes them or turns them off. A function with `needs` always runs on the server, even when it touches no data, so nobody can go around the question. On the server, nothing of an `api` or of such a function runs before its `needs`, not even a default value. A default that `needs` itself asks about is worked out first, so it may touch nothing outside the function: no store, no site, no secret (S035). The default is always worked out with the rights of the caller, also in a `trusted fn`. Signing up and signing in count as changes, and signing out is never refused. Signing up is held to 20 accounts from one address in 10 minutes. A number that a visitor sends cannot hold the server either: a range has at most a million numbers, `repeat` and `pad` make at most ten million characters, and JSON goes at most 500 levels deep.

Calling a server function from a page looks like any other call. The compiler writes the request, the checks and the error handling. `together` runs its lines at the same time, and `background` starts work without waiting.

## 16. Languages

```hariri
app "مرحبا"
  languages ar en
  currency SAR

page /
  title ar"الرئيسية" en"Home"
  text ar"أهلًا" en"Welcome"
  button "English" -> lang = "en"
```

The first language lives at `/`, the others at `/en/…`. Direction, dates, numbers, money and the links search engines read all follow the language. Text missing in one language is a compile error.

`here("en")` is the address of the same page in another language, so a language link needs no JavaScript: `link "English" to here("en")`.

## 17. Modules, packages and JavaScript

`use Panel, Stepper from "./ui"` takes names from another file, and `use "./ui"` takes them all. `use Panel from "my-kit"` takes them from a package listed in `hariri.json`.

`include("./about.md")` is the content of a text file, read while compiling. `include("./docs/{lang}.md")` has one file for each language. With `markdown` it becomes a page: `markdown include("./about.md")`. Files outside the project folder cannot be included, unless `"include": ["../shared"]` in `hariri.json` names their folder, and a package can include only its own files. Files that hold settings, keys or data, such as `.env`, `server.key`, `id_rsa`, `credentials.json` or `app.db`, can never be included.

A `let` at the top of a file is the same for every visitor, so it may use fixed values and functions that only work with them. Data, the visitor, the network, the time, `uid()` and `random()` are errors there (S014), also when a function it calls uses them. When it can, the compiler works the value out while building. The same files always build to the same bytes, unless a page that is drawn while building shows something new each time, such as `uid()`, `random()` or `now`.

A JavaScript library is described by its types, and its functions are then checked like any other:

```
use js "./chart.js"
  client fn draw(json) text
  server fn render(text) text
```

A `client fn` runs in the browser only, and a page is first drawn on the server. So call it from an event and keep the result in a `var`. While drawing it is an error (S033). An action that you keep in a name, such as `let save = () => copy(t)`, is not looked into: call it from an event only.

On the server, a row that goes into JavaScript leaves its secrets and the fields that the person may not read behind. That holds however it gets there: as an argument, as a default, through `list.map(render)`, or as the answer of a function that you hand over. A function that JavaScript gives you, such as `template("card")`, gets the same cut row when you call it. A row that JavaScript gives back is taken as JavaScript made it, so `mask(users)` may hide more, and `change` still asks the rules about the row in the store. When you write a secret on such a row it is stored, but the object itself never gets it, because JavaScript may still hold it. Dates, maps and objects of a class go back to JavaScript as they were.

A function keeps the rights of the place where it was made: one that a `trusted fn` gives out still sees the fields that the `trusted fn` may see. Secrets are left behind there too.

Where the type is `fn()`, a function that gives something back may still be used, but its value is dropped: nothing comes out of `job()`.

`native` gives a library its own box on the page. Every value arrives as a function that returns the current value, a `var` also has `.set(value)`, and `box.watch(f)` runs `f` again when a value it read changes. A function returned from the library runs when the box goes away:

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

## 18. Tests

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

`visit` opens a real page over the real server code and a new empty database: `seed` does not run in a test. A row in a `let` is what was read at that moment, so after a page has changed it, read it again: `expect Order(o.id)?.ready == yes`, or `expect (Order where ready).count == 1`. Pages answer `click fill check pick press submit go sees count text path title status`. `as user` runs its block as that user, and `as none` as a visitor. Outside `as`, a test acts as the app itself, like `seed`, so no rule stops what it writes: test a rule inside `as`. `fails` follows a call, an `add`, a `delete` or a change, and says that it has to be refused: `expect delete note fails`, `expect note.title = "x" fails`. With a text, the message has to contain it: `fails "taken"`.

## 19. Arabic keywords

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

## 20. Standard library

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

`a`, `b` stand for any type. `=` after a type marks an argument you may leave out. `now`, `today`, `me`, `lang`, `dark` and `route` are always available.

## 21. What the compiler promises

1. A secret never reaches the browser, neither by itself nor inside something that holds it.
2. A page receives only the fields it uses.
3. The server accepts only the queries and changes that the pages contain.
4. `none` is always handled, and a `match` on a kind is complete.
5. The same source always gives the same bytes, unless a `let` at the top of a file asks for a new value each time.

## 22. Films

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

A film is drawn frame by frame, and each frame depends only on its number. It holds, in this order: its settings (`size`, `fps`, `language`, `theme`, `loudness`), then `voice`, `sound`, `over` and `scene`. What stands between the brackets is given with `--set`.

`scene` takes a length, or the length of its `footage`, or the time it takes to say the words in `says`. `dissolve D` and `via push | blinds | blocks D` lay its beginning over the end of the scene before it, so two scenes of 2 seconds with `dissolve 8f` between them last 4 seconds less 8 frames. Inside a scene, `after`, `until`, `enter`, `exit` and `play` count from its start, `clock` is the seconds that passed and `duration` its length, and `ending(4f)` counts back from its end. `6f` is six frames, and has a meaning only in a film (F018).

`footage "file"` takes `from to speed volume mute zoom aim words`, and a place. `captions N` shows its words, N at a time. With `voice "file" words "file.json"`, `said()` gives the words of the scene with their times, and `moment("word")` the time of one.

A film cannot read stores, `me`, the network, the time or a random number (S024). `noise(a, b)` gives a number from 0 to 1 that is always the same for the same two numbers.

`theme NAME` changes some colours of the main `theme`. Choose it with `theme NAME` in the film or with `--theme NAME`. The [films guide](films.md) shows all of this at work.

## 23. Strict mode and the audit log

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

For programs where a mistake costs a lot: salaries, contracts, patients. `strict` makes the compiler and the server refuse what is risky unless the program says it out loud, and `audit` writes down who changed what.

**The list.** Under `strict` stands everything that somebody who has not signed in can reach, and every site outside your own. The list is exact: something open that is not in it is an error (S025), and a line that nothing needs is an error too (S030). So whoever reviews the program reads the list first. `hariri strict` writes it for you.

| Line | Lets in |
|---|---|
| `everyone page /login, read Notice, signup, GET /api/health, apply` | a page, a rule of a store, making an account, an `api`, or a server function, open to any visitor |
| `http "https://api.example.com"` | requests from your server to that site |
| `image`, `video`, `audio`, `embed`, `font "https://cdn.example.com"` | what a page may load from that site |
| `js "./chart.js"` | a JavaScript file. The checks of the language stop at its door, so read it yourself. Whoever opens a page that uses it gets the whole file |
| `everyone total from "./lib"`, `total from "kit"` | when two server functions have one name: the bare name is the one in the main file, and the others are written with their file or package. One line never opens two functions |

A rule counts as closed only when the compiler can prove that it never holds without an account: `when me`, `when owner == me`, `when me.role == admin`. A rule such as `when public` is open to visitors, and belongs in the list. A site is `https` and its name alone. Plain `http://` is accepted only for requests of your server to a machine inside your own network, such as `http://hr.internal:8080` or `http://10.0.0.5`. A rule that is open to visitors is listed even when every row happens to be closed.

**What the server does under `strict`**

- Sends requests to the listed sites only. An address put together while running is checked before it is used, and so is every redirect.
- Tells the browser the same list, in the `content-security-policy`.
- Answers over `https` only. Put it behind a proxy that serves `https`, and start with `TRUST_PROXY=1`. The proxy has to set `x-forwarded-proto` and `x-forwarded-for` itself, whatever the visitor sent, and nothing but the proxy may reach the port of the app. Without `TRUST_PROXY=1` the app does not start, unless you add `--local` to try it on your own computer. Never use `--local` on a server.
- Gives a visitor a JavaScript file that holds the open pages and what they use, nothing else. The whole file, with the text of the closed pages, goes only to people who signed in, whatever their role: the words and code of the page for managers are in the file of every employee, while its data stays behind the rules. A visitor can still tell that a closed page exists, because it answers differently from a missing one. What stands in an open page is in the visitor's file even under `if me`, and so is the layout when an open page uses it. The style file is one for all, and so are pictures that the program names. So a visitor who opens it can read these from a closed page too: the names of its fonts and areas, the addresses of its pictures, and text written with `say` in `behind` or `front`.
- Marks every page `private, no-store`, so that nothing on the way keeps a copy.
- Ends a sign-in after 12 hours instead of 30 days, and takes new passwords of 12 letters or more. An older, shorter password still signs in.
- Slows down guesses at one account from many addresses: 10 in 10 minutes. A browser that signed in to this account before carries a cookie that says so, and the guesses of others do not hold it up. When the page itself calls `login`, neither does a stranger behind the same address who sends many requests. A function of yours that calls `login` counts for the address, like any other change. All such browsers of one account have 40 guesses in 10 minutes between them. The cookie ends with the password: after a change, only the browser that made it is still known. A new browser waits like everyone else, so somebody who keeps guessing can still delay a first sign-in from a new device. A sign-in that succeeds is not counted as a guess, so an office behind one address is fine. A browser remembers one account only, the last one that signed in on it.
- Counts the limits on changes, functions and uploads for each person who signed in, not for each address.
- Opens an uploaded file only with the proof that comes with its row, so only for a person who may read that row. The proof is made for that person and lasts a day or two. A file whose row you can no longer read may therefore still open until the next day, if you kept its address. Only people who signed in may upload. Files in `public/` are open to all, as always. A file never comes in inside `json`: `j.as(Paper)` is refused when `Paper` holds a file (S032), and `j.as(Box)` when nothing says what is inside the box (S036). Return the file itself from a function, not its `url`, because the address is made for one person.
- Refuses `csp`, looser `limits`, and headers that touch any of this in `hariri.json`, and `hariri build --maps`, which would publish the source.

`hariri dev` is for your own computer: it answers without `https`, shows errors in full, and serves the source next to the script. Never open it to others.

`strict` does not judge what your own rules mean. `read when me` lets every employee read every row, with every field that has no rule of its own, and a `trusted fn` goes around the rules, so `hariri strict` names them for you to read.

**The audit log.** `audit` keeps one entry for every row that is created, changed or deleted, and for every sign-in, failed sign-in and sign-out: `n at who person ip via verb store row changes`. `via` is the function, page or `api` it came from. Each of the `changes` is `{field, before, after, hidden}`. The entry is saved together with the change, or neither is. Under `strict` it is always there, and the word itself is needed only for the lines below it:

| Line | Meaning |
|---|---|
| `read when me.role == admin` | who may read `Audit` in a page. Without it, nobody |
| `skip Visit, Post.body` | leaves a store or a field out |
| `show User.salary` | writes the values of a field that has a read rule of its own. Otherwise the log says that it changed, not to what. Values of `password` and `secret` fields are never written |

No code can write to `Audit`, not even a `trusted fn` (S026). Each entry is sealed with the key in `HARIRI_AUDIT_KEY` and tied to the one before it, and the published app does not start without the key (32 letters or more). `hariri dev` makes a key of its own.

```
hariri audit                       who changed what, and when
hariri audit check                 was the log or the data changed behind the app?
hariri audit check --seal 1204:3fa9…    and is it still the log of that day?
hariri audit accept --why "…"      keep rows that were put right by hand. The log says so
```

`check` goes through the whole log and compares it with the rows as they are now, so it also finds a salary that somebody changed in the database file. A value that is kept as another kind, such as text where a number belongs, counts as changed, and so does a trigger that somebody left in the file. A view in the place of a table, a table that was built again so that ids may repeat or letters compare in another way, two rows with one id, and an index that leads to another row are found too, because the app could read something else than what is checked. For those, put back a copy of the database: `accept` takes rows, not tables. The app prints the newest seal when it starts, and in every hour that brought new entries. Keep those lines on another machine: with one of them, `check --seal` finds out that somebody cut the end of the log or put back an old copy.

What it cannot do: somebody who has both the database and the key can write a false log, so keep the key away from the database. `check` compares the rows of your stores and their fields. It does not notice a changed order of rows, or a column or a table that somebody added to the file and your program does not know. Reading is not written down. Neither is an upload by itself, only the row that uses the file, nor a guess at a password that was turned away by the limit before it was checked. What happened while `audit` was off is not in the log, and `check` says that the rows differ. On our computer an entry took about 0.1 ms more for each write.
