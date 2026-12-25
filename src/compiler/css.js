// توليد CSS: كل مجموعة خصائص متطابقة تصير صنف واحد. ما فيه يسار ويمين، بداية ونهاية بس
import { bare } from './bare.js'
import { propOf, VARIANTS, WHEN, RANGE } from './vocab.js'
import { constant } from './eval.js'
import { THEME, onColor } from './color.js'
import * as std from '../runtime/std.js'

export const colorVar = n => ({ clear: 'transparent', current: 'currentColor', white: '#fff', black: '#000' })[n] || `var(--c-${n})`
const DEFDUR = 480
export const MOTION = {
  fade: 'from{opacity:0}', rise: 'from{opacity:0;translate:0 24px}', drop: 'from{opacity:0;translate:0 -24px}', slide: 'from{opacity:0;translate:calc(32px*var(--dir,1)) 0}', pop: 'from{opacity:0;scale:.86}',
  blur: 'from{opacity:0;filter:blur(12px)}', flip: 'from{opacity:0;transform:perspective(800px) rotateX(-60deg)}', draw: 'from{stroke-dashoffset:var(--len,1000)}to{stroke-dashoffset:0}', grow: 'from{transform:scaleX(0)}',
  float: '50%{translate:0 -10px}', pulse: '50%{opacity:.45}', spin: 'to{rotate:360deg}', sway: '50%{rotate:4deg}', marquee: 'to{translate:calc(-50%*var(--dir,1)) 0}', blink: '50%{opacity:0}'
}
const CALM = '@media(prefers-reduced-motion:no-preference)', LIVE = '@supports(animation-timeline:view())', NOLIVE = '@supports not (animation-timeline:view())'

// الطريق إلى الشكل: hover(behind(…)) يعني مؤشر فوقه، والطبقة اللي وراه
const PATH = p => p.map(s => s.a ? s.n + ':' + s.a : s.n).join('>')
const px = a => { const u = a.u || a.x?.u, v = parseFloat(constant(a)); return u === 'rem' ? v * 45 : v }
export class Styles {
  constructor(ck) { this.ck = ck; this.map = new Map(); this.out = []; this.n = 0; this.motions = new Set(); this.v = 0 }
  name() { let n = this.n++, s = 'abcdefghijklmnopqrstuvwxyz'[n % 26]; n = Math.floor(n / 26); while (n) { s += (n % 36).toString(36); n = Math.floor(n / 36) } return s === 'ad' ? this.name() : s }
  // يحوّل معامل إلى نص CSS، أو متغير لو قيمته تتغير
  arg(a, spec, vars) {
    if (!a) return undefined; const kind = typeof spec === 'string' ? spec.replace('?', '') : 'kw'
    if (a.k === 'Kw') { if (a.motion) { const n = a.sym ? a.sym.js : a.v; this.motions.add(a.sym || a.v); return n } return a.v }
    if (a.k === 'Range') return this.fluid(a, kind)
    if (a.k === 'Paint') return this.brush(a, vars)
    let v = constant(a)
    if (v === undefined) { const n = '--v' + this.v++; vars.push({ n, a, kind }); return `var(${n})` }
    if (kind === 'quote') return std.$quote(v); if (kind === 'name') return std.$ident(v); if (kind === 'dash') return std.$dash(v)
    return Styles.fmt(v, kind)
  }
  static fmt(v, kind) {
    if (kind === 'step' || kind === 'size' || kind === 'dim') return std.$size(v); if (kind === 'track' && typeof v === 'number') return std.$num(v)
    if (kind === 'em') return typeof v === 'number' ? v + 'em' : v
    if (kind === 'dur') return v + 'ms'
    return typeof v === 'number' ? std.$num(v) : String(v)
  }
  fluid(a, kind) {
    const lo = a.a && Styles.fmt(constant(a.a), 'step'), hi = a.b && Styles.fmt(constant(a.b), 'step')
    if (kind === 'dim') return { lo, hi }
    const n = s => { const m = /^(-?[\d.]+)(rem|px)$/.exec(s || ''); return m ? (m[2] === 'px' ? m[1] / 16 : +m[1]) : null }, x = n(lo), y = n(hi)
    if (x === null || y === null) return lo || hi
    const sl = (y - x) / (80 - 22.5), k = z => +z.toFixed(4); return `clamp(${k(Math.min(x, y))}rem,${k(x - sl * 22.5)}rem + ${k(sl * 100)}vw,${k(Math.max(x, y))}rem)`
  }
  // تدرج أو صورة. القطع الثابتة تنكتب، والمتغيرة كل وحدة متغير لحالها
  brush(a, vars) {
    const f = (x, k = 'step') => this.arg(x, k, vars), at = a.pos ? `at ${f(a.pos[0])} ${f(a.pos[1])}` : ''
    if (a.fn === 'picture') { const v = constant(a.src), u = v === undefined ? f(a.src, 'url') : std.$urlcss(v), p = a.pos ? `${f(a.pos[0])} ${f(a.pos[1])}` : 'center'; return a.how === 'tile' ? `${u} ${p}` : `${u} ${p}/${a.how || 'cover'} no-repeat` }
    const dir = a.fn === 'linear' ? a.ang ? f(a.ang, 'num') : { up: 'to top', down: '', start: 'calc(-90deg*var(--dir,1))', end: 'calc(90deg*var(--dir,1))' }[a.dir || 'down'] : a.fn === 'conic' ? [a.ang && 'from ' + f(a.ang, 'num'), at].filter(Boolean).join(' ') : [a.rad ? 'circle ' + f(a.rad) : 'circle', at].filter(Boolean).join(' ')
    const hard = a.stops.some((s, i) => i && s.a && a.stops[i - 1].a && constant(s.a) === constant(a.stops[i - 1].b || a.stops[i - 1].a))
    return `${a.rep ? 'repeating-' : ''}${a.fn}-gradient(${[[hard ? '' : 'in oklab', dir].filter(Boolean).join(' '), ...a.stops.map(s => [f(s.c, 'color'), s.a && f(s.a), s.b && f(s.b)].filter(Boolean).join(' '))].filter(Boolean).join(',')})`
  }
  // تلوين وإزاحة ما لها دالة في CSS: فلتر SVG بأرقام ثابتة، ينكتب مرة وحدة في الفيلم
  paintOf(p) {
    const sh = p.name === 'backdrop' && ['shift', 'split'].includes(p.args[0]?.v); if (!sh && p.name !== 'tint' && p.name !== 'curve') return null
    const f$ = x => +x.toFixed(4), fn = t => ['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${t[i].map(f$).join(' ')}"/>`).join(''), hex = a => { const h = this.ck.hex(a)[0].slice(1), l = h.length < 6 ? [...h].map(c => c + c).join('') : h; return [0, 2, 4].map(i => parseInt(l.slice(i, i + 2), 16) / 255) }; let m
    if (p.name === 'curve') { const t = p.args.filter(Boolean).map(a => constant(a)); m = `<feComponentTransfer>${fn([t, t, t])}</feComponentTransfer>` }
    else if (p.name === 'tint') { const [a, b] = p.args.slice(0, 2).map(hex), k = p.args[2] ? constant(p.args[2]) : 1, W = [.2126, .7152, .0722]; m = k === 1 ? `<feColorMatrix values="${('.2126 .7152 .0722 0 0 ').repeat(3)}0 0 0 1 0"/><feComponentTransfer>${fn([0, 1, 2].map(i => [a[i], b[i]]))}</feComponentTransfer>` : `<feColorMatrix values="${[0, 1, 2].map(i => W.map((w, j) => f$(k * w * (b[i] - a[i]) + (i === j ? 1 - k : 0))).join(' ') + ` 0 ${f$(k * a[i])}`).join(' ')} 0 0 0 1 0"/>` }
    else { const x = f$(px(p.args[1])); m = p.args[0].v === 'shift' ? `<feOffset dx="${x}"/>` : `<feOffset in="SourceGraphic" dx="${-x}" result="a"/><feOffset in="SourceGraphic" dx="${x}" result="b"/><feColorMatrix in="a" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/><feColorMatrix in="b" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="g"/><feBlend in="r" in2="g" mode="screen"/>` }
    const map = this.paints ||= new Map(); if (!map.has(m)) map.set(m, '_q' + (map.size + 1)); return { [sh ? '@backdrop' : '@filter']: `url(#${map.get(m)})` }
  }
  paintSvg() { return this.paints ? [...this.paints].map(([m, id]) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">${m}</filter>`).join('') : '' }
  decls(props, svg, vars) {
    const d = {}, spec = (p, def, i) => def[0][i] === 'level' && p.args[1] ? 'step' : p.name === 'dash' ? 'dash' : def[0][i]; for (const p of props) { const def = propOf(p.name, svg), pt = this.paintOf(p); if (p.name === 'bywords') d['@words'] = p.args[0] ? this.arg(p.args[0], 'dur', vars) : '45ms'; else if (pt) Object.assign(d, pt); else if (this.ck.film && p.name === 'nowrap') d['white-space'] = 'nowrap' /* ما نقص حرف في فيلم */; else if (!def || !def[1]) continue; else { const o = def[1](...p.args.map((a, i) => this.arg(a, spec(p, def, i), vars))); if (o['@scrub'] && d['@scrub']) o['@scrub'] = [...d['@scrub'], ...o['@scrub']]; Object.assign(d, o) } for (const [k, to] of [['@backdrop', 'backdrop-filter'], ['@turn', 'transform'], ['@filter', 'filter']]) if (k in d) { d[to] = d[to] ? d[to] + ' ' + d[k] : d[k]; delete d[k] } for (const [k, to] of [['@shadow', 'box-shadow'], ['@textshadow', 'text-shadow'], ['@features', 'font-feature-settings'], ['@axis', 'font-variation-settings']]) if (k in d) { const was = k === '@shadow' && d['@sh'] === undefined ? '' : d[to]; d[to] = was ? was + ',' + d[k] : d[k]; if (k === '@shadow') d['@sh'] = 1; delete d[k] }
    // المثبّت ما له مكان أفقي ينتوسط فيه، فنعطيه العرض كامل ويبقى بمقاس محتواه
    if (d.position === 'absolute' && d['margin-inline'] === 'auto' && !Object.keys(d).some(k => /^inset(-inline.*)?$/.test(k))) { d['inset-inline'] = '0'; d['inline-size'] ??= 'fit-content' } }
    delete d['@sh']; if ('@clip' in d) { delete d['@clip']; d.overflow = ['.scrub', '.reveal'].some(x => this.ck.uses.has(x)) ? 'clip' : 'hidden' } /* hidden صندوق تمرير، فتوقف عنده الحركة المربوطة بالتمرير */ if ('@cols' in d) { d['grid-template-columns'] ??= d['@cols']; delete d['@cols'] }
    if (this.ck.film && d.filter) if (svg === 2) d.filter = `var(--q,) ${d.filter}`; else d['--q'] = d.filter // حركة فيها بلور ما تمسح تلوين العنصر
    if ('background' in d && 'background-image' in d) for (const k of ['background-image', 'background-size', 'background-position']) if (k in d) { const v = d[k]; delete d[k]; d[k] = v }
    if ('rotate' in d && /^var/.test(d.rotate)) d.rotate = `calc(${d.rotate.replace(/deg$/, '')} * 1deg)`
    return d
  }
  // قاعدة وحدة: شروط الشاشة برا، ثم حالة الأب، ثم العنصر وحالته وجزؤه
  rule(path, sel, body, tail = '') {
    if (path.length === 1 && path[0].n === 'focus' && !tail) return `${sel}:focus-visible,${sel}:focus-within${body}`
    const open = []; let pre = '', own = '', part = '', up = false, not = false, dark = false
    for (const q of path) {
      const w = WHEN[q.n]; if (w.group) { up = true; pre = '._group'; continue } if (w.not) { not = true; continue } if (w.dark) { dark = true; continue }
      if (w.m && !not) open.push(w.a ? w.m(q.a) : w.m); if (w.s) { const s = not ? `:not(${w.s})` : w.s; up ? pre += s : own += s; not = false } if (w.p) part = w.p
    }
    const at = `${pre ? pre + ' ' : ''}${sel}${own}${part}${tail}`, css = dark ? `@media(prefers-color-scheme:dark){:root:not([data-mode=light]) ${at}${body}}:root[data-mode=dark] ${at}${body}` : at + body
    // still(…) كذلك للمتصفح اللي ما يعرف الحركة مع التمرير: صفحته واقفة مثل اللي طلب حركة أقل
    const wrap = l => l.reduceRight((c, o) => `${o}{${c}}`, css), alt = open.map(o => o === WHEN.still.m ? NOLIVE : o)
    return wrap(open) + (alt.includes(NOLIVE) && ['.scrub', '.reveal'].some(x => this.ck.uses.has(x)) ? '\n' + wrap(alt) : '')
  }
  // حركة على التمرير. اللي طلب حركة أقل يشوف الشكل النهائي بدونها
  scrubbed(l, base, words) {
    const at = q => { const [, r] = RANGE[q.k]; if (!words) return `${r}${q.a} ${r}${q.b}`; const p = (k0, k1) => `calc(${q.a} + (${q.b} - ${q.a})*(${k0} + ${k1}*var(--i)/var(--n)))`; return `${r}${p(0, .6)} ${r}${p(.4, .6)}` }
    return `{animation:${[...(base ? [base] : []), ...l.map(q => `m-${q.m} linear both`)].join(',')};animation-timeline:${[...(base ? ['auto'] : []), ...l.map(q => RANGE[q.k][0])].join(',')};animation-range:${[...(base ? ['normal'] : []), ...l.map(at)].join(',')}}`
  }
  cls(groups) { // [[path, decls]] ← اسم صنف
    groups = groups.filter(([, d]) => Object.keys(d).length); if (!groups.length) return ''
    const key = JSON.stringify(groups.map(([p, d]) => [p && PATH(p), d])); if (this.map.has(key)) return this.map.get(key)
    const c = this.name(), sel = '.' + c; this.map.set(key, c)
    for (const [p, d] of groups) {
      const path = p || [], b = [], x = [], words = d['@words'], put = (body, tail = '') => this.rule(path, sel, body, tail), kid = words ? '>._wd' : ''
      if (words && d.animation) x.push(put(`{animation:${d.animation};animation-delay:calc(${d['animation-delay'] || '0ms'} + var(--i)*${words})}`, kid))
      for (const [k, val] of Object.entries(d)) {
        if (k === '@words' || (words && (k === 'animation' || k === 'animation-delay'))) continue
        if (k === '@reveal') x.push(`${LIVE}{${CALM}{${words ? put(this.scrubbed([{ m: val, k: 'enter', a: '0%', b: '90%' }], '', 1), kid) : put(`{animation:m-${val} linear both;animation-timeline:view();animation-range:entry 0% entry 55%}`)}}}`)
        else if (k === '@scrub') x.push(`${LIVE}{${CALM}{${put(this.scrubbed(val, words ? '' : d.animation || '', words), kid)}}}`)
        else if (k === '@kids') x.push(put(`{${Object.entries(val).map(([a, v]) => a + ':' + v).join(';')}}`, '>*'))
        else if (k === '@stagger' && this.ck.film) for (let i = 2; i <= 16; i++) x.push(`${sel}>:nth-child(${i}${i === 16 ? 'n+16' : ''}){--st:${(i - 1) * parseFloat(val)}ms}`)
        else if (k === '@stagger') for (let i = 2; i <= 16; i++) x.push(put(`{animation-delay:${(i - 1) * parseFloat(val)}ms}`, `>:nth-child(${i}${i === 16 ? 'n+16' : ''})`))
        else b.push(k + ':' + val)
      }
      if (b.length) this.out.push(put(`{${b.join(';')}}`)); this.out.push(...x)
    }
    return c
  }
  // يحلل خصائص عنصر: أصناف ثابتة، أصناف مشروطة، متغيرات، وخصائص HTML
  // حركات العنصر كلها في قائمة وحدة، لأن CSS ياخذ آخر animation بس
  anim(ps, vars, film) {
    const f = n => ps.findLast(p => p.name === n && !p.cond), en = f('enter'), ex = f('exit'), lo = f('loop'), pl = f('play'), af = f('after'), un = f('until'), es = f('ease'); if (!film && !(pl && (en || lo))) return null; if (!en && !ex && !lo && !pl && !af && !un) return null
    const m = p => this.arg(p.args[0], 'motion', vars), t = (p, i, d) => p?.args[i] ? this.arg(p.args[i], 'dur', vars) : d, w0 = t(af, 0, '0ms'), wait = film ? `calc(${w0} + var(--st))` : w0, ez = es ? propOf('ease')[1](...es.args.map(a => a ? this.arg(a, 'num', vars) : undefined))['animation-timing-function'] : null, o = []
    if (film && af) o.push(`_hid ${wait} linear`)
    if (en) o.push(`m-${m(en)} ${t(en, 1, '480ms')} ${ez || 'cubic-bezier(.2,.7,.2,1)'} ${wait} backwards`)
    if (pl) o.push(`m-${m(pl)} ${t(pl, 1, '480ms')} ${ez || 'linear'} ${wait} both`)
    if (lo) { const n = m(lo); o.push(`m-${n} ${t(lo, 1, '6s')} ${ez || (/spin|marquee/.test(n) ? 'linear' : 'ease-in-out')} ${film && en ? `calc(${w0} + var(--st) + ${t(en, 1, '480ms')})` : wait} infinite`) }
    if (un || (ex && film)) { const u = t(un, 0, 'var(--sc)'), d = t(ex, 1, '240ms'); if (ex) o.push(`m-${m(ex)} ${d} ease-in calc(${u} - ${d}) reverse forwards`); if (un) o.push(`_hid 1ms linear ${u} forwards`) }
    if (o.some(x => x.startsWith('_hid'))) this.hid = true; return { animation: o.join(',') }
  }
  resolve(props, tag) {
    const svg = tag?.svg, r = { cls: [], cond: [], vars: [], attrs: [], flags: {} }, base = [], groups = new Map(), late = []; let layers = 0 // 1: قدام، true: ورا
    const expand = (ps, cond) => ps.flatMap(p => p.look ? (p.sym ? expand(p.sym.d.props, p.cond || cond) : []) : [{ ...p, cond: p.cond || cond }])
    for (const p of expand(props, null)) {
      if (p.group) {
        const each = (p, up, vs, put) => { const path = [...up, { n: p.name, a: p.size ? Styles.fmt(constant(p.size), 'step') : '' }], ps = expand(p.group), own = ps.filter(q => !q.group), w = WHEN[p.name]; if (own.length || w.p) { const d = this.decls(own, svg, vs); if (w.d) { const e = { ...w.d, ...d }; if (!Object.keys(d).some(k => /^inset/.test(k))) e.inset = '0'; put(path, e) } else put(path, d); if (w.d) layers ||= p.name === 'behind' || layers || 1; if (p.name === 'behind') layers = true } for (const q of ps) if (q.group) each(q, path, vs, put) }
        if (p.cond) { const vs = [], g = []; each(p, [], vs, (path, d) => g.push([path, d])); r.cond.push({ cls: this.cls(g), cond: p.cond }); r.vars.push(...vs) } else each(p, [], r.vars, (path, d) => { const k = PATH(path), g = groups.get(k) || [path, {}]; Object.assign(g[1], d); groups.set(k, g) }); continue
      }
      const def = propOf(p.name, svg), type = def[2]
      if (type === 'cls') { p.cond ? r.cond.push({ cls: '_' + p.name, cond: p.cond }) : r.cls.push('_' + p.name); this.ck.uses.add('.' + p.name); r.flags[p.name] = true; continue }
      if (type === 'attr' || type === 'svg') { r.attrs.push({ ...p, attr: def[3] || p.name }); continue }
      if (p.name === 'exit' && this.ck.film) { base.push(p); continue } if (type === 'film') { r.film = { ...r.film, [p.name]: p.args }; continue }
      if (p.name === 'exit') { r.exit = { m: this.arg(p.args[0], 'motion', []), d: p.args[1] ? constant(p.args[1]) : 240 }; continue }
      if (p.name === 'bywords') r.words = true; if (p.name === 'fit') r.fit = p.args[0]
      if (p.name === 'move' || p.name === 'follow') { r.flags[p.name] = true; continue }
      if (p.cond) late.push(p); else base.push(p)
    }
    const an = this.anim(base, r.vars, this.ck.film), d = this.decls(an ? base.filter(p => !['enter', 'exit', 'loop', 'play', 'after', 'until', 'ease'].includes(p.name)) : base, svg, r.vars); if (an) Object.assign(d, an); if (base.some(p => p.name === 'loop' && p.args[0]?.v === 'draw') || base.some(p => p.args?.[0]?.v === 'draw')) d['stroke-dasharray'] ??= 'var(--len,1000)'
    if (layers) { d.position ??= 'relative'; if (layers === true) d.isolation ??= 'isolate' }
    const c = this.cls([[null, d], ...groups.values()]); if (c) r.cls.push(c)
    for (const p of late) { const vs = [], q = this.cls([[null, this.decls([p], svg, vs)]]); r.vars.push(...vs); if (q) r.cond.push({ cls: q, cond: p.cond }) }
    return r
  }
  finish(text) {
    const ck = this.ck, u = ck.uses, B = [], th = {}, dk = {}, fonts = []
    for (const [n, c] of Object.entries(THEME)) { th[n] = c.v; dk[n] = c.dark }
    let radius = '.625rem', fam = { body: 'system-ui,"Segoe UI",sans-serif', display: 'var(--f-body)', mono: 'ui-monospace,"Cascadia Mono",Consolas,var(--f-body),monospace' }
    for (const i of ck.theme) {
      if (i.type === 'color') { th[i.name] = i.v; dk[i.name] = i.dark || (THEME[i.name] && i.name !== 'brand' ? i.v : i.v) }
      else if (i.type === 'font') { const n = i.name === 'font' ? 'body' : i.name, v = i.v.parts.map(p => p.text).join(''); for (const q of i.from || []) { const u = q.parts.map(p => p.text).join(''), w = /-([1-9]00)\b/.exec(u)?.[1] || '100 900', sc = /arabic/i.test(u) ? 'U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF' : /latin/i.test(u) ? 'U+0000-02FF,U+2000-206F,U+2190-21FF' : ''; fonts.push(`@font-face{font-family:"${v}";src:url("${u}");font-display:swap;font-weight:${w}${sc ? ';unicode-range:' + sc : ''}}`) } fam[n] = `"${v}",` + (n === 'mono' ? 'ui-monospace,Consolas,var(--f-body),monospace' : 'system-ui,sans-serif') }
      else if (i.name === 'radius') radius = std.$size(i.u ? i.v + i.u : i.v)
    }
    const has = n => ck.theme.some(i => i.name === n); if (has('brand') && !has('onbrand')) { th.onbrand = onColor(th.brand); dk.onbrand = onColor(dk.brand) }
    if (ck.theme.some(i => i.type === 'color') && !ck.theme.some(i => i.dark)) for (const n in dk) if (has('paper') || has('ink')) dk[n] = th[n]
    const on = (...t) => t.some(x => u.has(x)), btn = on('button', '.primary', '.quiet', '.danger')
    B.push('*,::before,::after{box-sizing:border-box}:root{color-scheme:light dark;--dir:1}[dir=rtl]{--dir:-1}:root[data-mode=light]{color-scheme:light}:root[data-mode=dark]{color-scheme:dark}')
    B.push('body{margin:0;background:var(--c-paper);color:var(--c-ink);font-family:var(--f-body);line-height:1.6;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}#app{min-block-size:100dvh}#app,._c,._w{display:flex;flex-direction:column}#app>:is(._w,._p){flex:1 0 auto}._w{inline-size:100%;min-inline-size:0}._c{gap:.75rem;min-inline-size:0}:where(h1,h2,h3,h4,p,ul,ol,pre,blockquote,figure,table){margin:0;padding:0}:where(:focus-visible){outline:2px solid var(--c-brand);outline-offset:2px}')
    if (ck.film) { const [w, h] = ck.film.set.size?.v || [1080, 1920]; B.push(`@property --q{syntax:"*";inherits:false}@property --st{syntax:"<time>";inherits:false;initial-value:0ms}html{font-size:${+(Math.min(w, h) / 24).toFixed(3)}px}*,::before,::after{transition:none!important}body{overflow:hidden;background:none}#app{min-block-size:0}._fl{position:relative;inline-size:${w}px;block-size:${h}px;overflow:hidden;background:#000;isolation:isolate}._sc{position:absolute;inset:0;isolation:isolate;display:flex;flex-direction:column;justify-content:center;gap:.75rem;padding:2rem;overflow:hidden;background:var(--c-paper)}._ov{background:none}._ft{position:absolute;inline-size:100%;block-size:100%;overflow:hidden;z-index:-1}._dr>._ft,._sc :not(._sc)>._ft{z-index:auto}._fu{inset-block-start:0;inset-inline-start:0}._fg{position:absolute;inset:0;z-index:-2}:where(._sc *){position:relative}:where(:has(>._ft)):not(._sc){isolation:isolate;overflow:hidden}._ft>:is(video,canvas){position:absolute;inline-size:100%;block-size:100%;max-inline-size:none;object-fit:cover}._cp{position:absolute;inset-inline:6%;inset-block-end:18%;font-size:1.75rem;align-content:flex-start;display:flex;flex-wrap:wrap;justify-content:center;gap:0 .28em;font-weight:700;line-height:1.35;text-align:center}._cf{color:#fff;text-shadow:0 .05em .3em rgb(0 0 0/.55)}._cp>._on{color:var(--mark,inherit)}`) }
    if (this.hid) B.push('@keyframes _hid{from,to{visibility:hidden}}')
    if (on('page$')) B.push('._p{inline-size:min(100%,48rem);margin-inline:auto;padding:clamp(1rem,4vw,2.5rem)}')
    if (on('row', 'nav', 'tr$')) B.push('._r{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;min-inline-size:0}')
    if (on('grid')) B.push('._g{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))}'); if (on('stack')) B.push('._k{display:grid;position:relative}._k>*{grid-area:1/1}')
    if (on('center')) B.push('._x{align-items:center;justify-content:center;text-align:center}'); if (on('spacer')) B.push('._sp{flex:1}')
    if (on('main')) B.push('._m{inline-size:min(100%,64rem);margin-inline:auto;padding:clamp(1rem,4vw,2.5rem)}')
    if (on('card')) B.push('._cd{padding:1.25rem;background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius)}')
    if (on('h1', 'h2', 'h3', 'h4')) B.push('h1,h2,h3,h4{line-height:1.2;text-wrap:balance;font-family:var(--f-display);font-weight:700}h1{font-size:clamp(2rem,1.45rem + 2.4vw,3.25rem)}h2{font-size:clamp(1.5rem,1.25rem + 1.1vw,2.1rem)}h3{font-size:1.25rem}h4{font-size:1.05rem}')
    if (on('link')) B.push('a{color:var(--c-brand);text-underline-offset:.2em}nav a[aria-current=page]{font-weight:700}'); if (on('text')) B.push('p{max-inline-size:68ch}')
    if (on('list')) B.push('ul._c{list-style:none}'); if (on('quote')) B.push('blockquote{border-inline-start:3px solid var(--c-brand);padding-inline-start:1rem}')
    if (on('divider')) B.push('hr{inline-size:100%;border:0;border-block-start:1px solid var(--c-line);margin:0}'); if (on('badge')) B.push('._bg{align-self:center;padding:.1rem .6rem;border-radius:99px;background:var(--c-surface);border:1px solid var(--c-line);font-size:.8rem;white-space:nowrap}._c>._bg{align-self:flex-start}')
    if (on('image', 'video')) B.push(`img,video{max-inline-size:${ck.film ? 'none' : '100%'};block-size:auto;display:block}`); if (on('icon')) B.push('._i{inline-size:1.25em;block-size:1.25em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}[dir=rtl] ._if{scale:-1 1}')
    if (on('table')) B.push('table{inline-size:100%;border-collapse:collapse}th,td{padding:.6rem .75rem;text-align:start;border-block-end:1px solid var(--c-line)}th{font-size:.85rem;color:var(--c-muted);font-weight:600}')
    if (on('code', 'pre', 'markdown')) B.push('code,pre{font-family:var(--f-mono);font-size:.92em}:where(code){background:var(--c-surface);padding:.1em .35em;border-radius:.3em}pre{background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius);padding:1rem;overflow:auto;line-height:1.55}pre code{background:none;padding:0}')
    if (on('markdown')) B.push('._md{display:flex;flex-direction:column;gap:1rem;min-inline-size:0}._md h2{margin-block-start:1.5rem}._md ul,._md ol{padding-inline-start:1.4rem}._md table{inline-size:100%;border-collapse:collapse}._md th,._md td{padding:.5rem .75rem;text-align:start;border-block-end:1px solid var(--c-line);vertical-align:top}._md .tw{overflow:auto}._md a{color:var(--c-brand)}._md blockquote{border-inline-start:3px solid var(--c-brand);padding-inline-start:1rem;color:var(--c-muted)}pre i{font-style:normal;unicode-bidi:isolate}pre ._hk{color:var(--c-brand);font-weight:600}pre ._hs,pre ._hn{color:var(--c-warn)}pre ._hc{color:var(--c-muted)}')
    if (btn) B.push('._b{font:inherit;font-weight:600;color:var(--c-ink);background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius);padding:.5rem 1rem;min-block-size:2.5rem;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;cursor:pointer;text-decoration:none;transition:filter .15s,background .15s,transform .1s}._b:active{transform:translateY(1px)}@media(hover:hover){._b:hover{filter:brightness(.96)}}._b:disabled{opacity:.5;cursor:not-allowed}._c>._b,._c>a{align-self:flex-start}._x>._b,._x>a{align-self:center}')
    if (on('.primary')) B.push('._primary{background:var(--c-brand);border-color:transparent;color:var(--c-onbrand)}'); if (on('.quiet')) B.push('._quiet{background:transparent;border-color:transparent}@media(hover:hover){._quiet:hover{background:var(--c-surface)}}'); if (on('.danger')) B.push('._danger{background:transparent;border-color:var(--c-bad);color:var(--c-bad)}')
    if (on('.big')) B.push('._big{font-size:1.1rem}:where(._b)._big{padding:.75rem 1.5rem;min-block-size:3rem}'); if (on('.little')) B.push('._little{font-size:.875rem}:where(._b)._little{padding:.25rem .6rem;min-block-size:2rem}')
    if (on('pick')) B.push('._fr{border:0;margin:0;padding:0}._fr>div{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid var(--c-line);border-radius:var(--radius);max-inline-size:100%}._fr legend{padding:0;margin-block-end:.35rem}._fr label{position:relative;font-weight:400;font-size:.9rem;cursor:pointer}._fr label input{position:absolute;inset:0;opacity:0;margin:0;cursor:inherit}._fr label span{display:block;padding:.3rem .7rem;border-radius:calc(var(--radius) - 3px)}._fr label:hover span{background:var(--c-line)}._fr label :checked+span{background:var(--c-brand);color:var(--c-onbrand)}._fr label :focus-visible+span{outline:2px solid var(--c-brand);outline-offset:2px}._fr:disabled{opacity:.55}._fr:disabled label{cursor:not-allowed}')
    if (on('field', 'area', 'choice', 'pick', 'slider', 'check', 'toggle')) B.push('._f{display:flex;flex-direction:column;gap:.35rem;min-inline-size:0;font-weight:600;font-size:.95rem}._f>:is(input,textarea,select):not([type=checkbox],[type=range]){font:inherit;font-weight:400;font-size:1rem;color:inherit;background:var(--c-paper);border:1px solid var(--c-line);border-radius:var(--radius);padding:.55rem .75rem;min-block-size:2.5rem;inline-size:100%;min-inline-size:0}._f textarea{min-block-size:6rem;resize:vertical}._f small{font-weight:400;color:var(--c-muted)}._f [aria-invalid=true]{border-color:var(--c-bad)}._f ._e{color:var(--c-bad)}._f input[type=range]{accent-color:var(--c-brand)}')
    if (on('check', 'toggle')) B.push('._fk{flex-direction:row;align-items:center;gap:.6rem;font-weight:400;cursor:pointer}._fk input{inline-size:1.2rem;block-size:1.2rem;margin:0;accent-color:var(--c-brand);flex:none}'); if (on('toggle')) B.push('._ft input{appearance:none;inline-size:2.5rem;block-size:1.4rem;border-radius:99px;background:var(--c-line);position:relative;transition:background .2s}._ft input::after{content:"";position:absolute;inset-block-start:.2rem;inset-inline-start:.2rem;inline-size:1rem;block-size:1rem;border-radius:50%;background:#fff;transition:inset-inline-start .2s}._ft input:checked{background:var(--c-brand)}._ft input:checked::after{inset-inline-start:1.3rem}')
    if (on('dialog')) B.push('dialog{border:1px solid var(--c-line);border-radius:var(--radius);background:var(--c-paper);color:inherit;padding:1.5rem;inline-size:min(92vw,32rem)}dialog::backdrop{background:rgb(0 0 0/.45)}'); if (on('fold')) B.push('summary{cursor:pointer;font-weight:600}'); if (on('progress')) B.push('progress{inline-size:100%;accent-color:var(--c-brand)}')
    if (on('figure')) B.push(':where(figure)._c{gap:.5rem}'); if (on('caption')) B.push('figcaption,caption{font-size:.875rem;color:var(--c-muted)}caption{text-align:start;padding-block-end:.5rem}')
    if (on('numbered')) B.push('._ol{margin:0;padding-inline-start:1.6em}._ol>li{padding-inline-start:.25em}._ol>li+li{margin-block-start:.5rem}._ol>li::marker{color:var(--c-muted)}')
    if (on('terms')) B.push('._dl{margin:0;display:grid;gap:.25rem}'); if (on('term')) B.push('dt{font-weight:600}'); if (on('detail')) B.push('dd{margin:0}dd+dt{margin-block-start:.75rem}')
    if (on('kbd')) B.push('kbd{font-family:var(--f-mono);font-size:.85em;padding:.1em .45em;border:1px solid var(--c-line);border-block-end-width:2px;border-radius:.35em;background:var(--c-surface);white-space:nowrap}'); if (on('marked')) B.push('mark{background:color-mix(in oklab,var(--c-warn) 28%,transparent);color:inherit;border-radius:.2em;padding:0 .15em}')
    if (on('sub', 'sup')) B.push('sub,sup{line-height:0;font-size:.72em}'); if (on('address')) B.push('address{font-style:normal}'); if (on('tfoot')) B.push('tfoot td,tfoot th{border-block-end:0;border-block-start:1px solid var(--c-line)}')
    if (on('fields')) B.push('._fs{margin:0;min-inline-size:0;padding:1rem;border:1px solid var(--c-line);border-radius:var(--radius);display:flex;flex-direction:column;gap:.75rem}._fs>legend{padding-inline:.4rem;font-weight:600}')
    if (on('embed')) B.push('._em{border:0;inline-size:100%;aspect-ratio:16/9;border-radius:var(--radius);display:block}'); if (on('canvas')) B.push('canvas{display:block;inline-size:calc(var(--cw)*1px);max-inline-size:100%;block-size:auto;aspect-ratio:var(--cw)/var(--ch)}'); if (on('meter')) B.push('meter{inline-size:100%}meter::-webkit-meter-optimum-value{background:var(--c-brand)}meter::-moz-meter-bar{background:var(--c-brand)}')
    if (on('menu')) B.push('._mn{position:relative;display:inline-block}._mp{margin:0;border:1px solid var(--c-line);border-radius:var(--radius);background:var(--c-paper);color:inherit;padding:.35rem;gap:.1rem;min-inline-size:11rem;max-block-size:min(24rem,80dvh);overflow:auto}._mp:not(:popover-open){display:none}._mp>:is(a,button){display:flex;align-items:center;justify-content:flex-start;gap:.5rem;text-align:start;align-self:stretch;padding:.45rem .7rem;border:0;border-radius:calc(var(--radius) - 3px);background:none;color:inherit;font-weight:400;text-decoration:none}._mp>:is(a,button):is(:hover,:focus-visible){background:var(--c-surface)}@supports(position-area:block-end){._mp{inset:auto;margin-block:.3rem;position-area:block-end span-inline-end;position-try-fallbacks:flip-block,flip-inline,flip-block flip-inline}}@supports not (position-area:block-end){._mp{inset:0;margin:auto;block-size:fit-content;inline-size:fit-content}}')
    if (on('.tip')) B.push(':where([data-tip]){position:relative}[data-tip]::after{content:attr(data-tip);position:absolute;z-index:9;inset-block-end:calc(100% + .4rem);inset-inline-start:50%;translate:calc(-50%*var(--dir,1)) 0;inline-size:max-content;max-inline-size:16rem;padding:.3rem .6rem;border-radius:calc(var(--radius)*.6);background:var(--c-ink);color:var(--c-paper);font-size:.8rem;font-weight:400;line-height:1.45;white-space:normal;text-align:start;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s}[data-tip]:is(:hover,:focus-visible)::after{opacity:1;visibility:visible}')
    if (on('.bywords')) B.push('._wd{display:inline-block}')
    const tr = ck.theme.find(i => i.type === 'travel'); if (tr) { const m = tr.m.sym ? tr.m.sym.js : tr.m.v, ms = tr.dur || 220; this.motions.add(tr.m.sym || tr.m.v); B.push(`${CALM}{@view-transition{navigation:auto}::view-transition-old(root){animation:m-fade ${Math.round(ms * .6)}ms ease-in reverse both}::view-transition-new(root){animation:m-${m} ${ms}ms cubic-bezier(.2,.7,.2,1) both}}`); if (m !== 'fade') this.motions.add('fade') }
    B.push('._vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}'); if (/\$notice/.test(text)) B.push('#toasts{position:fixed;inset-block-end:1rem;inset-inline:1rem;display:flex;flex-direction:column;align-items:center;gap:.5rem;pointer-events:none;z-index:99}#toasts>div{background:var(--c-ink);color:var(--c-paper);padding:.6rem 1.1rem;border-radius:var(--radius);animation:m-rise .3s;max-inline-size:min(100%,30rem)}#toasts>.bad{background:var(--c-bad);color:var(--c-paper)}#toasts>.good{background:var(--c-good);color:var(--c-paper)}')
    const body = B.join('') + this.out.join('\n'), kf = []
    for (const [n, k] of Object.entries(MOTION)) if (this.motions.has(n) || body.includes(`m-${n}.`) || body.includes(`m-${n} `)) kf.push(`@keyframes m-${n}{${k}}`)
    for (const m of ck.motions) kf.push(`@keyframes m-${m.sym.js}{${m.steps.map(s => `${s.at}%{${Object.entries(this.decls(s.props, 2, [])).map(([a, b]) => a + ':' + b).join(';')}}`).join('')}}`)
    if (!ck.film && (kf.length || /transition/.test(body))) kf.push('@media(prefers-reduced-motion:reduce){*,::before,::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}')
    const all = body + text, used = o => Object.entries(o).filter(([n]) => all.includes(`--c-${n})`) || ['brand', 'paper', 'ink'].includes(n)), vars = o => used(o).map(([n, v]) => `--c-${n}:${v}`).join(';'), diff = !ck.film && used(dk).some(([n, v]) => v !== th[n])
    return [...fonts, `:root{${vars(th)};--f-body:${fam.body};--f-display:${fam.display};--f-mono:${fam.mono};${Object.keys(fam).filter(n => !['body', 'display', 'mono'].includes(n)).map(n => `--f-${n}:${fam[n]};`).join('')}--radius:${radius}}`, ...(diff ? [`@media(prefers-color-scheme:dark){:root:not([data-mode=light]){${vars(dk)}}}:root[data-mode=dark]{${vars(dk)}}`] : [':root{color-scheme:light}']), body, ...kf].join('\n')
  }
}
export { VARIANTS, DEFDUR }
bare(MOTION)
