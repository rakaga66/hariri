// hariri strict: يكتب القائمة الجاهزة تحت app، من البرنامج نفسه. اللي يقراها يشوف كل باب مفتوح لأي زائر، وكل موقع يطلع له التطبيق
import { verify } from '../compiler/index.js'
import { reach } from '../compiler/open.js'
import { siteName } from '../compiler/parser.js'
import { hostFor, walk, Oops } from './project.js'

const ORDER = [t => /^page /.test(t), t => /^(read|create|change|delete) /.test(t), t => !/ /.test(t), () => true]
export function ready(P, over) {
  const v = verify(P.rel(P.entry), hostFor(P, over), { files: new Set(walk(P.public).map(f => '/' + f)) }), own = new Set(['S025', 'S027', 'S028', 'S030', 'S031']), errors = v.diags.filter(d => d.sev === 'error' && !own.has(d.code)); if (errors.length) return { diags: errors, mods: v.mods }
  if (!v.ck.app) throw new Oops('strict goes under the app line, and this program has none. Start the main file with: app "Name"'); const { open, sites, js } = reach(v.ck), L = ['  strict'], put = (word, xs) => { let l = ''; for (const x of xs) { if (l && l.length + x.length > 96) { L.push(l); l = '' } l += l ? ', ' + x : `    ${word} ${x}` } if (l) L.push(l) }
  const left = [...open.values()].map(o => o.text); for (const f of ORDER) put('everyone', left.filter(t => ORDER.find(g => g(t)) === f))
  const notes = []; for (const k of ['http', 'image', 'video', 'audio', 'embed', 'font']) { const at = sites.filter(q => q.kind === k), found = [...new Set(at.map(q => q.at).filter(Boolean))].sort(), known = found.filter(a => siteName(a, k)); for (const a of found) if (!known.includes(a)) notes.push(`${a} cannot be in the list${/^http:/.test(a) ? ': what goes there is not encrypted. Use https' + (k === 'http' ? '. Plain http is only for a server inside your own network, such as http://hr.internal:8080' : '') : ''}`); put(k, known.map(a => JSON.stringify(a))); const free = at.filter(q => q.at === null).length; if (free && (k === 'http' || !known.length)) notes.push(k === 'http' ? `${free} http address(es) are put together while the app runs. Write the sites they may reach: http "https://api.example.com"` : `${free} ${k} address(es) come from data. Pictures and sound from other sites stay hidden until you write the site: ${k} "https://cdn.example.com"`) }
  const past = v.ck.fns.filter(d => d.trusted && d.wire).map(d => d.name); if (past.length) notes.push(`These functions go around the rules of the stores, so read what each one lets through: ${past.join(', ')}`)
  put('js', [...js.values()].map(o => JSON.stringify(o.text))); return { text: L.join('\n') + '\n', notes, has: !!v.ck.strict, same: !!v.ck.strict && v.ok, open: open.size }
}
