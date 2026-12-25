In Hariri you write how something looks right next to it. There is no second file, and there are no class names.

## Style words

```hariri
page /
  title "Menu"
  h1 "Menu" size 2rem..3.5rem
  text "Every drink is made in front of you." muted
  card pad 6 gap 2
    h2 "Saudi coffee"
    text "Cardamom and saffron" muted
    strong "12 SAR" color brand
```

* `size 2rem..3.5rem` grows and shrinks with the screen. The two dots mean "from this to that".
* `muted` is a softer colour, and `color brand` is the colour of your site.
* `pad` is the space inside a box, `gap` the space between its children. The number counts steps of a quarter rem.

## Next to each other, or below

`column` puts things below each other, `row` next to each other, and `grid` in columns:

```hariri
shape Drink
  name text
  price money

let drinks = [Drink("Saudi coffee", money(12)), Drink("Flat white", money(17)), Drink("Karak tea", money(8))]

page /
  title "Menu"
  h1 "Menu"
  grid min 14rem gap 4
    for d in drinks
      card
        row between
          strong d.name
          text d.price.format
```

`grid min 14rem` says: each column is at least 14rem wide. A phone gets one column and a large screen gets more, with nothing else to write.

## The colours of your site

Set your colours once, at the top, in `theme`:

```hariri
theme
  brand #7a4b24 dark #e0b48a
  radius 10px

page /
  title "Colours"
  button "Order now" primary
```

The second colour, after `dark`, is for dark mode. If two colours are hard to read together, the compiler warns you and tells you the contrast.

## Special cases

```hariri view
box pad 8 bg surface radius 12px phone(pad 4) hover(shadow 2)
  text "Less padding on a phone, and a shadow while the pointer is over it."
```

`phone(…)` is for phones, `wide(…)` for large screens, `hover(…)` while the pointer is over, and `dark(…)` for dark mode.

Gradients, grids, motion that follows the scroll and drawing are in [Design and motion](/design). If you know CSS already, [this table](/from-html) gives you the word here for each thing.

> Try it: change `brand` to a colour you like, and add a fourth drink to the list.
