// من src/runtime/std.js. يولّده tools/site.mjs
export function $esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
export function $markdown(src, href = $url) {
  const codes = [], inl = s => $esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0001' + (codes.length - 1) + '\u0001' }).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|\W)\*([^*\n]+)\*/g, '$1<em>$2</em>').replace(/\[([^[\]]{1,2000})\]\(([^)\s]{1,2000})\)/g, (_, t, u) => `<a href="${$esc(href(u.replace(/&amp;/g, '&')))}">${t}</a>`).replace(/\u0001(\d+)\u0001/g, (_, i) => `<code dir="ltr">${codes[i]}</code>`)
  const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0
  const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'))
  while (i < L.length) {
    const l = L[i]; let m
    if (!l.trim()) { i++; continue }
    if ((m = /^```(\w*)/.exec(l))) { const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++; out.push(`<pre dir="${/^\s*[\u0600-\u06ff]/.test(b.join('\n')) ? 'rtl' : 'ltr'}"><code class="lang-${m[1] || 'text'}">${$hl(b.join('\n'), m[1])}</code></pre>`); continue }
    if ((m = /^(#{1,4}) (.*)/.exec(l))) { out.push(`<h${m[1].length} id="${$esc($text_slug(m[2].replace(/[`*]/g, '')))}">${inl(m[2])}</h${m[1].length}>`); i++; continue }
    if (/^\|/.test(l) && /^\|?[\s:|-]+$/.test(L[i + 1] || '')) { const h = cells(l), rows = []; i += 2; while (i < L.length && /^\|/.test(L[i])) rows.push(cells(L[i++])); out.push(`<div class="tw"><table><thead><tr>${h.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue }
    if ((m = /^(\s*)([-*]|\d+\.) /.exec(l))) { const ol = /\d/.test(m[2]), it = []; while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) { let t = L[i++].replace(/^\s*([-*]|\d+\.) /, ''); while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*]|\d+\.) /.test(L[i])) t += ' ' + L[i++].trim(); it.push(`<li>${inl(t)}</li>`) } out.push(`<${ol ? 'ol' : 'ul'}>${it.join('')}</${ol ? 'ol' : 'ul'}>`); continue }
    if (/^> /.test(l)) { const b = []; while (i < L.length && /^> ?/.test(L[i])) b.push(L[i++].replace(/^> ?/, '')); out.push(`<blockquote>${inl(b.join(' '))}</blockquote>`); continue }
    if (/^---+$/.test(l)) { out.push('<hr>'); i++; continue }
    const b = []; while (i < L.length && L[i].trim() && !/^(#{1,4} |```|\||> |\s*([-*]|\d+\.) )/.test(L[i])) b.push(L[i++]); if (!b.length) b.push(L[i++]); out.push(`<p>${inl(b.join('\n'))}</p>`)
  }
  return out.join('\n')
}
export function $hl(s, lang) {
  if (lang !== 'hariri') return $esc(s)
  return s.replace(/(--[^\n]*)|("(?:\\.|\{[^{}]*\}|[^"\\{])*")|(#[0-9a-fA-F]{3,8}\b)|(\b\d[\d_.]*(?:ms|rem|px|%|db|s|m|h|d|w|f)?(?![\w]))|([\p{L}_][\p{L}\p{M}\p{N}_]*)|([<>&]|[^\p{L}\p{N}"#<>&-]+|.)/gu, (m, c, t, h, n, w) => c ? `<i class="_hc">${$esc(c)}</i>` : t ? `<i class="_hs">${$esc(t)}</i>` : h || n ? `<i class="_hn">${m}</i>` : w ? ($HK.has(w) ? `<i class="_hk">${w}</i>` : /^\p{Lu}/u.test(w) ? `<i class="_ht">${w}</i>` : w) : $esc(m))
}
export const $HK = new Set('app theme use from store shape kind fn view page layout look motion api every seed saved secret trusted needs test let var if then else for in while match return fail add delete go notice try catch together on expect where by desc limit and or not is yes no none me now read create change when everyone slot login languages currency تطبيق لغات عملة هوية تعبئة استخدم من مخزن شكل نوع دالة مكون صفحة إطار مظهر حركة اختبار سر موثوقة يتطلب ثابت متغير إذا ثم وإلا لكل في طالما طابق أرجع أضف احذف اذهب نبه حيث حسب تنازلي حد عند توقع معا و أو ليس نعم لا فارغ أنا الآن اقرأ أنشئ غير الجميع متى كل واجهة افشل حاول التقط اطبع خادم متصفح محل_المحتوى تخط توقف قف_هنا بالخلفية دخول بدون_إطار غير_موجود فريد مفهرس لا_أحد بصفة افتح يفشل print server client skip stop pause background bare missing unique index nobody as visit fails'.split(' '))
