# Install and start

## What you need

* Windows 10 or 11. The same files run on macOS and Linux, but we have not tested them there yet.
* [Node.js](https://nodejs.org) version 24 or newer. Hariri uses the SQLite database that comes with it.

Check the version:

```sh
node --version
```

## Install Hariri

1. Get `hariri-0.4.0.zip` from the [releases page on GitHub](https://github.com/rakaga66/hariri/releases/latest) and unpack it.
2. Right-click `install.ps1` and choose Run with PowerShell. Or from a terminal:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

The installer copies Hariri to `%USERPROFILE%\.hariri-lang` and adds it to the PATH of your account. It needs no administrator rights and downloads nothing.

Open a new terminal and try:

```sh
hariri version
```

To remove it later (your projects stay):

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.hariri-lang\uninstall.ps1"
```

## The editor

The extension gives you colours, completion, errors under the line while you type, go to definition, and formatting on save. It is in the `editor` folder of the same zip file, called `hariri-0.4.0.vsix`. Without it the editor opens `.hariri` files as plain text.

For VS Code and Antigravity, the installer can add it too:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Editor
```

Or add it yourself:

1. Open the Extensions tab in the editor.
2. From the menu with three dots choose Install from VSIX.
3. Pick the file.

Then open a `.hariri` file and press the run button at the top right of the editor. The page opens beside it.

## Claude and other assistants

Hariri is newer than the assistants, so they would guess it wrong. Every project that `hariri new` makes has `AGENTS.md`, `CLAUDE.md` and `GEMINI.md`, which send them to `hariri guide`: the whole language on one page, with the rest behind it. It comes from the version you installed and needs no internet.

The repository of the language on GitHub is `rakaga66/hariri`, and it gives three more ways:

* **A chat in the browser, such as ChatGPT**: give it one file with the whole language, `https://raw.githubusercontent.com/rakaga66/hariri/main/llms-full.txt`.
* **Codex, Cursor, Copilot, Gemini CLI and Claude Code**, once for all your projects:

```sh
npx skills add rakaga66/hariri --skill hariri -g
```

* **Claude Code**, with compiler messages after each edit:

```sh
claude plugin marketplace add rakaga66/hariri
claude plugin install hariri@hariri
```

## Your first project

```sh
hariri new my-site
cd my-site
hariri dev
```

Open `http://localhost:3000`. Change `main.hariri` and save, and the page updates by itself.

Want to begin from a finished example? Type `hariri new shop --from 05-shop`. All the names are on the [examples page](../../examples).

Next: [chapter one](learn/1.md).
