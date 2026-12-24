So far everything lived in the visitor's browser. To keep data for everyone you need a `store`: a table kept on the server.

## A guest book

```hariri
app "Guest book"

store Entry
  name text 2..40
  words text 1..200
  at time = now
  read, create everyone

page /
  title "Guest book"
  var name = ""
  var words = ""
  h1 "Sign the book"
  form
    field name "Your name"
    area words "Your words"
    button "Sign" primary
    on submit
      add Entry {name: name, words: words}
      words = ""
      notice "Thank you" good
  for e in Entry by at desc limit 50
    card gap 1 enter rise
      strong e.name
      text e.words
      small e.at.ago muted
```

Open the page in two windows and write in one. It appears in the other by itself.

## What happened

* `store Entry` is a table called Entry. Each line below it is a field and its type.
* `text 2..40` is text of 2 to 40 letters. That one line is checked in the field, on the server and inside the database.
* `= now` is the value when none is given.
* `add Entry {…}` adds a row.
* `Entry by at desc limit 50` is the last fifty, newest first.

You wrote no API, no database connection and no code to refresh the list. The compiler made them.

## Who may do what

`read, create everyone` is the rule. Anything without a rule is forbidden to everybody. Try to add a delete button without one:

```hariri wrong
store Entry
  name text
  read, create everyone

page /
  title "The book"
  for e in Entry
    button "Delete {e.name}" -> delete e
```

The compiler stops you, because nobody is allowed to delete.

## Finding and sorting

```hariri act
let cheap = Post where price < money(20) by price
let found = Post where title.has("coffee")
let total = Post.count
let sum = Post.sum(.price)
print [cheap.count, found.count, total]
print sum.format
```

## First data

`seed` runs once, when the database is new:

```hariri
store Drink
  name text unique
  price money
  read everyone

seed
  add Drink {name: "Saudi coffee", price: money(12)}
  add Drink {name: "Karak tea", price: money(8)}

page /
  title "Menu"
  for d in Drink by price
    text "{d.name}, {d.price.format}"
```

Where is it kept? While you develop, in the file `.hariri/dev.db` inside your project. Stop `hariri dev` and delete that file to start again.

> Try it: add a field `stars int 1..5 = 5` with a `slider`, and draw the stars with `"★".repeat(e.stars)`.
