# Hariri · حريري

One language for a whole web app: the page with its style and motion, the data and the rules about who may touch it, and the server code. You write it in a `.hariri` file, and the compiler decides what runs in the browser and what runs on the server. The same language draws videos.

[العربية](README.md)

The website is [rakaga66.github.io/hariri](https://rakaga66.github.io/hariri/en/). Try the language in your browser, with nothing to install, in the [Playground](https://rakaga66.github.io/hariri/en/play/).

```hariri
app "Notes"

store Note
  body text 1..200
  at time = now
  read, create, delete everyone

page /
  title "Notes"
  var draft = ""
  h1 "Notes"
  form
    field draft "New note"
    button "Add" primary
    on submit
      add Note {body: draft}
      draft = ""
  list
    for n in Note by at desc
      item
        text n.body
```

This is a complete app: a database, checks on both sides, and live updates between windows.

## Install on Windows

You need [Node.js](https://nodejs.org) 24 or newer. There are no other packages, and installing needs no internet. Get `hariri-0.4.0.zip` from the [releases page](https://github.com/rakaga66/hariri/releases/latest), unpack it, open a terminal in its folder, and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

Then open a new terminal:

```powershell
hariri new my-site
cd my-site
hariri dev
```

The editor extension (VS Code and Antigravity) is `editor/hariri-0.4.0.vsix`: run the installer with `-Editor`, or in the Extensions tab choose Install from VSIX.

## Learn it

Start with [Install and start](docs/en/start.md), then the seven chapters, beginning with [the first page](docs/en/learn/1.md). For the look of a page read [Design and motion](docs/en/design.md), and if you come from the web, [HTML, CSS and JavaScript in Hariri](docs/en/from-html.md). After them come the [reference](LANGUAGE_SPEC.md) and [every word and command](docs/en/words.md). Fourteen complete projects are in `examples/`. The website has a Playground that runs in the browser: `node bin\hariri.js dev site`.

## Teach it to your AI agent

Hariri is not in the training of any model, so an agent that guesses will be wrong. Give it the language in the way that fits it:

| You use | What to do |
|---|---|
| Any agent, in a project made by `hariri new` | Nothing. `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` in the project send it to `hariri guide` |
| Codex, Cursor, Copilot, Gemini CLI or Claude Code, for all your projects | `npx skills add rakaga66/hariri --skill hariri -g` |
| Claude Code, with compiler messages after each edit | `claude plugin marketplace add rakaga66/hariri` and then `claude plugin install hariri@hariri` |
| ChatGPT, Claude or Gemini in the browser | Give it this one file: `https://raw.githubusercontent.com/rakaga66/hariri/main/llms-full.txt` |

The agent should run `hariri check` after each change. Every message says what is wrong, where, and how to fix it. The second and third rows follow the documentation of those tools and have not been tried yet.

## For companies

`strict` under `app` makes the compiler refuse everything that is open to a visitor, every outside site and every JavaScript file, unless the program lists it by name. `audit` keeps who changed what and when, and tampering with it shows. `hariri strict` writes the list from your program. The [reference](LANGUAGE_SPEC.md#23-strict-mode-and-the-audit-log) has the details and the limits, and [examples/14-company](examples/14-company/main.hariri) is a whole program. No independent security firm has examined Hariri yet.

## Status

Version 0.4, tried on Windows 11 with Chrome and Edge. It has not been tried on macOS, Linux, Firefox or Safari. It runs on one server with a SQLite database. [FEATURES_STATUS.md](FEATURES_STATUS.md) says what was verified and how, and [ROADMAP.md](ROADMAP.md) says what is missing. Both are in Arabic.

License: [MIT](LICENSE). The website's IBM Plex fonts are under the [OFL](site/public/fonts/OFL.txt). The site's name and first headline are drawings made with the thmanyah typeface, and the MIT license does not cover them.
