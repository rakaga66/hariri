When the site grows you split it into pages, pieces and files, and the compiler checks the links between them.

## Pages and links

```hariri
store Drink
  name text
  about text = ""
  read everyone

page /
  title "Menu"
  for d in Drink
    link d.name to /drink/{d.id}

page /drink/{id text}
  let drink = Drink(id) else missing
  title drink.name
  h1 drink.name
  text drink.about
  link "Back to the menu" to /
```

`{id text}` is a part of the address that changes. `else missing` shows the "not found" page when there is no such row. If you link to a page that does not exist, the compiler tells you before a visitor does.

## What every page shares

```hariri
layout
  header edge bottom
    row between pad 4
      strong "The coffee shop"
      nav
        row
          link "Menu" to /
          link "About" to /about
  main
    slot
  footer pad 6
    small "12 Palm Street" muted

page /
  title "Menu"
  h1 "Menu"

page /about
  title "About"
  h1 "About"
```

`layout` surrounds every page, and `slot` is where the page goes. For a page that should stand alone, write `bare` after its address.

## An element of your own

When a piece repeats, give it a name:

```hariri
view Price(amount money, was money? = none)
  row gap 2 items baseline
    strong amount.format color brand
    if was
      small was.format strike muted

page /
  title "Offers"
  Price(money(12))
  Price(money(9), was: money(14))
```

## Split the file

One file is fine for hundreds of lines. When it grows, move a piece to another file:

```hariri part
-- parts.hariri
view Logo()
  strong "The coffee shop"

-- main.hariri
use Logo from "./parts"
```

Everything in the other file is available. You take what you want by name.

## Two languages

```hariri
app ar"محل القهوة" en"The coffee shop"
  languages en ar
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

The first language is at `/` and Arabic at `/ar`. Direction, numbers, dates and money follow the language. If one translation is missing, the compiler tells you which.

> Try it: move `Price` to a file called `parts.hariri` and use it from two pages.
