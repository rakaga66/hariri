<!-- Written by tools/skill.mjs. Change the source, not this file -->
# HTML, CSS and JavaScript in Hariri

What each thing you know from the web is called here, and what has no word yet.

In this file: HTML: the page and its words · HTML: pictures, sound and forms · CSS: colour and shape · CSS: words · CSS: placing · CSS: states and screens · CSS: motion · JavaScript: what happens · What Hariri has no word for

<!-- Written by tools/coverage.mjs. Change that file, not this one -->
# HTML, CSS and JavaScript in Hariri

If you know the web, this page tells you what to write. The left side is how you know it, the right side is the same thing in Hariri. Every line on the right is compiled by a test that looks for the left side in the result, so nothing here is a promise.

Hariri does not replace the browser: it writes HTML, CSS and JavaScript for you. What it has no word for is listed at the end.

## HTML: the page and its words

| On the web | In Hariri |
|---|---|
| `<title>`, `<meta name="description">` | `title "Home"` |
| `<header> <nav> <main> <section> <article> <aside> <footer>` | `main`<br> `article`<br>  `text "Hi"` |
| `<h1>` to `<h4>` | `h2 "Prices"` |
| `<p> <strong> <em> <small> <span>` | `text "One"`<br> `strong " two"` |
| `<blockquote> <code> <pre>` | `quote "Less, but better"` |
| `<kbd> <mark> <sub> <sup>` | `kbd "Ctrl"` |
| `<time datetime>` | `datetime now` |
| `<address>` | `address "Riyadh"` |
| `<a href>` | `link "Docs" to "https://example.com"` |
| `target="_blank" rel="noopener"` | `link "Docs" to "https://example.com" newtab` |
| `<hr>` | `divider` |
| `<ul> <ol> <li>` | `numbered`<br> `item "First"` |
| `<dl> <dt> <dd>` | `terms`<br> `term "HTML"`<br> `detail "A page language"` |
| `<details> <summary>` | `fold "More"`<br> `text "Hidden"` |
| `<table> <caption> <thead> <tfoot> <th> <td colspan>` | `table`<br> `thead`<br>  `tr`<br>   `th "Item" across 2` |
| `<figure> <figcaption>` | `figure`<br> `caption "A map"` |

## HTML: pictures, sound and forms

| On the web | In Hariri |
|---|---|
| `<img alt loading>` | `image "/a.webp" alt "A cup"` |
| `<video controls poster>`, `<audio>` | `video "/a.mp4" controls spoken "A tour"` |
| `<iframe>` | `embed "https://example.com/map" spoken "A map"` |
| `<svg>` with paths and shapes | `svg viewbox "0 0 10 10" spoken "A dot"`<br> `circle cx 5 cy 5 r 4 fill brand` |
| `<canvas>` | `canvas 300 100 spoken "A line"`<br> `on draw pen -> pen.line(0, 0, 300, 100, ink)` |
| `<form>` and its submit | `form`<br> `field a "Name"`<br> `button "Send"`<br> `on submit -> a = ""` |
| `<label> <input>` | `field a "Name"` |
| `type="email"` | `var m email? = none`<br>`field m "Email"` |
| `type="password"` | `var p password? = none`<br>`field p "Password"` |
| `type="number"`, `min`, `max` | `field n "Count" within 1..9` |
| `type="date"` | `var when time? = none`<br>`field when "Day" dateonly` |
| `<textarea>` | `area a "Message" rows 4` |
| `<select>` | `choice a "Size" from ["S", "M"]` |
| `type="radio"` | `pick a "Size" from ["S", "M"]` |
| `type="checkbox"` | `check on1 "I agree"` |
| `type="range"` | `slider n "Volume" within 0..10` |
| `type="file"` | `var photo image? = none`<br>`pick photo "Photo"` |
| `<datalist>` | `field a "City" suggest ["Riyadh", "Jeddah"]` |
| `<fieldset> <legend>` | `fields "Address"`<br> `field a "Street"` |
| `<progress> <meter>` | `meter 0.6 within 0..1 spoken "Used"` |
| `<dialog>` | `dialog on1 "Sure?"`<br> `button "Yes" -> on1 = no` |
| `popover` | `menu "More"`<br> `link "Docs" to "https://example.com"` |

## CSS: colour and shape

| On the web | In Hariri |
|---|---|
| `:root { --brand: … }` with `light-dark()` | `theme`<br> `brand #0a6b52 dark #55d6b0` |
| `linear-gradient`, `radial-gradient`, `conic-gradient` | `box bg linear(45deg, brand, paper) height 2rem` |
| several backgrounds, `url()` | `box bg picture("/a.webp", cover) surface height 2rem` |
| `background-clip: text` | `text "Hi" color linear(end, brand, ink)` |
| `mask` | `box mask linear(down, black, clear) bg brand height 2rem` |
| `clip-path` | `box cut hexagon bg brand height 2rem` |
| `border`, `outline`, `border-radius` | `box border 2px brand radius 4px 8px` |
| `box-shadow`, `text-shadow` | `box shadow 0 2px 6px 0 fade(ink, 0.2)` |
| `filter` | `image "/a.webp" alt "A cup" blurred 4px` |
| `backdrop-filter` | `box backdrop blur 8px` |
| `mix-blend-mode` | `box blend multiply` |
| `color-mix()`, opacity of a colour | `text "Hi" color mix(brand, ink, 0.5)` |
| `accent-color`, `caret-color` | `slider n "Volume" within 0..10 inputcolor good` |
| `cursor`, `user-select`, `pointer-events` | `box cursor grab noselect` |

## CSS: words

| On the web | In Hariri |
|---|---|
| `@font-face`, and a font for each role | `theme`<br> `title "Georgia"` |
| `font-size: clamp()` | `text "Hi" size 1rem..3rem` |
| `font-feature-settings`, `font-variation-settings` | `text "012" features "ss01" axis "wdth" 90` |
| `letter-spacing`, `line-height` | `text "Hi" track 0.04em lead 1.8` |
| `text-align` | `text "Hi" align center` |
| `font-variant-numeric` | `text "012" tabular` |
| `text-wrap: balance`, `pretty` | `h2 "A long heading" balance` |
| `line-clamp` | `text "Long words" lines 2` |
| `column-count` | `box textcolumns 2`<br> `text "Long words"` |
| `writing-mode` | `text "Hi" vertical` |
| `-webkit-text-stroke` | `text "Hi" textstroke 1px brand` |
| `::first-letter`, `::marker`, `::selection` | `text "Hi" letter(size 3rem)` |
| `dir`, and `margin-inline` | `box pad start 4` |

## CSS: placing

| On the web | In Hariri |
|---|---|
| `display: flex` | `row between middle`<br> `text "A"`<br> `text "B"` |
| `display: grid`, `grid-template-columns` | `grid columns 12rem 1 2`<br> `text "A"` |
| `repeat(auto-fit, minmax())` | `grid min 16rem`<br> `text "A"` |
| `grid-template-areas` | `grid zones "side main"`<br> `box zone "side"` |
| `subgrid` | `grid columns 2`<br> `box subgrid 3` |
| `position: sticky`, `fixed`, `absolute` | `box sticky 0` |
| `aspect-ratio`, `object-fit` | `image "/a.webp" alt "A cup" ratio 1.6 cover` |
| `overflow` | `box clip height 4rem`<br> `box height 8rem` |
| `z-index` | `box relative layer 2` |
| `scroll-snap-type` | `row scroll x snap x`<br> `box width 100%` |
| `scrollbar-width` | `box scroll y bars thin` |
| `transform`, `perspective`, `preserve-3d` | `box deep 900px`<br> `box turn 10 20 0 solid` |

## CSS: states and screens

| On the web | In Hariri |
|---|---|
| `:hover :active :focus-visible` | `button "Save" hover(shadow 2) press(scale 0.98)` |
| `:checked :disabled :user-invalid` | `field a "Name" invalid(border bad)` |
| `:first-child :last-child :nth-child(odd)` | `list`<br> `item "A" odd(bg surface)` |
| `:not()` | `list`<br> `item "A" not(last(edge bottom))` |
| `.parent:hover .child` | `box group`<br> `text "Hi" group(hover(color brand))` |
| `::before`, `::after` | `box front(say "New" color brand)` |
| `@media (min-width)` | `box above(900px, pad 8)` |
| `@container` | `box room`<br> `text "Hi" room(30rem, size 2rem)` |
| `prefers-color-scheme` | `box dark(bg black)` |
| `prefers-reduced-motion` | `box still(hide)` |
| `@media print` | `box print(hide)` |

## CSS: motion

| On the web | In Hariri |
|---|---|
| `transition` | `box smooth 200ms hover(lift)` |
| `@keyframes`, `animation` | `motion grow2`<br> `from scale 0.5`<br> `to scale 1` |
| `animation-timeline: view()` | `box scrub rise enter` |
| `animation-timeline: scroll()` | `box scrub fade page` |
| `view-timeline` | `section story height 300vh`<br> `box scrub rise story 0% 50%` |
| `@view-transition` | `theme`<br> `travel fade 200ms` |
| `view-transition-name` | `h2 "Mars" shared "mars"` |

## JavaScript: what happens

| On the web | In Hariri |
|---|---|
| `let`, and drawing the page again | `button "Add" -> n += 1` |
| `addEventListener("click")` | `button "Add"`<br> `on click -> n += 1` |
| `pointermove`, `setPointerCapture` | `box height 4rem`<br> `on drag p -> x = p.dx` |
| `wheel` | `box height 4rem`<br> `on wheel w -> x += w.dy` |
| `keydown` | `on key "ctrl+k" -> n = 0` |
| `scroll` | `on scroll s -> x = s.down` |
| `IntersectionObserver` | `box height 4rem`<br> `on seen -> n += 1` |
| `ResizeObserver` | `box height 4rem`<br> `on resize s -> x = s.width` |
| `requestAnimationFrame` | `every frame dt -> x += dt.seconds` |
| `setInterval` | `every 5s`<br> `n += 1` |
| `setTimeout` | `button "Later"`<br> `on click`<br>  `wait(2s)`<br>  `n += 1` |
| `getContext("2d")` | `canvas 300 100 spoken "A dot"`<br> `on draw pen -> pen.circle(150, 50, 20, brand)` |
| `localStorage` | `var seen = 0 saved` |
| `history.pushState` | `button "Docs" -> go /docs` |
| `navigator.clipboard`, `navigator.share` | `button "Copy" -> copy("Hi")` |
| `requestFullscreen` | `box id "stage"`<br> `button "Full screen" -> fullscreen("stage")` |
| `video.play()`, `currentTime` | `video "/a.mp4" id "v" spoken "A tour"`<br>`button "Play" -> playback("v", yes)` |
| a file to save | `button "Save" -> download("a.txt", "Hi")` |
| `Math` | `text "{sin(30) + (16).sqrt}"` |
| `map`, `filter`, `sort`, `reduce` | `text [3, 1, 2].keep(x => x > 1).sort().join(", ")` |
| `fetch` from your own server | `store Note`<br> `body text`<br> `read, create everyone` |
| `EventSource`: what one visitor saves, the others see | `for m in Note`<br> `text m.body` |
| a library written in JavaScript | `use js "./chart.js"`<br> `client fn draw(n int)` |

## What Hariri has no word for

Better to know this before you begin than after.

| On the web | In Hariri |
|---|---|
| `float`, `shape-outside` | Words do not flow around a picture. Put them side by side in a `row` or a `grid`. |
| Selectors of your own, such as `.a > .b ~ .c` | A style belongs to its element. `group`, `not`, `first`, `odd` and `room` cover the usual cases. |
| `<picture>`, `srcset` | One file goes to every screen. Save it as `webp`, no larger than it is shown. |
| SVG gradients, filters, `<use>`, `<textPath>` | Shapes take one colour each. A file of your own works with `image`. |
| Turning, clipping and gradients inside a `canvas` | The pen draws shapes, lines, words and pictures in one colour each. |
| CSS counters, anchor positioning, `border-image` | No word for them yet. |
| WebGL, WebGPU, Web Audio, WebRTC, WebSocket, workers, IndexedDB | Bring a JavaScript library with `use js`, and show what it draws with `native`. |
| Service workers and pages that open offline | Not made by the compiler. |
| Custom elements and Shadow DOM | A `view` does their work inside a Hariri program. Other sites cannot load it as an element. |
| `contenteditable` | Editing is in `field` and `area`, in plain words. |
