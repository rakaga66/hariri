<!-- Written by tools/skill.mjs. Change the source, not this file -->
# Short recipes

Each one is a complete program.

In this file: Search while you type · Show more · Upload a picture · A dark mode switch · A live number from everyone · Talk to another service · Work every day · An API for another app · Bookings: one time, one person · Ask before deleting · A JavaScript library

## Search while you type

```hariri
store Product
  name text
  read everyone

seed
  for n in ["Black tea", "Green tea", "Coffee", "Cocoa"]
    add Product {name: n}

page /
  title "Products"
  var q = ""
  h1 "Products"
  field q "Search"
  for p in Product where name.has(q) by name limit 50
    text p.name
  else
    text "Nothing called “{q}”" muted
```

The search happens in the database, not in the browser. With ten thousand products, the visitor still receives fifty.

## Show more

```hariri
store Post
  title text
  at time = now
  read everyone

page /
  title "Blog"
  var shown = 10
  h1 "Blog"
  for p in Post by at desc limit shown
    text p.title
  if Post.count > shown
    button "Show more" quiet -> shown += 10
```

## Upload a picture

```hariri
store Photo
  picture image
  words text 1..120
  at time = now
  read, create everyone

page /
  title "Album"
  var picture image? = none
  var words = ""
  h1 "Album"
  form
    pick picture "Picture"
    field words "What it shows"
    button "Upload" primary disabled if not picture
    on submit
      if picture
        add Photo {picture: picture, words: words}
        picture = none
        words = ""
  grid min 12rem gap 4
    for p in Photo by at desc limit 60
      image p.picture alt p.words ratio 1 cover radius 8px
```

The server makes sure the file really is a picture from what is in it, not from its name.

## A dark mode switch

```hariri
page /
  title "Dark mode"
  h1 "Settings"
  toggle dark "Dark mode"
```

Every colour has a dark version ready, and the first visit follows the visitor's device.

## A live number from everyone

```hariri
store Vote
  choice text
  read, create everyone

page /
  title "Vote"
  let total = Vote.count
  h1 "Tea or coffee?"
  for c in ["Tea", "Coffee"]
    let n = (Vote where choice == c).count
    row between items center
      button c -> add Vote {choice: c}
      progress (if total == 0 then 0 else n / total) spoken "Share of {c}" grow
      text "{n}"
```

Open it on two devices and vote from one.

## Talk to another service

```hariri
shape Weather
  degrees num

server fn weather(city text) Weather
  let r = http.get("https://weather.example/api?city={city.slug}")
  if not r.ok
    fail "The weather service did not answer"
  return Weather(r.json.get("degrees")?.num ?? 0)

page /
  title "Weather"
  var city = "Riyadh"
  var now_ num? = none
  field city "City"
  button "How warm is it?" -> now_ = weather(city).degrees
  if now_
    h1 "{now_} degrees"
```

The request leaves from the server. If it needs a key, name it with `secret` and nobody sees it.

## Work every day

```hariri
store Basket
  made time = now
  read, create everyone

every 1d
  for b in Basket where made < now - 7d
    delete b

page /
  title "Baskets"
  text "{Basket.count} baskets this week"
```

## An API for another app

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
  title "Books"
  text "{Book.count} books"
```

What comes in is checked with the same types. An incomplete request gets a 400 and the reason.

## Bookings: one time, one person

```hariri
app "Barber"

store User
  email email unique
  password password
  owner flag = User.count == 0
  login by email
  read when it == me

-- "2027-01-05 14" can be written once, so nobody can book a time twice
store Booking
  slot text unique
  by User = me
  read, delete when by == me or me.owner

trusted fn book(day text, hour int) needs me
  if hour < 10 or hour > 21
    fail "Closed at this hour"
  let wanted = "{day} {hour}"
  if (Booking where slot == wanted).count > 0
    fail "This time is taken"
  add Booking {slot: wanted}

page / needs me else /in
  title "Bookings"
  var hour = 10
  h1 "Bookings"
  field hour "Hour"
  button "Book" -> book("2027-01-05", hour)
  for b in Booking by slot
    text b.slot

page /in
  title "Sign up"
  h1 "Sign up"
  var email = ""
  var password = ""
  form
    field email "Email"
    field password "Password"
    button "Sign up"
    on submit
      signup({email: email, password: password})
      go /

test "a time is booked once, and only its person removes it"
  let sam = add User {email: "sam@a.co", password: "long-enough-1"}
  let ali = add User {email: "ali@a.co", password: "long-enough-1"}
  as sam
    book("2027-01-05", 14)
  as ali
    expect book("2027-01-05", 14) fails "taken"
    expect Booking.count == 0
  let b = Booking.first
  if b
    as ali
      expect delete b fails
      expect ali.owner = yes fails
    as sam
      delete b
  expect Booking.count == 0

test "the first account is the owner, and only the first"
  for who in ["sam@a.co", "ali@a.co", "lia@a.co"]
    as none
      let p = visit /in
      p.fill("Email", who)
      p.fill("Password", "long-enough-1")
      p.click("Sign up")
      expect p.sees("Bookings")
  expect (User where owner).map(u => u.email).join(" ") == "sam@a.co"
```

`unique` keeps the promise, even when two people press at the same moment. The check before it is there for a clear message. `owner` starts as yes only while there are no accounts, so the first person to sign up is the owner: sign up yourself before you give the address to anyone.

If the shop uses `today` or `now.hour`, write its zone in `hariri.json`, for example `"timezone": "Asia/Riyadh"`. Most rented servers are on London time.

## Ask before deleting

```hariri
store Note
  body text
  read, delete everyone

page /
  title "Notes"
  for n in Note
    row between
      text n.body
      button "Delete" danger little
        on click
          if confirm("Delete it? It cannot come back.")
            delete n
```

## A JavaScript library

Put the file `clock.js` next to `main.hariri`:

```js
export function clock(box, zone) {
  const draw = () => { box.textContent = new Date().toLocaleTimeString('en', { timeZone: zone() }) }
  const t = setInterval(draw, 1000)
  box.watch(draw)
  return () => clearInterval(t)
}
```

```hariri part
use js "./clock.js"
  client fn clock(zone text)

page /
  title "Clock"
  var zone = "Asia/Riyadh"
  choice zone "City" from ["Asia/Riyadh", "Europe/London"]
  native clock(zone)
```
