// جدول «HTML وCSS وJavaScript في حريري». كل سطر: كتابة الويب، وكتابة حريري، والدليل اللي لازم يطلع في الناتج.
// tests/coverage.mjs يترجم كل سطر ويدوّر الدليل، فما يبقى في الجدول شي ما يشتغل
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
// [الويب، حريري، الدليل، برنامج كامل لو السطر ما ينفع داخل صفحة]
export const GROUPS = [
  [['HTML: the page and its words', 'HTML: الصفحة والكلام'], [
    ['`<title>`, `<meta name="description">`', 'title "Home"', /title/, 'page /\n  title "Home"\n  description "All we do"\n  h1 "Home"\n'],
    ['`<header> <nav> <main> <section> <article> <aside> <footer>`', 'main\n  article\n    text "Hi"', /<main[^]*<article/],
    ['`<h1>` to `<h4>`', 'h2 "Prices"', /<h2/], ['`<p> <strong> <em> <small> <span>`', 'text "One"\n  strong " two"', /<strong/],
    ['`<blockquote> <code> <pre>`', 'quote "Less, but better"', /<blockquote/], ['`<kbd> <mark> <sub> <sup>`', 'kbd "Ctrl"', /<kbd/], ['`<time datetime>`', 'datetime now', /<time/], ['`<address>`', 'address "Riyadh"', /<address/],
    ['`<a href>`', 'link "Docs" to "https://example.com"', /<a [^>]*href="https:\/\/example\.com"/], ['`target="_blank" rel="noopener"`', 'link "Docs" to "https://example.com" newtab', /noopener/], ['`<hr>`', 'divider', /<hr/],
    ['`<ul> <ol> <li>`', 'numbered\n  item "First"', /<ol/], ['`<dl> <dt> <dd>`', 'terms\n  term "HTML"\n  detail "A page language"', /<dt/], ['`<details> <summary>`', 'fold "More"\n  text "Hidden"', /<details/],
    ['`<table> <caption> <thead> <tfoot> <th> <td colspan>`', 'table\n  thead\n    tr\n      th "Item" across 2', /colspan="?2/], ['`<figure> <figcaption>`', 'figure\n  caption "A map"', /<figcaption/]
  ]],
  [['HTML: pictures, sound and forms', 'HTML: الصور والصوت والنماذج'], [
    ['`<img alt loading>`', 'image "/a.webp" alt "A cup"', /<img[^>]*loading="?lazy/], ['`<video controls poster>`, `<audio>`', 'video "/a.mp4" controls spoken "A tour"', /<video/], ['`<iframe>`', 'embed "https://example.com/map" spoken "A map"', /<iframe/],
    ['`<svg>` with paths and shapes', 'svg viewbox "0 0 10 10" spoken "A dot"\n  circle cx 5 cy 5 r 4 fill brand', /<circle/], ['`<canvas>`', 'canvas 300 100 spoken "A line"\n  on draw pen -> pen.line(0, 0, 300, 100, ink)', /<canvas/],
    ['`<form>` and its submit', 'form\n  field a "Name"\n  button "Send"\n  on submit -> a = ""', /<form/], ['`<label> <input>`', 'field a "Name"', /<label[^]*<input/], ['`type="email"`', 'var m email? = none\nfield m "Email"', /type="?email/], ['`type="password"`', 'var p password? = none\nfield p "Password"', /type="?password/], ['`type="number"`, `min`, `max`', 'field n "Count" within 1..9', /inputmode="?numeric|type="?number/],
    ['`type="date"`', 'var when time? = none\nfield when "Day" dateonly', /type="?date"?[ >]/], ['`<textarea>`', 'area a "Message" rows 4', /<textarea/], ['`<select>`', 'choice a "Size" from ["S", "M"]', /<select/], ['`type="radio"`', 'pick a "Size" from ["S", "M"]', /type="?radio/],
    ['`type="checkbox"`', 'check on1 "I agree"', /type="?checkbox/], ['`type="range"`', 'slider n "Volume" within 0..10', /type="?range/], ['`type="file"`', 'var photo image? = none\npick photo "Photo"', /type="?file/],
    ['`<datalist>`', 'field a "City" suggest ["Riyadh", "Jeddah"]', /<datalist/], ['`<fieldset> <legend>`', 'fields "Address"\n  field a "Street"', /<legend/], ['`<progress> <meter>`', 'meter 0.6 within 0..1 spoken "Used"', /<meter/],
    ['`<dialog>`', 'dialog on1 "Sure?"\n  button "Yes" -> on1 = no', /<dialog/], ['`popover`', 'menu "More"\n  link "Docs" to "https://example.com"', /popover/]
  ]],
  [['CSS: colour and shape', 'CSS: اللون والشكل'], [
    ['`:root { --brand: … }` with `light-dark()`', 'theme\n  brand #0a6b52 dark #55d6b0', /--c-brand/, 'theme\n  brand #0a6b52 dark #55d6b0\n\npage /\n  title "T"\n  h1 "T" color brand\n'],
    ['`linear-gradient`, `radial-gradient`, `conic-gradient`', 'box bg linear(45deg, brand, paper) height 2rem', /linear-gradient\(in oklab 45deg/], ['several backgrounds, `url()`', 'box bg picture("/a.webp", cover) surface height 2rem', /url\(/], ['`background-clip: text`', 'text "Hi" color linear(end, brand, ink)', /background-clip:text/],
    ['`mask`', 'box mask linear(down, black, clear) bg brand height 2rem', /mask:linear-gradient/], ['`clip-path`', 'box cut hexagon bg brand height 2rem', /clip-path:polygon/], ['`border`, `outline`, `border-radius`', 'box border 2px brand radius 4px 8px', /border-start-end-radius:8px/],
    ['`box-shadow`, `text-shadow`', 'box shadow 0 2px 6px 0 fade(ink, 0.2)', /box-shadow:0rem 2px 6px/], ['`filter`', 'image "/a.webp" alt "A cup" blurred 4px', /filter:blur\(4px\)/], ['`backdrop-filter`', 'box backdrop blur 8px', /backdrop-filter:blur/], ['`mix-blend-mode`', 'box blend multiply', /mix-blend-mode:multiply/],
    ['`color-mix()`, opacity of a colour', 'text "Hi" color mix(brand, ink, 0.5)', /color-mix\(/], ['`accent-color`, `caret-color`', 'slider n "Volume" within 0..10 inputcolor good', /accent-color/], ['`cursor`, `user-select`, `pointer-events`', 'box cursor grab noselect', /cursor:grab/]
  ]],
  [['CSS: words', 'CSS: الكلام'], [
    ['`@font-face`, and a font for each role', 'theme\n  title "Georgia"', /--f-title/, 'theme\n  title "Georgia"\n\npage /\n  title "T"\n  h1 "T" family title\n'], ['`font-size: clamp()`', 'text "Hi" size 1rem..3rem', /clamp\(1rem/], ['`font-feature-settings`, `font-variation-settings`', 'text "012" features "ss01" axis "wdth" 90', /font-variation-settings:"wdth" 90/],
    ['`letter-spacing`, `line-height`', 'text "Hi" track 0.04em lead 1.8', /letter-spacing:0?\.04em[^]*line-height:1\.8/], ['`text-align`', 'text "Hi" align center', /text-align:center/],
    ['`font-variant-numeric`', 'text "012" tabular', /tabular-nums/], ['`text-wrap: balance`, `pretty`', 'h2 "A long heading" balance', /text-wrap:balance/], ['`line-clamp`', 'text "Long words" lines 2', /line-clamp:2/], ['`column-count`', 'box textcolumns 2\n  text "Long words"', /column-count:2/],
    ['`writing-mode`', 'text "Hi" vertical', /writing-mode/], ['`-webkit-text-stroke`', 'text "Hi" textstroke 1px brand', /text-stroke:1px/], ['`::first-letter`, `::marker`, `::selection`', 'text "Hi" letter(size 3rem)', /::first-letter/], ['`dir`, and `margin-inline`', 'box pad start 4', /padding-inline-start/]
  ]],
  [['CSS: placing', 'CSS: المكان'], [
    ['`display: flex`', 'row between middle\n  text "A"\n  text "B"', /justify-content:space-between/], ['`display: grid`, `grid-template-columns`', 'grid columns 12rem 1 2\n  text "A"', /grid-template-columns:12rem minmax\(0,1fr\) minmax\(0,2fr\)/], ['`repeat(auto-fit, minmax())`', 'grid min 16rem\n  text "A"', /auto-fit/],
    ['`grid-template-areas`', 'grid zones "side main"\n  box zone "side"', /grid-template-areas/], ['`subgrid`', 'grid columns 2\n  box subgrid 3', /subgrid/], ['`position: sticky`, `fixed`, `absolute`', 'box sticky 0', /position:sticky/], ['`aspect-ratio`, `object-fit`', 'image "/a.webp" alt "A cup" ratio 1.6 cover', /aspect-ratio:1\.6/],
    ['`overflow`', 'box clip height 4rem\n  box height 8rem', /overflow:hidden/], ['`z-index`', 'box relative layer 2', /z-index:2/],
    ['`scroll-snap-type`', 'row scroll x snap x\n  box width 100%', /scroll-snap-type:x mandatory/], ['`scrollbar-width`', 'box scroll y bars thin', /scrollbar-width:thin/], ['`transform`, `perspective`, `preserve-3d`', 'box deep 900px\n  box turn 10 20 0 solid', /preserve-3d/]
  ]],
  [['CSS: states and screens', 'CSS: الحالات والشاشات'], [
    ['`:hover :active :focus-visible`', 'button "Save" hover(shadow 2) press(scale 0.98)', /:hover/], ['`:checked :disabled :user-invalid`', 'field a "Name" invalid(border bad)', /:user-invalid/], ['`:first-child :last-child :nth-child(odd)`', 'list\n  item "A" odd(bg surface)', /:nth-child\(odd\)/], ['`:not()`', 'list\n  item "A" not(last(edge bottom))', /:not\(:last-child\)/],
    ['`.parent:hover .child`', 'box group\n  text "Hi" group(hover(color brand))', /:hover [^{]*\{color/], ['`::before`, `::after`', 'box front(say "New" color brand)', /::after\{[^}]*content:"New"/], ['`@media (min-width)`', 'box above(900px, pad 8)', /@media\(min-width:900px\)/], ['`@container`', 'box room\n  text "Hi" room(30rem, size 2rem)', /@container\(min-width:30rem\)/],
    ['`prefers-color-scheme`', 'box dark(bg black)', /prefers-color-scheme|data-mode/], ['`prefers-reduced-motion`', 'box still(hide)', /prefers-reduced-motion:reduce/], ['`@media print`', 'box print(hide)', /@media print/]
  ]],
  [['CSS: motion', 'CSS: الحركة'], [
    ['`transition`', 'box smooth 200ms hover(lift)', /transition:all 200ms/], ['`@keyframes`, `animation`', 'motion grow2\n  from scale 0.5\n  to scale 1', /@keyframes/, 'motion grow2\n  from scale 0.5\n  to scale 1\n\npage /\n  title "T"\n  h1 "T" enter grow2 400ms\n'], ['`animation-timeline: view()`', 'box scrub rise enter', /animation-timeline:view\(\)/], ['`animation-timeline: scroll()`', 'box scrub fade page', /animation-timeline:scroll\(root/],
    ['`view-timeline`', 'section story height 300vh\n  box scrub rise story 0% 50%', /view-timeline-name:--story/], ['`@view-transition`', 'theme\n  travel fade 200ms', /@view-transition/, 'theme\n  travel fade 200ms\n\npage /\n  title "T"\n  link "B" to /b\n\npage /b\n  title "B"\n  link "A" to /\n'], ['`view-transition-name`', 'h2 "Mars" shared "mars"', /view-transition-name/]
  ]],
  [['JavaScript: what happens', 'JavaScript: التفاعل'], [
    ['`let`, and drawing the page again', 'button "Add" -> n += 1', /\+ ?1|\+= ?1|\+1/], ['`addEventListener("click")`', 'button "Add"\n  on click -> n += 1', /"click"/], ['`pointermove`, `setPointerCapture`', 'box height 4rem\n  on drag p -> x = p.dx', /@drag/], ['`wheel`', 'box height 4rem\n  on wheel w -> x += w.dy', /"wheel"/], ['`keydown`', 'on key "ctrl+k" -> n = 0', /ctrl\+k/],
    ['`scroll`', 'on scroll s -> x = s.down', /@scroll/], ['`IntersectionObserver`', 'box height 4rem\n  on seen -> n += 1', /@seen/], ['`ResizeObserver`', 'box height 4rem\n  on resize s -> x = s.width', /@resize/], ['`requestAnimationFrame`', 'every frame dt -> x += dt.seconds', /\$frame/], ['`setInterval`', 'every 5s\n  n += 1', /\$tick|\$every|5000/], ['`setTimeout`', 'button "Later"\n  on click\n    wait(2s)\n    n += 1', /\$wait\(2000\)/],
    ['`getContext("2d")`', 'canvas 300 100 spoken "A dot"\n  on draw pen -> pen.circle(150, 50, 20, brand)', /\$canvas|@draw/], ['`localStorage`', 'var seen = 0 saved', /seen/, 'var seen = 0 saved\n\npage /\n  title "T"\n  button "Seen {seen}" -> seen += 1\n'], ['`history.pushState`', 'button "Docs" -> go /docs', /\/docs/, 'page /\n  title "T"\n  button "Docs" -> go /docs\n\npage /docs\n  title "D"\n  h1 "D"\n'],
    ['`navigator.clipboard`, `navigator.share`', 'button "Copy" -> copy("Hi")', /\$copy/], ['`requestFullscreen`', 'box id "stage"\n  button "Full screen" -> fullscreen("stage")', /\$fullscreen/], ['`video.play()`, `currentTime`', 'video "/a.mp4" id "v" spoken "A tour"\nbutton "Play" -> playback("v", yes)', /\$playback/], ['a file to save', 'button "Save" -> download("a.txt", "Hi")', /\$download/],
    ['`Math`', 'text "{sin(30) + (16).sqrt}"', />4\.5</], ['`map`, `filter`, `sort`, `reduce`', 'text [3, 1, 2].keep(x => x > 1).sort().join(", ")', /3/], ['`fetch` from your own server', 'store Note\n  body text\n  read, create everyone', /Note/, 'store Note\n  body text\n  read, create everyone\n\npage /\n  title "T"\n  for m in Note\n    text m.body\n'], ['`EventSource`: what one visitor saves, the others see', 'for m in Note\n  text m.body', /\$live\("q\d+",[^;]*"Note"\)/, 'store Note\n  body text\n  read, create everyone\n\npage /\n  title "T"\n  for m in Note\n    text m.body\n'], ['a library written in JavaScript', 'use js "./chart.js"\n  client fn draw(n int)', null]
  ]]
]
// اللي ما نغطيه، بصراحة. [الويب، بالإنجليزي، بالعربي]
export const NOT = [
  ['`float`, `shape-outside`', 'Words do not flow around a picture. Put them side by side in a `row` or a `grid`.', 'الكلام ما يلتف حول الصورة. حطهم جنب بعض في `row` أو `grid`.'],
  ['Selectors of your own, such as `.a > .b ~ .c`', 'A style belongs to its element. `group`, `not`, `first`, `odd` and `room` cover the usual cases.', 'الشكل ينكتب على عنصره. و`group` و`not` و`first` و`odd` و`room` تغطي الحالات المعتادة.'],
  ['`<picture>`, `srcset`', 'One file goes to every screen. Save it as `webp`, no larger than it is shown.', 'ملف واحد لكل الشاشات. احفظه `webp`، وبمقاس ظهوره.'],
  ['SVG gradients, filters, `<use>`, `<textPath>`', 'Shapes take one colour each. A file of your own works with `image`.', 'كل شكل ياخذ لون واحد. وملف SVG جاهز ينعرض بـ `image`.'],
  ['Turning, clipping and gradients inside a `canvas`', 'The pen draws shapes, lines, words and pictures in one colour each.', 'القلم يرسم أشكال وخطوط وكلام وصور، وكل واحد بلون واحد.'],
  ['CSS counters, anchor positioning, `border-image`', 'No word for them yet.', 'ما لها كلمة للحين.'],
  ['WebGL, WebGPU, Web Audio, WebRTC, WebSocket, workers, IndexedDB', 'Bring a JavaScript library with `use js`, and show what it draws with `native`.', 'هات مكتبة JavaScript بـ `use js`، واعرض اللي ترسمه بـ `native`.'],
  ['Service workers and pages that open offline', 'Not made by the compiler.', 'المترجم ما يسويها.'],
  ['Custom elements and Shadow DOM', 'A `view` does their work inside a Hariri program. Other sites cannot load it as an element.', '`view` تقوم مقامها داخل برنامج حريري. والمواقع الثانية ما تقدر تحمّلها كعنصر.'],
  ['`contenteditable`', 'Editing is in `field` and `area`, in plain words.', 'الكتابة في `field` و`area` بنص عادي.']
]
const TEXT = [
  { title: 'HTML, CSS and JavaScript in Hariri', intro: 'If you know the web, this page tells you what to write. The left side is how you know it, the right side is the same thing in Hariri. Every line on the right is compiled by a test that looks for the left side in the result, so nothing here is a promise.\n\nHariri does not replace the browser: it writes HTML, CSS and JavaScript for you. What it has no word for is listed at the end.', head: '| On the web | In Hariri |', not: 'What Hariri has no word for', lead: 'Better to know this before you begin than after.', nhead: '| On the web | In Hariri |' },
  { title: 'HTML وCSS وJavaScript في حريري', intro: 'لو تعرف الويب، هذي الصفحة تقول لك وش تكتب. اليسار اللي تعرفه، واليمين نفس الشي في حريري. وكل سطر حريري هنا يترجمه اختبار ويدوّر مقابله في الناتج، فما فيه شي هنا وعد.\n\nحريري ما تستبدل المتصفح: هي تكتب لك HTML وCSS وJavaScript. واللي ما له كلمة فيها مكتوب في آخر الصفحة.', head: '| في الويب | في حريري |', not: 'اللي ما له كلمة في حريري', lead: 'تعرفه قبل ما تبدأ أحسن من بعد.', nhead: '| في الويب | في حريري |' }
]
const cell = s => s.replace(/\|/g, '\\|'), code = s => s.split('\n').map(l => { const i = /^ */.exec(l)[0].length; return '\u2003'.repeat(i / 2) + '`' + l.trim() + '`' }).join('<br>')
export const page = i => { const t = TEXT[i]; return `<!-- Written by tools/coverage.mjs. Change that file, not this one -->\n# ${t.title}\n\n${t.intro}\n\n${GROUPS.map(([h, rows]) => `## ${h[i]}\n\n${t.head}\n|---|---|\n${rows.map(([w, c]) => `| ${cell(w)} | ${cell(code(c))} |`).join('\n')}`).join('\n\n')}\n\n## ${t.not}\n\n${t.lead}\n\n${t.nhead}\n|---|---|\n${NOT.map(r => `| ${cell(r[0])} | ${cell(r[1 + i])} |`).join('\n')}\n` }
if (process.argv[1] === fileURLToPath(import.meta.url)) { for (const [i, l] of ['en', 'ar'].entries()) fs.writeFileSync(new URL(`../docs/${l}/from-html.md`, import.meta.url), page(i)); console.log(`from-html.md: ${GROUPS.reduce((n, g) => n + g[1].length, 0)} rows, ${NOT.length} not covered`) }
