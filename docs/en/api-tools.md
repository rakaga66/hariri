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
