<!-- Written by tools/skill.mjs. Change the source, not this file -->
# Every word of Hariri

Keywords, elements, styles, events, motions, library, commands and settings. Search it for a meaning, for example `grep -i "round corner" words.md`.

In this file: Keywords · Elements · Style · Style for a state · Types · Events · Motions · Library · Commands · The file hariri.json · Environment variables

## Keywords

| Word | In Arabic | Meaning |
|---|---|---|
| `strict` | صارم | Refuses what is risky unless it is listed here: what a visitor can reach, sites outside, JavaScript files. hariri strict writes the list |
| `audit` | تدقيق | Keeps a sealed log of who changed what, when and from where. Nobody can edit it, and hariri audit check finds out if anyone did |
| `show` | أظهر | Writes the values of this field in the log, although it has a read rule of its own |
| `app` | تطبيق | The name of the program, and its languages, currency, address and icon |
| `theme` | هوية | Colours, fonts and numbers for the whole program |
| `use` | استخدم | Takes names from another file or package |
| `secret` | سر | A value from the environment that never reaches a browser |
| `store` | مخزن | A table that stays on disk, with rules about who may touch it |
| `shape` | شكل | A named record |
| `kind` | نوع | A choice between named cases |
| `fn` | دالة | A function |
| `trusted` | موثوقة | A function that skips the store rules. Say who may call it with needs |
| `server` | خادم | Runs only on the server |
| `client` | متصفح | Runs only in the browser |
| `view` | مكون | An element of your own |
| `page` | صفحة | An address of the site |
| `layout` | إطار | What surrounds every page |
| `slot` | محل_المحتوى | Where the children go |
| `look` | مظهر | A named group of style words |
| `motion` | حركة | A named animation |
| `test` | اختبار | Runs with hariri test |
| `every` | كل | Runs again and again |
| `seed` | تعبئة | First data. Runs once, when the database is new |
| `api` | واجهة | An address for other programs |
| `let` | ثابت | A name for a value. In a page it stays up to date |
| `var` | متغير | A name for a value that changes |
| `if` | إذا | Only when it is true |
| `else` | وإلا | Otherwise |
| `for` | لكل | Once for each item |
| `while` | طالما | As long as it is true |
| `match` | طابق | Chooses by shape. Every case must be covered |
| `return` | أرجع | Gives back a value |
| `fail` | افشل | Stops, undoes the changes and tells the person |
| `try` | حاول | Turns a failure into none, or catches it |
| `catch` | التقط | What to do after a failure |
| `print` | اطبع | Writes to the console |
| `notice` | نبه | A short message on the page |
| `go` | اذهب | Moves to another page |
| `add` | أضف | Adds a row to a store |
| `delete` | احذف | Removes a row, or many |
| `stop` | توقف | Leaves the loop |
| `skip` | تخط | Goes to the next item. In a query, leaves out the first rows |
| `pause` | قف_هنا | Stops here when a debugger is open |
| `together` | معا | Runs its lines at the same time |
| `background` | بالخلفية | Starts without waiting |
| `expect` | توقع | Must be true |
| `fails` | يفشل | Must fail, with these words |
| `as` | بصفة | Runs as this person. Only in tests |
| `visit` | افتح | Opens a page in a test |
| `on` | عند | When something happens |
| `where` | حيث | Only the rows that match |
| `by` | حسب | In this order |
| `desc` | تنازلي | Largest first |
| `limit` | حد | At most this many |
| `needs` | يتطلب | Who may open it |
| `bare` | بدون_إطار | Without the layout |
| `missing` | غير_موجود | Shows the not found page |
| `unique` | فريد | No two rows share it |
| `index` | مفهرس | Makes looking it up fast |
| `read` | اقرأ | Who may see rows |
| `create` | أنشئ | Who may add rows |
| `change` | غير | Who may change rows |
| `everyone` | الجميع | Anybody, signed in or not |
| `nobody` | لا_أحد | Not even the owner |
| `when` | متى | Only if this is true |
| `login` | دخول | The field people sign in with |
| `languages` | لغات | The languages of the site, the first is the default |
| `currency` | عملة | For example SAR or USD |
| `film` | فيلم | A video made of scenes. hariri film export writes the file |
| `fps` | فريمات | Pictures in each second |
| `loudness` | جهارة | Sets how loud the whole film is, in LUFS: loudness -14 |
| `language` | لغة | The language the film is shown in |
| `clock` | ساعة | Seconds since the scene began |
| `me` | أنا | The person signed in, or none |
| `now` | الآن | This moment |
| `today` | اليوم | The start of today |
| `it` | هو | The row or item being looked at |
| `lang` | اللغة | The language on screen. Set it to change language |
| `dark` | داكن | Whether dark mode is on. Set it to change |
| `route` | العنوان_الحالي | The address of the page |
| `yes` | نعم | True |
| `no` | لا | False |
| `none` | فارغ | Nothing |
| `and` | و | Both |
| `or` | أو | Either |
| `not` | ليس | The opposite |
| `mod` | باقي_القسمة | What is left after dividing |
| `in` | في | Is it inside |

## Elements

| Word | In Arabic | Meaning |
|---|---|---|
| `scene` | مشهد | One shot of a film, and how long it stays: scene 3s |
| `over` | فوق_المشاهد | Stays on top of every scene, from the start of the film to its end |
| `footage` | لقطة | A video you filmed, inside a scene. Its colours are never touched: footage "talk.mp4" from 1s to 4s |
| `captions` | كابشن | The words of the footage as they are said, this many at a time |
| `voice` | تعليق_صوتي | A voice recording under the scenes |
| `sound` | مؤثر_صوتي | A short sound effect: sound "tick.wav" at 500ms |
| `column` | عمود | Children under each other, with even space |
| `row` | صف | Children side by side. They wrap when there is no room |
| `grid` | شبكة | Children in columns. Use min 16rem to fit as many as there is room for |
| `stack` | طبقات | Children on top of each other |
| `center` | وسط | Children in the middle |
| `box` | صندوق | A plain box |
| `card` | بطاقة | A box with a background, a border and padding |
| `spacer` | فراغ | Takes the free room between its neighbours |
| `header` | رأس | Top of the page |
| `footer` | تذييل | Bottom of the page |
| `main` | محتوى | The main content |
| `nav` | تنقل | A group of links |
| `section` | قسم | A band of the page |
| `aside` | جانب | Side content |
| `article` | مقال | One complete piece, such as a post |
| `h1` | عنوان | The title of the page |
| `h2` | عنوان٢ | A section heading |
| `h3` | عنوان٣ | A smaller heading |
| `h4` | عنوان٤ | The smallest heading |
| `text` | نص | A paragraph |
| `span` | امتداد | A few words inside a line |
| `small` | نص_صغير | Fine print |
| `strong` | مهم | Important words |
| `em` | تشديد | Stressed words |
| `quote` | اقتباس | A quotation |
| `code` | كود | A bit of code |
| `pre` | نص_خام | Text that keeps its spaces and lines |
| `badge` | شارة | A small label |
| `link` | رابط | Goes to another page: link "About" to /about |
| `button` | زر | Does something: button "Save" -> save() |
| `divider` | فاصل | A thin line |
| `image` | صورة | A picture. Needs alt, or decorative |
| `video` | فيديو | A video |
| `audio` | صوت | A sound |
| `icon` | أيقونة | A drawn symbol by name |
| `list` | قائمة | A list |
| `item` | عنصر | A line of a list |
| `table` | جدول | A table |
| `tr` | سطر | A table row |
| `th` | رأس_عمود | A column heading |
| `td` | خلية | A table cell |
| `form` | نموذج | Fields that are sent together. Add on submit |
| `field` | حقل | A text box tied to a variable or a field: field name "Name" |
| `area` | مساحة | A box for long text |
| `check` | خانة | A check box |
| `toggle` | تبديل | An on and off switch |
| `choice` | خيار | A drop-down list |
| `slider` | منزلق | A number on a track. Add within 0..10 |
| `pick` | انتقاء | One of several, all visible, or a file |
| `dialog` | نافذة | A window over the page: dialog open "Title" |
| `fold` | طية | Content that opens and closes |
| `progress` | تقدم | A bar that fills |
| `markdown` | ماركداون | Formatted text from Markdown. HTML inside it is shown, not run |
| `native` | أصلي | Places a DOM node made by a JavaScript library |
| `svg` | رسمة | A drawing |
| `g` | مجموعة | A group in a drawing |
| `path` | مسار | A line of any shape |
| `circle` | دائرة | A circle |
| `rect` | مستطيل | A rectangle |
| `line` | خط | A straight line |
| `polyline` | خط_منكسر | Joined straight lines |
| `label` | تسمية | Words in a drawing |
| `title` | عنوان_الصفحة | The name of the page in the tab and in search results |
| `description` | وصف_الصفحة | The summary shown in search results |
| `figure` | رسم_توضيحي | A picture or a drawing together with its caption |
| `menu` | قائمة_منبثقة | A button that opens a list of links and buttons: menu "More" |
| `fields` | حقول | A group of form fields with a name: fields "Address" |
| `caption` | تعليق | The words under a figure, or the name of a table |
| `kbd` | زر_لوحة | A key on the keyboard: kbd "Ctrl" |
| `marked` | مظلل | Words with a highlight behind them |
| `sub` | منخفض | Small and lower, as the 2 in H2O |
| `sup` | مرتفع | Small and higher, as in a square metre |
| `datetime` | تاريخ | A moment that programs can read too: datetime post.at |
| `address` | عنوان_تواصل | How to reach whoever the page is about |
| `embed` | تضمين | A page from another site, in a fenced frame: embed "https://…" spoken "A map" |
| `canvas` | لوحة | A surface you draw on with code. Its size is in its own units: canvas 800 400 |
| `numbered` | قائمة_مرقمة | A list with numbers |
| `terms` | مصطلحات | A list of terms and what they mean |
| `term` | مصطلح | A word being explained, inside terms |
| `detail` | شرح | What the term means, inside terms |
| `thead` | رأس_الجدول | The top rows of a table, with its headings |
| `tfoot` | ذيل_الجدول | The last rows of a table, such as a total |
| `meter` | مقياس | A measured amount in a range: meter 0.6 within 0..1 |
| `polygon` | مضلع | A closed shape from points |
| `ellipse` | بيضاوي | An oval |

## Style

| Word | In Arabic | Meaning |
|---|---|---|
| `bright` | إضاءة | Brighter or darker: bright 1.2. Several colour changes work in the order they are written |
| `contrast` | تباين | More or less difference between light and dark: contrast 1.2 |
| `saturate` | تشبع | Stronger or weaker colours: saturate .8 |
| `gray` | رمادي | Without colour, from 0 to 1 |
| `invert` | معكوس | Turned into its negative, from 0 to 1 |
| `hue` | درجة_اللون | All colours moved around the wheel, in degrees |
| `tint` | صبغة | In a film: dark parts take the first colour and light parts the second. A third number is how much, from 0 to 1. tint #080001 #ff1a1a .5 |
| `curve` | منحنى | In a film: the light of the picture through these points, from dark to light. curve 0 .2 .55 .85 1 |
| `blend` | امزج | How it mixes with what is behind it: blend add, screen, multiply |
| `backdrop` | خلفه | Changes only what is seen through this box: backdrop blur 12px, backdrop invert |
| `feather` | تنعيم_الأطراف | Soft edges, this wide from the sides and then from the top and bottom: feather 0px 110px |
| `crop` | اقتطع | Cuts from the top, right, bottom and left without moving anything: crop 0 50% 0 0 |
| `turn` | لف_بعمق | Turned in depth, up and down then left and right, in degrees: turn 0 30 |
| `skew` | ميلان | Slanted, in degrees |
| `pattern` | نقش | Fills the box with dots, lines, holes or a grid: pattern dots 8px 2px black |
| `vignette` | تعتيم_الأطراف | Darker towards the edges, from 0 to 1 |
| `fit` | يسعه | In a film: letters get smaller until the line is no wider than this. fit 860px |
| `via` | عبر | How the scene comes in: via push 7f, via blinds 7f, via blocks 6f |
| `says` | يقول | The scene lasts as long as the voice says these words: scene says "one small key" |
| `early` | قبلها | How long before its first word the scene starts. Two frames if not written |
| `duck` | اخفض | Lower while the voice speaks: duck -7db |
| `play` | شغل | Runs a motion once, for this long: play push 2s |
| `until` | حتى | Leaves at this moment of the scene |
| `place` | موضع | Exactly here: from the left, then from the top. place 60px 120px |
| `dissolve` | تداخل | The scene before fades into this one for this long |
| `zoom` | تقريب | Closer to the footage: zoom 1.2, or zoom 1 1.2 to move in |
| `aim` | توجيه | The part of the footage that stays in view, 0 to 1 across and down. The middle is aim 0.5 0.5 |
| `speed` | سرعة | Faster or slower: speed 1.5 |
| `volume` | مستوى_الصوت | How loud, 1 is as recorded |
| `mute` | صامت | Without its sound |
| `words` | كلمات | The times of the spoken words, from Whisper or by hand |
| `at` | لحظة | When it is heard, counted from the start of the scene |
| `mark` | تمييز | The colour of the word being said |
| `gap` | فجوة | Space between children |
| `pad` | حشوة | Space inside. pad 4, pad x 4, pad 2 4 |
| `margin` | هامش | Space outside |
| `width` | عرض | Width. 20rem..60rem follows the screen |
| `height` | ارتفاع | Height |
| `tall` | بطول_الشاشة | At least as tall as the screen |
| `size` | مقاس | Text size. 1.5rem..3rem follows the screen |
| `weight` | سماكة | Thickness of the letters, 100 to 900 |
| `bold` | عريض | Thick letters |
| `italic` | مائل | Slanted letters |
| `mono` | خط_الكود | Letters of equal width |
| `display` | خط_العناوين | The heading font of the theme |
| `upper` | أحرف_كبيرة | Capital letters |
| `strike` | مشطوب | A line through the text |
| `underline` | مسطر | A line under the text |
| `plain` | سادة | No underline and no link colour |
| `nowrap` | سطر_واحد | One line, cut with dots |
| `prewrap` | بأسطره | Keeps line ends |
| `balance` | متوازن | Lines of similar length |
| `track` | تباعد | Space between letters |
| `lead` | تباعد_الأسطر | Space between lines |
| `align` | محاذاة | start, center, end or justify |
| `asis` | كما_هو | Keeps every space and line end, and never wraps |
| `color` | لون | Text colour |
| `bg` | خلفية | Background colour |
| `border` | برواز | A border around |
| `edge` | حافة | A border on one side |
| `radius` | تدوير | Round corners |
| `round` | دائري | Fully round |
| `shadow` | ظل | A shadow, 1 to 3 |
| `opacity` | شفافية | From 0, invisible, to 1 |
| `blurred` | مغبش | Out of focus |
| `middle` | بالنص | Children in the middle of the cross direction |
| `centered` | متوسط | Children in the middle both ways |
| `items` | العناصر | How children line up across |
| `between` | بين | Free room between children |
| `push` | دفع | Children at start, center or end |
| `self` | نفسه | How this one lines up |
| `hcenter` | وسط_أفقي | This box in the middle of its line |
| `tight` | متراص | Never wraps |
| `grow` | ينمو | Takes the free room |
| `fixed` | ثابت_الحجم | Never shrinks |
| `min` | أدنى | Smallest column width. The grid fits as many as it can |
| `columns` | أعمدة | How many columns, or their shares: columns 2 1 |
| `span` | امتداد | Covers several columns |
| `ratio` | نسبة | Width divided by height |
| `cover` | يغطي | Fills the box and cuts the rest |
| `contain` | يحتوي | Fits in the box |
| `sticky` | ملتصق | Stays at the top while scrolling |
| `pin` | مثبت | Fixed to an edge of a relative parent |
| `relative` | نسبي | The parent that pin measures from |
| `layer` | طبقة | Which one is on top |
| `scroll` | تمرير | Scrolls when it is too long |
| `clip` | قص | Hides what sticks out |
| `hide` | مخفي | Not shown. phone(hide) |
| `rotate` | لف | Turn, in degrees |
| `scale` | تكبير | Bigger or smaller |
| `shift` | إزاحة | Moved from its place |
| `lift` | ارفع | Slightly up. hover(lift) |
| `smooth` | ناعم | Changes of style take time |
| `enter` | يظهر | Motion when it appears |
| `reveal` | يكشف | Motion when it scrolls into view |
| `loop` | باستمرار | Motion that never stops |
| `exit` | يختفي | Motion before it leaves |
| `after` | بعد | Waits before the motion |
| `ease` | تسارع | spring, soft, linear or sharp |
| `stagger` | تتابع | Children start one after the other |
| `move` | ينتقل | Rows glide to their new place |
| `follow` | يتبع | Stays at the end when lines are added, as in a chat |
| `primary` | رئيسي | The main button |
| `quiet` | هادئ | A button without a background |
| `danger` | خطر | A button that destroys |
| `big` | كبير | Larger |
| `little` | صغير | Smaller |
| `muted` | خافت | A softer colour |
| `to` | إلى | Where a link goes |
| `alt` | وصف | What the picture shows, for people who cannot see it |
| `hint` | تلميح | Help under a field |
| `placeholder` | مثال | An example inside a field |
| `id` | معرف | A name to scroll to |
| `name` | اسم | A name for password managers |
| `spoken` | منطوق | What screen readers say |
| `disabled` | معطل | Cannot be used: disabled if not ok |
| `required` | مطلوب | Must be filled |
| `autofocus` | جاهز | Ready to type in |
| `newtab` | تبويب_جديد | Opens in a new tab |
| `rows` | أسطر | Lines of a long text box |
| `from` | من | The options to choose from |
| `within` | ضمن | Smallest and largest value |
| `hidelabel` | تسمية_مخفية | The label is only for screen readers |
| `controls` | أزرار | Shows the play buttons |
| `autoplay` | تلقائي | Starts by itself, without sound |
| `poster` | غلاف | The picture before the video starts |
| `download` | تنزيل | Saves the file with this name |
| `accept` | يقبل | Which files: image, video, audio or any |
| `live` | معلن | Screen readers announce its changes |
| `ltr` | يسار_يمين | Left to right, whatever the language of the page. For code and phone numbers |
| `rtl` | يمين_يسار | Right to left, whatever the language of the page |
| `decorative` | زينة | A picture that says nothing |
| `eager` | فورا | Loaded at once |
| `mask` | قناع | Shows the element only where this paint is solid: mask linear(down, black, clear) |
| `textshadow` | ظل_الكلام | A shadow behind the letters: across, down, blur, colour |
| `outline` | إطار_خارجي | A line around the element that takes no room |
| `inputcolor` | لون_الحقول | The colour of checks, sliders and progress bars |
| `caret` | لون_المؤشر | The colour of the typing cursor |
| `cut` | قص_بشكل | Cuts the element to a shape: cut circle, or points in percent: cut "0 0, 100 0, 50 100" |
| `order` | ترتيب | Its place among its neighbours |
| `heights` | ارتفاعات | The heights of the rows of a grid, as columns does for widths |
| `cell` | موقع_الخلية | The column, and row, where it starts in a grid |
| `zones` | مناطق | A grid drawn with names, one text for each row: zones "side main" "side foot" |
| `zone` | منطقة | The named place it takes in the grid |
| `subgrid` | صفوف_الأب | Shares the rows of the grid around it, so parts of neighbours line up |
| `isolate` | معزول | Its layers never mix with what is outside it |
| `snap` | يلقط | Scrolling stops at each child: snap x |
| `bars` | أشرطة_التمرير | How scroll bars look: none, thin or usual |
| `cursor` | مؤشر | The shape of the pointer over it: hand, grab, across, cross… |
| `through` | يمر_الضغط | Clicks pass through it to what is behind |
| `noselect` | بدون_تحديد | Its words cannot be selected |
| `resizable` | يتغير_حجمه | The visitor can drag its corner to resize it |
| `lines` | أقصى_أسطر | At most this many lines, then an ellipsis |
| `pretty` | أنيق | Breaks lines so no word is left alone at the end |
| `tabular` | أرقام_متساوية | Digits of one width, so columns of numbers line up |
| `vertical` | كتابة_عمودية | Words run from top to bottom |
| `textcolumns` | أعمدة_الكلام | Splits long words into columns, as a newspaper does |
| `unbroken` | لا_ينقسم | Stays in one piece across columns and printed pages |
| `textstroke` | حدود_الكلام | A line around the letters |
| `family` | عائلة_الخط | One of the fonts of the theme, by name |
| `features` | ميزات_الخط | OpenType features of the font: features "ss01 tnum" |
| `axis` | محور_الخط | One axis of a variable font: axis "wdth" 90 |
| `say` | يكتب | Words drawn by a layer: front(say "New") |
| `deep` | منظور | Gives the children depth, seen from this far: deep 900px |
| `solid` | مجسم | Its children keep their own depth, so they can pass in front of and behind each other |
| `oneside` | وجه_واحد | Hidden when it is turned away |
| `depth` | عمق | How far it comes toward you |
| `group` | الأب | Its children can ask about its state: group, then group(hover(…)) inside |
| `room` | المكان | Its children can ask how wide it is: room, then room(30rem, …) inside |
| `story` | قصة | Its children can follow the scroll through it: story, then scrub rise story 0% 50% inside |
| `scrub` | مع_التمرير | A motion that follows the scroll itself: scrub rise enter, or cross, leave, page, story, then the part of the way |
| `bywords` | كلمة_كلمة | The motion takes the words one after the other |
| `shared` | مشترك | The same name on two pages: the element travels from one to the other |
| `tip` | تلميحة | A few words that show on hover and on focus |
| `across` | عرضا | Takes this many columns of a table |
| `down` | للأسفل | Takes this many rows of a table |
| `suggest` | يقترح | Suggestions while typing: suggest ["Riyadh", "Jeddah"] |
| `dateonly` | تاريخ_فقط | Asks for a day without an hour |
| `viewbox` |  | The space of a drawing: x, y, width, height |
| `d` |  | The path itself, as in SVG |
| `points` |  | The points of the shape: "0,0 10,5 20,0" |
| `x` | أفقي | How far across |
| `y` | عمودي | How far down |
| `w` |  | Width in a drawing |
| `h` |  | Height in a drawing |
| `cx` |  | The middle, across |
| `cy` |  | The middle, down |
| `r` |  | The radius |
| `rx` |  | The radius across |
| `ry` |  | The radius down |
| `x1` |  | Where a line starts, across |
| `y1` |  | Where a line starts, down |
| `x2` |  | Where a line ends, across |
| `y2` |  | Where a line ends, down |
| `fill` |  | The colour inside a shape |
| `stroke` |  | The colour of a line |
| `thick` |  | The width of a line |
| `caps` |  | Round ends and corners |
| `dash` |  | A broken line: dash "4 2" |
| `anchor` |  | Which part of a label sits at x: start, middle or end |

## Style for a state

| Word | In Arabic | Meaning |
|---|---|---|
| `hover` | مرور | Style while the pointer is over it |
| `press` | ضغط | Style while it is pressed |
| `focus` | تركيز | Style while it has the keyboard |
| `phone` | جوال | Style on narrow screens |
| `wide` | شاشة_عريضة | Style on wide screens |
| `dark` | داكن | Style in dark mode |
| `checked` | مختار | Style while it is chosen |
| `disabled` | معطل | Style while it is disabled |
| `invalid` | غير_صالح | Style after a wrong value was typed |
| `open` | مفتوح | Style while it is open |
| `current` | الحالي | Style of the link to the page you are on |
| `empty` | خال | Style while there is nothing in it |
| `first` | الأول | Style of the first among its neighbours |
| `last` | الأخير | Style of the last among its neighbours |
| `odd` | فردي | Style of the first, third, fifth… |
| `even` | زوجي | Style of the second, fourth, sixth… |
| `not` | ليس | The opposite of a state: not(last(edge bottom)) |
| `group` | الأب | The state of the element marked group around it: group(hover(color brand)) |
| `above` | أعرض_من | Style on screens wider than this: above(900px, columns 3) |
| `below` | أضيق_من | Style on screens narrower than this |
| `room` | المكان | Style when the element marked room is at least this wide |
| `landscape` | وضع_عرضي | Style while the screen is wider than it is tall |
| `touch` | لمس | Style on screens used by finger |
| `print` | اطبع | Style on paper |
| `still` | بلا_حركة | Style for visitors who ask for less motion, and for browsers that cannot tie motion to the scroll |
| `rtl` | يمين_يسار | Style where words run right to left |
| `ltr` | يسار_يمين | Style where words run left to right |
| `behind` | وراء | A layer behind the content: behind(bg brand opacity 0.2) |
| `front` | أمام | A layer over the content: front(say "New") |
| `letter` | أول_حرف | Style of the first letter |
| `marker` | علامة_البند | Style of the dot or number of a list item |
| `placeholder` | مثال | Style of the example inside a field |
| `selection` | التحديد | Style of words while they are selected |
| `backdrop` | خلفه | What covers the page behind an open dialog |

## Types

| Word | In Arabic | Meaning |
|---|---|---|
| `text` | نص | Text |
| `int` | عدد | A whole number |
| `num` | رقم | A number |
| `money` | مال | An exact amount of money |
| `flag` | علامة | yes or no |
| `time` | وقت | A moment |
| `duration` | مدة | A length of time |
| `email` | بريد | An email address, checked |
| `url` | عنوان_ويب | A web address, checked |
| `password` | كلمة_سر | A password. Stored as a hash and never shown |
| `image` | صورة | An uploaded picture |
| `video` | فيديو | An uploaded video |
| `file` | ملف | An uploaded file |
| `color` | لون | A colour |
| `json` | بيانات_حرة | Data of unknown shape |
| `list` | قائمة | Many of one type: list text |
| `map` | قاموس | Values found by a text key |

## Events

| Word | In Arabic | Meaning |
|---|---|---|
| `click` | ضغطة | It was clicked |
| `submit` | إرسال | The form was sent |
| `input` | كتابة | Something was typed |
| `change` | غير | The value changed |
| `enter` | يظهر | The Enter key |
| `key` | مفتاح | A key: on key "ctrl+k" |
| `hover` | مرور | The pointer came over it |
| `leave` | خروج | The pointer left |
| `focus` | تركيز | It got the keyboard |
| `blur` | ضباب | It lost the keyboard |
| `start` | بداية | It appeared in the browser |
| `stop` | توقف | It is about to go away |
| `drop` | هبوط | A file was dropped on it |
| `move` | ينتقل | The pointer moved over it: on move p -> x = p.along |
| `grab` | إمساك | It was pressed, by mouse or finger |
| `drag` | سحب | It is being dragged, also outside its edges: on drag d -> x = d.dx |
| `release` | إفلات | It was let go after a grab |
| `doubleclick` | ضغطتان | It was clicked twice |
| `rightclick` | ضغطة_يمين | The other mouse button, or a long press |
| `wheel` | عجلة | The wheel turned over it: on wheel w -> size -= w.dy |
| `scroll` | تمرير | It was scrolled: on scroll s -> part = s.down |
| `seen` | ظهر | It came into view |
| `unseen` | غاب | It left the view |
| `resize` | تغير_المقاس | Its size changed: on resize s -> wide = s.width |
| `draw` | رسم | Draws a canvas, and again whenever a value it reads changes: on draw pen -> … |
| `finished` | انتهى | The video or sound reached its end |

## Motions

| Word | In Arabic | Meaning |
|---|---|---|
| `fade` | تلاش | fades |
| `rise` | صعود | comes up |
| `drop` | هبوط | comes down |
| `slide` | انزلاق | comes from the side |
| `pop` | بروز | grows into place |
| `blur` | ضباب | comes into focus |
| `flip` | انقلاب | turns over |
| `draw` | رسم | draws a line |
| `float` | طفو | floats up and down |
| `pulse` | نبض | beats |
| `spin` | دوران | turns around |
| `sway` | تمايل | tilts |
| `marquee` | شريط | runs along |
| `blink` | وميض | blinks |
| `grow` | ينمو | grows from the start |

## Library

`a` and `b` stand for any type. `=` after a type marks something you may leave out.

### Text

| Name | Meaning |
|---|---|
| `length int` | How many letters |
| `upper text` | All capitals |
| `lower text` | All small letters |
| `trim text` | Without spaces at the ends |
| `empty flag` | Whether there is nothing in it |
| `has(text) flag` | Whether it contains this |
| `starts(text) flag` | Whether it begins with this |
| `ends(text) flag` | Whether it ends with this |
| `split(text) list text` | Cut at every place this appears |
| `replace(text, text) text` | Every one of the first becomes the second |
| `slice(int, int=) text` | The part from here to there |
| `lines list text` | A list of its lines |
| `words list text` | A list of its words |
| `repeat(int) text` | The same text this many times |
| `pad(int, text=) text` | Filled at the start to this length |
| `number num?` | The number written in it, or none |
| `int int?` | The whole number written in it, or none |
| `reverse text` | From the end to the start |
| `capital text` | First letter large |
| `slug text` | Safe for an address: "My page" becomes my-page |
| `index(text) int` | Where it is, or -1 |

### Numbers

| Name | Meaning |
|---|---|
| `round(int=) num` | To the nearest whole number, or this many decimals |
| `floor int` | Down to a whole number |
| `ceil int` | Up to a whole number |
| `abs num` | Without the minus sign |
| `clamp(num, num) num` | Kept between these two |
| `format text` | As people read it, in the visitor's language |
| `text text` | As plain text |
| `percent text` | As a share of a hundred: 0.25 becomes 25% |
| `sqrt num` | Square root |
| `power(num) num` | Raised to this power |

### Whole numbers

| Name | Meaning |
|---|---|
| `round(int=) num` | To the nearest whole number, or this many decimals |
| `floor int` | Down to a whole number |
| `ceil int` | Up to a whole number |
| `abs int` | Without the minus sign |
| `clamp(int, int) int` | Kept between these two |
| `format text` | As people read it, in the visitor's language |
| `text text` | As plain text |
| `percent text` | As a share of a hundred |
| `pad(int) text` | With zeros in front, up to this many digits |
| `sqrt num` | Square root |
| `power(num) num` | Raised to this power |
| `odd flag` | Whether it is odd |
| `even flag` | Whether it is even |

### Money

| Name | Meaning |
|---|---|
| `format text` | As people read it, in the visitor's language |
| `num num` | The amount as a plain number |
| `abs money` | Without the minus sign |

### Time

| Name | Meaning |
|---|---|
| `ago text` | How long since, in words |
| `date text` | The day, in the visitor's language |
| `clock text` | The time of day |
| `year int` | The year |
| `month int` | 1 to 12 |
| `day int` | 1 to 31 |
| `weekday int` | 0 is Sunday |
| `hour int` | 0 to 23 |
| `minute int` | 0 to 59 |
| `iso text` | The form other programs read |
| `startofday time` | Midnight of that day |
| `monthname text` | The name of the month |

### Durations

| Name | Meaning |
|---|---|
| `seconds num` | In seconds |
| `minutes num` | In minutes |
| `hours num` | In hours |
| `days num` | In days |
| `text text` | As plain text |

### Lists

| Name | Meaning |
|---|---|
| `count int` | How many |
| `empty flag` | Whether there is nothing in it |
| `first a?` | The first one, or none |
| `last a?` | The last one, or none |
| `map(fn(a) b) list b` | Each one turned into something else |
| `keep(fn(a) flag) list a` | Only those that pass |
| `drop(fn(a) flag) list a` | Without those that pass |
| `find(fn(a) flag) a?` | The first that passes, or none |
| `any(fn(a) flag) flag` | Whether at least one passes |
| `all(fn(a) flag) flag` | Whether every one passes |
| `sum(fn(a) b=) b` | Added together |
| `avg(fn(a) b=) num` | The average |
| `min(fn(a) b=) b?` | The smallest, or none |
| `max(fn(a) b=) b?` | The largest, or none |
| `sort(fn(a) b=) list a` | Smallest first |
| `sortdesc(fn(a) b=) list a` | Largest first |
| `join(text) text` | One text with this between them |
| `has(a) flag` | Whether it contains this |
| `index(a) int` | Where it is, or -1 |
| `take(int) list a` | The first few |
| `skip(int) list a` | Without the first few |
| `reverse list a` | From the end to the start |
| `unique list a` | Without repeats |
| `group(fn(a) b) list {key b, items list a}` | Put together by a shared value |
| `plus(a) list a` | A new list with this at the end |
| `at(int) a?` | The one at this place, or none. Counting starts at 0 |
| `chunks(int) list list a` | Cut into lists of this size |
| `reduce(b, fn(b, a) b) b` | Folded into one value |
| `add(a)` | Puts it at the end |
| `remove(a)` | Takes it out |
| `removeat(int)` | Takes out the one at this place |
| `clear` | Takes everything out |
| `insert(int, a)` | Puts it at this place |
| `toggle(a)` | Takes it out if it is there, adds it if not |

### Maps

| Name | Meaning |
|---|---|
| `get(text) a?` | What is under this name, or none |
| `has(text) flag` | Whether it contains this |
| `keys list text` | All the names |
| `values list a` | All the values |
| `count int` | How many |
| `set(text, a)` | Puts a value under this name |
| `remove(text)` | Takes it out |
| `clear` | Takes everything out |

### Kinds

| Name | Meaning |
|---|---|
| `label text` | The words people see |
| `name text` | The word in the code |

### JSON

| Name | Meaning |
|---|---|
| `get(text) json?` | What is under this name, or none |
| `text text?` | If it is text |
| `num num?` | If it is a number |
| `list list json` | Its items, or an empty list |

### Files

| Name | Meaning |
|---|---|
| `url text` | Its address |
| `name text` | The name of the file |
| `size int` | In bytes |
| `type text` | Such as application/pdf |

### The pen of a canvas

| Name | Meaning |
|---|---|
| `width num` | The width of the canvas in its own units |
| `height num` | The height of the canvas in its own units |
| `rect(num, num, num, num, color, num=)` | A filled rectangle: x, y, width, height, colour, corner |
| `circle(num, num, num, color)` | A filled circle: x, y, radius, colour |
| `ring(num, num, num, color, num=)` | A circle drawn as a line: x, y, radius, colour, thickness |
| `line(num, num, num, num, color, num=)` | A line between two points: x1, y1, x2, y2, colour, thickness |
| `text(num, num, text, color, num=)` | Words that start at a point: x, y, words, colour, size |
| `centered(num, num, text, color, num=)` | Words around a point: x, y, words, colour, size |
| `path(list list num, color, num=)` | A line through many points: [[0, 0], [10, 5]], colour, thickness |
| `area(list list num, color)` | A filled shape from many points |
| `image(text, num, num, num, num)` | A picture: address, x, y, width, height |

### Functions

| Name | Meaning |
|---|---|
| `uid() text` | A new code nobody has |
| `include(text) text` | The content of a text file, read while compiling |
| `here(text) text` | The address of this page in another language |
| `random(int, int) int` | A whole number between these two |
| `noise(num, num=) num` |  |
| `said(text=) list {text text, at duration, until duration}` |  |
| `moment(text) duration` |  |
| `ending(duration=) duration` |  |
| `min(a, a) a` | The smaller of two |
| `max(a, a) a` | The larger of two |
| `percent(num) size` | A size in percent |
| `rem(num) size` | A size in rem |
| `px(num) size` | A size in pixels |
| `mix(color, color, num) color` | Two colours mixed |
| `fade(color, num) color` | The colour, partly see-through |
| `json(a) text` | Any value as JSON text |
| `parse(text) json?` | JSON text read back, or none |
| `money(num) money` | An amount in the currency of the app |
| `map() map a` | An empty map |
| `rgb(int, int, int) color` | A colour from red, green and blue |
| `wait(duration)` | Continues after this long |
| `hash(secret text) text` | A fingerprint that cannot be turned back |
| `sign(text, secret text) text` | A signature made with a secret |
| `same(secret text, secret text) flag` | Compares two secrets in constant time |
| `copy(text)` | Puts text on the clipboard |
| `download(text, text)` | Saves a file: name, then content |
| `scrollto(text)` | Moves the page to the element with this id |
| `focus(text)` | Puts the cursor in the element with this id |
| `confirm(text) flag` | Asks yes or no |
| `reload()` | Opens the page again |
| `sin(num) num` | The sine of an angle in degrees |
| `cos(num) num` | The cosine of an angle in degrees |
| `atan(num, num) num` | The angle in degrees toward a point: atan(y, x) |
| `lerp(num, num, num) num` | A number between two others: lerp(0, 10, 0.25) is 2.5 |
| `tween(num, duration=) num` | A number that glides to its new value. In a page, after let: let shown = tween(total, 300ms) |
| `playback(text, flag)` | Plays the video or sound with this id, or pauses it: playback("clip", yes) |
| `seek(text, duration)` | Jumps to a moment of the video or sound with this id: seek("clip", 12s) |
| `fullscreen(text)` | Fills the screen with the element with this id |
| `share(text, text)` | Opens the share sheet of the device, or copies the link |
| `login(text, text)` | Signs somebody in |
| `logout()` | Signs out |
| `time(int, int, int) time` | A moment from year, month and day |

### Other servers

| Name | Meaning |
|---|---|
| `http.get(text, {headers map secret text}=) {status int, ok flag, text text, json json}` | Asks another server for something |
| `http.post(text, secret json, {headers map secret text}=) {status int, ok flag, text text, json json}` | Sends something to another server |

## Commands

| Command | What it does |
|---|---|
| `hariri new <name>` | A new project. `--from 05-shop` starts from a finished example |
| `hariri dev [path]` | Runs it and refreshes the page on every save. `--port 3000`, `--host 0.0.0.0` |
| `hariri check [path]` | Finds problems without running. `--json` for other programs |
| `hariri test [path]` | Runs the tests. `--only text` for tests with this in their name |
| `hariri build [path]` | The final version in `dist`. `--out folder` for another folder, `--static` for plain files, `--url https://me.github.io/my-site` when they open in a folder, `--maps` with source maps |
| `hariri run [path]` | Runs the final version |
| `hariri format [paths]` | Tidies files. `--check` only looks, `--ar` and `--en` change the keywords |
| `hariri add <package>` | Adds a package from `file:`, `https:`, `github:owner/name`, `git+https:` or `npm:` |
| `hariri remove <name>` | Removes it |
| `hariri install` | Installs what `hariri.json` lists. `--frozen` refuses anything that differs from `hariri.lock` |
| `hariri pack` | Packs your project as a package to share |
| `hariri show [path]` | The server code the compiler made. `--js` for the browser, `--ast` for the tree, `--tokens` for the tokens |
| `hariri film` | The films in the project |
| `hariri film play [name]` | Opens a preview that follows every save. `--port 3100` |
| `hariri film check [name]` | Finds problems. `--text` draws every frame and checks the words on screen |
| `hariri film sheet [name]` | One page of pictures. `--count 24` |
| `hariri film frame [name] <time ...>` | Pictures of these moments: `1.5s`, `400ms` or `45f` |
| `hariri film export [name]` | The video file. `--out file.mp4`, `--theme name`, `--set input=value`, `--with values.json`, `--quality 17` (0 is best, 40 is smallest) |
| `hariri read <clip> [folder]` | Measures a finished clip and writes it as a film. `--lang ar` writes the notes in Arabic |
| `hariri compare <clip> <clip>` | How close the second clip is to the first |
| `hariri guide [topic]` | The language on one page, for you or for an AI assistant. Topics: `language`, `design`, `from-html`, `words`, `films`, `recipes`, `errors` |
| `hariri lsp` | The language server for editors |
| `hariri version` | The version |

`--lang ar` shows errors and warnings in Arabic, or set `HARIRI_LANG=ar` in the environment. What the commands say about their own work, such as "No errors in 3 files", stays in English. `--help` after any command shows the list and does nothing else.

## The file hariri.json

Optional. These are all its keys:

| Key | What it does |
|---|---|
| `name` and `version` | The project's name and number, needed by packages |
| `entry` | The first file. Without it, `main.hariri` |
| `packages` | The packages. `hariri add` fills it in |
| `include` | Folders outside the project that `include` may read from: `["../shared"]` |
| `headers` | More HTTP headers for an address, or for everything that starts the same: `{"/embed": {"cache-control": "no-store"}, "/*": {"x-team": "blue"}}` |
| `csp` | Sources to allow on top of the strict policy: `{"script-src": ["https://js.stripe.com"]}` |
| `limits` | Requests a minute from each address: `{"read": 6000, "change": 600, "api": 1200, "upload": 60}`. These are the values without it. `false` turns one of them off, and `"limits": false` turns all of them off |
| `timezone` | The zone of `today`, `now.hour`, dates and `every` on the server: `"Asia/Riyadh"`. Without it, the zone of the computer it runs on. The variable `TZ` wins over it. In the browser, times are shown in the visitor's own zone |
| `film` | The rules for films, such as `{"safeArea": [60, 220, 140, 420], "readFrames": 8}`. All of them are on the [films page](films.md) |

## Environment variables

| Variable | What it does | When you leave it out |
|---|---|---|
| `PORT` | The port | 3000 |
| `HOST` | The address it listens on | 127.0.0.1 |
| `HARIRI_DATA` | The folder for the database and files | `data` next to dist |
| `TRUST_PROXY` | `1` when another server is in front | off |
| `HARIRI_BROWSER` | The program file of the browser that draws films | Chrome, then Edge |
| `HARIRI_LANG` | The language of the compiler's messages | en |
