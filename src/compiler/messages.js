// كل رسالة: الرمز | English | fix | العربي | الحل
const RAW = `
L001|Tab used for indentation|Use two spaces per level. \`hariri format\` fixes this for you.|استخدمت Tab في بداية السطر|استخدم مسافتين لكل مستوى. الأمر \`hariri format\` يصلحها لك.
L002|This line starts with {n} spaces, and only {k} or {m} would fit here|Lines of one block start at the same place: two spaces for each level.|عدد المسافات في أول هالسطر {n}، والمكان ما يقبل إلا {k} أو {m}|أسطر الكتلة الوحدة تبدأ من نفس المكان: مسافتين لكل مستوى.
L003|"{c}" is not part of the language|Remove it, or put it inside quotes if it is text.|الرمز «{c}» مو من اللغة|احذفه، أو حطه بين علامتي تنصيص لو كان نص.
L004|Unknown unit "{unit}"|Known units: {units}|وحدة غير معروفة «{unit}»|الوحدات المتاحة: {units}
L005|This text is never closed|Add a closing quote ". For several lines use """ … """.|النص ما تقفل|أضف " في آخره. وللنص متعدد الأسطر استخدم """ … """.
L006|"\\{c}" is not a known escape|Known escapes: \\n \\t \\" \\\\ \\{ \\} \\u{…}|رمز الهروب «\\{c}» غير معروف|المتاح: \\n \\t \\" \\\\ \\{ \\} \\u{…}
L007|This "{" is never closed|Close it with "}", or write \\{ for a literal brace.|القوس «{» ما تقفل|اقفله بـ «}»، أو اكتب \\{ لو تبيه حرف عادي.
L008|";" is not needed|Delete it. The end of the line ends the statement.|ما نحتاج «;»|احذفها. نهاية السطر هي نهاية الجملة.
L009|Text goes between "double quotes"|Replace each {c} with "|النص ينكتب بين "علامتي تنصيص" مزدوجة|بدّل كل {c} بـ "
P001|Expected {want} but found {got}|Check the syntax just before this point.|كنت أتوقع {want} ولقيت {got}|راجع الكتابة قبل هالمكان مباشرة.
P002|Unexpected {got}|Each statement goes on its own line.|هنا شي زايد: {got}|كل جملة لها سطر لوحدها.
P003|Expected an indented block, found {got}|Put the contents on the next line, two spaces further in.|كنت أتوقع كتلة تحت هالسطر، ولقيت {got}|اكتب المحتوى في السطر اللي بعده، وادخل مسافتين.
P004|This line is indented but nothing above opens a block|Remove the spaces at the start.|السطر داخل بمسافة وما فيه شي فوقه يفتح كتلة|احذف المسافات من أول السطر.
P005|{got} cannot start a top-level declaration|Start with: app, theme, use, store, shape, kind, fn, view, page, layout, look, motion, film, api, every, seed, secret, test, let or var.|{got} ما يصلح بداية تعريف|ابدأ بوحدة من: app, theme, use, store, shape, kind, fn, view, page, layout, look, motion, film, api, every, seed, secret, test, let, var.
P006|"{word}" is not allowed here|Choose one of: {options}|«{word}» مو مسموحة هنا|اختر وحدة من: {options}
P007|Plain text is required here|Remove the {…} parts.|المطلوب هنا نص ثابت|احذف أجزاء {…}.
P008|"{word}" is an interface element and cannot appear inside an action|Move it to a page or view.|«{word}» عنصر واجهة وما ينكتب داخل أمر|انقله إلى page أو view.
P009|A page describes what is shown; it cannot assign directly|Put the assignment inside an event: button "…" -> x = 1|الصفحة توصف اللي ينعرض، وما تغيّر القيم مباشرة|حط التغيير داخل حدث: button "…" -> x = 1
P010|This is not something a page can show|Start the line with an element such as text, button or row.|هذا مو شي ينعرض في الصفحة|ابدأ السطر بعنصر مثل text أو button أو row.
P011|A block "if" does not use "then"|Write the condition, then the block on the next line. "then" is only for one-line values.|كتلة if ما تحتاج then|اكتب الشرط وبعده الكتلة في السطر اللي تحته. then للقيم في سطر واحد بس.
P012|This only works directly inside a page or view|Move it out of the action.|هذا يشتغل داخل page أو view مباشرة بس|طلّعه من الأمر.
P013|"if" must come right after the style it controls|Example: strike if done|كلمة if لازم تجي بعد الخاصية اللي تتحكم فيها|مثال: strike if done
P041|"{got}" does not go here in {prop}|The order is: {shape}. For more than one, write {prop} again.|«{got}» مو مكانها هنا في {prop}|الترتيب: {shape}. ولو تبي أكثر من وحدة، اكتب {prop} مرة ثانية.
P042|"{verb}" has to say for whom|For all visitors: {verb} everyone. For the owner of the row: {verb} when owner == me|«{verb}» لازم تقول لمين|لكل الزوار: {verb} everyone. ولصاحب الصف: {verb} when owner == me
P014|{tag} takes at most {max} value(s) here, then styles|A calculated value goes in brackets: (a ?? b). If this is a style, check its spelling.|{tag} يأخذ هنا {max} قيمة كحد أقصى وبعدها الخصائص|القيمة المحسوبة تنحط بين قوسين: (a ?? b). ولو هي تنسيق، تأكد من كتابته.
P015|{tag} cannot contain other elements|Put them next to it instead.|{tag} ما يحتوي عناصر داخله|حطها بجنبه.
P016|{prop} needs one of: {options} (found {got})|Example: {prop} {one}|{prop} تحتاج وحدة من: {options} (لقيت {got})|مثال: {prop} {one}
P017|{prop} needs a {kind} value after it|Example: gap 4, color brand, after 200ms|{prop} تحتاج قيمة بعدها ({kind})|مثال: gap 4 أو color brand أو after 200ms
P018|Comparisons cannot be chained|Write: a < b and b < c|ما تقدر تسلسل المقارنات|اكتب: a < b and b < c
P019|Give the fields in braces|Example: add {store} {title: "Milk"}|اكتب الحقول بين أقواس|مثال: add {store} {title: "Milk"}
P032|A block has no "{got}"|Delete it. The lines of a block go under this one, two spaces further in.|الكتلة ما لها «{got}»|احذفها. أسطر الكتلة تنكتب تحت هالسطر، داخلة مسافتين.
P033|"=" stores a value, it does not compare|Compare with "==".|«=» تحفظ قيمة، ما تقارن|المقارنة بـ «==».
P034|A choice between two values is written with if|For example: if n > 1 then "many" else "one"|الاختيار بين قيمتين ينكتب بـ if|مثال: if n > 1 then "كثير" else "واحد"
P035|The type comes right after the name, without ":"|For example: let count int = 1|النوع يجي بعد الاسم مباشرة بدون «:»|مثال: let count int = 1
P036|This "{word}" belongs to nothing|"else" goes right after the block of an "if" or a "for", and "catch" after the block of a "try", starting at the same place.|«{word}» هنا ما تتبع شي|else تجي بعد كتلة if أو for مباشرة، وcatch بعد كتلة try، ومن نفس المكان.
P020|Empty {} in text|Put a value inside, or write \\{\\} for literal braces.|القوسين {} فاضية داخل النص|حط قيمة داخلها، أو اكتب \\{\\} لو تبيها حروف.
P021|"{word}" is written "{use}" in Hariri|Replace it with {use}.|«{word}» في Hariri تنكتب «{use}»|بدّلها بـ {use}.
P022|Expected a value but found {got}|A value is text, a number, a name, a list […] or a record {…}.|كنت أتوقع قيمة ولقيت {got}|القيمة: نص، رقم، اسم، قائمة […] أو سجل {…}.
P023|"while" cannot be used to build a page|Use "for item in list".|ما تنفع while لبناء الصفحة|استخدم for item in list.
P024|"return" with a value is only for functions|Remove the value.|return مع قيمة للدوال بس|احذف القيمة.
P025|This is only available in tests|Put it inside: test "…"|هذا متاح داخل الاختبارات بس|حطه داخل: test "…"
P026|"together" may contain only "let" lines and calls|They all run at the same time, so none may depend on another.|together تحتوي أسطر let واستدعاءات بس|كلها تشتغل في نفس الوقت، فما يصير وحدة تعتمد على الثانية.
P027|"{word}" is only for loops|Use it inside "for" or "while".|«{word}» داخل الحلقات بس|استخدمها داخل for أو while.
P028|"slot" belongs in a view or layout|It marks where the caller's content goes.|slot مكانها view أو layout|تحدد وين ينحط المحتوى اللي يجي من برا.
P030|"{word}" is an action, and a page only describes what is shown|Put it inside an event, for example: button "Save" -> … or on start|«{word}» أمر، والصفحة توصف اللي ينعرض بس|حطه داخل حدث، مثل: button "حفظ" -> … أو on start
P031|{tag} needs a value|Write it after the name, for example: text "Hello" or field user.name "Name"|{tag} يحتاج قيمة|اكتبها بعد الاسم، مثل: text "أهلًا" أو field user.name "الاسم"
P037|"{name}" after "is" is a pattern, so it takes no value from here and gives none|To compare with a value write ==. To use what a case holds, write match. To skip it, write _.|«{name}» بعد is نمط، فما ياخذ قيمة ولا يعطي قيمة|للمقارنة بقيمة اكتب ==. ولو تبي اللي داخل الحالة استخدم match. ولو ما يهمك اكتب _.
P038|"{word}" is not needed|Delete it. Hariri waits by itself for what takes time, a record is written {{…}}, and other files can already use every name of a file.|«{word}» ما لها داعي|احذفها. Hariri تنتظر لحالها اللي ياخذ وقت، والسجل ينكتب {{…}}، والملفات الثانية تقدر تستخدم كل اسم في الملف أصلًا.
P039|An address is not an action|After "->" write: go /path. A link needs no "->": link "Name" to /path|العنوان مو فعل|بعد «->» اكتب: go /path. والرابط ما يحتاج «->»: link "الاسم" to /path
P040|"ease curve" takes four numbers, and nothing else does|Two points of the curve, the first and third from 0 to 1: ease curve .07 0 .12 1|«ease curve» تاخذ أربعة أرقام، وغيرها ما ياخذ أرقام|نقطتين على المنحنى، والأول والثالث من 0 إلى 1: ease curve .07 0 .12 1
P043|"{got}" in an address is plain text here, so nothing else would open this page|For a part that changes write {to}|«{got}» هنا نص ثابت في العنوان، والصفحة ما تفتح إلا عليه بالحرف|للجزء اللي يتغيّر اكتب {to}
P044|Hariri has no <tags>|Write the element by its name. What is inside it goes under it, two spaces further in: text "Hello" under column.|Hariri ما فيها <tags>|اكتب العنصر باسمه، واللي داخله تحته بعد مسافتين: text "أهلًا" تحت column.
P045|This is nested too deeply|Split it into steps, each with a name: let a = …|الكود متداخل أكثر من اللازم|قسّمه على خطوات، كل خطوة باسم: let a = …
P029|"saved" is only for a var at the top of the file|Move the var above the pages. Then it stays in the visitor's browser.|«saved» لمتغير في أعلى الملف بس|انقل المتغير فوق الصفحات، وبعدها يبقى محفوظ في متصفح الزائر.
N001|"{name}" is already defined here|Pick another name.|الاسم «{name}» معرّف من قبل|اختر اسم ثاني.
N002|There can be only one {what}|Merge the two declarations.|ما يصير أكثر من {what} واحد|ادمج التعريفين.
N003|{from} has no "{name}"|Check the name in that file.|الملف {from} ما فيه «{name}»|راجع الاسم في ذاك الملف.
N004|{on} has no field "{name}"|Check the spelling, or add the field to {on}.|{on} ما فيه حقل «{name}»|راجع الإملاء، أو أضف الحقل إلى {on}.
N005|{path} is written twice|Every page needs its own path, and under strict every api too.|المسار {path} مكتوب مرتين|كل صفحة لها مسارها، ومع strict كل api بعد.
N006|{kind} has no case "{name}"|Cases: {options}|{kind} ما فيه حالة «{name}»|الحالات: {options}
N007|No built-in icon called "{name}"|See the icon list in the reference, or use an image.|ما فيه أيقونة جاهزة باسم «{name}»|شوف قائمة الأيقونات في المرجع، أو استخدم صورة.
N008|No element or view called "{name}"|Define it with: view {name}|ما فيه عنصر أو view باسم «{name}»|عرّفه بـ: view {name}
N009|{on} has no parameter "{name}"|Check the parameter names.|{on} ما عنده معامل «{name}»|راجع أسماء المعاملات.
N010|No style or look called "{name}"|Define one with: look {name} = …|ما فيه خاصية أو look باسم «{name}»|عرّفها بـ: look {name} = …
N011|No motion called "{name}"|Define one with: motion {name}|ما فيه حركة باسم «{name}»|عرّفها بـ: motion {name}
N012|"{name}" means two things here: a field of {store}, and a variable outside|Rename the variable. Then "{name}" is clearly the field.|«{name}» هنا لها معنيين: حقل في {store}، ومتغير برا|غيّر اسم المتغير، عشان «{name}» تصير الحقل بوضوح.
N013|"{name}" is a {kind}, not a value|Use it in its own place.|«{name}» نوعها {kind}، مو قيمة|استخدمها في مكانها.
N014|"{name}" depends on itself|Break the loop.|«{name}» تعتمد على نفسها|اكسر الدائرة.
N015|"{name}" is a function|Call it with parentheses: {name}(…)|«{name}» دالة|نادِها بأقواس: {name}(…)
N016|"{name}" is not defined|Declare it with let or var, or check the spelling.|«{name}» غير معرّف|عرّفه بـ let أو var، أو راجع الإملاء.
N017|{type} has no "{name}"|Check the standard library reference.|{type} ما فيه «{name}»|شوف مرجع المكتبة القياسية.
N018|No store called "{name}"|Declare it with: store {name}|ما فيه مخزن باسم «{name}»|عرّفه بـ: store {name}
N020|"{name}" is a word of the language, so it cannot be a name|Pick another name.|«{name}» كلمة من اللغة، فما تصير اسم|اختر اسم ثاني.
N021|JavaScript gives every object a "{name}", so a field cannot have this name|Pick another name.|كل كائن في JavaScript فيه «{name}» جاهز، فما يصير اسم حقل|اختر اسم ثاني.
N019|No page answers {path}|Create the page, or fix the link. This would be a dead link for visitors.|ما فيه صفحة على {path}|سوّ الصفحة أو صلّح الرابط. الزائر بيلقاه رابط ميت.
T001|{name} takes {want} type(s), got {got}|Write them as {name}<…>|{name} يأخذ {want} نوع، وانت عطيته {got}|اكتبها كذا: {name}<…>
T002|No type called "{name}"|Types: text, num, int, money, flag, time, duration, email, url, password, image, file, list …, map …, or your own store, shape or kind.|ما فيه نوع باسم «{name}»|الأنواع: text, num, int, money, flag, time, duration, email, url, password, image, file, list …, map …، أو أي store أو shape أو kind عرّفته.
T003|A store cannot keep a {type}|Store plain data only.|المخزن ما يحفظ {type}|احفظ بيانات عادية بس.
T004|{name} promises {type} but some path returns nothing|Add a "return" at the end.|الدالة {name} تعد بـ {type}، وفيه مسار ما يرجّع شي|أضف return في آخرها.
T005|A path part cannot be a {type}|Use text, int or a kind.|جزء المسار ما يصير {type}|استخدم text أو int أو kind.
T006|Expected {want} but this is {got}|Change the value, or the declared type.|المطلوب {want} وهذا {got}|غيّر القيمة، أو النوع المعلن.
T007|This produces no value|Call it on its own line inside an action.|هذا ما يعطي قيمة|نادِه في سطر لوحده داخل أمر.
T008|After "else" the code must leave (return, fail or go)|Otherwise the name below would have no value.|بعد else لازم الكود يطلع (return أو fail أو go)|وإلا الاسم اللي تحت بيكون بدون قيمة.
T009|Only stored rows can be deleted, this is {got}|To remove from a list use list.remove(x).|الحذف لصفوف المخازن بس، وهذا {got}|عشان تشيل من قائمة استخدم list.remove(x).
T010|"{name}" was declared with let, so it never changes|Declare it with: var {name} = …|«{name}» معرّف بـ let، يعني ما يتغير|عرّفه بـ: var {name} = …
T011|"{name}" cannot be assigned|Only var names, their fields, and stored rows can change.|ما تقدر تغيّر «{name}»|اللي يتغير: متغيرات var وحقولها، وصفوف المخازن.
T012|"{name}" may be none, so .{field} may not exist|Use {name}?.{field}, or check first: if {name}|«{name}» ممكن يكون none، فـ .{field} ممكن ما يكون موجود|استخدم {name}?.{field}، أو تأكد أول: if {name}
T013|This pattern is {got} but the value is {want}|Match against values of the same type.|النمط {got} والقيمة {want}|طابق مع قيم من نفس النوع.
T014|{name} takes {want} value(s), got {got}|Check the parameters.|{name} يأخذ {want} قيمة، وانت عطيته {got}|راجع المعاملات.
T015|Not every case is handled: {miss}|Add the missing case(s), or a final _ => …|فيه حالات ناقصة: {miss}|أضفها، أو اكتب في الآخر _ => …
T016|{tag} edits {want}, but this is {got}|Pick the input that fits the type.|{tag} يعدّل {want}، وهذا {got}|اختر حقل يناسب النوع.
T017|choice needs the options|Example: choice city "City" from cities|choice تحتاج الخيارات|مثال: choice city "City" from cities
T018|native needs a call to a JavaScript function|Example: native drawMap(points)|native تحتاج استدعاء دالة JavaScript|مثال: native drawMap(points)
T019|A {type} cannot be shown as text|Show one of its fields, or join the list.|ما ينعرض {type} كنص|اعرض حقل منه، أو اجمع القائمة بـ join.
T020|{name} needs "{param}" ({type})|Add it, or give the parameter a default.|{name} تحتاج «{param}» ({type})|أضفه، أو عطه قيمة افتراضية.
T021|A condition must be yes or no, this is {type}|Compare it, for example: {src} > 0 or not {src}.empty|الشرط لازم يكون yes أو no، وهذا {type}|قارنه، مثلًا: {src} > 0 أو not {src}.empty
T022|"{src}" may be none, but {want} is required|Give a fallback: {src} ?? … or check first: if {src}|«{src}» ممكن يكون none، والمطلوب {want}|عطه بديل: {src} ?? … أو تأكد أول: if {src}
T023|{v} is outside the allowed range {lo}..{hi} {unit}|The type declares this limit.|القيمة {v} برا المدى المسموح {lo}..{hi} {unit}|النوع نفسه محدد هالمدى.
T024|These two do not fit together: {a} and {b}|Both sides must have the same type.|هذولي ما يجتمعون: {a} و{b}|لازم الطرفين من نفس النوع.
T025|{type} has no [ ]|Only lists and maps can be indexed.|{type} ما يقبل [ ]|القوائم وmap بس.
T026|A list range needs both ends|Example: 1..10|المدى يحتاج بداية ونهاية|مثال: 1..10
T027|The type of "{src}" is not known yet|Add a type to the parameter.|نوع «{src}» ما ينعرف لحد الآن|اكتب نوع المعامل.
T028|{name} needs values: {name}{sig}|Call it with parentheses.|{name} تحتاج قيم: {name}{sig}|نادِها بأقواس.
T029|{name} needs numbers, this is a list of {type}|Say which field: .{name}(.price)|{name} تحتاج أرقام، وهذي قائمة {type}|حدد الحقل: .{name}(.price)
T030|Text and {b} cannot be added with +|Put the value inside the text: "… {{src}}"|ما ينجمع نص مع قيمة ثانية بـ +|حط القيمة داخل النص: "… {{src}}"
T031|{a} {op} {b} has no meaning|Check the units on both sides.|العملية {a} {op} {b} ما لها معنى|راجع نوع الطرفين.
T032|{a} and {b} can never be equal or ordered|One of the sides is probably wrong.|ما تنقارن {a} مع {b}|الغالب إن واحد من الطرفين غلط.
T033|Division by zero|The result does not exist.|قسمة على صفر|ما لها ناتج.
T034|A list cannot be ordered by {type}|Order by text, a number, time or yes/no.|ما ينرتب حسب {type}|رتّب حسب نص أو رقم أو وقت أو yes/no.
T035|add {store} is missing: {miss}|These fields have no default and are not optional.|add {store} ناقصها: {miss}|هالحقول ما لها قيمة افتراضية ومو اختيارية.
T036|"{name}" calls itself, so its result type must be written|Example: fn {name}(…) int|الدالة «{name}» تنادي نفسها، فلازم تكتب نوع ناتجها|مثال: fn {name}(…) int
T039|A small function always gets every value, so "{name}" cannot have a default|Take the default out, or write a full fn.|الدالة الصغيرة توصلها كل القيم دايمًا، فما يصير لـ «{name}» قيمة افتراضية|شيل القيمة الافتراضية، أو اكتب fn كاملة.
T040|"unique" compares one value with another, and {type} has no fixed order|Keep the part that must not repeat in a field of its own, and make that one unique.|«unique» تقارن قيمة بقيمة، و{type} ما له ترتيب ثابت|حط الجزء اللي ما يتكرر في حقل لحاله، وخلّه هو unique.
T041|"..." cannot copy {got} here: its fields are not known while compiling, so all of them would be lost|Give it a shape first: j.as(Shape), or write the fields one by one: title: …|«...» ما تنسخ {got} هنا: حقوله ما تنعرف وقت الترجمة، فكانت بتضيع كلها|عطه shape أول: j.as(Shape)، أو اكتب الحقول وحدة وحدة: title: …
T038|{name} contains itself with a bigger type every time, so it never ends|Inside {name}, use it with the same types it was given.|{name} يحتوي نفسه بنوع أكبر كل مرة، فما له نهاية|داخل {name} استخدمه بنفس الأنواع اللي انعطت له.
T037|"{src}" is {type}, it cannot be called|Remove the parentheses.|«{src}» نوعه {type}، وما ينادى|احذف الأقواس.
S001|A secret would reach {what}|Secrets stay on the server. Send a result instead of the secret itself, for example hash(…) or same(…).|سر بيوصل إلى {what}|الأسرار تبقى على الخادم. أرسل نتيجة بدل السر نفسه، مثل hash(…) أو same(…).
S002|This needs a browser, but the code runs on the server|Return a value, and act on it from the page.|هذا يحتاج متصفح، والكود يشتغل على الخادم|رجّع قيمة، وتصرف فيها من الصفحة.
S003|Nobody is allowed to {verb} {store}|Add a rule to the store, for example: {verb} {rule}|ما فيه أحد مسموح له {verb} على {store}|أضف قاعدة في المخزن، مثل: {verb} {rule}
S004|{store} has "login by" but no password field|Add: password password|{store} فيه login by وما فيه حقل كلمة سر|أضف: password password
S005|"{name}" is a secret; pages run in the browser|A page cannot ask about it either, for example in if or where. Use it inside a server function and call that function.|«{name}» سر، والصفحات تشتغل في المتصفح|والصفحة ما تسأل عنه بعد، مثل if أو where. استخدمه داخل دالة خادم ونادِ الدالة.
S006|"{name}" lives in each visitor's browser; the server cannot see it|Pass it as a parameter.|«{name}» موجود في متصفح كل زائر، والخادم ما يشوفه|مرره كمعامل.
S007|There are no accounts in this app yet|Add "login by email" to the store that holds your users.|ما فيه حسابات في هالتطبيق|أضف login by email إلى مخزن المستخدمين.
S008|"{name}" works on the server only|Put it inside a function and call the function from here.|«{name}» يشتغل على الخادم بس|حطه داخل دالة ونادِ الدالة من هنا.
S009|Calls to other services go through the server|Put http inside a function: fn load() = http.get(…)|الاتصال بالخدمات الخارجية يمر على الخادم|حط http داخل دالة: fn load() = http.get(…)
S010|"{field}" is protected, a sign-up form cannot set it|Leave it out so the default is used. Change it later from an allowed account.|الحقل «{field}» محمي، ونموذج التسجيل ما يحدده|احذفه عشان تنطبق القيمة الافتراضية، وغيّره بعدين من حساب مسموح له.
S011|"{fn}" needs the server and the browser at once|Split it in two: one for the data, one for the page.|الدالة «{fn}» تحتاج الخادم والمتصفح مع بعض|قسمها ثنتين: وحدة للبيانات ووحدة للصفحة.
S012|"{name}" ignores the store rules, so it must say who may call it|Example: trusted fn {name}(…) needs me|الدالة «{name}» تتخطى قواعد المخازن، فلازم تحدد مين يناديها|مثال: trusted fn {name}(…) needs me
S013|"{name}" takes a value of any kind, so a secret could leak through it|Say that it takes a secret: {name} secret text|«{name}» يقبل أي نوع، فممكن يتسرب السر عن طريقه|صرّح إنه يستقبل سر: {name} secret text
S015|"{path}" looks like settings or keys, and include would copy it into the app|Keep keys in environment variables and read them with: secret NAME|«{path}» شكله ملف إعدادات أو مفاتيح، وinclude ينسخه داخل التطبيق|خلّ المفاتيح في متغيرات البيئة واقراها بـ: secret NAME
S014|"{name}" is set once, when the app starts, and is the same for everyone|Data, the visitor and the network change. Put this in a function: fn {name}() = …|«{name}» ينحسب مرة وحدة وقت التشغيل، وهو نفسه للكل|البيانات والزائر والشبكة تتغير. حطها في دالة: fn {name}() = …
S018|The default of "{name}" has to be a plain value|A default of {on} is filled in on the server and in the browser. Pass the value where you write {on}(…)|القيمة الافتراضية لـ «{name}» لازم تكون قيمة جاهزة|القيم الافتراضية في {on} تنكتب في الخادم وفي المتصفح. مرر القيمة مكان ما تكتب {on}(…)
S019|This waits for something outside the app, and a {what} has to answer at once|Get the answer before, and keep it with let or in the store.|هذا ينتظر شي من خارج التطبيق، و{what} لازم تجاوب فورًا|جيب الجواب قبل، واحفظه بـ let أو في المخزن.
S020|This changes data, and a rule only answers yes or no|A rule runs on every read. Make the change in the function that needs it.|هذا يغيّر البيانات، والقاعدة تجاوب بنعم أو لا بس|القاعدة تشتغل مع كل قراءة. خلّ التغيير في الدالة اللي تحتاجه.
S021|"needs" on a page is asked before any data arrives, and this needs data|Use what is known already, like me and the address. For a row, ask inside the page: let x = Post(id) else go /|شرط الصفحة needs ينسأل قبل ما توصل البيانات، وهذا يحتاج بيانات|استخدم المعروف من قبل، مثل me والعنوان. ولو تسأل عن صف، اسأل داخل الصفحة: let x = Post(id) else go /
S022|"{name}" is a shared style, and this needs data|Read the value in the page or the view, and choose the style there.|«{name}» شكل مشترك، وهذا يحتاج بيانات|اقرأ القيمة في الصفحة أو الـ view، واختر الشكل هناك.
S023|A GET address only reads, and this one changes something|Browsers, search engines and link previews open GET addresses on their own. Use api POST for a change.|عنوان GET يقرأ بس، وهذا يغيّر شي|المتصفحات ومحركات البحث ومعاينات الروابط تفتح عناوين GET لحالها. استخدم api POST للتغيير.
S017|"{name}" of {store} has its own read rule, and that rule is lost when the row is used as {type}|Take the row itself, or write out the fields you need, for example: {name}: row.{name} ?? ""|«{name}» في {store} له قاعدة قراءة لحاله، والقاعدة تضيع لو انستخدم الصف كـ {type}|استقبل الصف نفسه، أو اكتب الحقول اللي تحتاجها، مثل: {name}: row.{name} ?? ""
S016|"{name}" changes data, and a page is drawn again and again|Call it from an event, for example: on start, or button "Save" -> …|«{name}» يغيّر البيانات، والصفحة تنرسم مرات كثيرة|نادها من حدث، مثل: on start أو button "حفظ" -> …
S025|Anyone can reach this without signing in: {what}|Close it (a rule such as: when me, or: needs me), or write it in the list under strict: everyone {what}|هذا يوصل له أي أحد بدون دخول: {what}|اقفله (بقاعدة مثل when me أو needs me)، أو اكتبه في القائمة تحت strict: everyone {what}
S026|The audit log is only read, and only by people who are signed in|The app writes it by itself, and nobody can add to it, change it or delete from it. Say who may read it: read when me.role == admin|سجل التدقيق ينقرا بس، وللي مسجل دخوله بس|التطبيق يكتبه لحاله، وما أحد يضيف فيه ولا يغيّره ولا يحذف منه. حدد مين يقراه: read when me.role == admin
S027|JavaScript is outside the checks of the language, and strict does not list {what}|Read the file, then write it under strict: js "{what}"|كود JavaScript برا فحوص اللغة، و{what} مو في قائمة strict|اقرا الملف، وبعدها اكتبه تحت strict: js "{what}"
S028|strict does not list {at}|If the app has to use that site, write it under strict: {kind} "{at}"|الموقع {at} مو في قائمة strict|لو التطبيق يحتاجه فعلًا، اكتبه تحت strict: {kind} "{at}"
S029|Under strict a password is 12 letters or more|Write password alone, or a longer limit: password 14..100|كلمة السر مع strict ما تقل عن 12 حرف|اكتب password لحالها، أو حد أطول: password 14..100
S030|"{what}" is listed under strict, and the program has no use for it|Delete it. The list says exactly what is open, no more and no less.|«{what}» مكتوبة تحت strict والبرنامج ما يحتاجها|احذفها. القائمة تقول المفتوح بالضبط، بدون زيادة ولا نقص.
S031|This address is put together while the app runs, so strict needs to know where it may go|Write the sites under strict, and the server refuses all others: http "https://api.example.com"|هذا العنوان يتركب والتطبيق شغّال، فلازم strict يعرف وين مسموح له يروح|اكتب المواقع تحت strict، والخادم يرفض غيرها: http "https://api.example.com"
S032|{name} holds a file, and under strict json does not turn into a file|Nobody checked whose file it is. Take the file by itself, with its own type: fn keep(photo image)|{name} فيه ملف، ومع strict ما يصير json ملف|ما أحد تأكد الملف لمين. خذ الملف لحاله وبنوعه: fn keep(photo image)
S033|"{name}" works in the browser only, and a page is first drawn on the server|Call it from an event and keep the result in a var, for example: on start, or button "Show" -> …|«{name}» يشتغل في المتصفح بس، والصفحة أول رسمة لها في الخادم|نادها من حدث واحفظ الناتج في var، مثل: on start أو button "اعرض" -> …
S034|signup names every field, so that a visitor cannot send one more, such as a role|Write them one by one: signup({email: email, password: password})|signup تسمي كل حقل، عشان ما يرسل الزائر حقل زيادة، مثل الدور|اكتبها وحدة وحدة: signup({email: email, password: password})
S035|needs asks about {name}, and the value {name} takes when it is left out reaches outside the function|Nobody has been let in yet at that point. Give {name} a type with ? and no value, and work it out in the body: let v = {name} ?? …|needs يسأل عن {name}، وقيمة {name} الافتراضية تلمس شي برا الدالة|وقتها ما نعرف مين اللي يسأل. خل نوع {name} فيه ? وبدون قيمة، واحسبها داخل الدالة: let v = {name} ?? …
S036|What is inside this {name} is not known here, and under strict it could be a file|Write its type where the json is read, for example: let p {name}<int>? = j.as({name})|اللي داخل {name} ما ينعرف نوعه هنا، ومع strict ممكن يكون ملف|اكتب نوعه في المكان اللي ينقرا فيه json، مثل: let p {name}<int>? = j.as({name})
S024|A film shows the same thing every time, and this can change|"{name}" cannot read stores, the visitor, the network, the time or a random number. Give it the value as an input: film {name}(price num = 5)|الفيلم يطلع نفسه كل مرة، وهذا ممكن يتغير|«{name}» ما يقرأ المخازن ولا الزائر ولا الشبكة ولا الوقت ولا رقم عشوائي. عطه القيمة كمدخل: film {name}(price num = 5)
F001|"{tag}" only works inside a film|Start one with: film name|«{tag}» ما تشتغل إلا داخل فيلم|ابدأ واحد بـ: film name
F002|"{what}" does nothing in a film|A film has no visitor to click or scroll, and its time is exact. Move things with enter, exit, play, after, until and clock.|«{what}» ما لها شغل في الفيلم|الفيلم ما فيه زائر يضغط أو يمرر، ووقته محسوب. حرّك الأشياء بـ enter وexit وplay وafter وuntil وclock.
F003|"{what}" cannot be here|It belongs directly in: {where}|«{what}» مكانها مو هنا|مكانها مباشرة داخل: {where}
F004|No file "{path}" in the project|Write the path from the project folder, for example "footage/talk.mp4".|ما فيه ملف «{path}» في المشروع|اكتب المسار من مجلد المشروع، مثل "footage/talk.mp4".
F005|This scene has no length|Write it after the name: scene 3s. Or write from and to on its footage.|المشهد ما له مدة|اكتبها بعد الاسم: scene 3s. أو اكتب from وto على اللقطة اللي داخله.
F006|The cut at {at} falls inside the word "{word}"|The word runs from {start} to {end}. Cut before or after it.|القص عند {at} يقع في نص كلمة «{word}»|الكلمة من {start} إلى {end}. قص قبلها أو بعدها.
F007|"{path}" is not a list of word times|It is JSON: [{{"word": "hi", "start": 0.2, "end": 0.5}}] in seconds, or what Whisper writes.|«{path}» مو قائمة بتوقيت الكلمات|الملف JSON: [{{"word": "هلا", "start": 0.2, "end": 0.5}}] بالثواني، أو ناتج Whisper كما هو.
F008|This part ends before it starts|"to" has to come after "from".|الجزء ينتهي قبل ما يبدأ|«to» لازم تكون بعد «from».
F009|This number does not fit|{want}|الرقم ما يصلح هنا|{want}
F010|A film cannot take {type} as an input|Inputs are plain values: text, int, num, flag, duration, color, and lists or records of them.|الفيلم ما ياخذ {type} كمدخل|المدخلات قيم بسيطة: text وint وnum وflag وduration وcolor، وقوائم أو سجلات منها.
F011|The film "{name}" has no scene|Add one: scene 3s|الفيلم «{name}» ما فيه ولا مشهد|أضف واحد: scene 3s
F012|"{name}" does not belong to {tag}|It takes: {list}|«{name}» ما تنكتب مع {tag}|اللي ينكتب معها: {list}
F013|"{name}" cannot depend on an "if"|Put the whole scene inside the if.|«{name}» ما تعتمد على if|حط المشهد كامل داخل if.
F014|"{what}" counts from the start of the scene, but this part appears later|Leave the "if" out and write "after 2s" on the element.|«{what}» تنحسب من بداية المشهد، وهذا الجزء يظهر بعدها|شيل الـ if واكتب "after 2s" على العنصر.
F015|"{name}" changes how "{file}" looks, and this project keeps it as filmed|Remove it here, or take the file out of "keepLook" in hariri.json.|«{name}» تغيّر شكل «{file}»، وهذا المشروع يبقيها مثل ما انصورت|احذفها من هنا، أو شيل الملف من «keepLook» في hariri.json.
F016|The path of the word times has to be fixed|Write it in quotes: words "footage/talk.json"|مسار توقيت الكلمات لازم يكون ثابت|اكتبه بين علامات تنصيص: words "footage/talk.json"
F017|{tag} needs a file|Write its path after the name: {tag} "{file}"|{tag} يحتاج ملف|اكتب مساره بعد الاسم: {tag} "{file}"
F018|A page has no frames, so "{n}f" means nothing here|Write the time: 200ms. "f" counts frames inside a film.|الصفحة ما فيها فريمات، فـ«{n}f» ما لها معنى هنا|اكتب الوقت: 200ms. و«f» تعد الفريمات داخل الفيلم.
F019|"{name}" takes values written as they are|Write {want}. A calculated value does not work here.|«{name}» تاخذ قيم مكتوبة صريحة|اكتب {want}. القيمة المحسوبة ما تشتغل هنا.
F020|"says" needs the voice and its word times|Add to the film: voice "sound/voice.wav" words "sound/words.json"|«says» تحتاج الصوت وتوقيت كلماته|أضف للفيلم: voice "sound/voice.wav" words "sound/words.json"
F021|The voice does not say "{word}" here|From this point it says: {got}. Write the words the way the word times file has them, in the same order.|الصوت ما يقول «{word}» هنا|من هالنقطة يقول: {got}. اكتب الكلام مثل ما هو في ملف التوقيت وبنفس الترتيب.
F022|These words are in no scene: {text}|Add them to the "says" of the scene that shows them.|هذا الكلام مو مكتوب في ولا مشهد: {text}|أضفه إلى «says» في المشهد اللي ينقال فيه.
F023|This scene is between two scenes that follow the voice, so it needs a length|Write it: scene 1s, or write what is said in it: scene says "..."|هذا المشهد بين مشهدين يتبعون الصوت، فيحتاج طول|اكتبه: scene 1s، أو اكتب وش ينقال فيه: scene says "..."
F024|No time is left for this scene|The scenes after it start before it does. Shorten them, or their "early".|ما بقى وقت لهذا المشهد|المشاهد اللي بعده تبدأ قبله. قصّرها، أو قصّر «early» حقها.
F025|"{name}" reads the words of a scene that follows the voice|Write what is said in the scene: scene says "..."|«{name}» تقرأ كلمات مشهد يتبع الصوت|اكتب وش ينقال في المشهد: scene says "..."
F026|"{text}" is not said in this scene|It says: {got}|«{text}» ما تنقال في هذا المشهد|اللي ينقال فيه: {got}
F027|"ending" counts back from the end of a scene, and there is no scene with a known length here|Write it straight inside a scene: after ending(4f). To use it in a view, send it as a value|«ending» تحسب من نهاية المشهد، وما فيه هنا مشهد طوله معروف|اكتبها داخل المشهد مباشرة: after ending(4f). ولو تحتاجها في view مررها كقيمة
N022|No theme called "{name}"|Define one with: theme {name}|ما فيه هوية باسم «{name}»|عرّفها بـ: theme {name}
N023|The main theme has no colour "{name}"|Add it to "theme" first. "{theme}" can only change what is there.|الهوية الأساسية ما فيها لون «{name}»|أضفه في theme أول. «{theme}» تبدّل الموجود بس.
A001|{tag} has no label|Screen readers need one: {tag} value "Label". Or add: spoken "Label"|{tag} بدون وصف|قارئ الشاشة يحتاجه: {tag} value "الوصف". أو أضف: spoken "الوصف"
A002|image has no description|Add alt "what it shows", or decorative if it carries no meaning.|الصورة بدون وصف|أضف alt "وش فيها"، أو decorative لو ما لها معنى.
A003|{tag} has no readable name|Add text, or spoken "…" for an icon-only {tag}.|{tag} بدون اسم مقروء|أضف نص، أو spoken "…" لو فيه أيقونة بس.
A004|link goes nowhere|Add: to /path|الرابط ما يودي لمكان|أضف: to /path
A005|Heading {got} skips a level|Use {want} here, and size to change how it looks.|العنوان {got} نط مستوى|استخدم {want}، وغيّر الشكل بـ size.
A006|Hard to read: contrast is {ratio}, it needs {need}|{fg} on {bg} in {mode} mode. Change one of them, or name the colour in theme with a version for each mode: accent #a04000 dark #ffb27a|صعب القراءة: التباين {ratio} والمطلوب {need}|{fg} فوق {bg} في الوضع {mode}. غيّر واحد منهم، أو سمّ اللون في theme بنسختين: accent #a04000 dark #ffb27a
I001|This text has languages but the app declares none|Add to app: languages {langs}|النص له لغات والتطبيق ما حدد لغات|أضف في app: languages {langs}
I002|Missing translation: {miss}|Every text must cover all the app's languages.|ترجمة ناقصة: {miss}|كل نص لازم يغطي لغات التطبيق.
I003|"{lang}" is not one of the app's languages ({langs})|Add it to "languages", or remove this text.|«{lang}» مو من لغات التطبيق ({langs})|أضفها في languages، أو احذف النص.
M001|Cannot find "{path}"|Paths start with ./ and packages are added with: hariri add|ما لقيت «{path}»|المسارات تبدأ بـ ./ والحزم تنضاف بـ: hariri add
M003|"{path}" is outside the project folder|Move it inside the project, or name its folder in hariri.json: "include": ["../shared"]|«{path}» خارج مجلد المشروع|انقله داخل المشروع، أو اكتب مجلده في hariri.json: "include": ["../shared"]
M002|include needs a fixed path|Write it in quotes, for example include("./about.md"). Only {{lang}} may change, for one file a language.|include يحتاج مسار ثابت|اكتبه بين علامتين، مثل include("./about.md"). المتغير الوحيد المسموح {{lang}}، وله ملف لكل لغة.
Q001|A store cannot be read inside a small function|Read it first with "let", or use "for". Otherwise it would ask the server once per item.|ما ينقرأ المخزن داخل دالة صغيرة|اقرأه أول بـ let، أو استخدم for. وإلا بيسأل الخادم مرة لكل عنصر.
Q002|{name} has to wait, and small functions cannot wait|Use a "for" loop.|{name} يحتاج انتظار، والدوال الصغيرة ما تنتظر|استخدم حلقة for.
X001|This example is wrong: got {got}|Either the function or the example has a mistake.|المثال غلط: الناتج {got}|الخطأ في الدالة أو في المثال نفسه.
X003|The compiler failed on this line: {why}|This is a bug in Hariri, not in your program. Try writing the line another way, and report it with the code that caused it.|المترجم تعطل عند هالسطر: {why}|هذا عيب في Hariri نفسها، مو في برنامجك. جرّب تكتب السطر بطريقة ثانية، وبلّغ عنه مع الكود اللي سببه.
X002|This example cannot run while compiling: {why}|Examples use pure functions only.|ما يقدر المثال يشتغل وقت الترجمة: {why}|الأمثلة للدوال النقية بس.
P046|{name} needs at least two colours|For example: bg {name}(brand, paper). One colour alone is: bg brand|{name} يحتاج لونين على الأقل|مثال: bg {name}(brand, paper). ولون واحد: bg brand
P047|{prop} takes one plain colour|Gradients and pictures go in bg, color and mask.|{prop} ياخذ لون واحد|التدرجات والصور مكانها bg وcolor وmask.
P048|{prop} needs a value written out here|It goes into the stylesheet when the program is built. For example: {want}|{prop} يحتاج قيمة مكتوبة هنا|تدخل ملف الأنماط وقت البناء. مثال: {want}
P049|These zones do not make a grid|Every line has the same number of names, and each name covers one rectangle. A dot is an empty cell.|هالأماكن ما تكوّن شبكة|كل سطر فيه نفس عدد الأسماء، وكل اسم يغطي مستطيل واحد. والنقطة خانة فاضية.
P050|say only works in a layer|Write it inside behind(…), front(…) or marker(…): front(say "New")|say ما تشتغل إلا في طبقة|اكتبها داخل behind(…) أو front(…) أو marker(…): front(say "جديد")
P051|{name}(…) does not work here|group and not hold a state: group(hover(color brand)), not(first(edge top)). behind, front and other parts come last: hover(front(opacity 1)).|{name}(…) ما تشتغل هنا|group وnot داخلهم حالة: group(hover(color brand)) وnot(first(edge top)). وbehind وfront وباقي الأجزاء تجي آخر شي: hover(front(opacity 1)).
P052|{name} cannot change with {state}(…)|It is part of the element, not of its style. Use a condition: {name} if …|{name} ما تتغير بـ {state}(…)|هي من العنصر نفسه، مو من شكله. استخدم شرط: {name} if …
P053|reveal and scrub both follow the scroll|Keep one of them.|reveal وscrub الاثنين يمشون مع التمرير|خل واحد منهم.
P054|A condition does not go inside {state}(…)|Put it after the bracket: {state}(…) if …|الشرط ما ينحط داخل {state}(…)|حطه بعد القوس: {state}(…) if …
P055|tween goes in a let of a page or a view|let shown = tween(total, 600ms)|مكان tween في let داخل صفحة أو view|let shown = tween(total, 600ms)
P056|This address has to start with a fixed https site|The browser only opens frames from sites the program names: embed "https://www.youtube-nocookie.com/embed/{{id}}"|العنوان لازم يبدأ بموقع https ثابت|المتصفح ما يفتح إلا المواقع المكتوبة في البرنامج: embed "https://www.youtube-nocookie.com/embed/{{id}}"
P057|on {ev} works only inside {tag}|Write it under the element, two spaces in: canvas 600 300, then on draw pen ->|on {ev} تشتغل داخل {tag} بس|اكتبها تحت العنصر بمسافتين: canvas 600 300، وتحته on draw pen ->
P058|{tag} is not in its place|It goes straight inside a table: thead before the rows, tfoot after them.|{tag} مو في مكانه|مكانه داخل table مباشرة: thead قبل الصفوف، وtfoot بعدها.
P062|"{word}" does not fit here under strict|A line is one of these: everyone read Notice, signup, page /login, GET /api/health. Or a site, https and its name only: http, image, video, audio, embed or font "https://cdn.example.com". Or a file: js "./chart.js"|«{word}» ما تركب هنا تحت strict|السطر واحد من هذي: everyone read Notice, signup, page /login, GET /api/health. أو موقع، بـ https واسمه بس: http أو image أو video أو audio أو embed أو font وبعدها "https://cdn.example.com". أو ملف: js "./chart.js"
P063|"{word}" does not fit here in audit|A line is one of these: read when me.role == admin, skip Visit, Post.body, show Staff.salary|«{word}» ما تركب هنا داخل audit|السطر واحد من هذي: read when me.role == admin، أو skip Visit, Post.body، أو show Staff.salary
P061|{name} belongs on {tags}|Nothing else has a use for it. Move it there, or remove it.|{name} مكانها {tags}|ما لها شغل على غيرها. انقلها له، أو احذفها.
P060|dash takes numbers, not "{got}"|The length of each piece, then the space after it: dash "4 2"|dash تاخذ أرقام، مو «{got}»|طول القطعة ثم الفراغ بعدها: dash "4 2"
P059|{tag} takes its text before its styles|Write the text first: h1 "Hello" size 3rem. If its words are in elements under it, give it an empty text: h1 "" size 3rem|{tag} ياخذ نصه قبل التنسيقات|اكتب النص أول: h1 "أهلًا" size 3rem. ولو كلامه في عناصر تحته، عطه نص فاضي: h1 "" size 3rem
N024|No font called "{name}" in theme|Add it: theme, then {name} "Font name" from "/fonts/file.woff2"|ما فيه خط باسم «{name}» في theme|أضفه: theme، وتحته {name} "اسم الخط" from "/fonts/file.woff2"
W001|Views start with a capital letter|Rename it: {name}|أسماء view تبدأ بحرف كبير|غيّر الاسم: {name}
W002|This page has more than one title|Only the last one counts.|الصفحة لها أكثر من title|ينحسب الأخير بس.
W003|This line never runs|The line above always leaves.|السطر هذا ما يشتغل أبدًا|السطر اللي فوقه يطلع دايمًا.
W004|This always has a value, so the fallback is never used|Remove it.|هذا له قيمة دايمًا، فالبديل ما يستخدم|احذف البديل.
W005|This value is not used|Store it, show it, or remove the line.|القيمة ما انستخدمت|احفظها أو اعرضها أو احذف السطر.
W006|This can never be none, a plain dot is enough|Replace ?. with .|هذا ما يصير none، والنقطة العادية تكفي|بدّل ?. بـ .
W008|"{name}" is never used|Remove it, or start its name with _|«{name}» ما انستخدم|احذفه، أو ابدأ اسمه بـ _
W010|Visitors who ask for less motion will never see this|{name} does not run for them, so they see the style as it is: opacity 0. Leave opacity out, the motion hides it by itself. Or add still(opacity 1).|اللي يطلب حركة أقل ما راح يشوف هذا أبدًا|{name} ما تشتغل عنده، فيشوف الشكل مثل ما هو: opacity 0. احذف opacity، لأن الحركة تخفيه بنفسها. أو أضف still(opacity 1).
W009|"{name}" never changes|Declare it with let.|«{name}» ما يتغير|عرّفه بـ let.
`
export const MESSAGES = Object.fromEntries(RAW.trim().split('\n').map(l => { const [c, a, b, d, e] = l.split('|'); return [c, { en: [a, b], ar: [d, e] }] }))
