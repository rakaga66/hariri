# Roadmap

We give no dates. This is what works today and what comes next, in order.

## Working in 0.3

* The whole compiler: reading, checking types and permissions, generating code and source maps.
* Pages, stores, rules, accounts, live updates, file uploads, scheduled work and APIs.
* Design and motion: gradients, layers, named grids, states, motion that follows the scroll, changes between pages, a canvas to draw on, dragging and the wheel.
* The commands `new dev check test build run format add remove install pack`.
* Films: scenes, footage, sound, captions, themes, checks and export, and reading a finished clip into code.
* Guides for Claude and other assistants, inside every new project.
* The editor extension: colours, completion, errors, go to definition, rename and formatting.
* Strict mode (`strict`) and the audit log (`audit`) for the programs of companies.
* Arabic and English in keywords, messages and sites.
* Tested on Windows 11 with Chrome and Edge.

## Next

1. **Testing on macOS, Linux, Firefox and Safari.** Nothing in the code is made for Windows or Chrome only, but we have not tried it there.
2. **Moving data when a store changes.** Adding or removing a field happens by itself today. Renaming one is read as a removal and an addition, and there should be a way to say it is the same field.
3. **PostgreSQL**, and more than one server for the same site.
4. **Mail and payments** as official packages, instead of writing the `http` request yourself.
5. **Signing in with Google and Apple**, and two-step codes.
6. **A public place for packages.** Today a package is installed from a folder, an address or git.
7. **Speed of large tables.** React creates a thousand rows faster than we do today. The numbers are in the [comparison](../../bench).

8. **What the web has and Hariri has no word for yet**, such as text that flows around a shape and counters. The list is at the end of [HTML, CSS and JavaScript in Hariri](from-html.md).

## What we will not do

* Settings for the formatter. There is one style for everyone.
* AI inside the compiler. It has to stay predictable and work without the internet.
* Measuring how you use it, or sending anything from your machine.
