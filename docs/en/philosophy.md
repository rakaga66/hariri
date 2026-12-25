# Why it exists

A website with a database needs HTML, CSS, JavaScript, SQL and a server language, and code that ties them together. Most mistakes live in that tying: a field renamed here but not there, a condition written in the form and forgotten on the server, a secret key that travelled to the browser with some file.

Hariri is built on one idea: **every fact is written once, and the compiler takes it everywhere it is needed.**

When you write `name text 2..40` in a store, the compiler uses it in the form field, in the server's checks, in the database, and in the messages you see while typing. There is no second copy to fall behind.

## What we learned from the others

| Language | What hurts when building a site | What we did |
|---|---|---|
| HTML and CSS | Style lives far from the element, joined by names. Labels and picture descriptions get forgotten | Style sits next to the element, and a field without a label does not compile |
| JavaScript | `undefined` everywhere, silent conversions, hundreds of packages | Nothing must be checked before use, nothing converts silently, and no package is needed to begin |
| TypeScript | Types vanish at run time, so what arrives from the network is not checked | The same type is checked on the server and in the database |
| PHP | An easy start, but protection from SQL and HTML injection is up to the programmer | The same one-file ease, with protection as the compiler's job |
| Python | Indentation makes code readable, but mistakes appear only when it runs | We took the indentation and added types that are inferred |
| React, Vue and Svelte | The screen follows the state, but server, data and permissions are elsewhere | The same idea, carried all the way to the database |
| Rust | Error messages teach, and `match` covers every case. Ownership is heavy for website work | We took the messages and the matching, and leave memory to the JavaScript engine |
| Go | One tool, one format, fast compiling | One `hariri` command for everything, and one formatter with no settings |

We did not invent every piece. Languages such as Links, Ur/Web, Opa and Eliom wrote the browser and the server in one language before us, and we learned from them. What is new here is these things together in one small language:

## What sets it apart

1. **The compiler makes the cut.** You do not write where each line runs. It is known from the data the line touches.
2. **A page receives only what it shows.** Show the author's name and the name is sent, not the author's whole row.
3. **The server listens only to your pages.** There is no open API. The queries and changes it accepts are the ones written in your code.
4. **A secret has a type.** Anything that holds a secret is a secret too, and sending it to a browser does not compile.
5. **Examples are part of a function.** `expect` runs while compiling, so an example in the documentation cannot lie.
6. **Lists are live on their own.** A change in one window appears in the others without another line.
7. **Two languages at every level.** The words of your site, the compiler's messages and the keywords themselves come in Arabic and English.
8. **A page that does nothing sends no JavaScript.** Most pages of this site are like that, and it is written in Hariri.

All of it is plain, fixed computation. The compiler uses no AI and needs no internet, and the same file gives the same output every time.

## When it is not for you

This is version 0.4, and there are things it does not do:

* It runs on one server with an SQLite database. If you need dozens of servers or PostgreSQL, it is not for you yet.
* There is no large community and there are no thousands of ready packages. You can use JavaScript libraries, but you describe their functions yourself.
* It does not make phone apps.
* Nobody has used it in a large project for years. Do not put anything on it that you cannot afford to lose.

The numbers for and against us are on the [comparison page](../../bench), and the rest is on the [roadmap](roadmap.md).
