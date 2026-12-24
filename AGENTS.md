# Hariri

A small language for whole websites, and for films, with its compiler, runtime, command line, language server, editor extension and website. Everything here is plain JavaScript modules for Node 24 or newer, with no packages. The language is new: do not guess its syntax from another one.

## Writing Hariri

Read [skills/hariri/SKILL.md](skills/hariri/SKILL.md) before you read or write any `.hariri` file. The files beside it hold the rest. From this folder the command is `node bin/hariri.js`, for example `node bin/hariri.js check examples/05-shop`.

## Changing the language

| Folder | What is in it |
|---|---|
| `src/compiler` | Lexer, parser, checker, code generator, formatter, messages. It imports nothing from Node, since it also runs in the Playground |
| `src/runtime` | What the made programs use: server, browser, databases, testing |
| `src/cli`, `src/lsp` | The commands, films, reading clips, packages, the language server |
| `tests` | Run them all with `node tests/all.mjs`, or one group with `node tests/all.mjs language` |
| `docs`, `LANGUAGE_SPEC.md`, `GRAMMAR.ebnf` | The documentation, in Arabic and in English |
| `site` | The website and the Playground, written in Hariri |

[ARCHITECTURE.md](ARCHITECTURE.md) explains how the parts meet. Rules that must stay true:

* The same source gives the same bytes. No time, no random number and no network in the compiler.
* A secret never reaches a browser, and a rule that asks about `me` never lets a stranger in. Every hole that was found has a test in `tests/guard.mjs`: add one with each fix.
* A new word goes into `src/compiler/vocab.js` or `types.js` with its explanation in both languages, and its Arabic twin into `src/compiler/arabic.js`.
* A new message goes into `src/compiler/messages.js` in both languages, with the cause and the fix, and a program that causes it goes into `tests/wrong.mjs`.
* Change the grammar file together with the parser: `node tests/grammar.mjs` compares them.
* Every example in the documentation is compiled by `node tests/docs.mjs`. The Arabic and the English pages have the same headings. Links between them are files, such as `films.md`: the site turns them into pages.
* These are made by tools, so change their source: `GUIDE_AR.md`, `ROADMAP.md`, `FEATURES_STATUS.md`, `docs/ar/reference.md` (from `site/reference.ar.md`), `docs/*/words.md`, `site/gen`, `llms.txt`, `llms-full.txt`, and all of `skills/hariri` except `SKILL.md`. `node tools/make.mjs` makes everything again.
* Numbers in the documentation come from a real measurement in `bench/results.json`. Never write one by hand.
