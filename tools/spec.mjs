// يملأ جداول المواصفة من كود المترجم نفسه، فما تختلف عنه
import fs from 'node:fs'
import { AR } from '../src/compiler/arabic.js'
import { METHODS, MUTS, FNS, HTTP } from '../src/compiler/types.js'
const f = 'LANGUAGE_SPEC.md'; let s = fs.readFileSync(f, 'utf8')
const put = (name, body) => { const a = `<!-- ${name} -->`, z = `<!-- /${name} -->`, t = a + '\n' + body + '\n' + z; s = s.includes(a) ? s.slice(0, s.indexOf(a)) + t + s.slice(s.indexOf(z) + z.length) : s.replace(name, t) }
put('ARABIC_TABLE', '| عربي | English | عربي | English | عربي | English |\n|---|---|---|---|---|---|\n' + (() => { const e = Object.entries(AR), o = []; for (let i = 0; i < e.length; i += 3) o.push('| ' + [0, 1, 2].map(k => e[i + k] ? `${e[i + k][0]} | \`${e[i + k][1]}\`` : ' | ').join(' | ') + ' |'); return o.join('\n') })())
const sig = (n, t) => t === '' ? n : t.startsWith('(') ? n + t : `${n} ${t}`
put('LIBRARY_TABLE', Object.entries(METHODS).filter(([, m]) => Object.keys(m).length).map(([k, m]) => `**${k === 'dur' ? 'duration' : k}** ${Object.entries({ ...m, ...(MUTS[k] ? Object.fromEntries(Object.entries(MUTS[k]).filter(([n]) => !m[n])) : {}) }).map(([n, t]) => `\`${sig(n, t)}\``).join(' ')}`).join('\n\n') + '\n\n**functions** ' + Object.entries(FNS).map(([n, x]) => `\`${sig(n, x.sig)}\``).join(' ') + '\n\n**http** ' + Object.entries(HTTP).map(([n, t]) => `\`http.${n}${t}\``).join(' ') + '\n\n`a`, `b` stand for any type. `=` after a type marks an argument you may leave out. `now`, `today`, `me`, `lang`, `dark` and `route` are always available.')
fs.writeFileSync(f, s)
