<!-- Written by tools/skill.mjs. Change the source, not this file -->
# Every message of the compiler

Search it for a code, for example `grep T022 errors.md`.

In this file: Letters and spaces · Writing · Names · Types · Server and permissions · Reach and reading · Languages · Films · Files · Work inside small functions · Examples · Warnings

## Letters and spaces

| Code | Message | Fix |
|---|---|---|
| `L001` | Tab used for indentation | Use two spaces per level. `hariri format` fixes this for you. |
| `L002` | This line starts with … spaces, and only … or … would fit here | Lines of one block start at the same place: two spaces for each level. |
| `L003` | "…" is not part of the language | Remove it, or put it inside quotes if it is text. |
| `L004` | Unknown unit "…" | Known units: … |
| `L005` | This text is never closed | Add a closing quote ". For several lines use """ … """. |
| `L006` | "\…" is not a known escape | Known escapes: \n \t \" \ \{ \} \u{…} |
| `L007` | This "{" is never closed | Close it with "}", or write \{ for a literal brace. |
| `L008` | ";" is not needed | Delete it. The end of the line ends the statement. |
| `L009` | Text goes between "double quotes" | Replace each … with " |

## Writing

| Code | Message | Fix |
|---|---|---|
| `P001` | Expected … but found … | Check the syntax just before this point. |
| `P002` | Unexpected … | Each statement goes on its own line. |
| `P003` | Expected an indented block, found … | Put the contents on the next line, two spaces further in. |
| `P004` | This line is indented but nothing above opens a block | Remove the spaces at the start. |
| `P005` | … cannot start a top-level declaration | Start with: app, theme, use, store, shape, kind, fn, view, page, layout, look, motion, film, api, every, seed, secret, test, let or var. |
| `P006` | "…" is not allowed here | Choose one of: … |
| `P007` | Plain text is required here | Remove the {…} parts. |
| `P008` | "…" is an interface element and cannot appear inside an action | Move it to a page or view. |
| `P009` | A page describes what is shown; it cannot assign directly | Put the assignment inside an event: button "…" -> x = 1 |
| `P010` | This is not something a page can show | Start the line with an element such as text, button or row. |
| `P011` | A block "if" does not use "then" | Write the condition, then the block on the next line. "then" is only for one-line values. |
| `P012` | This only works directly inside a page or view | Move it out of the action. |
| `P013` | "if" must come right after the style it controls | Example: strike if done |
| `P041` | "…" does not go here in … | The order is: …. For more than one, write … again. |
| `P042` | "…" has to say for whom | For all visitors: … everyone. For the owner of the row: … when owner == me |
| `P014` | … takes at most … value(s) here, then styles | A calculated value goes in brackets: (a ?? b). If this is a style, check its spelling. |
| `P015` | … cannot contain other elements | Put them next to it instead. |
| `P016` | … needs one of: … (found …) | Example: … … |
| `P017` | … needs a … value after it | Example: gap 4, color brand, after 200ms |
| `P018` | Comparisons cannot be chained | Write: a < b and b < c |
| `P019` | Give the fields in braces | Example: add … {title: "Milk"} |
| `P032` | A block has no "…" | Delete it. The lines of a block go under this one, two spaces further in. |
| `P033` | "=" stores a value, it does not compare | Compare with "==". |
| `P034` | A choice between two values is written with if | For example: if n > 1 then "many" else "one" |
| `P035` | The type comes right after the name, without ":" | For example: let count int = 1 |
| `P036` | This "…" belongs to nothing | "else" goes right after the block of an "if" or a "for", and "catch" after the block of a "try", starting at the same place. |
| `P020` | Empty {} in text | Put a value inside, or write \{\} for literal braces. |
| `P021` | "…" is written "…" in Hariri | Replace it with …. |
| `P022` | Expected a value but found … | A value is text, a number, a name, a list […] or a record {…}. |
| `P023` | "while" cannot be used to build a page | Use "for item in list". |
| `P024` | "return" with a value is only for functions | Remove the value. |
| `P025` | This is only available in tests | Put it inside: test "…" |
| `P026` | "together" may contain only "let" lines and calls | They all run at the same time, so none may depend on another. |
| `P027` | "…" is only for loops | Use it inside "for" or "while". |
| `P028` | "slot" belongs in a view or layout | It marks where the caller's content goes. |
| `P030` | "…" is an action, and a page only describes what is shown | Put it inside an event, for example: button "Save" -> … or on start |
| `P031` | … needs a value | Write it after the name, for example: text "Hello" or field user.name "Name" |
| `P037` | "…" after "is" is a pattern, so it takes no value from here and gives none | To compare with a value write ==. To use what a case holds, write match. To skip it, write _. |
| `P038` | "…" is not needed | Delete it. Hariri waits by itself for what takes time, a record is written {…}, and other files can already use every name of a file. |
| `P039` | An address is not an action | After "->" write: go /path. A link needs no "->": link "Name" to /path |
| `P040` | "ease curve" takes four numbers, and nothing else does | Two points of the curve, the first and third from 0 to 1: ease curve .07 0 .12 1 |
| `P043` | "…" in an address is plain text here, so nothing else would open this page | For a part that changes write … |
| `P044` | Hariri has no <tags> | Write the element by its name. What is inside it goes under it, two spaces further in: text "Hello" under column. |
| `P045` | This is nested too deeply | Split it into steps, each with a name: let a = … |
| `P029` | "saved" is only for a var at the top of the file | Move the var above the pages. Then it stays in the visitor's browser. |
| `P046` | … needs at least two colours | For example: bg …(brand, paper). One colour alone is: bg brand |
| `P047` | … takes one plain colour | Gradients and pictures go in bg, color and mask. |
| `P048` | … needs a value written out here | It goes into the stylesheet when the program is built. For example: … |
| `P049` | These zones do not make a grid | Every line has the same number of names, and each name covers one rectangle. A dot is an empty cell. |
| `P050` | say only works in a layer | Write it inside behind(…), front(…) or marker(…): front(say "New") |
| `P051` | …(…) does not work here | group and not hold a state: group(hover(color brand)), not(first(edge top)). behind, front and other parts come last: hover(front(opacity 1)). |
| `P052` | … cannot change with …(…) | It is part of the element, not of its style. Use a condition: … if … |
| `P053` | reveal and scrub both follow the scroll | Keep one of them. |
| `P054` | A condition does not go inside …(…) | Put it after the bracket: …(…) if … |
| `P055` | tween goes in a let of a page or a view | let shown = tween(total, 600ms) |
| `P056` | This address has to start with a fixed https site | The browser only opens frames from sites the program names: embed "https://www.youtube-nocookie.com/embed/{id}" |
| `P057` | on … works only inside … | Write it under the element, two spaces in: canvas 600 300, then on draw pen -> |
| `P058` | … is not in its place | It goes straight inside a table: thead before the rows, tfoot after them. |
| `P062` | "…" does not fit here under strict | A line is one of these: everyone read Notice, signup, page /login, GET /api/health. Or a site, https and its name only: http, image, video, audio, embed or font "https://cdn.example.com". Or a file: js "./chart.js" |
| `P063` | "…" does not fit here in audit | A line is one of these: read when me.role == admin, skip Visit, Post.body, show Staff.salary |
| `P061` | … belongs on … | Nothing else has a use for it. Move it there, or remove it. |
| `P060` | dash takes numbers, not "…" | The length of each piece, then the space after it: dash "4 2" |
| `P059` | … takes its text before its styles | Write the text first: h1 "Hello" size 3rem. If its words are in elements under it, give it an empty text: h1 "" size 3rem |

## Names

| Code | Message | Fix |
|---|---|---|
| `N001` | "…" is already defined here | Pick another name. |
| `N002` | There can be only one … | Merge the two declarations. |
| `N003` | … has no "…" | Check the name in that file. |
| `N004` | … has no field "…" | Check the spelling, or add the field to …. |
| `N005` | … is written twice | Every page needs its own path, and under strict every api too. |
| `N006` | … has no case "…" | Cases: … |
| `N007` | No built-in icon called "…" | See the icon list in the reference, or use an image. |
| `N008` | No element or view called "…" | Define it with: view … |
| `N009` | … has no parameter "…" | Check the parameter names. |
| `N010` | No style or look called "…" | Define one with: look … = … |
| `N011` | No motion called "…" | Define one with: motion … |
| `N012` | "…" means two things here: a field of …, and a variable outside | Rename the variable. Then "…" is clearly the field. |
| `N013` | "…" is a …, not a value | Use it in its own place. |
| `N014` | "…" depends on itself | Break the loop. |
| `N015` | "…" is a function | Call it with parentheses: …(…) |
| `N016` | "…" is not defined | Declare it with let or var, or check the spelling. |
| `N017` | … has no "…" | Check the standard library reference. |
| `N018` | No store called "…" | Declare it with: store … |
| `N020` | "…" is a word of the language, so it cannot be a name | Pick another name. |
| `N021` | JavaScript gives every object a "…", so a field cannot have this name | Pick another name. |
| `N019` | No page answers … | Create the page, or fix the link. This would be a dead link for visitors. |
| `N022` | No theme called "…" | Define one with: theme … |
| `N023` | The main theme has no colour "…" | Add it to "theme" first. "…" can only change what is there. |
| `N024` | No font called "…" in theme | Add it: theme, then … "Font name" from "/fonts/file.woff2" |

## Types

| Code | Message | Fix |
|---|---|---|
| `T001` | … takes … type(s), got … | Write them as …<…> |
| `T002` | No type called "…" | Types: text, num, int, money, flag, time, duration, email, url, password, image, file, list …, map …, or your own store, shape or kind. |
| `T003` | A store cannot keep a … | Store plain data only. |
| `T004` | … promises … but some path returns nothing | Add a "return" at the end. |
| `T005` | A path part cannot be a … | Use text, int or a kind. |
| `T006` | Expected … but this is … | Change the value, or the declared type. |
| `T007` | This produces no value | Call it on its own line inside an action. |
| `T008` | After "else" the code must leave (return, fail or go) | Otherwise the name below would have no value. |
| `T009` | Only stored rows can be deleted, this is … | To remove from a list use list.remove(x). |
| `T010` | "…" was declared with let, so it never changes | Declare it with: var … = … |
| `T011` | "…" cannot be assigned | Only var names, their fields, and stored rows can change. |
| `T012` | "…" may be none, so .… may not exist | Use …?.…, or check first: if … |
| `T013` | This pattern is … but the value is … | Match against values of the same type. |
| `T014` | … takes … value(s), got … | Check the parameters. |
| `T015` | Not every case is handled: … | Add the missing case(s), or a final _ => … |
| `T016` | … edits …, but this is … | Pick the input that fits the type. |
| `T017` | choice needs the options | Example: choice city "City" from cities |
| `T018` | native needs a call to a JavaScript function | Example: native drawMap(points) |
| `T019` | A … cannot be shown as text | Show one of its fields, or join the list. |
| `T020` | … needs "…" (…) | Add it, or give the parameter a default. |
| `T021` | A condition must be yes or no, this is … | Compare it, for example: … > 0 or not ….empty |
| `T022` | "…" may be none, but … is required | Give a fallback: … ?? … or check first: if … |
| `T023` | … is outside the allowed range …..… … | The type declares this limit. |
| `T024` | These two do not fit together: … and … | Both sides must have the same type. |
| `T025` | … has no [ ] | Only lists and maps can be indexed. |
| `T026` | A list range needs both ends | Example: 1..10 |
| `T027` | The type of "…" is not known yet | Add a type to the parameter. |
| `T028` | … needs values: …… | Call it with parentheses. |
| `T029` | … needs numbers, this is a list of … | Say which field: .…(.price) |
| `T030` | Text and … cannot be added with + | Put the value inside the text: "… {src}" |
| `T031` | … … … has no meaning | Check the units on both sides. |
| `T032` | … and … can never be equal or ordered | One of the sides is probably wrong. |
| `T033` | Division by zero | The result does not exist. |
| `T034` | A list cannot be ordered by … | Order by text, a number, time or yes/no. |
| `T035` | add … is missing: … | These fields have no default and are not optional. |
| `T036` | "…" calls itself, so its result type must be written | Example: fn …(…) int |
| `T039` | A small function always gets every value, so "…" cannot have a default | Take the default out, or write a full fn. |
| `T040` | "unique" compares one value with another, and … has no fixed order | Keep the part that must not repeat in a field of its own, and make that one unique. |
| `T041` | "..." cannot copy … here: its fields are not known while compiling, so all of them would be lost | Give it a shape first: j.as(Shape), or write the fields one by one: title: … |
| `T038` | … contains itself with a bigger type every time, so it never ends | Inside …, use it with the same types it was given. |
| `T037` | "…" is …, it cannot be called | Remove the parentheses. |

## Server and permissions

| Code | Message | Fix |
|---|---|---|
| `S001` | A secret would reach … | Secrets stay on the server. Send a result instead of the secret itself, for example hash(…) or same(…). |
| `S002` | This needs a browser, but the code runs on the server | Return a value, and act on it from the page. |
| `S003` | Nobody is allowed to … … | Add a rule to the store, for example: … … |
| `S004` | … has "login by" but no password field | Add: password password |
| `S005` | "…" is a secret; pages run in the browser | A page cannot ask about it either, for example in if or where. Use it inside a server function and call that function. |
| `S006` | "…" lives in each visitor's browser; the server cannot see it | Pass it as a parameter. |
| `S007` | There are no accounts in this app yet | Add "login by email" to the store that holds your users. |
| `S008` | "…" works on the server only | Put it inside a function and call the function from here. |
| `S009` | Calls to other services go through the server | Put http inside a function: fn load() = http.get(…) |
| `S010` | "…" is protected, a sign-up form cannot set it | Leave it out so the default is used. Change it later from an allowed account. |
| `S011` | "…" needs the server and the browser at once | Split it in two: one for the data, one for the page. |
| `S012` | "…" ignores the store rules, so it must say who may call it | Example: trusted fn …(…) needs me |
| `S013` | "…" takes a value of any kind, so a secret could leak through it | Say that it takes a secret: … secret text |
| `S015` | "…" looks like settings or keys, and include would copy it into the app | Keep keys in environment variables and read them with: secret NAME |
| `S014` | "…" is set once, when the app starts, and is the same for everyone | Data, the visitor and the network change. Put this in a function: fn …() = … |
| `S018` | The default of "…" has to be a plain value | A default of … is filled in on the server and in the browser. Pass the value where you write …(…) |
| `S019` | This waits for something outside the app, and a … has to answer at once | Get the answer before, and keep it with let or in the store. |
| `S020` | This changes data, and a rule only answers yes or no | A rule runs on every read. Make the change in the function that needs it. |
| `S021` | "needs" on a page is asked before any data arrives, and this needs data | Use what is known already, like me and the address. For a row, ask inside the page: let x = Post(id) else go / |
| `S022` | "…" is a shared style, and this needs data | Read the value in the page or the view, and choose the style there. |
| `S023` | A GET address only reads, and this one changes something | Browsers, search engines and link previews open GET addresses on their own. Use api POST for a change. |
| `S017` | "…" of … has its own read rule, and that rule is lost when the row is used as … | Take the row itself, or write out the fields you need, for example: …: row.… ?? "" |
| `S016` | "…" changes data, and a page is drawn again and again | Call it from an event, for example: on start, or button "Save" -> … |
| `S025` | Anyone can reach this without signing in: … | Close it (a rule such as: when me, or: needs me), or write it in the list under strict: everyone … |
| `S026` | The audit log is only read, and only by people who are signed in | The app writes it by itself, and nobody can add to it, change it or delete from it. Say who may read it: read when me.role == admin |
| `S027` | JavaScript is outside the checks of the language, and strict does not list … | Read the file, then write it under strict: js "…" |
| `S028` | strict does not list … | If the app has to use that site, write it under strict: … "…" |
| `S029` | Under strict a password is 12 letters or more | Write password alone, or a longer limit: password 14..100 |
| `S030` | "…" is listed under strict, and the program has no use for it | Delete it. The list says exactly what is open, no more and no less. |
| `S031` | This address is put together while the app runs, so strict needs to know where it may go | Write the sites under strict, and the server refuses all others: http "https://api.example.com" |
| `S032` | … holds a file, and under strict json does not turn into a file | Nobody checked whose file it is. Take the file by itself, with its own type: fn keep(photo image) |
| `S033` | "…" works in the browser only, and a page is first drawn on the server | Call it from an event and keep the result in a var, for example: on start, or button "Show" -> … |
| `S034` | signup names every field, so that a visitor cannot send one more, such as a role | Write them one by one: signup({email: email, password: password}) |
| `S035` | needs asks about …, and the value … takes when it is left out reaches outside the function | Nobody has been let in yet at that point. Give … a type with ? and no value, and work it out in the body: let v = … ?? … |
| `S036` | What is inside this … is not known here, and under strict it could be a file | Write its type where the json is read, for example: let p …<int>? = j.as(…) |
| `S024` | A film shows the same thing every time, and this can change | "…" cannot read stores, the visitor, the network, the time or a random number. Give it the value as an input: film …(price num = 5) |

## Reach and reading

| Code | Message | Fix |
|---|---|---|
| `A001` | … has no label | Screen readers need one: … value "Label". Or add: spoken "Label" |
| `A002` | image has no description | Add alt "what it shows", or decorative if it carries no meaning. |
| `A003` | … has no readable name | Add text, or spoken "…" for an icon-only …. |
| `A004` | link goes nowhere | Add: to /path |
| `A005` | Heading … skips a level | Use … here, and size to change how it looks. |
| `A006` | Hard to read: contrast is …, it needs … | … on … in … mode. Change one of them, or name the colour in theme with a version for each mode: accent #a04000 dark #ffb27a |

## Languages

| Code | Message | Fix |
|---|---|---|
| `I001` | This text has languages but the app declares none | Add to app: languages … |
| `I002` | Missing translation: … | Every text must cover all the app's languages. |
| `I003` | "…" is not one of the app's languages (…) | Add it to "languages", or remove this text. |

## Films

| Code | Message | Fix |
|---|---|---|
| `F001` | "…" only works inside a film | Start one with: film name |
| `F002` | "…" does nothing in a film | A film has no visitor to click or scroll, and its time is exact. Move things with enter, exit, play, after, until and clock. |
| `F003` | "…" cannot be here | It belongs directly in: … |
| `F004` | No file "…" in the project | Write the path from the project folder, for example "footage/talk.mp4". |
| `F005` | This scene has no length | Write it after the name: scene 3s. Or write from and to on its footage. |
| `F006` | The cut at … falls inside the word "…" | The word runs from … to …. Cut before or after it. |
| `F007` | "…" is not a list of word times | It is JSON: [{"word": "hi", "start": 0.2, "end": 0.5}] in seconds, or what Whisper writes. |
| `F008` | This part ends before it starts | "to" has to come after "from". |
| `F009` | This number does not fit | … |
| `F010` | A film cannot take … as an input | Inputs are plain values: text, int, num, flag, duration, color, and lists or records of them. |
| `F011` | The film "…" has no scene | Add one: scene 3s |
| `F012` | "…" does not belong to … | It takes: … |
| `F013` | "…" cannot depend on an "if" | Put the whole scene inside the if. |
| `F014` | "…" counts from the start of the scene, but this part appears later | Leave the "if" out and write "after 2s" on the element. |
| `F015` | "…" changes how "…" looks, and this project keeps it as filmed | Remove it here, or take the file out of "keepLook" in hariri.json. |
| `F016` | The path of the word times has to be fixed | Write it in quotes: words "footage/talk.json" |
| `F017` | … needs a file | Write its path after the name: … "…" |
| `F018` | A page has no frames, so "…f" means nothing here | Write the time: 200ms. "f" counts frames inside a film. |
| `F019` | "…" takes values written as they are | Write …. A calculated value does not work here. |
| `F020` | "says" needs the voice and its word times | Add to the film: voice "sound/voice.wav" words "sound/words.json" |
| `F021` | The voice does not say "…" here | From this point it says: …. Write the words the way the word times file has them, in the same order. |
| `F022` | These words are in no scene: … | Add them to the "says" of the scene that shows them. |
| `F023` | This scene is between two scenes that follow the voice, so it needs a length | Write it: scene 1s, or write what is said in it: scene says "..." |
| `F024` | No time is left for this scene | The scenes after it start before it does. Shorten them, or their "early". |
| `F025` | "…" reads the words of a scene that follows the voice | Write what is said in the scene: scene says "..." |
| `F026` | "…" is not said in this scene | It says: … |
| `F027` | "ending" counts back from the end of a scene, and there is no scene with a known length here | Write it straight inside a scene: after ending(4f). To use it in a view, send it as a value |

## Files

| Code | Message | Fix |
|---|---|---|
| `M001` | Cannot find "…" | Paths start with ./ and packages are added with: hariri add |
| `M003` | "…" is outside the project folder | Move it inside the project, or name its folder in hariri.json: "include": ["../shared"] |
| `M002` | include needs a fixed path | Write it in quotes, for example include("./about.md"). Only {lang} may change, for one file a language. |

## Work inside small functions

| Code | Message | Fix |
|---|---|---|
| `Q001` | A store cannot be read inside a small function | Read it first with "let", or use "for". Otherwise it would ask the server once per item. |
| `Q002` | … has to wait, and small functions cannot wait | Use a "for" loop. |

## Examples

| Code | Message | Fix |
|---|---|---|
| `X001` | This example is wrong: got … | Either the function or the example has a mistake. |
| `X003` | The compiler failed on this line: … | This is a bug in Hariri, not in your program. Try writing the line another way, and report it with the code that caused it. |
| `X002` | This example cannot run while compiling: … | Examples use pure functions only. |

## Warnings

| Code | Message | Fix |
|---|---|---|
| `W001` | Views start with a capital letter | Rename it: … |
| `W002` | This page has more than one title | Only the last one counts. |
| `W003` | This line never runs | The line above always leaves. |
| `W004` | This always has a value, so the fallback is never used | Remove it. |
| `W005` | This value is not used | Store it, show it, or remove the line. |
| `W006` | This can never be none, a plain dot is enough | Replace ?. with . |
| `W008` | "…" is never used | Remove it, or start its name with _ |
| `W010` | Visitors who ask for less motion will never see this | … does not run for them, so they see the style as it is: opacity 0. Leave opacity out, the motion hides it by itself. Or add still(opacity 1). |
| `W009` | "…" never changes | Declare it with let. |
