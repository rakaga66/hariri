// مفردات الواجهة: العناصر والخصائص. البارسر يعرف منها عدد المعاملات، وcss.js يعرف منها الناتج
// need: محتوى إجباري (أول المعاملات دائمًا)، opt: محتوى اختياري
import { bare } from './bare.js'
const T = (h, x = {}) => ({ h, need: 0, opt: 0, ...x })
export const TAGS = {
  column: T('div'), row: T('div'), grid: T('div'), stack: T('div'), center: T('div'), box: T('div'), card: T('div'), spacer: T('div'),
  header: T('header'), footer: T('footer'), main: T('main'), nav: T('nav'), section: T('section'), aside: T('aside'), article: T('article'),
  h1: T('h1', { need: 1 }), h2: T('h2', { need: 1 }), h3: T('h3', { need: 1 }), h4: T('h4', { need: 1 }),
  text: T('p', { need: 1 }), span: T('span', { need: 1 }), small: T('small', { need: 1 }), strong: T('strong', { need: 1 }), em: T('em', { need: 1 }),
  quote: T('blockquote', { need: 1 }), code: T('code', { need: 1 }), pre: T('pre', { need: 1 }), badge: T('span', { need: 1 }),
  link: T('a', { opt: 1 }), button: T('button', { opt: 1 }), divider: T('hr', { leaf: 1 }),
  image: T('img', { need: 1, leaf: 1 }), video: T('video', { need: 1, leaf: 1 }), audio: T('audio', { need: 1, leaf: 1 }), icon: T('svg', { need: 1, leaf: 1 }),
  list: T('ul'), item: T('li', { opt: 1 }), table: T('table'), tr: T('tr'), th: T('th', { opt: 1 }), td: T('td', { opt: 1 }),
  form: T('form'), field: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }), area: T('textarea', { need: 1, opt: 1, leaf: 1, input: 1 }),
  check: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }), toggle: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }),
  choice: T('select', { need: 1, opt: 1, leaf: 1, input: 1 }), slider: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }), pick: T('input', { need: 1, opt: 1, leaf: 1, input: 1 }),
  dialog: T('dialog', { need: 1, opt: 1 }), fold: T('details', { need: 1 }), progress: T('progress', { need: 1, opt: 1, leaf: 1 }),
  markdown: T('div', { need: 1, leaf: 1 }), native: T('div', { need: 1, leaf: 1 }),
  svg: T('svg', { svg: 1 }), g: T('g', { svg: 1 }), path: T('path', { svg: 1, leaf: 1 }), circle: T('circle', { svg: 1, leaf: 1 }), rect: T('rect', { svg: 1, leaf: 1 }),
  line: T('line', { svg: 1, leaf: 1 }), polyline: T('polyline', { svg: 1, leaf: 1 }), label: T('text', { svg: 1, need: 1, leaf: 1 }),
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
const FL = { start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch', baseline: 'baseline' }
// حافة ناعمة: منحنى Gaussian تقريبي على مسافة a من كل طرف
const soft = (dir, a) => { const S = [[0, 0], [.2, .1], [.4, .35], [.6, .65], [.8, .9], [1, 1]], at = k => k === 0 ? '0%' : k === 1 ? a : `calc(${a}*${k})`; return `linear-gradient(${dir},${S.map(([k, o]) => `rgb(0 0 0/${o}) ${at(k)}`).join(',')},${S.reverse().map(([k, o]) => `rgb(0 0 0/${o}) ${k === 0 ? '100%' : `calc(100% - ${k === 1 ? a : `${a}*${k}`})`}`).join(',')})` }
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
  color: [['color'], a => ({ color: a })], bg: [['color'], a => ({ background: a })],
  border: [['step?', 'color?', { kw: ['dashed', 'dotted'], opt: true }], (w, c, k) => ({ border: `${w || '1px'} ${k || 'solid'} ${c || 'var(--c-line)'}` })],
  edge: [[kw('top', 'bottom', 'start', 'end'), 'step?', 'color?'], (s, w, c) => ({ ['border-' + { top: 'block-start', bottom: 'block-end', start: 'inline-start', end: 'inline-end' }[s]]: `${w || '1px'} solid ${c || 'var(--c-line)'}` })],
  radius: [['step'], a => ({ 'border-radius': a })], round: [[], () => ({ 'border-radius': '999px' })],
  shadow: [['int'], n => ({ 'box-shadow': ['none', '0 1px 2px rgb(0 0 0/.08)', '0 4px 14px rgb(0 0 0/.10)', '0 14px 40px rgb(0 0 0/.16)'][+n] || 'none' })],
  opacity: [['num'], a => ({ opacity: a })], blurred: [['step'], a => ({ filter: `blur(${a})` })],
  // ألوان: تنجمع بترتيب كتابتها، فالـ look نفسه يصير تلوين جاهز
  ...Object.fromEntries([['bright', 'brightness'], ['contrast', 'contrast'], ['saturate', 'saturate'], ['gray', 'grayscale'], ['invert', 'invert']].map(([k, f]) => [k, [['num'], a => ({ '@filter': `${f}(${a})` })]])), hue: [['num'], a => ({ '@filter': `hue-rotate(calc(${a}*1deg))` })],
  tint: [['color', 'color', 'num?'], null, 'paint'], curve: [['num', 'num', ...Array(15).fill('num?')], null, 'paint'],
  // خلط ومؤثرات: على اللي ورا العنصر، أو على حوافه، أو على شكله
  blend: [[kw('add', 'screen', 'multiply', 'overlay', 'difference', 'lighten', 'darken', 'softlight', 'hardlight', 'exclude')], a => ({ 'mix-blend-mode': { add: 'plus-lighter', softlight: 'soft-light', hardlight: 'hard-light', exclude: 'exclusion' }[a] || a })],
  backdrop: [[kw('blur', 'bright', 'contrast', 'gray', 'saturate', 'hue', 'invert', 'shift', 'split'), 'amount?'], (k, v) => ({ '@backdrop': { blur: v => `blur(${/^[\d.]+$/.test(v) ? v * .25 + 'rem' : v || '1rem'})`, bright: v => `brightness(${v || 1})`, contrast: v => `contrast(${v || 1})`, gray: v => `grayscale(${v || 1})`, saturate: v => `saturate(${v || 1})`, hue: v => `hue-rotate(calc(${v || 0}*1deg))`, invert: v => `invert(${v || 1})` }[k](v) })],
  feather: [['step', 'step?'], (a, b) => { const m = [none(a) ? '' : soft('90deg', a), none(b || a) ? '' : soft('180deg', b || a)].filter(Boolean); return m.length ? { mask: m.join(','), ...(m[1] ? { 'mask-composite': 'intersect' } : {}) } : {} }],
  crop: [['step', 'step?', 'step?', 'step?'], (...a) => ({ 'clip-path': `inset(${a.filter(x => x !== undefined).join(' ')})` })],
  turn: [['num', 'num', 'step?'], (x, y, p) => ({ '@turn': `perspective(${p || '1500px'}) rotateX(calc(${x}*1deg)) rotateY(calc(${y}*1deg))` })], skew: [['num'], a => ({ '@turn': `skewX(calc(${a}*1deg))` })],
  pattern: [[kw('dots', 'lines', 'holes', 'grid'), 'step', 'step?', 'color?'], (k, s, t, c) => { const g = PAT[k](s, t || '1px', c || 'currentColor'); return { 'background-image': g.join(','), 'background-size': `${s} ${s}`, ...(k === 'dots' ? { 'background-position': `0 0,calc(${s}/2) calc(${s}/2)` } : {}) } }],
  vignette: [['num', 'num?'], (a, b = '.5') => ({ 'background-image': `radial-gradient(farthest-corner,${[0, .15, .3, .45, .6, .8, 1].map(k => `rgb(0 0 0/calc(${a}*${+(k ** 1.3).toFixed(3)})) calc((${b} + (1 - ${b})*${k})*100%)`).join(',')})` })],
  middle: [[], () => ({ 'align-items': 'center' })], centered: [[], () => ({ 'align-items': 'center', 'justify-content': 'center', 'text-align': 'center' })],
  items: [[kw('start', 'center', 'end', 'stretch', 'baseline')], a => ({ 'align-items': FL[a] })], between: [[], () => ({ 'justify-content': 'space-between' })],
  push: [[kw('start', 'center', 'end')], a => ({ 'justify-content': FL[a] })], self: [[kw('start', 'center', 'end', 'stretch')], a => ({ 'align-self': FL[a] })],
  hcenter: [[], () => ({ 'margin-inline': 'auto' })],
  tight: [[], () => ({ 'flex-wrap': 'nowrap' })], grow: [['num?'], a => ({ flex: `${a || 1} 1 0%`, 'min-inline-size': '0' })], fixed: [[], () => ({ flex: 'none' })],
  min: [['size'], a => ({ 'grid-template-columns': `repeat(auto-fit,minmax(min(100%,${a}),1fr))` })],
  columns: [['num', 'num?', 'num?', 'num?', 'num?', 'num?'], (...a) => ({ 'grid-template-columns': a.filter(x => x).length > 1 ? a.filter(x => x).map(n => `minmax(0,${n}fr)`).join(' ') : `repeat(${a[0]},minmax(0,1fr))` })],
  span: [['num'], a => ({ 'grid-column': `span ${a}` })], ratio: [['num'], a => ({ 'aspect-ratio': a })],
  cover: [[], () => ({ 'object-fit': 'cover', 'inline-size': '100%', 'block-size': '100%' })], contain: [[], () => ({ 'object-fit': 'contain' })],
  sticky: [['step?'], a => ({ position: 'sticky', 'inset-block-start': a || '0', 'z-index': '10' })],
  pin: [[kw('top', 'bottom', 'start', 'end', 'cover'), { kw: ['top', 'bottom', 'start', 'end'], opt: 1 }, 'step?'], (a, b, n) => a === 'cover' ? { position: 'absolute', inset: '0' } : { position: 'absolute', [`inset-${{ top: 'block-start', bottom: 'block-end', start: 'inline-start', end: 'inline-end' }[a]}`]: n || '0', ...(b ? { [`inset-${{ top: 'block-start', bottom: 'block-end', start: 'inline-start', end: 'inline-end' }[b]}`]: n || '0' } : {}) }],
  relative: [[], () => ({ position: 'relative' })], place: [['step', 'step'], (a, b) => ({ position: 'absolute', inset: `${b} auto auto ${a}` })], layer: [['num'], a => ({ 'z-index': a })],
  scroll: [[{ kw: ['x', 'y'], opt: 1 }], a => ({ ['overflow-' + (a || 'y')]: 'auto' })], clip: [[], () => ({ overflow: 'hidden' })], hide: [[], () => ({ display: 'none' })],
  rotate: [['num'], a => ({ rotate: `${a}deg` }), 'deg'], scale: [['num', 'num?'], (a, b) => ({ scale: b ? `${a} ${b}` : a })], shift: [['step', 'step?'], (a, b) => ({ translate: `${a} ${b || '0'}` })], lift: [[], () => ({ translate: '0 -3px' })],
  smooth: [['dur?'], a => ({ transition: `all ${a || '200ms'} cubic-bezier(.2,.7,.2,1)` })],
  enter: [['motion', 'dur?'], (m, d) => ({ animation: `m-${m} ${d || '480ms'} cubic-bezier(.2,.7,.2,1) backwards` })],
  reveal: [['motion'], m => ({ '@reveal': m })], loop: [['motion', 'dur?'], (m, d) => ({ animation: `m-${m} ${d || '6s'} ${/spin|marquee/.test(m) ? 'linear' : 'ease-in-out'} infinite` })],
  play: [['motion', 'dur?'], (m, d) => ({ animation: `m-${m} ${d || '480ms'} linear both` })],
  exit: [['motion', 'dur?'], null], until: [['dur'], a => ({ '@until': a })], after: [['dur'], a => ({ 'animation-delay': a })],
  ease: [[kw('spring', 'soft', 'linear', 'sharp', 'hold', 'curve'), 'num?', 'num?', 'num?', 'num?'], (a, ...c) => ({ 'animation-timing-function': a === 'curve' ? `cubic-bezier(${c.map(x => x ?? 0).join(',')})` : { hold: 'step-end', spring: 'cubic-bezier(.3,1.6,.5,1)', soft: 'cubic-bezier(.2,.7,.2,1)', linear: 'linear', sharp: 'cubic-bezier(.7,0,.2,1)' }[a] })],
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
  accept: [[kw('image', 'video', 'audio', 'any')], null, 'attr'], live: [[], null, 'attr'], ltr: [[], null, 'attr'], rtl: [[], null, 'attr'], decorative: [[], null, 'attr'], eager: [[], null, 'attr']
}
export const SVGPROPS = {
  viewbox: [['text'], null, 'svg', 'viewBox'], d: [['text'], null, 'svg'], points: [['text'], null, 'svg'], x: [['num'], null, 'svg'], y: [['num'], null, 'svg'], w: [['num'], null, 'svg', 'width'], h: [['num'], null, 'svg', 'height'],
  cx: [['num'], null, 'svg'], cy: [['num'], null, 'svg'], r: [['num'], null, 'svg'], rx: [['num'], null, 'svg'], x1: [['num'], null, 'svg'], y1: [['num'], null, 'svg'], x2: [['num'], null, 'svg'], y2: [['num'], null, 'svg'],
  fill: [['color'], a => ({ fill: a })], stroke: [['color'], a => ({ stroke: a })], thick: [['num'], a => ({ 'stroke-width': a })], caps: [[], () => ({ 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })],
  dash: [['text'], a => ({ 'stroke-dasharray': a }), 'raw'], turn: [['num'], null, 'svg'], anchor: [[kw('start', 'middle', 'end')], a => ({ 'text-anchor': a })]
}
export const VARIANTS = new Set(['hover', 'press', 'focus', 'phone', 'wide', 'dark'])
export const EVENTS = { click: 'click', submit: 'submit', input: 'input', change: 'change', enter: 'key', key: 'key', hover: 'pointerenter', leave: 'pointerleave', focus: 'focusin', blur: 'focusout', start: '@start', stop: '@stop', drop: 'drop' }
export const COLORS = ['brand', 'ink', 'paper', 'surface', 'muted', 'line', 'good', 'bad', 'warn', 'onbrand', 'white', 'black', 'clear', 'current']
export const MOTION_NAMES = MOTIONS
// svg = 2 يعني حركة: فيها turn حق العناصر (يلف بعمق)، مو turn حق الرسم
export const propOf = (name, svg) => (svg && Object.hasOwn(SVGPROPS, name) && !(svg === 2 && name === 'turn') ? SVGPROPS[name] : Object.hasOwn(PROPS, name) ? PROPS[name] : null)
bare(TAGS, PROPS, SVGPROPS, EVENTS)
