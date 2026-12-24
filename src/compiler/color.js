// ألوان الهوية الافتراضية وحساب التباين (WCAG 2.1)
import { bare } from './bare.js'
export const THEME = {
  brand: { v: '#1f5c4d', dark: '#7fd1b9' }, onbrand: { v: '#ffffff', dark: '#0d1f1a' }, ink: { v: '#1b1f1d', dark: '#e9eeeb' }, paper: { v: '#ffffff', dark: '#121614' },
  surface: { v: '#f4f6f5', dark: '#1b211e' }, muted: { v: '#5b6661', dark: '#9aa6a0' }, line: { v: '#dbe1de', dark: '#2e3733' }, good: { v: '#1a7f4b', dark: '#5fd39a' },
  bad: { v: '#b3261e', dark: '#ff9a92' }, warn: { v: '#8a5a00', dark: '#f0c060' }, white: { v: '#ffffff', dark: '#ffffff' }, black: { v: '#000000', dark: '#000000' }
}
export function rgb(h) { if (!/^#/.test(h || '')) return null; let s = h.slice(1); if (s.length < 6) s = [...s].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)) }
export function lum(h) { const c = rgb(h); if (!c) return null; const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export function contrast(a, b) { const x = lum(a), y = lum(b); if (x === null || y === null) return null; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
// لون نص مقروء فوق لون معطى
export const onColor = h => { const w = contrast('#ffffff', h), k = contrast('#111111', h); return w >= 4.5 || w >= k ? '#ffffff' : '#111111' }
bare(THEME)
