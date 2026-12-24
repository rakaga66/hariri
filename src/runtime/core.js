// أدوات يحتاجها كود العميل والخادم المولّد
import { $env, $OURS, $failed } from './std.js'
export class $Fail extends Error { constructor(m, o) { super(m); this[$OURS] = true; if (o) Object.assign(this, o) } }
export function $msg(e) { return $failed(e) ? e.message : $env.lang === 'ar' ? 'صار خطأ غير متوقع. جرّب مرة ثانية.' : 'Something went wrong. Please try again.' }
export function $try(f) { try { return f() } catch (e) { if ($failed(e)) return null; throw e } }
export function $opt(v, f) { return v == null ? null : f(v) }
export function $kn(v) { return v && typeof v === 'object' ? v.$ : v }
export function $label(k, v) { if (v == null) return ''; const q = k[$kn(v)]; return typeof q === 'function' ? q() : q ?? '' }
export function $tr(o) { const v = o[$env.lang] ?? Object.values(o)[0]; return typeof v === 'function' ? v() : v }
export function $em(v) { return v + 'em' }
export function $ms(v) { return v + 'ms' }
