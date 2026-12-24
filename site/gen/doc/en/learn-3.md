A page reacts when something in it can change. A thing that changes is called a `var`.

## A counter

```hariri
page /
  title "Counter"
  var cups = 1
  let price = cups * 12
  h1 "{cups} cups"
  row
    button "Less" disabled if cups == 1 -> cups -= 1
    button "More" primary -> cups += 1
  text "Total {price} SAR"
```

* `var cups = 1` is a value that changes. It starts at 1.
* `let price = cups * 12` is worked out from it. When `cups` changes, so does this.
* `->` means "when pressed, do this".
* Braces `{ }` inside text put a value there.

You never write code that updates the screen. You change the value, and the screen follows.

## Fields

```hariri
page /
  title "Order"
  var name = ""
  var size = "Medium"
  var sugar = no
  field name "Your name"
  pick size "Size" from ["Small", "Medium", "Large"]
  check sugar "With sugar"
  if name.trim.empty
    text "Tell us your name so we can call you." muted
  else
    text "{name}, {size}{if sugar then " with sugar" else ""}"
```

A field is tied to a variable: type in it and the variable changes, change the variable and the field follows. The text after the variable is the label, which screen readers say out loud. If you forget it, the compiler reminds you.

## Lists and loops

```hariri
var cart list text = [] saved

page /
  title "Basket"
  var item = ""
  form
    field item "Item"
    button "Add" primary
    on submit
      cart.add(item)
      item = ""
  for c, i in cart
    row between
      text "{i + 1}. {c}"
      button "Remove" quiet -> cart.removeat(i)
  else
    text "The basket is empty" muted
```

A variable above the pages is shared by all of them. `saved` keeps it in the visitor's browser even after they close the page. The `else` after a `for` shows when the list is empty.

## A little motion

```hariri view
var open = no
button "Details" -> open = not open
if open
  card enter rise exit fade
    text "We roast 5 kilos every morning."
```

`enter` is how it appears, `exit` how it leaves. People whose device asks for less motion do not see it.

> Try it: make the "Less" button show `notice "One cup is the least"` instead of being disabled.
