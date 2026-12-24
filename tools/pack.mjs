// يجمع ملف ESM وكل اللي يستورده في سكربت واحد. يستخدمه موقع اللغة عشان يشغّل المترجم في المتصفح
import fs from 'node:fs'
import path from 'node:path'
import { minify } from '../src/compiler/bundle.js'
export function pack(entry, { name, small = true } = {}) {
  const ids = new Map(), out = [], needs = [], has = [], load = f => {
    f = path.resolve(f); if (ids.has(f)) return ids.get(f); const id = ids.size; ids.set(f, id); const ex = [], names = l => l.split(',').map(s => s.trim()).filter(Boolean).map(s => s.split(/\s+as\s+/)), at = s => load(path.join(path.dirname(f), s))
    let s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
      .replace(/^import \* as ([\w$]+) from '(\.[^']+)'.*$/gm, (_, n, p) => `const ${n} = $m[${at(p)}]`)
      .replace(/^import \{([^}]+)\} from '(\.[^']+)'.*$/gm, (_, l, p) => { const i = at(p); for (const [a] of names(l)) needs.push([f, i, a]); return `const {${names(l).map(([a, b]) => b ? `${a}: ${b}` : a).join(', ')}} = $m[${i}]` })
      .replace(/^export \{([^}]+)\} from '(\.[^']+)'.*$/gm, (_, l, p) => { const i = at(p); ex.push(...names(l).map(([a, b]) => `${b || a}: $m[${i}].${a}`)); return '' })
      .replace(/^export \{([^}]+)\}.*$/gm, (_, l) => { ex.push(...names(l).map(([a, b]) => b ? `${b}: ${a}` : a)); return '' })
      .replace(/^export (async function\*?|function\*?|class|const|let) ([\w$]+)/gm, (_, k, n) => { ex.push(n); return `${k} ${n}` })
    if (/^(import|export) /m.test(s)) throw Error(`pack: unexpected import or export in ${f}: ${/^(import|export) .*/m.exec(s)[0].slice(0, 100)}`)
    has[id] = new Set(ex.map(x => x.split(':')[0])); out.push(`$m[${id}] = (() => {\n${s}\nreturn {${[...new Set(ex)].join(', ')}}\n})();`); return id
  }
  const id = load(entry); for (const [f, i, a] of needs) if (!has[i].has(a)) throw Error(`pack: ${f} imports ${a}, which the packed module does not export`)
  const text = `"use strict";const $m = [];\n${out.join('\n')}\n${name ? `globalThis.${name} = $m[${id}];` : ''}`
  return small ? minify(`(() => {\n${text}\n})();`, new Set()) : `(() => {\n${text}\n})();\n`
}
