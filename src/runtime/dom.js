// DOM صغير للرسم على الخادم وللاختبارات. قائمة مترابطة، فالإضافة والحذف ثابتة التكلفة
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), escA = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const VOID = new Set(['img', 'input', 'hr', 'br', 'meta', 'link', 'source'])
class Node {
  constructor(t) { this.nodeType = t; this.parentNode = this.firstChild = this.lastChild = this.nextSibling = this.previousSibling = null }
  get childNodes() { const o = []; for (let n = this.firstChild; n; n = n.nextSibling) o.push(n); return o }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return !!n.isRoot }
  appendChild(n) { return this.insertBefore(n, null) }
  insertBefore(n, at) {
    if (n.nodeType === 11) { for (let c = n.firstChild; c;) { const x = c.nextSibling; this.insertBefore(c, at); c = x } return n }
    if (n.parentNode) n.remove(); n.parentNode = this
    if (at) { n.nextSibling = at; n.previousSibling = at.previousSibling; if (at.previousSibling) at.previousSibling.nextSibling = n; else this.firstChild = n; at.previousSibling = n } else { n.previousSibling = this.lastChild; if (this.lastChild) this.lastChild.nextSibling = n; else this.firstChild = n; this.lastChild = n }
    return n
  }
  remove() { const p = this.parentNode; if (!p) return; if (this.previousSibling) this.previousSibling.nextSibling = this.nextSibling; else p.firstChild = this.nextSibling; if (this.nextSibling) this.nextSibling.previousSibling = this.previousSibling; else p.lastChild = this.previousSibling; this.parentNode = this.nextSibling = this.previousSibling = null }
  get textContent() { if (this.nodeType === 3) return this.data; if (this.nodeType === 8) return ''; if (this.nodeType === 99) return this.data.replace(/<[^>]*>/g, ''); let s = ''; for (let n = this.firstChild; n; n = n.nextSibling) s += n.textContent; return s }
  set textContent(v) { while (this.firstChild) this.firstChild.remove(); if (v !== '') { const t = new Node(3); t.data = v; this.appendChild(t) } }
}
class Elem extends Node {
  constructor(t, doc) { super(1); this.localName = t; this.ownerDocument = doc; this.at = new Map(); this.ev = null; this.val = undefined }
  setAttribute(k, v) { this.at.set(k, String(v)) } getAttribute(k) { return this.at.has(k) ? this.at.get(k) : null } removeAttribute(k) { this.at.delete(k) } hasAttribute(k) { return this.at.has(k) }
  get className() { return this.at.get('class') || '' } set className(v) { this.at.set('class', v) }
  get id() { return this.at.get('id') || '' } set id(v) { this.at.set('id', v) }
  get classList() { const e = this; return { toggle(c, on) { const s = new Set(e.className.split(' ').filter(Boolean)); on ? s.add(c) : s.delete(c); s.size ? e.className = [...s].join(' ') : e.at.delete('class') }, contains: c => e.className.split(' ').includes(c) } }
  get style() { const e = this; return this.st || (this.st = { m: new Map(), setProperty(k, v) { if (/[;{}"'\\]|\/\*/.test(String(v).replace(/"(?:[^"\\]|\\.)*"/g, ''))) return; /* قيمة تطلع برا خاصيتها ما تنكتب، مثل ما يسوي المتصفح */ this.m.set(k, v); e.at.set('style', [...this.m].map(([a, b]) => a + ':' + b).join(';')) } }) }
  get value() { if (this.localName === 'select') { const o = this.childNodes.find(c => c.at?.has('selected')) || this.firstChild; return o ? o.getAttribute('value') : '' } return this.val ?? (this.localName === 'textarea' ? this.textContent : this.getAttribute('value') || '') }
  set value(v) { this.val = String(v); if (this.localName === 'select') { for (const o of this.childNodes) if (o.getAttribute('value') === this.val) o.setAttribute('selected', ''); else o.removeAttribute('selected') } else if (this.localName === 'textarea') this.textContent = this.val; else this.at.set('value', this.val) }
  get defaultValue() { return this.value } get checked() { return this.at.has('checked') } set checked(v) { v ? this.at.set('checked', '') : this.at.delete('checked') }
  get disabled() { return this.at.has('disabled') } set disabled(v) { v ? this.at.set('disabled', '') : this.at.delete('disabled') }
  get open() { return this.at.has('open') } showModal() { this.at.set('open', '') } close() { this.at.delete('open'); this.dispatch('close') }
  set innerHTML(s) { while (this.firstChild) this.firstChild.remove(); if (this.ownerDocument.parse) this.ownerDocument.parse(this, s); else { const n = new Node(99); n.data = s; this.appendChild(n) } }
  addEventListener(t, f) { ((this.ev ||= {})[t] ||= []).push(f) } removeEventListener(t, f) { const l = this.ev?.[t]; if (l) l.splice(l.indexOf(f), 1) }
  dispatch(type, x = {}) { const e = { type, target: this, stop: false, prevented: false, preventDefault() { this.prevented = true }, stopPropagation() { this.stop = true }, ...x }; for (let n = this; n && !e.stop; n = n.parentNode) { for (const f of [...(n.ev?.[type] || [])]) f(e); if (['close', 'pointerenter', 'pointerleave'].includes(type)) return e } if (!e.stop) for (const f of [...(this.ownerDocument.ev?.[type] || [])]) f(e); return e }
  *all() { for (let n = this.firstChild; n; n = n.nextSibling) if (n.nodeType === 1) { yield n; yield* n.all() } }
}
export class Doc {
  constructor() { this.ev = null; this.body = new Elem('body', this); this.body.isRoot = true }
  createElement(t) { return new Elem(t, this) } createElementNS(_, t) { return new Elem(t, this) }
  createTextNode(d) { const n = new Node(3); n.data = d; return n } createComment(d) { const n = new Node(8); n.data = d; return n } createDocumentFragment() { return new Node(11) }
  addEventListener(t, f) { ((this.ev ||= {})[t] ||= []).push(f) } removeEventListener(t, f) { const l = this.ev?.[t]; if (l) l.splice(l.indexOf(f), 1) }
}
export function rawInto(p, s) { const n = new Node(99); n.data = s; p.appendChild(n) }
export function serialize(n) {
  switch (n.nodeType) { case 3: return esc(n.data); case 8: return `<!--${n.data}-->`; case 99: return n.data }
  let s = ''; if (n.nodeType === 1) { s = '<' + n.localName; for (const [k, v] of n.at) if (!(k === 'value' && n.localName === 'textarea')) s += v === '' && k !== 'alt' && k !== 'value' ? ' ' + k : ` ${k}="${escA(v)}"`; s += '>'; if (VOID.has(n.localName)) return s }
  if (n.localName === 'textarea') s += '\n'
  for (let c = n.firstChild; c; c = c.nextSibling) s += serialize(c); return n.nodeType === 1 ? s + `</${n.localName}>` : s
}
// يحلل HTML المولّد من المترجم فقط (دايمًا سليم البنية)
export function parseInto(p, s) {
  const un = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), doc = p.ownerDocument || p.$p?.ownerDocument || parseInto.doc, re = /<!--([^]*?)-->|<\/([\w-]+)>|<([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/g; let m, cur = p
  while ((m = re.exec(s))) { if (m[1] !== undefined) cur.appendChild(doc.createComment(m[1])); else if (m[2]) cur = cur.parentNode; else if (m[3]) { const e = doc.createElement(m[3]); for (const a of (m[4] || '').matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) e.setAttribute(a[1], un(a[2] ?? '')); cur.appendChild(e); if (!VOID.has(m[3]) && !/\/>$/.test(m[0])) cur = e } else if (m[5]) cur.appendChild(doc.createTextNode(un(m[5]))) }
}
