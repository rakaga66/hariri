// مفردات الواجهة: العناصر والخصائص. البارسر يعرف منها عدد المعاملات، وcss.js يعرف منها الناتج
// need: محتوى إجباري (أول المعاملات دائمًا)، opt: محتوى اختياري
import { bare } from './bare.js'
const T = (h, x = {}) => ({ h, need: 0, opt: 0, ...x })
export const TAGS = {
  column: T('div'), row: T('div'), grid: T('div'), stack: T('div'), center: T('div'), box: T('div'), card: T('div'), spacer: T('div'),
  figure: T('figure'), menu: T('div', { need: 1 }), fields: T('fieldset', { need: 1 }),
  header: T('header'), footer: T('footer'), main: T('main'), nav: T('nav'), section: T('section'), aside: T('aside'), article: T('article'),
  h1: T('h1', { need: 1 }), h2: T('h2', { need: 1 }), h3: T('h3', { need: 1 }), h4: T('h4', { need: 1 }),
  text: T('p', { need: 1 }), span: T('span', { need: 1 }), small: T('small', { need: 1 }), strong: T('strong', { need: 1 }), em: T('em', { need: 1 }),
  quote: T('blockquote', { need: 1 }), code: T('code', { need: 1 }), pre: T('pre', { need: 1 }), badge: T('span', { need: 1 }),
  caption: T('figcaption', { need: 1 }), kbd: T('kbd', { need: 1 }), marked: T('mark', { need: 1 }), sub: T('sub', { need: 1 }), sup: T('sup', { need: 1 }), datetime: T('time', { need: 1 }), address: T('address', { opt: 1 }),
  link: T('a', { opt: 1 }), button: T('button', { opt: 1 }), divider: T('hr', { leaf: 1 }),
  image: T('img', { need: 1, leaf: 1 }), video: T('video', { need: 1, leaf: 1 }), audio: T('audio', { need: 1, leaf: 1 }), icon: T('svg', { need: 1, leaf: 1 }),
  embed: T('iframe', { need: 1, leaf: 1 }), canvas: T('canvas', { need: 2 }),
  list: T('ul'), numbered: T('ol'), terms: T('dl'), term: T('dt', { need: 1 }), detail: T('dd', { opt: 1 }), thead: T('thead'), tfoot: T('tfoot'), item: T('li', { opt: 1 }), table: T('table'), tr: T('tr'), th: T('th', { opt: 1 }), td: T('td', { opt: 1 }),
  form: T('form'), field: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }), area: T('textarea', { need: 1, opt: 1, leaf: 1, input: 1 }),
  check: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }), toggle: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }),
  choice: T('select', { need: 1, opt: 1, leaf: 1, input: 1 }), slider: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }), pick: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }),
  dialog: T('dialog', { need: 1, opt: 1 }), fold: T('details', { need: 1 }), progress: T('progress', { need: 1, opt: 1, leaf: 1 }), meter: T('meter', { need: 1, leaf: 1 }),
  markdown: T('div', { need: 1, leaf: 1 }), native: T('div', { need: 1, leaf: 1 }),
  svg: T('svg', { svg: 1 }), g: T('g', { svg: 1 }), path: T('path', { svg: 1, leaf: 1 }), circle: T('circle', { svg: 1, leaf: 1 }), rect: T('rect', { svg: 1, leaf: 1 }),
  line: T('line', { svg: 1, leaf: 1 }), polyline: T('polyline', { svg: 1, leaf: 1 }), polygon: T('polygon', { svg: 1, leaf: 1 }), ellipse: T('ellipse', { svg: 1, leaf: 1 }), label: T('text', { svg: 1, need: 1, leaf: 1 }),
  // الفيلم: مشاهد وفوتج وكابشن وصوت. ما تنكتب إلا داخل film
  scene: T('div', { opt: 1, film: 1 }), over: T('div', { film: 1 }), footage: T('div', { need: 1, leaf: 1, film: 1 }), captions: T('div', { opt: 1, leaf: 1, film: 1 }), voice: T('', { need: 1, leaf: 1, film: 1 }), sound: T('', { need: 1, leaf: 1, film: 1 }),
  title: T('', { need: 1, leaf: 1, meta: 1 }), description: T('', { need: 1, leaf: 1, meta: 1 })
}
const MOTIONS = ['fade', 'rise', 'drop', 'slide', 'pop', 'blur', 'flip', 'draw', 'float', 'pulse', 'spin', 'sway', 'marquee', 'blink', 'grow']
const kw = (...a) => ({ kw: a })
const side = { kw: ['top', 'bottom', 'start', 'end', 'x', 'y'], opt: 1 }
const box = (p) => (s, a, b) => {
  const m = { top: [p + '-block-start'], bottom: [p + '-block-end'], start: [p + '-inline-start'], end: [p + '-inline-end'], x: [p + '-inline'], y: [p + '-block'] }
  return s ? { [m[s][0]]: a } : { [p]: b ? `${a} ${b}` : a }
}
const dim = (p) => v => typeof v === 'object' ? { ...(v.lo ? { ['min-' + p]: v.lo } : {}), ...(v.hi ? { [p]: '100%', ['max-' + p]: v.hi } : {}) } : { [p]: v }
// صورة أو تدرج، مو لون واحد
const image = a => /^(repeating-)?(linear|radial|conic)-gradient\(|^url\(|^var\(--v\d+\) /.test(a || '')
const corner = { top: ['start-start', 'start-end'], bottom: ['end-start', 'end-end'], start: ['start-start', 'end-start'], end: ['start-end', 'end-end'] }
// أشكال القص. الأرقام نسب من مقاس العنصر
const CUT = { circle: 'circle(50%)', oval: 'ellipse(50% 50%)', hexagon: '25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%', octagon: '30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%', diamond: '50% 0,100% 50%,50% 100%,0 50%', triangle: '50% 0,100% 100%,0 100%', star: '50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%', slant: '0 0,100% 0,100% 86%,0 100%', arch: 'inset(0 round 50vmax 50vmax 0 0)' }
const CURSOR = { hand: 'pointer', grab: 'grab', grabbing: 'grabbing', text: 'text', move: 'move', cross: 'crosshair', wait: 'wait', no: 'not-allowed', zoomin: 'zoom-in', zoomout: 'zoom-out', across: 'ew-resize', updown: 'ns-resize', hidden: 'none', usual: 'default' }
const tracks = a => a.map(x => x === 'auto' ? x : /^[\d.]+$/.test(x) ? `minmax(0,${x}fr)` : x).join(' ')
const FL = { start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch', baseline: 'baseline' }
// حافة ناعمة: منحنى Gaussian تقريبي على مسافة a من كل طرف
const soft = (dir, a) => { const S = [[0, 0], [.2, .1], [.4, .35], [.6, .65], [.8, .9], [1, 1]], at = k => k === 0 ? '0%' : k === 1 ? a : `calc(${a}*${k})`; return `linear-gradient(${dir},${S.map(([k, o]) => `rgb(0 0 0/${o}) ${at(k)}`).join(',')},${S.reverse().map(([k, o]) => `rgb(0 0 0/${o}) ${k === 0 ? '100%' : `calc(100% - ${k === 1 ? a : `${a}*${k}`})`}`).join(',')})` }
const EASE = { hold: 'step-end', spring: 'cubic-bezier(.3,1.6,.5,1)', soft: 'cubic-bezier(.2,.7,.2,1)', linear: 'linear', sharp: 'cubic-bezier(.7,0,.2,1)' }
export const RANGE = { enter: ['view()', 'entry '], leave: ['view()', 'exit '], cross: ['view()', 'cover '], page: ['scroll(root)', ''], story: ['--story', 'contain '] }
const none = a => /^0[a-z%]*$/.test(a)
const PAT = { dots: (s, t, c) => [`radial-gradient(circle,${c} ${t},#0000 calc(${t} + .5px))`, `radial-gradient(circle,${c} ${t},#0000 calc(${t} + .5px))`], lines: (s, t, c) => [`linear-gradient(${c} ${t},#0000 ${t})`], holes: (s, t, c) => [`radial-gradient(circle,#0000 ${t},${c} calc(${t} + .5px))`], grid: (s, t, c) => [`linear-gradient(${c} ${t},#0000 ${t})`, `linear-gradient(90deg,${c} ${t},#0000 ${t})`] }
// كل خاصية: [أنواع المعاملات، دالة CSS]. النوع اللي ينتهي بـ ? اختياري
export const PROPS = {
  gap: [['step', 'step?'], (a, b) => ({ gap: b ? `${a} ${b}` : a })],
  pad: [[side, 'step', 'step?'], box('padding')], margin: [[side, 'step', 'step?'], box('margin')],
  width: [['dim'], dim('inline-size')], height: [['dim'], dim('block-size')], tall: [[], () => ({ 'min-block-size': '100dvh' })],
  size: [['step'], a => ({ 'font-size': a })], weight: [['num'], a => ({ 'font-weight': a })], bold: [[], () => ({ 'font-weight': '700' })],
  italic: [[], () => ({ 'font-style': 'italic' })], mono: [[], () => ({ 'font-family': 'var(--f-mono)' })], display: [[], () => ({ 'font-family': 'var(--f-display)' })],
  upper: [[], () => ({ 'text-transform': 'uppercase' })], strike: [[], () => ({ 'text-decoration': 'line-through' })], underline: [[], () => ({ 'text-decoration': 'underline', 'text-underline-offset': '.2em' })],
  plain: [[], () => ({ 'text-decoration': 'none', color: 'inherit' })], nowrap: [[], () => ({ 'white-space': 'nowrap', overflow: 'hidden', 'text-overflow': 'ellipsis', 'min-inline-size': '0' })],
  asis: [[], () => ({ 'white-space': 'pre' })], prewrap: [[], () => ({ 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' })], balance: [[], () => ({ 'text-wrap': 'balance' })],
  track: [['em'], a => ({ 'letter-spacing': a })], lead: [['num'], a => ({ 'line-height': a })],
  align: [[kw('start', 'center', 'end', 'justify')], a => ({ 'text-align': a })],
  color: [['paint'], a => image(a) ? { background: a, '-webkit-background-clip': 'text', 'background-clip': 'text', color: 'transparent' } : { color: a }],
  bg: [['paint', ...Array(5).fill('paint?')], (...a) => { a = a.filter(Boolean); return { background: a.map((x, i) => i < a.length - 1 && !image(x) ? `linear-gradient(${x},${x})` : x).join(',') } }],
  mask: [['paint'], a => ({ '-webkit-mask': a, mask: a })],
  border: [['step?', 'color?', { kw: ['dashed', 'dotted'], opt: true }], (w, c, k) => ({ border: `${w || '1px'} ${k || 'solid'} ${c || 'var(--c-line)'}` })],
  edge: [[kw('top', 'bottom', 'start', 'end'), 'step?', 'color?'], (s, w, c) => ({ ['border-' + { top: 'block-start', bottom: 'block-end', start: 'inline-start', end: 'inline-end' }[s]]: `${w || '1px'} solid ${c || 'var(--c-line)'}` })],
  radius: [[{ kw: ['top', 'bottom', 'start', 'end'], opt: 1 }, 'step', 'step?', 'step?', 'step?'], (s, a, ...b) => s ? Object.fromEntries(corner[s].map(k => [`border-${k}-radius`, a])) : b.some(x => x) ? { 'border-start-start-radius': a, 'border-start-end-radius': b[0] || a, 'border-end-end-radius': b[1] || a, 'border-end-start-radius': b[2] || b[0] || a } : { 'border-radius': a }], round: [[], () => ({ 'border-radius': '999px' })],
  // رقم واحد: ظل جاهز. وأكثر: إزاحة وتغبيش ولون، وكل ظل ينضاف على اللي قبله
  shadow: [['level', 'step?', 'step?', 'step?', 'color?', { kw: ['inset'], opt: 1 }], (x, y, b, s, c, i) => y === undefined ? { 'box-shadow': ['none', '0 1px 2px rgb(0 0 0/.08)', '0 4px 14px rgb(0 0 0/.10)', '0 14px 40px rgb(0 0 0/.16)'][+x] || 'none' } : { '@shadow': `${i ? 'inset ' : ''}${[x, y, b || '0', s || '0'].join(' ')} ${c || 'rgb(0 0 0/.2)'}` }],
  textshadow: [['step', 'step', 'step?', 'color?'], (x, y, b, c) => ({ '@textshadow': `${x} ${y} ${b || '0'} ${c || 'rgb(0 0 0/.4)'}` })],
  outline: [['step?', 'color?', 'step?'], (w, c, o) => ({ outline: `${w || '2px'} solid ${c || 'var(--c-brand)'}`, ...(o ? { 'outline-offset': o } : {}) })], inputcolor: [['color'], a => ({ 'accent-color': a })], caret: [['color'], a => ({ 'caret-color': a })],
  cut: [[{ kw: Object.keys(CUT), opt: 1 }, 'text?'], (k, t) => { const v = k ? CUT[k] : String(t || '').split(',').map(p => p.trim().split(/\s+/).map(n => /^[\d.]+$/.test(n) && n !== '0' ? n + '%' : n).join(' ')).join(','); return { 'clip-path': /^[a-z]+\(/.test(v) ? v : `polygon(${v})` } }],
  opacity: [['num'], a => ({ opacity: a })], blurred: [['step'], a => ({ filter: `blur(${a})` })],
  // ألوان: تنجمع بترتيب كتابتها، فالـ look نفسه يصير تلوين جاهز
  ...Object.fromEntries([['bright', 'brightness'], ['contrast', 'contrast'], ['saturate', 'saturate'], ['gray', 'grayscale'], ['invert', 'invert']].map(([k, f]) => [k, [['num'], a => ({ '@filter': `${f}(${a})` })]])), hue: [['num'], a => ({ '@filter': `hue-rotate(calc(${a}*1deg))` })],
  tint: [['color', 'color', 'num?'], null, 'paint'], curve: [['num', 'num', ...Array(15).fill('num?')], null, 'paint'],
  // خلط ومؤثرات: على اللي ورا العنصر، أو على حوافه، أو على شكله
  blend: [[kw('add', 'screen', 'multiply', 'overlay', 'difference', 'lighten', 'darken', 'softlight', 'hardlight', 'exclude')], a => ({ 'mix-blend-mode': { add: 'plus-lighter', softlight: 'soft-light', hardlight: 'hard-light', exclude: 'exclusion' }[a] || a })],
  backdrop: [[kw('blur', 'bright', 'contrast', 'gray', 'saturate', 'hue', 'invert', 'shift', 'split'), 'amount?'], (k, v) => ({ '@backdrop': { blur: v => `blur(${/^[\d.]+$/.test(v) ? v * .25 + 'rem' : v || '1rem'})`, bright: v => `brightness(${v || 1})`, contrast: v => `contrast(${v || 1})`, gray: v => `grayscale(${v || 1})`, saturate: v => `saturate(${v || 1})`, hue: v => `hue-rotate(calc(${v || 0}*1deg))`, invert: v => `invert(${v || 1})` }[k](v) })],
  feather: [['step', 'step?'], (a, b) => { const m = [none(a) ? '' : soft('90deg', a), none(b || a) ? '' : soft('180deg', b || a)].filter(Boolean); return m.length ? { mask: m.join(','), ...(m[1] ? { 'mask-composite': 'intersect' } : {}) } : {} }],
  crop: [['step', 'step?', 'step?', 'step?'], (...a) => ({ 'clip-path': `inset(${a.filter(x => x !== undefined).join(' ')})` })],
  turn: [['num', 'num', 'step?'], (x, y, p) => ({ '@turn': `${/^0[a-z]*$/.test(p || '') ? '' : `perspective(${p || '1500px'}) `}rotateX(calc(${x}*1deg)) rotateY(calc(${y}*1deg))` })], skew: [['num'], a => ({ '@turn': `skewX(calc(${a}*1deg))` })],
  pattern: [[kw('dots', 'lines', 'holes', 'grid'), 'step', 'step?', 'color?'], (k, s, t, c) => { const g = PAT[k](s, t || '1px', c || 'currentColor'); return { 'background-image': g.join(','), 'background-size': `${s} ${s}`, ...(k === 'dots' ? { 'background-position': `0 0,calc(${s}/2) calc(${s}/2)` } : {}) } }],
  vignette: [['num', 'num?'], (a, b = '.5') => ({ 'background-image': `radial-gradient(farthest-corner,${[0, .15, .3, .45, .6, .8, 1].map(k => `rgb(0 0 0/calc(${a}*${+(k ** 1.3).toFixed(3)})) calc((${b} + (1 - ${b})*${k})*100%)`).join(',')})` })],
  middle: [[], () => ({ 'align-items': 'center' })], centered: [[], () => ({ 'align-items': 'center', 'justify-content': 'center', 'text-align': 'center' })],
  items: [[kw('start', 'center', 'end', 'stretch', 'baseline')], a => ({ 'align-items': FL[a] })], between: [[], () => ({ 'justify-content': 'space-between' })],
  push: [[kw('start', 'center', 'end')], a => ({ 'justify-content': FL[a] })], self: [[kw('start', 'center', 'end', 'stretch')], a => ({ 'align-self': FL[a] })],
  hcenter: [[], () => ({ 'margin-inline': 'auto' })],
  tight: [[], () => ({ 'flex-wrap': 'nowrap' })], order: [['num'], a => ({ order: a })], grow: [['num?'], a => ({ flex: `${a || 1} 1 0%`, 'min-inline-size': '0' })], fixed: [[], () => ({ flex: 'none' })],
  min: [['size'], a => ({ 'grid-template-columns': `repeat(auto-fit,minmax(min(100%,${a}),1fr))` })],
  columns: [['track', ...Array(7).fill('track?')], (...a) => { a = a.filter(x => x); return { 'grid-template-columns': a.length > 1 || !/^([\d.]+|var\(.*)$/.test(a[0]) ? tracks(a) : `repeat(${a[0]},minmax(0,1fr))` } }], heights: [['track', ...Array(7).fill('track?')], (...a) => ({ 'grid-template-rows': tracks(a.filter(x => x)) })],
  span: [['num', 'num?'], (a, b) => ({ 'grid-column': a === '100%' ? '1/-1' : `span ${a}`, ...(b ? { 'grid-row': `span ${b}` } : {}) })], cell: [['num', 'num?'], (a, b) => ({ 'grid-column-start': a, ...(b ? { 'grid-row-start': b } : {}) })],
  // أماكن بأسماء: كل نص سطر من الشبكة
  zones: [['text', ...Array(7).fill('text?')], (...a) => { a = a.filter(x => x).map(s => s.trim().split(/\s+/)); return { 'grid-template-areas': a.map(r => `"${r.map(n => n === '.' ? n : 'z-' + n).join(' ')}"`).join(' '), '@cols': `repeat(${a[0].length},minmax(0,1fr))` } }], zone: [['text'], a => ({ 'grid-area': 'z-' + a.trim() })],
  subgrid: [['num'], a => ({ display: 'grid', 'grid-row': `span ${a}`, 'grid-template-rows': 'subgrid' })], ratio: [['num'], a => ({ 'aspect-ratio': a })],
  cover: [[], () => ({ 'object-fit': 'cover', 'inline-size': '100%', 'block-size': '100%' })], contain: [[], () => ({ 'object-fit': 'contain' })],
  sticky: [['step?'], a => ({ position: 'sticky', 'inset-block-start': a || '0', 'z-index': '10' })],
  pin: [[{ kw: ['screen'], opt: 1 }, kw('top', 'bottom', 'start', 'end', 'cover'), { kw: ['top', 'bottom', 'start', 'end'], opt: 1 }, 'step?'], (q, a, b, n) => a === 'cover' ? { position: q ? 'fixed' : 'absolute', inset: '0' } : { position: q ? 'fixed' : 'absolute', ...(q ? { 'z-index': '20' } : {}), [`inset-${{ top: 'block-start', bottom: 'block-end', start: 'inline-start', end: 'inline-end' }[a]}`]: n || '0', ...(b ? { [`inset-${{ top: 'block-start', bottom: 'block-end', start: 'inline-start', end: 'inline-end' }[b]}`]: n || '0' } : {}) }],
  relative: [[], () => ({ position: 'relative' })], place: [['step', 'step'], (a, b) => ({ position: 'absolute', inset: `${b} auto auto ${a}` })], layer: [['num'], a => ({ 'z-index': a })],
  scroll: [[{ kw: ['x', 'y'], opt: 1 }], a => ({ ['overflow-' + (a || 'y')]: 'auto' })], clip: [[], () => ({ '@clip': 1 })], isolate: [[], () => ({ isolation: 'isolate' })],
  snap: [[kw('x', 'y'), { kw: ['start', 'center'], opt: 1 }], (a, b) => ({ 'scroll-snap-type': a + ' mandatory', '@kids': { 'scroll-snap-align': b || 'start' } })], bars: [[kw('none', 'thin', 'usual'), 'color?'], (a, c) => ({ 'scrollbar-width': a === 'usual' ? 'auto' : a, ...(c ? { 'scrollbar-color': c + ' transparent' } : {}) })],
  cursor: [[kw(...Object.keys(CURSOR))], a => ({ cursor: CURSOR[a] })], through: [[], () => ({ 'pointer-events': 'none' })], noselect: [[], () => ({ '-webkit-user-select': 'none', 'user-select': 'none' })], resizable: [[], () => ({ resize: 'both', overflow: 'auto' })],
  // كلام
  lines: [['num'], a => ({ display: '-webkit-box', '-webkit-line-clamp': a, '-webkit-box-orient': 'vertical', overflow: 'hidden' })], pretty: [[], () => ({ 'text-wrap': 'pretty' })], tabular: [[], () => ({ 'font-variant-numeric': 'tabular-nums' })], vertical: [[], () => ({ 'writing-mode': 'vertical-rl' })],
  textcolumns: [['num', 'step?'], (a, g) => ({ display: 'block', 'column-count': a, 'column-gap': g || '2rem', '@kids': { 'margin-block-end': '.75rem' } })], unbroken: [[], () => ({ 'break-inside': 'avoid' })], textstroke: [['step', 'color?'], (a, c) => ({ '-webkit-text-stroke': `${a} ${c || 'currentColor'}`, 'paint-order': 'stroke fill' })],
  family: [['font'], a => ({ 'font-family': `var(--f-${a})` })], features: [['text'], a => ({ '@features': a.trim().split(/\s+/).map(f => `"${f}"`).join(',') })], axis: [['text', 'num'], (a, n) => ({ '@axis': `"${a}" ${n}` })], say: [['quote'], a => ({ content: a })],
  // عمق
  deep: [['step?'], a => ({ perspective: a || '1200px' })], solid: [[], () => ({ 'transform-style': 'preserve-3d' })], oneside: [[], () => ({ '-webkit-backface-visibility': 'hidden', 'backface-visibility': 'hidden' })], depth: [['step'], a => ({ '@turn': `translateZ(${a})` })],
  // علامات على الأب، والأبناء يسألون عنها: group(hover(…)) وroom(30rem, …)
  group: [[], null, 'cls'], room: [[], () => ({ 'container-type': 'inline-size' })], story: [[], () => ({ 'view-timeline-name': '--story' })],
  hide: [[], () => ({ display: 'none' })],
  rotate: [['num'], a => ({ rotate: `${a}deg` }), 'deg'], scale: [['num', 'num?'], (a, b) => ({ scale: b ? `${a} ${b}` : a })], shift: [['step', 'step?'], (a, b) => ({ translate: `${a} ${b || '0'}` })], lift: [[], () => ({ translate: '0 -3px' })],
  smooth: [['dur?', { kw: ['spring', 'soft', 'linear', 'sharp'], opt: 1 }], (a, k) => ({ transition: `all ${a || '200ms'} ${EASE[k || 'soft']}` })],
  // حركة مربوطة بالتمرير نفسه. story: مكان الأب المعلّم، page: الصفحة كلها. والنسبتان جزء من الطريق
  scrub: [['motion', { kw: ['enter', 'leave', 'cross', 'page', 'story'], opt: 1 }, 'pct?', 'pct?'], (m, k, a, b) => ({ '@scrub': [{ m, k: k || 'cross', a: a || '0%', b: b || '100%' }] })], bywords: [['dur?'], null], shared: [['name'], a => ({ 'view-transition-name': a })],
  enter: [['motion', 'dur?'], (m, d) => ({ animation: `m-${m} ${d || '480ms'} cubic-bezier(.2,.7,.2,1) backwards` })],
  reveal: [['motion'], m => ({ '@reveal': m })], loop: [['motion', 'dur?'], (m, d) => ({ animation: `m-${m} ${d || '6s'} ${/spin|marquee/.test(m) ? 'linear' : 'ease-in-out'} infinite` })],
  play: [['motion', 'dur?'], (m, d) => ({ animation: `m-${m} ${d || '480ms'} linear both` })],
  exit: [['motion', 'dur?'], null], until: [['dur'], a => ({ '@until': a })], after: [['dur'], a => ({ 'animation-delay': a })],
  ease: [[kw('spring', 'soft', 'linear', 'sharp', 'hold', 'curve'), 'num?', 'num?', 'num?', 'num?'], (a, ...c) => ({ 'animation-timing-function': a === 'curve' ? `cubic-bezier(${c.map(x => x ?? 0).join(',')})` : EASE[a] })],
  stagger: [['dur'], a => ({ '@stagger': a })], move: [[], null], follow: [[], null],
  // خصائص الفيلم
  fit: [['step'], () => ({ 'inline-size': 'max-content', 'max-inline-size': 'none', 'white-space': 'nowrap' }), 'fit'],
  dissolve: [['dur'], null, 'film'], via: [[kw('push', 'blinds', 'blocks'), 'dur', { kw: ['up', 'down', 'left', 'right'], opt: true }], null, 'film'], says: [['text'], null, 'film'], early: [['dur'], null, 'film'], duck: [['num'], null, 'film'], zoom: [['num', 'num?'], null, 'film'], aim: [['num', 'num'], null, 'film'], speed: [['num'], null, 'film'], volume: [['num'], null, 'film'], mute: [[], null, 'film'], words: [['text'], null, 'film'], at: [['dur'], null, 'film'],
  mark: [['color'], a => ({ '--mark': a })],
  // أشكال جاهزة
  primary: [[], null, 'cls'], quiet: [[], null, 'cls'], danger: [[], null, 'cls'], big: [[], null, 'cls'], little: [[], null, 'cls'], muted: [[], () => ({ color: 'var(--c-muted)' })],
  // خصائص HTML
  to: [['link'], null, 'attr'], alt: [['text'], null, 'attr'], hint: [['text'], null, 'attr'], placeholder: [['text'], null, 'attr'], id: [['text'], null, 'attr'], name: [['text'], null, 'attr'],
  spoken: [['text'], null, 'attr'], disabled: [[], null, 'attr'], required: [[], null, 'attr'], autofocus: [[], null, 'attr'], newtab: [[], null, 'attr'], rows: [['num'], null, 'attr'],
  from: [['any'], null, 'attr'], within: [['any'], null, 'attr'], hidelabel: [[], null, 'attr'], controls: [[], null, 'attr'], autoplay: [[], null, 'attr'], poster: [['text'], null, 'attr'], download: [['text'], null, 'attr'],
  accept: [[kw('image', 'video', 'audio', 'any')], null, 'attr'], live: [[], null, 'attr'], ltr: [[], null, 'attr'], rtl: [[], null, 'attr'], decorative: [[], null, 'attr'], eager: [[], null, 'attr'],
  tip: [['text'], null, 'attr', 'data-tip'], across: [['num'], null, 'attr', 'colspan'], down: [['num'], null, 'attr', 'rowspan'], suggest: [['any'], null, 'attr'], dateonly: [[], null, 'attr']
}
export const SVGPROPS = {
  viewbox: [['text'], null, 'svg', 'viewBox'], d: [['text'], null, 'svg'], points: [['text'], null, 'svg'], x: [['num'], null, 'svg'], y: [['num'], null, 'svg'], w: [['num'], null, 'svg', 'width'], h: [['num'], null, 'svg', 'height'],
  cx: [['num'], null, 'svg'], cy: [['num'], null, 'svg'], r: [['num'], null, 'svg'], rx: [['num'], null, 'svg'], ry: [['num'], null, 'svg'], x1: [['num'], null, 'svg'], y1: [['num'], null, 'svg'], x2: [['num'], null, 'svg'], y2: [['num'], null, 'svg'],
  fill: [['color'], a => ({ fill: a })], stroke: [['color'], a => ({ stroke: a })], thick: [['num'], a => ({ 'stroke-width': a })], caps: [[], () => ({ 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })],
  dash: [['text'], a => ({ 'stroke-dasharray': a }), 'raw'], turn: [['num'], null, 'svg'], anchor: [[kw('start', 'middle', 'end')], a => ({ 'text-anchor': a })]
}
// متى ينطبق الشكل. s: حالة العنصر أو مكانه بين إخوانه، m: شرط الشاشة، p: جزء منه، a: يحتاج مقاس قبل الأنماط
const both = s => `:is(${s},:has(${s}))`
export const WHEN = {
  hover: { s: ':hover', m: '@media(hover:hover)' }, press: { s: ':active' }, focus: { s: ':is(:focus-visible,:focus-within)' }, phone: { m: '@media(max-width:40rem)' }, wide: { m: '@media(min-width:64rem)' }, dark: { dark: 1 },
  checked: { s: both(':checked') }, disabled: { s: ':disabled', i: both(':disabled') }, invalid: { s: both(':user-invalid') }, open: { s: ':is([open],:has(>:popover-open))' }, current: { s: '[aria-current=page]' }, empty: { s: ':empty' },
  first: { s: ':first-child' }, last: { s: ':last-child' }, odd: { s: ':nth-child(odd)' }, even: { s: ':nth-child(even)' }, not: { not: 1 }, group: { group: 1 },
  above: { a: 1, m: a => `@media(min-width:${a})` }, below: { a: 1, m: a => `@media(max-width:${a})` }, room: { a: 1, m: a => `@container(min-width:${a})` },
  landscape: { m: '@media(orientation:landscape)' }, touch: { m: '@media(hover:none)' }, print: { m: '@media print' }, still: { m: '@media(prefers-reduced-motion:reduce)' }, rtl: { s: ':dir(rtl)' }, ltr: { s: ':dir(ltr)' },
  behind: { p: '::before', d: { content: '""', position: 'absolute', 'z-index': '-1', 'border-radius': 'inherit' } }, front: { p: '::after', d: { content: '""', position: 'absolute', 'pointer-events': 'none', 'border-radius': 'inherit' } },
  letter: { p: '::first-letter' }, marker: { p: '::marker' }, placeholder: { p: '::placeholder' }, selection: { p: '::selection' }, backdrop: { p: '::backdrop' }
}
export const VARIANTS = new Set(Object.keys(WHEN))
// اللي ينكتب مكان اللون: تدرج، أو صورة من ملف
export const PAINTS = new Set(['linear', 'radial', 'conic', 'picture'])
export const EVENTS = { click: 'click', submit: 'submit', input: 'input', change: 'change', enter: 'key', key: 'key', hover: 'pointerenter', leave: 'pointerleave', focus: 'focusin', blur: 'focusout', start: '@start', stop: '@stop', drop: 'drop',
  move: 'pointermove', grab: 'pointerdown', drag: '@drag', release: '@release', doubleclick: 'dblclick', rightclick: 'contextmenu', wheel: 'wheel', scroll: '@scroll', seen: '@seen', unseen: '@unseen', resize: '@resize', draw: '@draw', finished: 'ended' }
// أحداث تعطي معلومات: on drag d -> x = d.x
export const GIVES = { move: 'point', grab: 'point', drag: 'point', release: 'point', click: 'point', doubleclick: 'point', rightclick: 'point', wheel: 'turned', scroll: 'scrolled', resize: 'sized', draw: 'pen' }
export const COLORS = ['brand', 'ink', 'paper', 'surface', 'muted', 'line', 'good', 'bad', 'warn', 'onbrand', 'white', 'black', 'clear', 'current']
export const MOTION_NAMES = MOTIONS
// تنسيقات وحالات جات بعد 0.1: لو الملف سمّى فيها متغير أو look أو دالة، اسمه يغلب. أي كلمة جديدة بعدها تنضاف هنا
export const SOFT = new Set(`mask textshadow outline inputcolor caret cut order heights cell zones zone subgrid isolate snap bars cursor through noselect resizable lines pretty tabular vertical textcolumns unbroken textstroke family features axis say deep solid oneside depth group room story scrub bywords shared tip across down suggest dateonly checked invalid open current empty first last odd even above below landscape touch print still behind front letter marker placeholder selection backdrop`.split(' '))
// تغلبها الدالة أو المكوّن اللي بنفس الاسم بس: حالات كانت تنسيقات من أول (disabled(…))، وعناصر جديدة
export const SOFTCALL = new Set('disabled rtl ltr figure menu fields caption kbd marked sub sup datetime address embed canvas numbered terms term detail thead tfoot meter polygon ellipse'.split(' '))
// svg = 2 يعني حركة: فيها turn حق العناصر (يلف بعمق)، مو turn حق الرسم
export const propOf = (name, svg) => (svg && Object.hasOwn(SVGPROPS, name) && !(svg === 2 && name === 'turn') ? SVGPROPS[name] : Object.hasOwn(PROPS, name) ? PROPS[name] : null)
bare(TAGS, PROPS, SVGPROPS, EVENTS, WHEN, GIVES)
