---
name: hariri
description: How to write, check and fix Hariri (حريري), a small full-stack web language whose files end in .hariri. One file holds the page, its style and motion, the database, the permissions, the server code and the tests, and the same language draws videos (film). Use it before reading or writing any .hariri file, when a project has hariri.json, when someone says Hariri, حريري or لغة حريري, runs a hariri command, wants a site, an app or a montage in Hariri, or wants a finished clip turned into code with hariri read. Hariri is new, so its syntax cannot be guessed from other languages.
license: MIT
---

# Writing Hariri

You have not seen this language in training. It looks like Python, Svelte and SQL at once and follows none of them. Do not guess a word: look it up here or in the files below, and let the compiler judge.

## How to work

1. Read this page to the end once.
2. Write the smallest version that runs, then run `hariri check`. It takes under a second, and each message says what is wrong, where, and how to fix it. Read the fix line: it is usually the answer.
3. Add `test` blocks for what the app must do, and for what a stranger must not be able to do. Run `hariri test`.
4. See it: `hariri dev` serves http://localhost:3000. For a film: `hariri film check`, then `hariri film sheet` and look at the picture it writes.
5. Finish with `hariri format`.

If `hariri` is not found, try `node <folder of the language>/bin/hariri.js`. `hariri check --json` gives problems as data. The compiler needs no internet and no packages.

## A whole app

```hariri
app "Notes"

store User
  email email unique
  password password
  name text 1..40
  login by email
  read when it == me

store Note
  body text 1..200
  author User = me
  pinned flag = no
  at time = now
  read, change, delete when author == me
  create when me

theme
  brand #0a6b52 dark #55d6b0

fn short(body text) text = if body.length > 40 then "{body.slice(0, 40)}…" else body
  expect short("Buy bread") == "Buy bread"

layout
  header pad 4
    nav
      link "Notes" to /
      if me
        button "Sign out" quiet -> logout()
      else
        link "Sign in" to /enter
  main width..48rem pad 4 gap 6
    slot

page /
  title "Notes"
  var draft = ""
  h1 "Notes" size 1.5rem..2.5rem
  if me
    form
      field draft "New note"
      button "Add" primary
      on submit
        add Note {body: draft}
        draft = ""
    for n in Note by at desc limit 50
      card
        row between
          text short(n.body)
          row gap 2
            button (if n.pinned then "Unpin" else "Pin") quiet -> n.pinned = not n.pinned
            button "Delete" danger -> delete n
    else
      text "No notes yet." muted
  else
    link "Sign in to write" to /enter

page /enter
  title "Sign in"
  var name = ""
  var email = ""
  var password = ""
  h1 "New account"
  form
    field name "Name"
    field email "Email"
    field password "Password"
    button "Create" primary
    on submit
      signup({name: name, email: email, password: password})
      go /

test "a note belongs to its writer"
  let sam = add User {name: "Sam", email: "sam@a.co", password: "long-enough-1"}
  as sam
    let p = visit /
    p.fill("New note", "Mine")
    p.click("Add")
    expect p.sees("Mine")
  as none
    expect Note.count == 0
```

The compiler decides what runs in the browser and what runs on the server from the data each line touches. You never write a fetch, a route handler, a schema file, a migration or a class name.

## What you would guess wrong

| You may write | Hariri |
|---|---|
| `// note`, `# note` | `-- note` |
| `true`, `false`, `null` | `yes`, `no`, `none` |
| `bool`, `string`, `float`, `Array<T>` | `flag`, `text`, `num`, `list T` |
| `const`, `const x = $derived(...)` | `let x = ...`. It follows what it reads by itself |
| `a % b`, `a && b`, `!a` | `a mod b`, `a and b`, `not a` |
| `c ? a : b` | `if c then a else b` |
| `break`, `continue` | `stop`, `skip` |
| `elif` | `else if` |
| `name: string`, `-> int` | `name text`, `fn f(a int) int` |
| `"a" + n` | `"a{n}"`. Text and numbers do not mix by themselves |
| `<div class="x">` | `box`, `column`, `row`, `grid`, `card`, with the style on the same line |
| `onClick={...}` | `button "Save" -> save()`, or `on click` with a block under it |
| `items[0]` | `items.first`, or `items[0]`. Both may be `none` |
| `for (i = 0; i < 3; i++)` | `for i in 0..2`. Both ends are inside |
| `width: calc(100% - 2rem)` | `width (100% - 2rem)` |
| `margin-left` | `margin start`. Sides are `x y top bottom start end` |
| `<h1><span>…</span></h1>` | `h1 "" size 3rem`, with the `span` lines under it. The empty text is required |
| `role="button"`, `label` | the second text of a field is its label, and it is required |
| `useState`, `ref`, stores of state | `var` in a page, or at the top of a file for all pages, with `saved` to keep it |
| `await f()` | `f()`. Waiting is done for you |
| `throw`, `try/catch` | `fail "message"`, `try x` gives `none`, or a `try` block with `catch e` |

* Blocks are two spaces deep. A line that starts with `~` continues the one above.
* **`T?` must be checked before use.** `x ?? other`, `x?.name`, `if x`, or `let p = Post(id) else missing` in a page.
* **No rule means nobody.** A store needs `read`, `create`, `change`, `delete` rules for each thing visitors may do. Start from the narrowest.
* **`me` in a rule never lets a stranger in**, and a page with `needs me` cannot ask about data in `needs`.
* `test` code outside `as` acts as the app itself, so no rule stops it. Test a rule inside `as user` or `as none`.
* `expect X fails` says that X has to be refused. X is a call, an `add`, a `delete` or a change: `expect delete note fails`, `expect book(day, 14) fails "taken"`. Write one for every rule.
* In a test a row in a `let` is what was read at that moment. After a page changes it, read it again: `expect Order(o.id)?.ready == yes`. `seed` does not run in a test.
* The first account as the owner: `owner flag = User.count == 0`. A default is worked out by the app itself, not under the visitor's rules.
* A relation to a store with a narrow `read` may be none for the person who looks: `b.by?.name ?? ""`.
* A variable inside `where` may not have the name of a field: `where slot == wanted`, not `slot == slot`.
* `today` and `now.hour` on the server follow `"timezone": "Asia/Riyadh"` in `hariri.json`. Set it when the hour matters.
* `signup({...})` signs the visitor up and in, and gives nothing back. In a test, `add User {...}` gives you a person for `as`.
* A box whose text goes to a password or an email becomes one by itself: `var password = ""`, `field password "Password"`.
* A form's `on submit` clears nothing by itself: set the `var` back.
* Changing a field of a row saves it: `n.pinned = yes`. There is no `save()`.
* Money is its own type: `money(12.5)`, `.format`. A store field may say `price money 0..`.
* A value that is worked out goes in brackets where a style wants one: `color (if late then bad else ink)`. Two styles or none: `bg brand if active`.
* A `let` at the top of a file is fixed while building: no data, time or random number in it.
* A page's first `h1`, its `title`, `alt` on images and labels on fields are checked. Give them real words.
* `trusted fn` skips the rules of stores. Say who may call it with `needs`, check everything yourself, and return only what the page needs.
* A secret key is `secret PAY_KEY` at the top, read from the environment. Never write its value in a file.

## Style and motion

Numbers are steps of 0.25rem: `pad 4` is 1rem. Colours have names that follow dark mode: `brand ink paper surface muted line good bad warn`. `size 1.5rem..3rem` grows with the screen. `grid min 16rem` fits the columns by itself. `phone(hide)`, `wide(columns 3)`, `hover(bg surface)` and `dark(...)` hold styles for a state. A `look name = ...` gives a group of styles a name, and it is used by that name on any element.

```hariri
look panel = pad 6 bg surface radius 3 border

motion settle
  from shift 0px 20px scale .96
  to shift 0px 0px scale 1

page /
  title "Style"
  h1 "Opening hours" size 2rem..3rem enter rise
  grid min 14rem gap 4
    for day, i in ["Sunday", "Monday", "Tuesday"]
      box panel reveal rise hover(border brand)
        strong day
        text "9 to 5" muted
  box panel play settle 400ms
    text "Closed on Friday" color bad
```

For a page that has to look designed, the words are here, so do not reach for CSS or a script:

```hariri
motion open
  from scale 0.6
  to scale 1

page /
  title "Harvest"
  var turn = 0.0
  main width 100% pad 0
    section height 80vh pad 8 push end bg linear(down, brand, mix(brand, ink, 0.6)) behind(pattern dots 18px 1px fade(white, 0.2))
      h1 "" size 3rem..7rem color white
        span "Dates, "
        span "from tree to door" weight 300
    section story height 220vh still(height auto)
      grid sticky 0 height 100vh items center pad 8 gap 8 zones "photo words" phone(zones "photo" "words")
        box zone "photo" bg conic(brand, warn, brand) height 60vh cut hexagon scrub open story 0% 60%
        text "Picked in August, packed the same day." size 2rem zone "words" scrub fade story 30% 70%
    canvas 400 120 width 100% spoken "A line that turns as you drag"
      on draw pen -> pen.line(200, 60, 200 + cos(turn) * 90, 60 + sin(turn) * 50, brand, 4)
      on drag p -> turn = p.dx / 60
```

[design.md](design.md) has one whole program for each of these, and [from-html.md](from-html.md) gives the word for each thing you would write in HTML, CSS or JavaScript. What a hand does by dragging, a key must be able to do too.

Keep designs quiet: one accent colour, no loud gradients, motion that explains something.

## Programs that must not leak

When the user asks for something for a company, or for salaries, contracts or patients, start with `strict`, and close things before you list them.

```hariri part
app "Payroll"
  strict
    everyone page /login
```

* `strict` refuses everything a visitor can reach, every outside site and every JavaScript file, unless it is listed. `hariri strict` prints the list. Do not paste it as it is: read each line, close what should be closed with `when me` or `needs me`, and run it again.
* The rules of a store do not hold inside a `trusted fn`. `needs me` lets every employee in, so check inside it that the row belongs to the caller, or drop `trusted` and let the rules do it. Write a test in which the wrong person tries.
* Under `strict` the audit log is always on. Write `audit` with `read when me.role == admin` to show it in a page, and `show User.salary` to keep the values of a field that has a read rule of its own.
* The published app needs `HARIRI_AUDIT_KEY` (32 letters or more) and a proxy with `https` in front of it that sets `x-forwarded-proto` and `x-forwarded-for` itself, with `TRUST_PROXY=1`. Only the proxy may reach the port. Ask the user to set them. `--local` is for trying the build on one's own computer, never for a server.
* Words that a visitor must not read do not belong in an open page or in the layout around it, not even under `if me`: put them in a page with `needs me`. Everyone who signed in receives the words of every page, so what only managers may know comes from a store or a server function, never from text written in the page. Never write a key or a password into the program: use `secret`.
* Never tell the user that it cannot be broken into. Say what is closed, and what [language.md](language.md) section 23 says is not covered.

## Films

A `film` is a video drawn from code. `hariri new my-film --from story` starts one with ready scenes. Read [films.md](films.md) before writing one.

```hariri
film sale(name text = "Desk lamp")
  size 1080 1920
  fps 30
  scene 2s
    h1 name size 9rem enter rise
  scene 1500ms via push 7f
    text "240 SAR" size 6rem after 200ms play pop 300ms
```

* `size 6rem` is 270px in a film 1080 wide: one `rem` is the short side divided by 24. `clock` runs from the first frame of a scene's arrival.
* `film check --text` names words that are cut, covered, too fast or outside the picture. Run it, then look at the sheet too: it does not judge taste, empty space or a patch that slides over a word for a moment.
* To rebuild a finished clip: `hariri read clip.mp4 my-version`. It measures the cuts, camera, words, colours and sound frame by frame, and writes `film copy` (the clip itself, scene by scene) and `film mine` (the same timing, with places for the user's own pictures and words). Read `READ.md` in that folder first: it says what was measured and what is not sure.
* `hariri compare clip.mp4 films/mine.mp4` says how close the two are.
* Look at your work. `hariri film sheet` and `hariri film frame NAME 1.2s 45f` write pictures you can open. Check them before you export.
* Colour of a person's own footage is theirs. Change it only when they ask.
* In a film there is no `me`, store, network, time or random number. Use `noise(a, b)`.

## When something does not work

* A message has a code such as `T004`. All of them, with their fixes, are in [errors.md](errors.md).
* "There is no X" usually means the word has another name here. Search [words.md](words.md) for its meaning.
* If a message seems wrong, make the smallest program that shows it. Do not work around it with JavaScript before that.
* Never tell the user it works before `hariri check` is clean and `hariri test` passes.

## The rest

| File | Read it for |
|---|---|
| [language.md](language.md) | The whole language: types, data and rules, pages, events, server work, languages, packages, tests, films |
| [design.md](design.md) | Paints, layers, named grids, scroll motion, drawing, dragging, fonts: whole programs to start a designed page from |
| [from-html.md](from-html.md) | The word here for each thing you know from HTML, CSS and JavaScript, and what has no word yet |
| [words.md](words.md) | Every element, style, motion, function, command and setting, one line each |
| [recipes.md](recipes.md) | Search, uploads, dark mode, paging and other small complete programs |
| [films.md](films.md) | Scenes, footage, voice and captions, themes, checks, reading a clip |
| [errors.md](errors.md) | Every message and its fix |

Keywords also exist in Arabic, with the same meaning: `صفحة` is `page`. Follow the language that the project's files already use. `hariri format --ar` and `--en` turn one into the other.
