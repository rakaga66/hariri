<!-- Written by tools/skill.mjs. Change the source, not this file -->
# Design and motion

Paints, layers, named grids, states, motion that follows the scroll, drawing, dragging and fonts, each as a whole program.

In this file: Colour that is more than one colour · Layers without extra elements · A grid you can see in the code · States and sizes · Motion that follows the scroll · From one page to the next · Drawing with code · Dragging, turning the wheel, gliding · Your own font · Whole sites to take apart

Everything on this page is written beside the element it belongs to. There is no style sheet to open and no class name to invent. Copy any program into `main.hariri` and run it.

## Colour that is more than one colour

```hariri
theme
  brand #0b5563 dark #7cc6d6
  ink #12232a dark #e7eef0

page /
  title "Harbour"
  main gap 8
    h1 "Harbour" size 3rem..7rem weight 700 color linear(end, brand, ink)
    box height 14rem radius 1rem bg radial(at 78% 30%, white 0% 5%, clear 5.2%) linear(down, brand 0%, mix(brand, white, 0.6) 100%)
    image "/boats.webp" alt "Boats at rest" height 20rem cover mask linear(down, black 70%, clear)
```

`linear`, `radial`, `conic` and `picture` go wherever a colour goes in `bg`, `color` and `mask`. `bg` takes several layers, the front one first. A gradient is mixed in a way that keeps the middle clean, so blue to yellow does not pass through grey.

## Layers without extra elements

```hariri view
box pad 6 radius 12px clip behind(pattern dots 14px 1px line) front(say "Sold out" pin top end 3 color bad weight 700)
  h2 "Cedar table"
  text "Made in Taif"
box height 8rem bg brand cut slant
box height 8rem bg brand cut "0 0, 100 12, 100 100, 0 88"
```

`behind` and `front` are drawn by the style itself, so a screen reader is not told about them. Put words there only when they repeat something said elsewhere. `cut` has ready shapes, and takes points of your own in percent.

## A grid you can see in the code

```hariri view
grid zones "top top" "side main" columns 14rem 1 gap 6 below(700px, zones "top" "main" "side" columns 1)
  header zone "top"
    h2 "Orders"
  aside zone "side"
    text "Filters"
  main zone "main" pad 0
    text "The list"
```

Each text is a row of the grid. On a narrow screen the same elements take another drawing.

## States and sizes

```hariri view
list gap 0
  for name in ["Riyadh", "Jeddah", "Abha"]
    item group pad y 4 not(last(edge bottom)) smooth 160ms hover(pad x 3)
      row between
        text name
        text "Open" muted group(hover(color brand))
box room
  grid columns 1 gap 4 room(40rem, columns 3)
    text "One"
    text "Two"
    text "Three"
```

`group` marks an element so that what is inside can ask about its state. `room` does the same for its width: the grid above has three columns when its own box is wide, whatever the screen is.

## Motion that follows the scroll

```hariri
theme
  brand #7a4a12

motion pass
  from opacity 0 shift 0 24px
  25% opacity 1 shift 0 0
  75% opacity 1 shift 0 0
  to opacity 0 shift 0 -24px
motion arrive
  from opacity 0 scale 0.7
  to opacity 1 scale 1

page /
  title "A story"
  main width 100% pad 0
    h1 "How dates travel" pad 8 bywords enter rise
    section story height 400vh still(height auto)
      center sticky 0 height 100vh still(height auto pad y 16)
        grid zones "now" gap 4 align center size 2rem..4rem still(zones "first" "then" "last")
          text "They ripen in August." zone "now" scrub pass story 0% 35% still(zone "first")
          text "They are packed the same day." zone "now" scrub pass story 35% 70% still(zone "then")
          text "They reach you in two." zone "now" scrub arrive story 70% 95% still(zone "last")
```

`story` marks a tall element, `sticky` holds the picture still inside it, and each `scrub` takes its part of the way. The page has no JavaScript. Visitors who ask their device for less motion see every element at rest, exactly as its styles say. `still(…)` is the style for them, and for a browser that cannot tie motion to the scroll: here the three sentences leave the one cell they share and stand under each other. Leave `opacity 0` out of an element with a `scrub`: the motion hides it by itself, and without the motion it has to be seen.

## From one page to the next

```hariri
theme
  travel fade 200ms

page /
  title "Cities"
  h1 "Cities"
  link "Abha" to /city/abha shared "abha"

page /city/{id text}
  title id
  h1 id.capital shared id
  link "Back" to /
```

The word moves from its place in the list to its place as a heading. `travel` is how the rest of the page changes.

## Drawing with code

```hariri
page /
  title "Rainfall"
  let rain = [12, 30, 44, 21, 8, 3]
  var over int? = none
  main gap 4
    h1 "Rain in Abha"
    canvas 600 240 width 100% spoken "Six months of rain, in millimetres"
      on draw pen ->
        for mm, i in rain
          pen.rect(i * 100 + 10, 230 - mm * 4, 80, mm * 4, if over == i then ink else brand, 4)
          pen.centered(i * 100 + 50, 215 - mm * 4, "{mm}", ink, 14)
      on move p -> over = (p.x / 100).floor
      on leave -> over = none
```

A `canvas` has units of its own, here 600 by 240, and is sharp on every screen. It is drawn again when a value it reads changes. Always give it `spoken`: a drawing has no words for those who cannot see it.

## Dragging, turning the wheel, gliding

```hariri
page /
  title "Zoom"
  var zoom = 1.0
  var x = 0.0
  var from = 0.0
  let near = tween(zoom, 180ms)
  main gap 4
    h1 "Zoom"
    box height 18rem clip bg surface cursor grab noselect
      on grab -> from = x
      on drag p -> x = from + p.dx
      on wheel w -> zoom = (zoom - w.dy / 500).clamp(0.5, 4)
      box height 100% scale near shift (x * 1px) bg conic(brand, paper, brand)
    slider zoom "Zoom" within 0.5..4
    button "Start again"
      on click
        zoom = 1
        x = 0
```

What a hand does by dragging, a key must be able to do too: here the slider and the button. `tween` glides to a new value and stands still when it gets there.

## Your own font

```hariri part
theme
  display "Amiri" from "/fonts/amiri-400.woff2", "/fonts/amiri-700.woff2"
  body "IBM Plex Sans Arabic" from "/fonts/plex-arabic-400.woff2", "/fonts/plex-latin-400.woff2"
  numbers "Georgia"
```

`display` is for headings, `body` for everything else, and any other name is a font you ask for with `family numbers`. A name without a file is used when the visitor's device has it. Before you put a font file in `public`, read its licence: some fonts are free for pictures and video and still may not be put on a website.

## Whole sites to take apart

* Eight Worlds: pages that open into each other, and a ring drawn in real depth.
* The Story of the Dot: a story told by the scroll, with no JavaScript.
* Naqsh: a tool you drag, that saves its drawing as SVG.

Coming from the web? [HTML, CSS and JavaScript in Hariri](from-html.md) has the word for each thing you know, and what has no word yet.
