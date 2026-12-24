You need no other language before this one. You need a computer, a text editor and half an hour for each chapter.

## Get a project

After [installing](/start), open a terminal and type:

```sh
hariri new my-site
cd my-site
hariri dev
```

Open `http://localhost:3000` in the browser and the file `main.hariri` in your editor. Keep them side by side: every time you save, the page updates by itself.

## Write the page

Delete everything in the file and write this:

```hariri
app "The coffee shop"

page /
  title "Home"
  h1 "Coffee roasted every morning"
  text "Open from 6 in the morning to 11 at night."
  link "Find us on the map" to "https://maps.example.com"
```

Save, and look at the page.

## What you wrote

* `app` is the name of your site.
* `page /` is a page whose address is `/`, the home page.
* `title` is the name shown in the browser tab and in search results.
* `h1` is the big heading, `text` a paragraph, `link` a link.

**The space at the start of a line matters.** The lines below `page` start two spaces in, and that is what makes them part of it. `hariri format` makes every level two spaces. A line that fits no level is an error that says how many spaces would fit there, because guessing could change what the program means.

## The same words in Arabic

Every keyword has an Arabic twin. This is a complete program too:

```hariri
تطبيق "محل القهوة"
  لغات ar

صفحة /
  عنوان_الصفحة "الرئيسية"
  عنوان "قهوة تتحمّص كل صباح"
```

`hariri format --ar` turns a file into Arabic words, and `hariri format --en` turns it back.

## When you make a mistake

Write `titel` instead of `title` and save. A message shows where the mistake is and what you probably meant:

```hariri wrong
page /
  titel "Home"
  h1 "Hello"
```

There is nothing to memorise. The message is enough.

> Try it: add a "Menu" part with an `h2` heading and three paragraphs under it.
