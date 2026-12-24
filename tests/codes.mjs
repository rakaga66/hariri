import fs from 'fs'
import { MESSAGES } from '../src/compiler/messages.js'
const used = new Set(); for (const f of fs.readdirSync('src/compiler')) if (f !== 'messages.js') for (const m of fs.readFileSync('src/compiler/' + f, 'utf8').matchAll(/'([LPNTSAIMXWQF]\d{3})'/g)) used.add(m[1])
console.log('missing', [...used].filter(c => !MESSAGES[c]), 'unused', Object.keys(MESSAGES).filter(c => !used.has(c)), 'incomplete', Object.entries(MESSAGES).filter(([, m]) => [...m.en, ...m.ar].some(x => !x)).map(x => x[0]))
