#!/usr/bin/env node
// خادم اللغة يشتغل بـ Node اللي داخل المحرر، وهذا أقدم. ما يحتاج قاعدة ولا خادم
if (parseInt(process.versions.node) < (process.argv[2] === 'lsp' ? 22 : 24)) { console.error(`Hariri needs Node.js 24 or newer. This is ${process.versions.node}. Get it from nodejs.org\nحريري يحتاج Node.js 24 أو أحدث`); process.exit(1) }
const W = process.emitWarning; process.emitWarning = (w, ...a) => { if (!/SQLite is an experimental/.test(String(w))) W.call(process, w, ...a) }
const { main } = await import('../src/cli/main.js'); await main(process.argv.slice(2))
