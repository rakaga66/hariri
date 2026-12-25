## Tests

A test opens the page, clicks and types like a visitor, on an empty database:

```hariri
store Entry
  name text 2..40
  read, create everyone

page /
  title "The book"
  var name = ""
  form
    field name "Your name"
    button "Sign"
    on submit -> add Entry {name: name}
  for e in Entry
    text e.name

test "a visitor signs"
  let p = visit /
  p.fill("Your name", "Noura")
  p.click("Sign")
  expect p.sees("Noura")
  expect Entry.count == 1

test "a short name is refused"
  expect add Entry {name: "N"} fails
```

`fails` says that something has to be refused. It also follows a call, a change or a deletion: `expect delete entry fails`.

Run them with `hariri test`. For small functions, write an example below them. It is checked on every compile:

```hariri
fn vat(price num) num = (price * 0.15).round(2)
  expect vat(100) == 15
```

## The final version

```sh
hariri build
hariri run
```

`build` makes a folder called `dist` with everything in it: the pages, the server and a file called `start.js`. `run` starts it on your machine so you can look.

* **A site without data:** `hariri build --static` makes plain files for any file hosting. If the site opens in a folder there, as on GitHub Pages, give its address so that every link starts in the right place: `hariri build --static --url https://me.github.io/my-site`.
* **A site with data:** needs a machine or server with Node.js 24. Copy `dist` there and run `node start.js`.

## Server settings

All of them are environment variables:

| Variable | What it does | When you leave it out |
|---|---|---|
| `PORT` | The port number | 3000 |
| `HOST` | The address it listens on. Use `0.0.0.0` to let other machines in | 127.0.0.1 |
| `HARIRI_DATA` | The folder for the database and uploaded files | `data` next to dist |
| `TRUST_PROXY` | Set it to `1` behind nginx, Caddy or Cloudflare | off |

Secrets you named with `secret` are read from the environment under the same name. While developing, put them in a file called `.env`, and never upload that file with your code.

Before you open it to people:

1. Put a server in front of it that gives you https, such as Caddy.
2. Copy the data folder every day. It is one SQLite file and a folder of uploads.
3. Run `hariri test` before each release.

## Where to go next

* [Examples](/examples): thirteen complete projects to open and change.
* [Reference](/reference): everything in the language.
* [Every word and command](/api).
