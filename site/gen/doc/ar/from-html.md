لو تعرف الويب، هذي الصفحة تقول لك وش تكتب. اليسار اللي تعرفه، واليمين نفس الشي في حريري. وكل سطر حريري هنا يترجمه اختبار ويدوّر مقابله في الناتج، فما فيه شي هنا وعد.

حريري ما تستبدل المتصفح: هي تكتب لك HTML وCSS وJavaScript. واللي ما له كلمة فيها مكتوب في آخر الصفحة.

## HTML: الصفحة والكلام

| في الويب | في حريري |
|---|---|
| `<title>`, `<meta name="description">` | `title "Home"` |
| `<header> <nav> <main> <section> <article> <aside> <footer>` | `main`  `article`   `text "Hi"` |
| `<h1>` to `<h4>` | `h2 "Prices"` |
| `<p> <strong> <em> <small> <span>` | `text "One"`  `strong " two"` |
| `<blockquote> <code> <pre>` | `quote "Less, but better"` |
| `<kbd> <mark> <sub> <sup>` | `kbd "Ctrl"` |
| `<time datetime>` | `datetime now` |
| `<address>` | `address "Riyadh"` |
| `<a href>` | `link "Docs" to "https://example.com"` |
| `target="_blank" rel="noopener"` | `link "Docs" to "https://example.com" newtab` |
| `<hr>` | `divider` |
| `<ul> <ol> <li>` | `numbered`  `item "First"` |
| `<dl> <dt> <dd>` | `terms`  `term "HTML"`  `detail "A page language"` |
| `<details> <summary>` | `fold "More"`  `text "Hidden"` |
| `<table> <caption> <thead> <tfoot> <th> <td colspan>` | `table`  `thead`   `tr`    `th "Item" across 2` |
| `<figure> <figcaption>` | `figure`  `caption "A map"` |

## HTML: الصور والصوت والنماذج

| في الويب | في حريري |
|---|---|
| `<img alt loading>` | `image "/a.webp" alt "A cup"` |
| `<video controls poster>`, `<audio>` | `video "/a.mp4" controls spoken "A tour"` |
| `<iframe>` | `embed "https://example.com/map" spoken "A map"` |
| `<svg>` with paths and shapes | `svg viewbox "0 0 10 10" spoken "A dot"`  `circle cx 5 cy 5 r 4 fill brand` |
| `<canvas>` | `canvas 300 100 spoken "A line"`  `on draw pen -> pen.line(0, 0, 300, 100, ink)` |
| `<form>` and its submit | `form`  `field a "Name"`  `button "Send"`  `on submit -> a = ""` |
| `<label> <input>` | `field a "Name"` |
| `type="email"` | `var m email? = none` `field m "Email"` |
| `type="password"` | `var p password? = none` `field p "Password"` |
| `type="number"`, `min`, `max` | `field n "Count" within 1..9` |
| `type="date"` | `var when time? = none` `field when "Day" dateonly` |
| `<textarea>` | `area a "Message" rows 4` |
| `<select>` | `choice a "Size" from ["S", "M"]` |
| `type="radio"` | `pick a "Size" from ["S", "M"]` |
| `type="checkbox"` | `check on1 "I agree"` |
| `type="range"` | `slider n "Volume" within 0..10` |
| `type="file"` | `var photo image? = none` `pick photo "Photo"` |
| `<datalist>` | `field a "City" suggest ["Riyadh", "Jeddah"]` |
| `<fieldset> <legend>` | `fields "Address"`  `field a "Street"` |
| `<progress> <meter>` | `meter 0.6 within 0..1 spoken "Used"` |
| `<dialog>` | `dialog on1 "Sure?"`  `button "Yes" -> on1 = no` |
| `popover` | `menu "More"`  `link "Docs" to "https://example.com"` |

## CSS: اللون والشكل

| في الويب | في حريري |
|---|---|
| `:root { --brand: … }` with `light-dark()` | `theme`  `brand #0a6b52 dark #55d6b0` |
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

## CSS: الكلام

| في الويب | في حريري |
|---|---|
| `@font-face`, and a font for each role | `theme`  `title "Georgia"` |
| `font-size: clamp()` | `text "Hi" size 1rem..3rem` |
| `font-feature-settings`, `font-variation-settings` | `text "012" features "ss01" axis "wdth" 90` |
| `letter-spacing`, `line-height` | `text "Hi" track 0.04em lead 1.8` |
| `text-align` | `text "Hi" align center` |
| `font-variant-numeric` | `text "012" tabular` |
| `text-wrap: balance`, `pretty` | `h2 "A long heading" balance` |
| `line-clamp` | `text "Long words" lines 2` |
| `column-count` | `box textcolumns 2`  `text "Long words"` |
| `writing-mode` | `text "Hi" vertical` |
| `-webkit-text-stroke` | `text "Hi" textstroke 1px brand` |
| `::first-letter`, `::marker`, `::selection` | `text "Hi" letter(size 3rem)` |
| `dir`, and `margin-inline` | `box pad start 4` |

## CSS: المكان

| في الويب | في حريري |
|---|---|
| `display: flex` | `row between middle`  `text "A"`  `text "B"` |
| `display: grid`, `grid-template-columns` | `grid columns 12rem 1 2`  `text "A"` |
| `repeat(auto-fit, minmax())` | `grid min 16rem`  `text "A"` |
| `grid-template-areas` | `grid zones "side main"`  `box zone "side"` |
| `subgrid` | `grid columns 2`  `box subgrid 3` |
| `position: sticky`, `fixed`, `absolute` | `box sticky 0` |
| `aspect-ratio`, `object-fit` | `image "/a.webp" alt "A cup" ratio 1.6 cover` |
| `overflow` | `box clip height 4rem`  `box height 8rem` |
| `z-index` | `box relative layer 2` |
| `scroll-snap-type` | `row scroll x snap x`  `box width 100%` |
| `scrollbar-width` | `box scroll y bars thin` |
| `transform`, `perspective`, `preserve-3d` | `box deep 900px`  `box turn 10 20 0 solid` |

## CSS: الحالات والشاشات

| في الويب | في حريري |
|---|---|
| `:hover :active :focus-visible` | `button "Save" hover(shadow 2) press(scale 0.98)` |
| `:checked :disabled :user-invalid` | `field a "Name" invalid(border bad)` |
| `:first-child :last-child :nth-child(odd)` | `list`  `item "A" odd(bg surface)` |
| `:not()` | `list`  `item "A" not(last(edge bottom))` |
| `.parent:hover .child` | `box group`  `text "Hi" group(hover(color brand))` |
| `::before`, `::after` | `box front(say "New" color brand)` |
| `@media (min-width)` | `box above(900px, pad 8)` |
| `@container` | `box room`  `text "Hi" room(30rem, size 2rem)` |
| `prefers-color-scheme` | `box dark(bg black)` |
| `prefers-reduced-motion` | `box still(hide)` |
| `@media print` | `box print(hide)` |

## CSS: الحركة

| في الويب | في حريري |
|---|---|
| `transition` | `box smooth 200ms hover(lift)` |
| `@keyframes`, `animation` | `motion grow2`  `from scale 0.5`  `to scale 1` |
| `animation-timeline: view()` | `box scrub rise enter` |
| `animation-timeline: scroll()` | `box scrub fade page` |
| `view-timeline` | `section story height 300vh`  `box scrub rise story 0% 50%` |
| `@view-transition` | `theme`  `travel fade 200ms` |
| `view-transition-name` | `h2 "Mars" shared "mars"` |

## JavaScript: التفاعل

| في الويب | في حريري |
|---|---|
| `let`, and drawing the page again | `button "Add" -> n += 1` |
| `addEventListener("click")` | `button "Add"`  `on click -> n += 1` |
| `pointermove`, `setPointerCapture` | `box height 4rem`  `on drag p -> x = p.dx` |
| `wheel` | `box height 4rem`  `on wheel w -> x += w.dy` |
| `keydown` | `on key "ctrl+k" -> n = 0` |
| `scroll` | `on scroll s -> x = s.down` |
| `IntersectionObserver` | `box height 4rem`  `on seen -> n += 1` |
| `ResizeObserver` | `box height 4rem`  `on resize s -> x = s.width` |
| `requestAnimationFrame` | `every frame dt -> x += dt.seconds` |
| `setInterval` | `every 5s`  `n += 1` |
| `setTimeout` | `button "Later"`  `on click`   `wait(2s)`   `n += 1` |
| `getContext("2d")` | `canvas 300 100 spoken "A dot"`  `on draw pen -> pen.circle(150, 50, 20, brand)` |
| `localStorage` | `var seen = 0 saved` |
| `history.pushState` | `button "Docs" -> go /docs` |
| `navigator.clipboard`, `navigator.share` | `button "Copy" -> copy("Hi")` |
| `requestFullscreen` | `box id "stage"`  `button "Full screen" -> fullscreen("stage")` |
| `video.play()`, `currentTime` | `video "/a.mp4" id "v" spoken "A tour"` `button "Play" -> playback("v", yes)` |
| a file to save | `button "Save" -> download("a.txt", "Hi")` |
| `Math` | `text "{sin(30) + (16).sqrt}"` |
| `map`, `filter`, `sort`, `reduce` | `text [3, 1, 2].keep(x => x > 1).sort().join(", ")` |
| `fetch` from your own server | `store Note`  `body text`  `read, create everyone` |
| `EventSource`: what one visitor saves, the others see | `for m in Note`  `text m.body` |
| a library written in JavaScript | `use js "./chart.js"`  `client fn draw(n int)` |

## اللي ما له كلمة في حريري

تعرفه قبل ما تبدأ أحسن من بعد.

| في الويب | في حريري |
|---|---|
| `float`, `shape-outside` | الكلام ما يلتف حول الصورة. حطهم جنب بعض في `row` أو `grid`. |
| Selectors of your own, such as `.a > .b ~ .c` | الشكل ينكتب على عنصره. و`group` و`not` و`first` و`odd` و`room` تغطي الحالات المعتادة. |
| `<picture>`, `srcset` | ملف واحد لكل الشاشات. احفظه `webp`، وبمقاس ظهوره. |
| SVG gradients, filters, `<use>`, `<textPath>` | كل شكل ياخذ لون واحد. وملف SVG جاهز ينعرض بـ `image`. |
| Turning, clipping and gradients inside a `canvas` | القلم يرسم أشكال وخطوط وكلام وصور، وكل واحد بلون واحد. |
| CSS counters, anchor positioning, `border-image` | ما لها كلمة للحين. |
| WebGL, WebGPU, Web Audio, WebRTC, WebSocket, workers, IndexedDB | هات مكتبة JavaScript بـ `use js`، واعرض اللي ترسمه بـ `native`. |
| Service workers and pages that open offline | المترجم ما يسويها. |
| Custom elements and Shadow DOM | `view` تقوم مقامها داخل برنامج حريري. والمواقع الثانية ما تقدر تحمّلها كعنصر. |
| `contenteditable` | الكتابة في `field` و`area` بنص عادي. |
