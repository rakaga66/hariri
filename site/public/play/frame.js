(()=>{"use strict";const $m=[];$m[2]=(()=>{const $env={lang:'en',cur:'USD',f:100,now:null}
function $loc(){return $env.lang==='ar'?'ar-SA-u-ca-gregory-nu-latn':$env.lang}
function $now(){return $env.now??Date.now()}
function $own(a,b){return a!=null&&a===b}
function $s(v){return v==null?'':v}
const $OURS=Symbol.for('hariri.fail')
function $failed(e){return e!=null&&typeof e==='object'&&e[$OURS]===true}
function $seg(p){return p.split('/').map(s=>{try{s=decodeURIComponent(s)}catch{}try{return encodeURIComponent(s)}catch{return s}}).join('/')}
function $read(p){try{return decodeURI(p.replace(/%25/g,'%2525'))}catch{return p}}
function $coded(p){try{return encodeURI($read(p)).replace(/%25([0-9a-f]{2})/gi,'%$1')}catch{return p}}
const $made=new Map()
function $intl(k,f){const n=k+'|'+$loc()+'|'+$env.cur;let v=$made.get(n);if(!v)$made.set(n,v=f($loc()));return v}
function $num(v){return v==null?'':String(Math.round(v*1e10)/1e10)}
function $flag(v){return v==null?'':$env.lang==='ar'?(v?'نعم':'لا'):v?'yes':'no'}
function $eq(a,b){if(a===b)return true;if(a==null||b==null)return a==b;if(typeof a!=='object'||typeof b!=='object')return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>$eq(a[x],b[x]))}
function $same(a,b){return(a?a.id:null)===(b?b.id:null)}
function $cmp(a,b){return a==null?(b==null?0:-1):b==null?1:typeof a==='string'?(a<b?-1:a>b?1:0):a-b}
function $key(v){return v&&typeof v==='object'?v.id??JSON.stringify(v):v}
const $MOST=1e6
function $room(n){if(n>1e7)throw Error('A text of this length is too long to make')}
function $sync(v,n){if(v!=null&&typeof v.then==='function')throw Error(`${n}() answers later (it returned a promise), but here it has to answer at once`);return v}
function $range(a,b){if(b-a>=$MOST)throw Error(`A range holds at most ${$MOST} numbers`);const o=[];for(let i=a;i<=b;i++)o.push(i);return o}
function $q(list,w,by,lim,skip){let o=w?list.filter(w):list.slice();if(by){by=by.map(([f,d])=>[$once(f),d]);o.sort((a,b)=>{for(const[f,d]of by){const c=$cmp(f(a),f(b));if(c)return d?-c:c}return 0})}if(skip)o=o.slice(skip);return lim==null?o:o.slice(0,lim)}
function $has(b,a){return typeof b==='string'?b.includes(a):b.some(x=>x===a||$eq($key(x),$key(a)))}
const $no={}
function $holds(b,a){return a!=null&&$has(b,a)}
function $sel(f,v){return f?f(v):v}
function $once(f){const m=new Map();return x=>{if(m.has(x))return m.get(x);const v=f?f(x):x;m.set(x,v);return v}}
function $text_length(s){let n=s.length;for(let i=0;i<s.length-1;i++){const c=s.charCodeAt(i);if(c>55295&&c<56320){const d=s.charCodeAt(i+1);if(d>56319&&d<57344){n--;i++}}}return n}
function $text_upper(s){return s.toUpperCase()}
function $text_lower(s){return s.toLowerCase()}
function $text_trim(s){return s.trim()}
function $text_empty(s){return s.trim()===''}
function $text_has(s,a){return s.toLowerCase().includes(a.toLowerCase())}
function $text_starts(s,a){return s.startsWith(a)}
function $text_ends(s,a){return s.endsWith(a)}
function $text_split(s,a){return s.split(a)}
function $text_replace(s,a,b){const p=s.split(a);$room(s.length+(p.length-1)*(b.length-a.length));return p.join(b)}
function $text_slice(s,a,b){if(!/[\ud800-\udfff]/.test(s))return s.slice(a,b??undefined);$room(s.length);return[...s].slice(a,b??undefined).join('')}
function $text_lines(s){return s.split(/\r?\n/)}
function $text_words(s){return s.trim()?s.trim().split(/\s+/):[]}
function $text_repeat(s,n){$room(s.length*n);return s.repeat(Math.max(0,n))}
function $text_pad(s,n,c){$room(n);return s.padStart(n,c??' ')}
function $text_number(s){const t=s.trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace('٫','.');return t!==''&&isFinite(t)?Number(t):null}
function $text_int(s){const n=$text_number(s);return Number.isInteger(n)?n:null}
function $text_reverse(s){$room(s.length);return[...s].reverse().join('')}
function $text_capital(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function $text_slug(s){return s.trim().toLowerCase().replace(/[\u064b-\u065f\u0670]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'')}
function $text_index(s,a){return s.indexOf(a)}
function $num_round(n,d){const f=10**(d||0);return Math.round((n+(n<0?-1:1)*Number.EPSILON*Math.abs(n))*f)/f}
function $num_floor(n){return Math.floor(n)}
function $num_ceil(n){return Math.ceil(n)}
function $num_abs(n){return Math.abs(n)}
function $num_clamp(n,a,b){return Math.min(b,Math.max(a,n))}
function $num_format(n){return $intl('n',l=>new Intl.NumberFormat(l,{maximumFractionDigits:2})).format(n)}
function $num_text(n){return $num(n)}
function $num_percent(n){return $intl('p',l=>new Intl.NumberFormat(l,{style:'percent',maximumFractionDigits:1})).format(n)}
function $num_sqrt(n){return Math.sqrt(n)}
function $num_power(n,p){return n**p}
function $num_pad(n,w){$room(w);return String(n).padStart(w,'0')}
function $num_odd(n){return n%2!==0}
function $num_even(n){return n%2===0}
function $zero(){throw Object.assign(Error($env.lang==='ar'?'قسمة على صفر':'division by zero'),{[$OURS]:true})}
function $div(a,b){return b===0?$zero():a/b}
function $mod(a,b){return b===0?$zero():((a%b)+b)%b}
function $money(n){return Math.round(n*$env.f)}
function $money_format(m){const w=m%$env.f?undefined:0;return m==null?'':$intl('m'+w,l=>new Intl.NumberFormat(l,{style:'currency',currency:$env.cur,minimumFractionDigits:w})).format(m/$env.f)}
function $money_num(m){return m/$env.f}
function $money_abs(m){return Math.abs(m)}
function $time_date(t){return t==null?'':$intl('d',l=>new Intl.DateTimeFormat(l,{year:'numeric',month:'short',day:'numeric'})).format(t)}
function $time_clock(t){return $intl('c',l=>new Intl.DateTimeFormat(l,{hour:'2-digit',minute:'2-digit'})).format(t)}
function $time_ago(t){const s=(t-$now())/1000,a=Math.abs(s),f=$intl('a',l=>new Intl.RelativeTimeFormat(l,{numeric:'auto'}));for(const[u,n]of[['year',31536000],['month',2592000],['day',86400],['hour',3600],['minute',60]])if(a>=n)return f.format(Math.trunc(s/n),u);return f.format(0,'second')}
function $time_year(t){return new Date(t).getFullYear()}
function $time_month(t){return new Date(t).getMonth()+1}
function $time_day(t){return new Date(t).getDate()}
function $time_weekday(t){return new Date(t).getDay()}
function $time_hour(t){return new Date(t).getHours()}
function $time_minute(t){return new Date(t).getMinutes()}
function $time_iso(t){return new Date(t).toISOString()}
function $time_startofday(t){return new Date(t).setHours(0,0,0,0)}
function $time_monthname(t){return $intl('h',l=>new Intl.DateTimeFormat(l,{month:'long'})).format(t)}
function $time(y,m,d){return new Date(y,m-1,d).getTime()}
function $dur_seconds(d){return d/1000}
function $dur_minutes(d){return d/60000}
function $dur_hours(d){return d/3600000}
function $dur_days(d){return d/86400000}
function $dur_text(d){if(d==null)return'';const s=Math.floor(Math.abs(d)/1000),p=n=>String(n).padStart(2,'0'),h=Math.floor(s/3600);return(h?h+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)}
function $list_count(l){return l.length}
function $list_empty(l){return l.length===0}
function $list_first(l){return l[0]??null}
function $list_last(l){return l[l.length-1]??null}
function $list_map(l,f){return l.map(x=>f(x))}
function $list_keep(l,f){return l.filter(x=>f(x))}
function $list_drop(l,f){return l.filter(x=>!f(x))}
function $list_find(l,f){return l.find(x=>f(x))??null}
function $list_any(l,f){return l.some(x=>f(x))}
function $list_all(l,f){return l.every(x=>f(x))}
function $list_sum(l,f){return l.reduce((a,x)=>a+($sel(f,x)||0),0)}
function $list_avg(l,f){return l.length?$list_sum(l,f)/l.length:0}
function $list_min(l,f){return l.length?l.map(x=>$sel(f,x)).reduce((a,b)=>$cmp(a,b)<=0?a:b):null}
function $list_max(l,f){return l.length?l.map(x=>$sel(f,x)).reduce((a,b)=>$cmp(a,b)>=0?a:b):null}
function $list_sort(l,f){f=$once(f);return l.slice().sort((a,b)=>$cmp(f(a),f(b)))}
function $list_sortdesc(l,f){f=$once(f);return l.slice().sort((a,b)=>$cmp(f(b),f(a)))}
function $say(v){return v==null?'':typeof v==='number'?$num(v):typeof v==='object'?JSON.stringify(v):String(v)}
function $list_join(l,s,f=$say){if(l==null)return'';const p=l.map(x=>f(x));$room(p.reduce((n,x)=>n+(x.length||0)+s.length,0));return p.join(s)}
function $list_has(l,a){return $has(l,a)}
function $list_index(l,a){return l.findIndex(x=>$eq($key(x),$key(a)))}
function $list_take(l,n){return l.slice(0,Math.max(0,n))}
function $list_skip(l,n){return l.slice(Math.max(0,n))}
function $list_reverse(l){return l.slice().reverse()}
function $list_unique(l){const s=new Set();return l.filter(x=>{const k=$key(x);return s.has(k)?false:s.add(k)})}
function $list_group(l,f){const m=new Map();for(const x of l){const v=f(x),k=$key(v);if(!m.has(k))m.set(k,{key:v,items:[]});m.get(k).items.push(x)}return[...m.values()]}
function $list_plus(l,a){return[...l,a]}
function $list_at(l,i){return l[i]??null}
function $list_chunks(l,n){const o=[];for(let i=0;i<l.length;i+=Math.max(1,n))o.push(l.slice(i,i+Math.max(1,n)));return o}
function $list_reduce(l,a,f){return l.reduce((p,x)=>f(p,x),a)}
function $map_get(m,k){return Object.hasOwn(m,k)?m[k]:null}
function $map_has(m,k){return Object.hasOwn(m,k)}
function $map_keys(m){return Object.keys(m)}
function $map_values(m){return Object.values(m)}
function $map_count(m){return Object.keys(m).length}
function $mut_list_add(l,a){return[...l,a]}
function $mut_list_remove(l,a){const k=$key(a);return l.filter(x=>!$eq($key(x),k))}
function $mut_list_removeat(l,i){return l.filter((_,n)=>n!==i)}
function $mut_list_clear(){return[]}
function $mut_list_insert(l,i,a){return[...l.slice(0,i),a,...l.slice(i)]}
function $mut_list_toggle(l,a){return $has(l,a)?$mut_list_remove(l,a):[...l,a]}
function $mut_map_set(m,k,v){return{...m,[k]:v}}
function $mut_map_remove(m,k){const{[k]:_,...r}=m;return r}
function $mut_map_clear(){return{}}
function $knot(d,up=[]){if(!Array.isArray(d))return d;if(d[0]==='up')return up[d[1]];const deep=d[0]==='kind'||d[0]==='rec',all=o=>{for(const k in o)if(Array.isArray(o[k]))o[k]=$knot(o[k],up)}
if(deep){up.push(d);for(const k in d[1]){const v=d[1][k];if(Array.isArray(v))d[1][k]=$knot(v,up);else if(v)all(v)}up.pop()}else if(d[0]==='opt'||d[0]==='list'||d[0]==='map')d[1]=$knot(d[1],up);return d}
function $put(o,p,f,i=0){if(i===p.length)return f(o);const k=p[i],v=$put(o!=null&&Object.hasOwn(o,k)?o[k]:undefined,p,f,i+1);if(!Array.isArray(o))return{...o,[k]:v};const n=o.slice();n[k]=v;return n}
function $uid(){const a=crypto.getRandomValues(new Uint8Array(12));let s='';for(const b of a)s+='abcdefghijklmnopqrstuvwxyz234567'[b&31];return s}
function $random(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function $noise(a,b=0){let h=Math.imul(Math.round(a*4096)^0x9e3779b9,0x85ebca6b)^Math.imul(Math.round((b??0)*4096)+0x7f4a7c15,0xc2b2ae35);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return((h^h>>>15)>>>0)/4294967296}
function $min(a,b){return $cmp(a,b)<=0?a:b}
function $max(a,b){return $cmp(a,b)>=0?a:b}
const $RAD=Math.PI/180
function $sin(n){return Math.sin(n*$RAD)}
function $cos(n){return Math.cos(n*$RAD)}
function $atan(y,x){return Math.atan2(y,x)/$RAD}
function $lerp(a,b,k){return a+(b-a)*k}
function $percent(n){return $num(n)+'%'}
function $rem(n){return $num(n)+'rem'}
function $px(n){return $num(n)+'px'}
function $mix(a,b,n){return`color-mix(in oklab,${b} ${$num(n*100)}%,${a})`}
function $fade(c,n){return`color-mix(in oklab,${c} ${$num(n*100)}%,transparent)`}
function $rgb(r,g,b){return`rgb(${r} ${g} ${b})`}
function $maybe(f){try{return f()}catch(e){if(e instanceof TypeError)return null;throw e}}
function $json(v){return JSON.stringify(v)}
function $of(v,fs){const o={};if(v)for(const f of fs)if(v[f]!==undefined)o[f]=v[f];return o}
function $deep(s){if(s.length>1000)for(let i=0,d=0,str=false;i<s.length;i++){const c=s.charCodeAt(i);if(str){if(c===92)i++;else if(c===34)str=false}else if(c===34)str=true;else if(c===91||c===123){if(++d>500)return true}else if(c===93||c===125)d--}return false}
function $parse(s){if($deep(s))return null;try{return JSON.parse(s)}catch{return null}}
function $map(){return{}}
function $json_get(j,k){return j!=null&&typeof j==='object'&&Object.hasOwn(j,k)?j[k]:null}
function $json_text(j){return typeof j==='string'?j:null}
function $json_num(j){return typeof j==='number'?j:null}
function $json_list(j){return Array.isArray(j)?j:[]}
function $wait(ms){return new Promise(r=>setTimeout(r,ms))}
function $sz(op,a,b){const u=v=>typeof v==='number'?[v,'']:(/^(-?[\d.]+)([a-z%]+)$/.exec(v)||[]).slice(1).map((x,i)=>i?x:+x),[x,p]=u(a),[y,q]=u(b)
if(x!==undefined&&y!==undefined){if((op==='+'||op==='-')&&p===q)return $num(op==='+'?x+y:x-y)+p;if(op==='*')return $num(x*y)+(p||q);if(op==='/'&&!q&&!y)$zero();if(op==='/'&&!q)return $num(x/y)+p}
const z=v=>String(v).replace(/^calc/,'');return`calc(${z(a)} ${op} ${z(b)})`}
function $quote(v){return`"${$say(v).replace(/[\\"]/g,'\\$&').replace(/[\n\r\f<]/g,c=>`\\${c.codePointAt(0).toString(16)} `)}"`}
function $ident(v){return'v-'+$say(v).replace(/[^\p{L}\p{N}_-]/gu,c=>'_'+c.codePointAt(0).toString(36))}
function $urlcss(v){return`url(${$quote($url(v))})`}
function $dash(v){v=$say(v);return/^\s*\d*\.?\d+%?([\s,]+\d*\.?\d+%?)*\s*$/.test(v)?v.trim():'none'}
function $iscolor(v){return typeof v==='string'&&v.length<=200&&/^(#[0-9a-f]{3,8}|(var|rgb|color-mix)\([\w\s#%,.()/-]*\))$/i.test(v)&&!/url|expression/i.test(v)}
function $issize(v){return typeof v==='number'?Number.isFinite(v):typeof v==='string'&&v.length<=200&&/^(-?[\d.]+[a-z%]*|(calc|min|max|clamp)\([\w\s%,.()*/+-]*\))$/i.test(v)}
function $size(v){return typeof v==='number'?$num(v*.25)+'rem':v}
function $url(u){u=String(u??'');return/^(javascript|data|vbscript):/i.test(u.replace(/[\u0000-\u0020\u007f-\u00a0]+/g,''))&&!/^data:image\/(png|jpe?g|gif|webp);/i.test(u)?'#':u}
function $enc(v){return encodeURIComponent($s(v))}
function $esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function $markdown(src,href=$url){const codes=[],inl=s=>$esc(s).replace(/`([^`]+)`/g,(_,c)=>{codes.push(c);return'\u0001'+(codes.length-1)+'\u0001'}).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|\W)\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/\[([^[\]]{1,2000})\]\(([^)\s]{1,2000})\)/g,(_,t,u)=>`<a href="${$esc(href(u.replace(/&amp;/g,'&')))}">${t}</a>`).replace(/\u0001(\d+)\u0001/g,(_,i)=>`<code dir="ltr">${codes[i]}</code>`)
const L=src.replace(/\r/g,'').split('\n'),out=[];let i=0
const cells=l=>l.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(c=>c.trim().replace(/\\\|/g,'|'))
while(i<L.length){const l=L[i];let m
if(!l.trim()){i++;continue}
if((m=/^```(\w*)/.exec(l))){const b=[];i++;while(i<L.length&&!L[i].startsWith('```'))b.push(L[i++]);i++;out.push(`<pre dir="${/^\s*[\u0600-\u06ff]/.test(b.join('\n'))?'rtl':'ltr'}"><code class="lang-${m[1]||'text'}">${$hl(b.join('\n'),m[1])}</code></pre>`);continue}
if((m=/^(#{1,4}) (.*)/.exec(l))){out.push(`<h${m[1].length} id="${$esc($text_slug(m[2].replace(/[`*]/g,'')))}">${inl(m[2])}</h${m[1].length}>`);i++;continue}
if(/^\|/.test(l)&&/^\|?[\s:|-]+$/.test(L[i+1]||'')){const h=cells(l),rows=[];i+=2;while(i<L.length&&/^\|/.test(L[i]))rows.push(cells(L[i++]));out.push(`<div class="tw"><table><thead><tr>${h.map(c=>`<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue}
if((m=/^(\s*)([-*]|\d+\.) /.exec(l))){const ol=/\d/.test(m[2]),it=[];while(i<L.length&&/^\s*([-*]|\d+\.) /.test(L[i])){let t=L[i++].replace(/^\s*([-*]|\d+\.) /,'');while(i<L.length&&/^\s{2,}\S/.test(L[i])&&!/^\s*([-*]|\d+\.) /.test(L[i]))t+=' '+L[i++].trim();it.push(`<li>${inl(t)}</li>`)}out.push(`<${ol?'ol':'ul'}>${it.join('')}</${ol?'ol':'ul'}>`);continue}
if(/^> /.test(l)){const b=[];while(i<L.length&&/^> ?/.test(L[i]))b.push(L[i++].replace(/^> ?/,''));out.push(`<blockquote>${inl(b.join(' '))}</blockquote>`);continue}
if(/^---+$/.test(l)){out.push('<hr>');i++;continue}
const b=[];while(i<L.length&&L[i].trim()&&!/^(#{1,4} |```|\||> |\s*([-*]|\d+\.) )/.test(L[i]))b.push(L[i++]);if(!b.length)b.push(L[i++]);out.push(`<p>${inl(b.join('\n'))}</p>`)}
return out.join('\n')}
function $hl(s,lang){if(lang!=='hariri')return $esc(s)
return s.replace(/(--[^\n]*)|("(?:\\.|\{[^{}]*\}|[^"\\{])*")|(#[0-9a-fA-F]{3,8}\b)|(\b\d[\d_.]*(?:ms|rem|px|%|db|s|m|h|d|w|f)?(?![\w]))|([\p{L}_][\p{L}\p{M}\p{N}_]*)|([<>&]|[^\p{L}\p{N}"#<>&-]+|.)/gu,(m,c,t,h,n,w)=>c?`<i class="_hc">${$esc(c)}</i>`:t?`<i class="_hs">${$esc(t)}</i>`:h||n?`<i class="_hn">${m}</i>`:w?($HK.has(w)?`<i class="_hk">${w}</i>`:/^\p{Lu}/u.test(w)?`<i class="_ht">${w}</i>`:w):$esc(m))}
const $HK=new Set('app theme use from store shape kind fn view page layout look motion api every seed saved secret trusted needs test let var if then else for in while match return fail add delete go notice try catch together on expect where by desc limit and or not is yes no none me now read create change when everyone slot login languages currency تطبيق لغات عملة هوية تعبئة استخدم من مخزن شكل نوع دالة مكون صفحة إطار مظهر حركة اختبار سر موثوقة يتطلب ثابت متغير إذا ثم وإلا لكل في طالما طابق أرجع أضف احذف اذهب نبه حيث حسب تنازلي حد عند توقع معا و أو ليس نعم لا فارغ أنا الآن اقرأ أنشئ غير الجميع متى كل واجهة افشل حاول التقط اطبع خادم متصفح محل_المحتوى تخط توقف قف_هنا بالخلفية دخول بدون_إطار غير_موجود فريد مفهرس لا_أحد بصفة افتح يفشل print server client skip stop pause background bare missing unique index nobody as visit fails'.split(' '))
return{$env,$loc,$now,$own,$s,$OURS,$failed,$seg,$read,$coded,$num,$flag,$eq,$same,$cmp,$key,$sync,$range,$q,$has,$no,$holds,$sel,$once,$text_length,$text_upper,$text_lower,$text_trim,$text_empty,$text_has,$text_starts,$text_ends,$text_split,$text_replace,$text_slice,$text_lines,$text_words,$text_repeat,$text_pad,$text_number,$text_int,$text_reverse,$text_capital,$text_slug,$text_index,$num_round,$num_floor,$num_ceil,$num_abs,$num_clamp,$num_format,$num_text,$num_percent,$num_sqrt,$num_power,$num_pad,$num_odd,$num_even,$zero,$div,$mod,$money,$money_format,$money_num,$money_abs,$time_date,$time_clock,$time_ago,$time_year,$time_month,$time_day,$time_weekday,$time_hour,$time_minute,$time_iso,$time_startofday,$time_monthname,$time,$dur_seconds,$dur_minutes,$dur_hours,$dur_days,$dur_text,$list_count,$list_empty,$list_first,$list_last,$list_map,$list_keep,$list_drop,$list_find,$list_any,$list_all,$list_sum,$list_avg,$list_min,$list_max,$list_sort,$list_sortdesc,$say,$list_join,$list_has,$list_index,$list_take,$list_skip,$list_reverse,$list_unique,$list_group,$list_plus,$list_at,$list_chunks,$list_reduce,$map_get,$map_has,$map_keys,$map_values,$map_count,$mut_list_add,$mut_list_remove,$mut_list_removeat,$mut_list_clear,$mut_list_insert,$mut_list_toggle,$mut_map_set,$mut_map_remove,$mut_map_clear,$knot,$put,$uid,$random,$noise,$min,$max,$sin,$cos,$atan,$lerp,$percent,$rem,$px,$mix,$fade,$rgb,$maybe,$json,$of,$deep,$parse,$map,$json_get,$json_text,$json_num,$json_list,$wait,$sz,$quote,$ident,$urlcss,$dash,$iscolor,$issize,$size,$url,$enc,$esc,$markdown,$hl,$HK}})();$m[3]=(()=>{const{$env,$OURS,$failed}=$m[2]
class $Fail extends Error{constructor(m,o){super(m);this[$OURS]=true;if(o)Object.assign(this,o)}}
function $msg(e){return $failed(e)?e.message:$env.lang==='ar'?'صار خطأ غير متوقع. جرّب مرة ثانية.':'Something went wrong. Please try again.'}
function $try(f){try{return f()}catch(e){if($failed(e))return null;throw e}}
function $opt(v,f){return v==null?null:f(v)}
function $kn(v){return v&&typeof v==='object'?v.$:v}
function $label(k,v){if(v==null)return'';const q=k[$kn(v)];return typeof q==='function'?q():q??''}
function $tr(o){const v=o[$env.lang]??Object.values(o)[0];return typeof v==='function'?v():v}
function $em(v){return v+'em'}
function $ms(v){return v+'ms'}
return{$Fail,$msg,$try,$opt,$kn,$label,$tr,$em,$ms}})();$m[4]=(()=>{const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),escA=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const VOID=new Set(['img','input','hr','br','meta','link','source'])
class Node{constructor(t){this.nodeType=t;this.parentNode=this.firstChild=this.lastChild=this.nextSibling=this.previousSibling=null}
get childNodes(){const o=[];for(let n=this.firstChild;n;n=n.nextSibling)o.push(n);return o}
get isConnected(){let n=this;while(n.parentNode)n=n.parentNode;return!!n.isRoot}
appendChild(n){return this.insertBefore(n,null)}
insertBefore(n,at){if(n.nodeType===11){for(let c=n.firstChild;c;){const x=c.nextSibling;this.insertBefore(c,at);c=x}return n}
if(n.parentNode)n.remove();n.parentNode=this
if(at){n.nextSibling=at;n.previousSibling=at.previousSibling;if(at.previousSibling)at.previousSibling.nextSibling=n;else this.firstChild=n;at.previousSibling=n}else{n.previousSibling=this.lastChild;if(this.lastChild)this.lastChild.nextSibling=n;else this.firstChild=n;this.lastChild=n}
return n}
remove(){const p=this.parentNode;if(!p)return;if(this.previousSibling)this.previousSibling.nextSibling=this.nextSibling;else p.firstChild=this.nextSibling;if(this.nextSibling)this.nextSibling.previousSibling=this.previousSibling;else p.lastChild=this.previousSibling;this.parentNode=this.nextSibling=this.previousSibling=null}
get textContent(){if(this.nodeType===3)return this.data;if(this.nodeType===8)return'';if(this.nodeType===99)return this.data.replace(/<[^>]*>/g,'');let s='';for(let n=this.firstChild;n;n=n.nextSibling)s+=n.textContent;return s}
set textContent(v){while(this.firstChild)this.firstChild.remove();if(v!==''){const t=new Node(3);t.data=v;this.appendChild(t)}}}
class Elem extends Node{constructor(t,doc){super(1);this.localName=t;this.ownerDocument=doc;this.at=new Map();this.ev=null;this.val=undefined}
setAttribute(k,v){this.at.set(k,String(v))}getAttribute(k){return this.at.has(k)?this.at.get(k):null}removeAttribute(k){this.at.delete(k)}hasAttribute(k){return this.at.has(k)}
get className(){return this.at.get('class')||''}set className(v){this.at.set('class',v)}
get id(){return this.at.get('id')||''}set id(v){this.at.set('id',v)}
get classList(){const e=this;return{toggle(c,on){const s=new Set(e.className.split(' ').filter(Boolean));on?s.add(c):s.delete(c);s.size?e.className=[...s].join(' '):e.at.delete('class')},contains:c=>e.className.split(' ').includes(c)}}
get style(){const e=this;return this.st||(this.st={m:new Map(),setProperty(k,v){if(/[;{}"'\\]|\/\*/.test(String(v).replace(/"(?:[^"\\]|\\.)*"/g,'')))return;this.m.set(k,v);e.at.set('style',[...this.m].map(([a,b])=>a+':'+b).join(';'))}})}
get value(){if(this.localName==='select'){const o=this.childNodes.find(c=>c.at?.has('selected'))||this.firstChild;return o?o.getAttribute('value'):''}return this.val??(this.localName==='textarea'?this.textContent:this.getAttribute('value')||'')}
set value(v){this.val=String(v);if(this.localName==='select'){for(const o of this.childNodes)if(o.getAttribute('value')===this.val)o.setAttribute('selected','');else o.removeAttribute('selected')}else if(this.localName==='textarea')this.textContent=this.val;else this.at.set('value',this.val)}
get defaultValue(){return this.value}get checked(){return this.at.has('checked')}set checked(v){v?this.at.set('checked',''):this.at.delete('checked')}
get disabled(){return this.at.has('disabled')}set disabled(v){v?this.at.set('disabled',''):this.at.delete('disabled')}
get open(){return this.at.has('open')}showModal(){this.at.set('open','')}close(){this.at.delete('open');this.dispatch('close')}
set innerHTML(s){while(this.firstChild)this.firstChild.remove();if(this.ownerDocument.parse)this.ownerDocument.parse(this,s);else{const n=new Node(99);n.data=s;this.appendChild(n)}}
addEventListener(t,f){((this.ev||={})[t]||=[]).push(f)}removeEventListener(t,f){const l=this.ev?.[t];if(l)l.splice(l.indexOf(f),1)}
dispatch(type,x={}){const e={type,target:this,stop:false,prevented:false,preventDefault(){this.prevented=true},stopPropagation(){this.stop=true},...x};for(let n=this;n&&!e.stop;n=n.parentNode){for(const f of[...(n.ev?.[type]||[])])f(e);if(['close','pointerenter','pointerleave'].includes(type))return e}if(!e.stop)for(const f of[...(this.ownerDocument.ev?.[type]||[])])f(e);return e}*all(){for(let n=this.firstChild;n;n=n.nextSibling)if(n.nodeType===1){yield n;yield*n.all()}}}
class Doc{constructor(){this.ev=null;this.body=new Elem('body',this);this.body.isRoot=true}
createElement(t){return new Elem(t,this)}createElementNS(_,t){return new Elem(t,this)}
createTextNode(d){const n=new Node(3);n.data=d;return n}createComment(d){const n=new Node(8);n.data=d;return n}createDocumentFragment(){return new Node(11)}
addEventListener(t,f){((this.ev||={})[t]||=[]).push(f)}removeEventListener(t,f){const l=this.ev?.[t];if(l)l.splice(l.indexOf(f),1)}}
function rawInto(p,s){const n=new Node(99);n.data=s;p.appendChild(n)}
function serialize(n){switch(n.nodeType){case 3:return esc(n.data);case 8:return`<!--${n.data}-->`;case 99:return n.data}
let s='';if(n.nodeType===1){s='<'+n.localName;for(const[k,v]of n.at)if(!(k==='value'&&n.localName==='textarea'))s+=v===''&&k!=='alt'&&k!=='value'?' '+k:` ${k}="${escA(v)}"`;s+='>';if(VOID.has(n.localName))return s}
if(n.localName==='textarea')s+='\n'
for(let c=n.firstChild;c;c=c.nextSibling)s+=serialize(c);return n.nodeType===1?s+`</${n.localName}>`:s}
function parseInto(p,s){const un=t=>t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&'),doc=p.ownerDocument||p.$p?.ownerDocument||parseInto.doc,re=/<!--([^]*?)-->|<\/([\w-]+)>|<([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/g;let m,cur=p
while((m=re.exec(s))){if(m[1]!==undefined)cur.appendChild(doc.createComment(m[1]));else if(m[2])cur=cur.parentNode;else if(m[3]){const e=doc.createElement(m[3]);for(const a of(m[4]||'').matchAll(/([\w:-]+)(?:="([^"]*)")?/g))e.setAttribute(a[1],un(a[2]??''));cur.appendChild(e);if(!VOID.has(m[3])&&!/\/>$/.test(m[0]))cur=e}else if(m[5])cur.appendChild(doc.createTextNode(un(m[5])))}}
return{Doc,rawInto,serialize,parseInto}})();$m[5]=(()=>{const core=d=>d[0]==='opt'?d[1]:d,KIND={__proto__:null,int:'num',num:'num',dur:'num',money:'money',flag:'flag',time:'time',text:'text',color:'text',row:'text'}
const classOf=d=>{d=core(d);return KIND[d[0]]||(d[0]==='kind'?Object.values(d[1]).every(x=>!x)?'text':'kind':'json')}
class Raw{constructor(t){this.t=t}}
const tidy=v=>String(v).replace(/\p{Cs}/gu,'\ufffd')
const cellText=(k,v)=>{if(v===null||v===undefined)return null;if(v instanceof Raw)return v.t;if(k==='flag')return v===true||v===1?'yes':v===false||v===0?'no':String(v)
if(k==='money'&&Number.isInteger(v)){const s=String(Math.abs(v)).padStart(3,'0');return(v<0?'-':'')+s.slice(0,-2)+'.'+s.slice(-2)}if(k==='time'&&Number.isInteger(v)&&Math.abs(v)<=8.64e15)return new Date(v).toISOString()
return k==='json'||typeof v==='object'?JSON.stringify(v):tidy(v)}
const sealOf=(mac,key,prev,e,changes)=>mac('entry\n'+JSON.stringify([prev,e.n,e.at,e.who,e.person,e.ip,e.via,e.verb,e.store,e.row,changes]),key)
const shapeOf=(st,s,{skip=[],show=[]})=>Object.entries(s.f).filter(([f])=>!skip.includes(st+'.'+f)).map(([f,q])=>{const own=s.fr.read?.[f];return[f,classOf(q.d),q.sec||(own&&!own.some(x=>x.all===true)&&!show.includes(st+'.'+f))?1:0]}).sort((a,b)=>a[0]<b[0]?-1:1)
const at=(e,f)=>{try{return(typeof e.changes==='string'?JSON.parse(e.changes):e.changes).find(c=>c.field===f)?.after??null}catch{return null}}
const cells=(mac,key,st,shape,id,row)=>shape.map(([f,k,h])=>{const t=cellText(k,row[f]);return h&&t!==null?'#'+mac('cell\n'+JSON.stringify([st,id,f,t]),key).slice(0,32):t})
const digest=(mac,key,rows)=>{let h='';for(const id of[...rows.keys()].sort())h=mac('rows\n'+h+JSON.stringify([id,rows.get(id)]),key);return h}
const table=(log,mac,key,st,shape)=>{const it=log.rows(st,shape);if(!it)return null;const o=new Map();o.twice=new Set();for(const[id,v]of it){if(o.has(id))o.twice.add(id);o.set(id,cells(mac,key,st,shape,id,v))}return o}
const marksOf=log=>{const o=new Map();if(log.has())for(const e of log.marks())o.set(e.store,e);return o}
const M={key:['The log is not sealed with this key. Either HARIRI_AUDIT_KEY is not the one it was written with, or all of it was sealed again.','السجل مو مختوم بهذا المفتاح. إما إن HARIRI_AUDIT_KEY مو اللي انكتب فيه، أو إن أحد ختمه كله من جديد.'],none:['There is no audit log in this database.','ما فيه سجل تدقيق في هذي القاعدة.'],empty:['The audit log is empty. An app that keeps one always has entries.','سجل التدقيق فاضي. والتطبيق اللي له سجل دايم فيه سطور.'],cut:['The database counted {n} entries, and the log holds {b}. The newest ones were taken out.','القاعدة عدّت {n} سطر، والسجل فيه {b}. يعني انشالت آخر سطوره.'],gone0:['The audit log is empty, but the database counted {n} entries in it. They were taken out.','سجل التدقيق فاضي، والقاعدة عدّت فيه {n} سطر. يعني انشالت.'],late:['The log of {store} starts at entry {n}, when it already had {was} rows. It cannot tell who made those.','سجل {store} يبدأ من السطر {n}، وكان فيه وقتها {was} صف. من سوّاها قبل كذا ما يعرفه السجل.'],gap:['Entries {a} to {b} are missing.','السطور من {a} إلى {b} ناقصة.'],one:['Entry {a} is missing.','السطر {a} ناقص.'],seal:['Entry {n} was changed, or put in a place that is not its own.','السطر {n} تغيّر، أو انحط في غير مكانه.'],short:['The log ends at entry {b}, but entry {n} was sealed before. The end was cut off, or an older copy was put back.','السجل ينتهي عند السطر {b}، والسطر {n} كان مختوم من قبل. يعني انقص آخره، أو رجعت نسخة أقدم.'],other:['Entry {n} is not the one that was sealed before. The log was written again.','السطر {n} مو نفسه اللي كان مختوم من قبل. يعني السجل انكتب من جديد.'],table:['{store}: the table is gone, or a column of it is.','{store}: الجدول انحذف، أو انحذف عمود منه.'],cell:['{store} {row}: "{field}" is {now}, and the log says {was} (entry {n}).','{store} {row}: «{field}» قيمته {now}، والسجل يقول {was} (السطر {n}).'],gone:['{store} {row}: the row is gone, and the log has no delete for it (last entry {n}).','{store} {row}: الصف انحذف، والسجل ما فيه حذف له (آخر سطر {n}).'],back:['{store} {row}: the row is there, and the log says it was deleted (entry {n}).','{store} {row}: الصف موجود، والسجل يقول إنه انحذف (السطر {n}).'],trigger:['The database does something of its own whenever {on} changes: a trigger called {name}. This app did not put it there.','القاعدة تسوي شي من نفسها كل ما تغيّر {on}: trigger اسمه {name}. التطبيق ما حطه.'],form:['{store}: the table was built again in another way, so the app may read something else than what is checked here.','{store}: الجدول انعمل من جديد بشكل ثاني، فالتطبيق ممكن يقرا غير اللي ينفحص هنا.'],twice:['{store} {row}: two rows have this id, and the app reads one of them only.','{store} {row}: فيه صفين بنفس الرقم، والتطبيق يقرا واحد منهم بس.'],broken:['SQLite says that the file is not whole: {what}','SQLite نفسها تقول إن الملف مو سليم: {what}'],extra:['{store} {row}: the row is there, and the log never saw it created.','{store} {row}: الصف موجود، والسجل ما شاف أحد أضافه.'],old:['{store}: rows from before entry {n} are not as they were then ({was} rows then, {now} now).','{store}: الصفوف اللي قبل السطر {n} مو مثل ما كانت وقتها (كانت {was} صف، والحين {now}).'],moved:['{store}: at entry {n} the store took a new shape, and its rows did not match the log then.','{store}: عند السطر {n} تغيّر شكل المخزن، وصفوفه وقتها ما كانت تطابق السجل.'],accept:['{store}: at entry {n} the rows were accepted as they were. Reason given: {why}','{store}: عند السطر {n} انقبلت الصفوف مثل ما هي. السبب المكتوب: {why}']}
const say=(lang,code,x)=>M[code][lang==='ar'?1:0].replace(/\{(\w+)\}/g,(_,k)=>k in x?x[k]===null?lang==='ar'?'فاضي':'empty':['now','was'].includes(k)&&typeof x[k]==='string'?JSON.stringify(x[k].length>80?x[k].slice(0,80)+'…':x[k]):x[k]:'')
function walk(log,mac,key,st,mark){const bad=[],add=(code,x)=>bad.push({code,store:st,...x});let shape;try{shape=JSON.parse(at(mark,'shape'))}catch{}if(!Array.isArray(shape))return{bad,rows:0}
const now=table(log,mac,key,st,shape);if(!now){add('table');return{bad,rows:0}}for(const row of now.twice)add('twice',{row});const rows=now.size,pos=new Map(shape.map(([f],i)=>[f,i])),blank=()=>shape.map(()=>null),lost=new Set(),cell=(row,cur,c,n)=>{const i=pos.get(c.field);if(i===undefined)return;if(cur[i]!==c.after)add('cell',{row,field:c.field,now:cur[i],was:c.after,n});cur[i]=c.before}
for(const e of log.of(st,mark.n)){if(!['create','change','delete'].includes(e.verb))continue;let ch;try{ch=JSON.parse(e.changes)}catch{continue}const id=e.row,cur=now.get(id)
if(e.verb==='delete'){if(cur)add('back',{row:id,n:e.n});lost.delete(id);const v=blank();for(const c of ch)if(pos.has(c.field))v[pos.get(c.field)]=c.before;now.set(id,v);continue}
if(!cur){if(!lost.has(id)){lost.add(id);add('gone',{row:id,n:e.n})}if(e.verb==='create')lost.delete(id);continue}
if(e.verb==='change'){for(const c of ch)cell(id,cur,c,e.n);continue}
const m=new Map(ch.map(c=>[c.field,c]));for(const f of pos.keys())cell(id,cur,m.get(f)||{field:f,before:null,after:null},e.n);now.delete(id)}
const was=+at(mark,'rows');if(!was)for(const id of now.keys())add('extra',{row:id});else if(!lost.size&&!(now.size===was&&digest(mac,key,now)===at(mark,'rowseal')))add('old',{n:mark.n,was,now:now.size});return{bad,rows}}
function verify({log,mac,key,seal,lang}){const bad=[],notes=[],stores=[],end=last=>{for(const b of bad)b.text=say(lang,b.code,b);return{ok:!bad.length,entries:last?.n||0,first,last,bad,notes,stores}};let want=null,first=null
if(seal!==undefined){const m=/^(\d+):([0-9a-f]{64})$/.exec(String(seal).trim());if(!m)throw Object.assign(Error('A seal looks like 1204:3fa9… with 64 letters and digits after the colon. Copy the whole of it.'),{hariri:1});want={n:+m[1],seal:m[2]}}
if(!log.has()){bad.push({code:'none'});return end(null)}
let prev='',n=0,last=null,off=0,kept=null;const at0=[]
for(const e of log.all()){first??=e.at;const good=e.id===String(e.n)&&e.seal===sealOf(mac,key,prev,e,e.changes)
if(e.n>n+1)bad.push(e.n===n+2?{code:'one',a:n+1}:{code:'gap',a:n+1,b:e.n-1});else if(e.n!==n+1||!good){off++;if(at0.length<50)at0.push({code:'seal',n:e.n})}
if(want?.n===e.n)kept=e.seal;prev=e.seal;n=e.n;last={n:e.n,seal:e.seal,at:e.at}}
const seq=log.seq?.()||0;if(!last){bad.push(seq?{code:'gone0',n:seq}:{code:'empty'});return end(null)}if(off&&off>=n-bad.length){bad.length=0;bad.push({code:'key'});return end(last)}bad.push(...at0);if(seq>n)bad.push({code:'cut',n:seq,b:n})
const own=[...marksOf(log)].filter(([,m])=>m.verb==='begin').map(([st])=>st);bad.push(...log.odd?.(own)||[])
if(want){if(want.n>n)bad.push({code:'short',n:want.n,b:n});else if(kept!==want.seal)bad.push({code:'other',n:want.n})}
const taken=new Map();for(const e of log.marks()){if(e.verb!=='begin')continue;if(at(e,'matched')==='new'&&at(e,'rows')!=='0')notes.push(say(lang,'late',{store:e.store,n:e.n,was:at(e,'rows')}));if(e.via==='accept'){taken.set(e.store,e.n);notes.push(say(lang,'accept',{store:e.store,n:e.n,why:at(e,'why')??''}))}}
for(const e of log.marks())if(e.verb==='begin'&&e.via!=='accept'&&at(e,'matched')==='no'&&!(taken.get(e.store)>e.n))bad.push({code:'moved',store:e.store,n:e.n})
for(const[st,m]of marksOf(log))if(m.verb==='begin'){const w=walk(log,mac,key,st,m);bad.push(...w.bad);stores.push({name:st,rows:w.rows,since:m.n})}
return end(last)}
const oops=m=>{throw Object.assign(Error(m),{hariri:1})}
function ledger({db,mac,key,now,shapes,login,touch=()=>{}}){if(!key)oops('This app keeps an audit log, and every entry in it is sealed with a key. Set HARIRI_AUDIT_KEY to a long random text (32 letters or more), and keep a copy of it away from this server.');if(key.length<32)oops('HARIRI_AUDIT_KEY is too short to protect the audit log. Use 32 letters or more, chosen at random.')
const log=db.audit,name=u=>u?tidy((login&&u[login])??''):''
const put=(c,verb,store,row,changes,u=c.root.me)=>{const l=log.last(),e={n:(l?.n||0)+1,at:now(),who:name(u),person:u?.id||'',ip:c.root.ip||'',via:c.root.via||'',verb,store,row,changes};db.insert('Audit',{id:String(e.n),...e,seal:sealOf(mac,key,l?.seal||'',e,JSON.stringify(changes))});touch(c)}
const diff=(st,id,a,b)=>{const s=shapes[st],x=a?cells(mac,key,st,s,id,a):null,y=b?cells(mac,key,st,s,id,b):null,o=[];s.forEach(([field,,h],i)=>{const before=x?x[i]:null,after=y?y[i]:null;if(before!==after)o.push({field,before,after,hidden:!!h})});return o}
const begin=(c,st,matched,why)=>{const s=shapes[st],rows=table(log,mac,key,st,s)||new Map(),f=(field,after)=>({field,before:null,after,hidden:false});put(c,'begin',st,'',[f('shape',JSON.stringify(s)),f('rows',String(rows.size)),f('rowseal',digest(mac,key,rows)),f('matched',matched),...(why?[f('why',why)]:[])],null)}
return{add(c,st,row){if(shapes[st])put(c,'create',st,row.id,diff(st,row.id,null,row))},set(c,st,a,b){if(!shapes[st])return;const d=diff(st,b.id,a,b);if(d.length)put(c,'change',st,b.id,d)},del(c,st,row){if(shapes[st])put(c,'delete',st,row.id,diff(st,row.id,row,null))},sign(c,verb,st,u){put(c,verb,st,u?.id||'',[],u)},begin,head:()=>{const l=log.last();return l?`${l.n}:${l.seal}`:''},check:(x={})=>verify({log,mac,key,...x}),ready(){const o=new Map();if(!log.has())return o;const l=log.last(),k=!l&&log.seq?.();if(k)oops(say('en','gone0',{n:k})+' The app does not start, so that nobody takes a new log for the whole story. Put back a copy of the database that still has them.');if(l&&sealOf(mac,key,l.prev,l,l.changes)!==l.seal)oops('The last entry of the audit log is not sealed with this HARIRI_AUDIT_KEY. Either the key is not the one the log was written with, or the entry was changed. The app does not start, so that nothing is written on top of it. To see which: audit check');for(const[st,m]of marksOf(log))if(m.verb==='begin'&&at(m,'shape')!==JSON.stringify(shapes[st]))o.set(st,walk(log,mac,key,st,m).bad.length?'no':'yes');return o},open(c,was){const have=marksOf(log);for(const[st,m]of have)if(m.verb==='begin'&&!shapes[st])put(c,'end',st,'',[{field:'matched',before:null,after:was.get(st)||'yes',hidden:false}],null);for(const st in shapes){const m=have.get(st);if(!m||m.verb==='end'||at(m,'shape')!==JSON.stringify(shapes[st]))begin(c,st,was.get(st)||'new')}}}}
function accept({db,mac,key,now,why,c}){const log=db.audit,r=verify({log,mac,key}),fix=new Set(r.bad.filter(b=>['table','cell','gone','back','extra','old','moved'].includes(b.code)).map(b=>b.store)),done=[];if(r.bad.some(b=>b.code==='key'))oops(r.bad[0].text)
const shapes={};for(const[st,m]of marksOf(log))if(m.verb==='begin')shapes[st]=JSON.parse(at(m,'shape'));const L=ledger({db,mac,key,now,shapes});for(const st of fix)if(shapes[st]&&log.rows(st,shapes[st])){L.begin(c,st,'no',why);done.push(st)}return done}
return{Raw,cellText,sealOf,shapeOf,say,verify,ledger,accept}})();$m[1]=(()=>{const{Doc,serialize,rawInto,parseInto}=$m[4]
const std=$m[2]
const core=$m[3]
const{ledger,shapeOf}=$m[5]
const fileIds=v=>{const s=typeof v==='string'?v:JSON.stringify(v)??'';return s.includes('/_f/')?[...s.matchAll(/\/_f\/([\w-]+\.\w+)/g)].map(m=>m[1]):[]}
const MAX={read:6000,change:600,api:1200,upload:60}
const RTL=new Set(['ar','he','fa','ur']),Fail=core.$Fail
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 4294967296*(2097151&b)+(a>>>0)}
const M={need:['{f} is required','{f}: لا تتركها فاضية'],short:['{f} must be at least {n} characters','{f}: أقل طول هو {n}'],long:['{f} must be at most {n} characters','{f}: أكبر طول هو {n}'],low:['{f} must be {n} or more','{f}: لازم {n} أو أكثر'],high:['{f} must be {n} or less','{f}: لازم {n} أو أقل'],type:['{f} has the wrong type','{f}: النوع غير صحيح'],email:['{f} is not a valid email','{f}: اكتب بريد صحيح'],url:['{f} is not a valid address','{f}: اكتب رابط صحيح'],unique:['{f} is already used','{f}: مستخدم من قبل'],deny:['You are not allowed to do this','ما عندك صلاحية لهالإجراء'],sign:['Please sign in first','سجّل دخولك أول'],gone:['This item no longer exists','هالعنصر ما عاد موجود'],used:['It is still used by {n} {st}','لا يزال مستخدم في {n} من {st}'],held:['It is still in use elsewhere','لا يزال مستخدم في مكان ثاني'],login:['Wrong email or password','البريد أو كلمة السر غير صحيحة'],slow:['Too many attempts. Try again in a few minutes.','محاولات كثيرة. جرّب بعد كم دقيقة.'],big:['This is larger than {n} MB','هذا أكبر من {n} ميقا'],bad:['This request does not match the app','الطلب ما يطابق التطبيق'],file:['{f} is not an accepted file','الملف {f} نوعه غير مقبول']}
const say=(lang,k,x={})=>M[k][lang==='ar'?1:0].replace(/\{(\w+)\}/g,(_,n)=>x[n]??''),nice=(f,lang)=>!f?'':(lang==='ar'&&Object.hasOwn(NAMED,f)&&NAMED[f])||std.$text_capital(f.replace(/_/g,' '))
const NAMED={email:'البريد',password:'كلمة السر',name:'الاسم',username:'اسم المستخدم',phone:'الجوال',mobile:'الجوال',title:'العنوان',body:'النص',text:'النص',message:'الرسالة',note:'الملاحظة',notes:'الملاحظات',description:'الوصف',price:'السعر',amount:'المبلغ',total:'المجموع',quantity:'الكمية',count:'العدد',date:'التاريخ',day:'اليوم',time:'الوقت',hour:'الساعة',city:'المدينة',address:'العنوان',country:'الدولة',image:'الصورة',photo:'الصورة',file:'الملف',url:'الرابط',link:'الرابط',age:'العمر',code:'الرمز',color:'اللون',status:'الحالة',category:'التصنيف'}
const DESC_FAIL=(c,k,f,x)=>{throw new Fail(say(c.lang,k,{f:nice(f,c.lang)||(c.lang==='ar'?'القيمة':'Value'),...x}),{code:400,field:f})}
function as(c,v,d,f){const bad=(k,x)=>DESC_FAIL(c,k,f,x)
if(d[0]==='opt')return v===null||v===undefined||(v===''&&d[1][0]!=='text')?null:as(c,v,d[1],f)
if(v===null&&d[0]==='json')return null
if(v===null||v===undefined)bad('need')
switch(d[0]){case'text':{if(typeof v!=='string')bad('type');if(v.includes('\u0000'))bad('type');if(d[3]==='email'){if(v.length>400)bad('email');v=v.trim().toLowerCase();if(v.length>254||!/^[^\s@"<>]+@[^\s@"<>.]+(\.[^\s@"<>.]+)+$/.test(v))bad('email')}if(d[3]==='url'&&!/^(https?:\/\/|\/)\S*$/i.test(v))bad('url');const n=[...v].length;if(d[1]!==null&&(d[3]==='password'?[...v.replace(/\p{M}/gu,'')].length:n)<d[1])bad(n===0||!v.trim()?'need':'short',{n:d[1]});if(d[1]>0&&!v.trim())bad('need');if(d[2]!==null&&n>d[2])bad('long',{n:d[2]});if(d[2]===null&&n>200000)bad('long',{n:200000});return v}
case'int':case'num':case'money':if(typeof v!=='number'||!Number.isFinite(v)||(d[0]!=='num'&&!Number.isSafeInteger(v)))bad('type');if(d[1]!==null&&v<d[1])bad('low',{n:d[0]==='money'?c.fmt(d[1]):d[1]});if(d[2]!==null&&v>d[2])bad('high',{n:d[0]==='money'?c.fmt(d[2]):d[2]});return v
case'flag':if(typeof v!=='boolean')bad('type');return v
case'time':case'dur':if(typeof v!=='number'||!Number.isFinite(v))bad('type');return v
case'list':if(!Array.isArray(v)||v.length>10000)bad('type');if(d[2]!==null&&v.length<d[2])bad('low',{n:d[2]});if(d[3]!==null&&v.length>d[3])bad('high',{n:d[3]});return v.map(x=>as(c,x,d[1],f))
case'map':{if(typeof v!=='object'||Array.isArray(v))bad('type');const o={};for(const k of Object.keys(v))if(k!=='__proto__')o[k]=as(c,v[k],d[1],f);return o}
case'rec':{if(typeof v!=='object'||Array.isArray(v))bad('type');const o={};for(const k in d[1])o[k]=as(c,v[k],d[1][k],k);return o}
case'row':{const id=typeof v==='string'?v:v.id;if(typeof id!=='string'||id.length>64)bad('type');return{id}}
case'kind':{const n=typeof v==='object'?v.$:v;if(typeof n!=='string'||!Object.hasOwn(d[1],n))bad('type');const q=d[1][n];if(!q)return n;const o={$:n};for(const k in q)o[k]=as(c,v[k],q[k],k);return o}
case'file':{const q=typeof v==='object'&&typeof v.url==='string'&&(c.file?c.file(v.url):v);if(!q||(d[1]&&!String(q.type).startsWith(d[1]+'/')))bad('file');return{url:q.url||v.url,name:q.name,size:q.size,type:q.type}}
case'color':if(!std.$iscolor(v))bad('type');return v
case'json':return v}
bad('type')}
const fromJson=s=>{if(std.$deep(s))throw Error('nested too deeply');return JSON.parse(s)}
function createApp({client,server,meta,db,host,dev,limits={}}){let book=null,key=null
const progs={},langs=meta.langs.length?meta.langs:[meta.lang||'en'],now=()=>host.now(),P0=()=>prog(langs[0])
const bind=v=>v===undefined||v===null?null:v!==v?'':typeof v==='boolean'?(v?1:0):typeof v==='object'?JSON.stringify(v):v
const prog=l=>progs[l]||=server({lang:l,cur:meta.currency,now,$db,$b:bind,$as:(v,d)=>{try{return v==null||holds(d)?null:as({lang:l,fmt:String},v,d)}catch{return null}},$bg:f=>{depth?later.push(f):bg(f)},$plain:(c,v,js)=>plain(c,v,js),$js:js,$hush:hush,$open:(c,v)=>v&&typeof v==='object'&&isRow(v)?plain(c,v):v,$spread:(c,v,fs)=>spread(c,v,fs),ext:host.ext||{},$rand:host.rand})
const S=st=>P0().stores[st],names=()=>Object.keys(P0().stores),D=d=>d[0]==='opt'?d[1]:d
let touched=null,depth=0,later=[],undo=[],marks=0
const bg=f=>{Promise.resolve().then(f).catch(e=>host.log(e))}
class Ctx{constructor(o){Object.assign(this,{lang:langs[0],me:null,trusted:false,ip:'',rows:new Map(),out:{cookies:[]},sid:null,writes:0},o);this.root=this}
trust(){if(this.trusted)return this;const c=Object.create(this);c.trusted=true;return c}
get p(){return prog(this.lang)}
file(url){if(host.file)return host.file(url);if(tight&&this.far&&!(url=lent(this,url)))return null;if(!/^\/_f\/[\w-]+(\.\w+)?$/.test(url))return null;const f=db.file.get(url.slice(4));return f&&{...f,url}}
fmt(n){return this.p.$fmt?this.p.$fmt(n):String(n/100)}
fail(k,code=400,x){throw new Fail(say(this.lang,k,x),{code})}
deny(){this.fail(this.me?'deny':'sign',this.me?403:401)}
secret(n){const v=host.secret(n);if(v==null||v==='')throw Error(`Secret ${n} is not set. Set the environment variable ${(P0().secrets.find(s=>s[0]===n)||[])[1]||n}.`);return v}
hash(v){return host.sha(String(v))}sign(t,k){return host.hmac(t,k)}same(a,b){return host.same(String(a),String(b))}
http(m,url,a,b){return host.http(m,url,m==='get'?null:plain(this,a),(m==='get'?a:b)?.headers)}
async signup(rec){if(this.ip&&!limit('signup:'+home(this),20,600000))this.fail('slow',429);const s=S(P0().user);const row=$db.add(this.trust(),P0().user,{...rec,[s.pw]:rec[s.pw]},true);await start(this,row)}
async login(e,p,page){const st=P0().user,s=S(st),d=D(s.f[s.login].d),t=String(e??'').slice(0,400).trim(),v=['int','num','money','time'].includes(d[0])?(t&&Number.isFinite(+t)?+t+0:null):d[3]==='email'?t.toLowerCase():t
const row=v===null?null:db.find1(st,s.login,v),who=row?row.id:'\n'+v,tag=tight&&row?tagged(this,row):'';if(page)spend(this,'change',tag?'account '+row.id:payer(this))
const spent=tag?[['tag:'+tag,8,300000],['devices:'+row.id,40,600000,guesses]]:[['login:'+home(this)+':'+who,8,300000],['login:'+home(this),40,300000],...(tight?[row?[row.id,10,600000,guesses]:['account:'+who,10,600000]]:[])]
if(!spent.every(q=>fits(...q)))this.fail('slow',429);for(const[k,n,ms,of]of spent)limit(k,n,ms,1,of)
const ok=await host.checkPw(String(p??''),row?db.secret(st,row.id,s.pw):null);if(!row||!ok){if(book)$db.tx(()=>book.sign(this,'failed',row?st:'',row),this);this.fail('login',401)}
for(const[k,,,of=hits]of spent){const h=of.get(k);if(h)h.a=Math.max(0,h.a-1)}hits.delete(spent[0][0]);await start(this,row,tag)}
async logout(){const was=this.root.me;$db.tx(()=>{if(this.root.sid)db.session.del(this.root.sid);if(book&&was)book.sign(this,'logout',P0().user,was)},this);this.root.sid=null;this.root.me=null;this.out.cookies.push(['',0])}}
const tight=meta.strict,LIFE=tight?43200:30*86400
const sid=t=>tight?host.hmac(`strict session ${LIFE}\n${t}`,key):book?host.hmac('session\n'+t,key):host.sha(t)
const tagOf=(row,n)=>host.hmac(`tag\n${row.id}\n${n}\n${db.secret(P0().user,row.id,S(P0().user).pw)}`,key)
const tagged=(c,row)=>{const m=/^([\w-]{22})\.([0-9a-f]{64})$/.exec(c.root.tag||'');return m&&host.same(tagOf(row,m[1]),m[2])?m[1]:''}
const proof=(id,who,day)=>host.hmac(`file\n${id}\n${who}\n${day}`,key).slice(0,32),today=()=>Math.floor(now()/864e5),far=c=>{if(!tight)return c;const o=Object.create(c);o.far=1;return o}
const lend=(c,url)=>{const m=/^\/_f\/([\w-]+\.\w+)$/.exec(url);if(!tight||!m)return url;const day=today();return`${url}?${day.toString(36)}.${proof(m[1],c.me?.id||'',day)}`}
const lent=(c,url)=>{const m=/^(\/_f\/([\w-]+\.\w+))\?([0-9a-z]{1,8})\.([0-9a-f]{32})$/.exec(url);if(!m)return null;const day=parseInt(m[3],36),t=today();return(day===t||day===t-1)&&['',...(c.me?[c.me.id]:[])].some(w=>host.same(proof(m[2],w,day),m[4]))?m[1]:null}
const filed=new WeakMap(),holds=d=>{if(!tight||!Array.isArray(d))return false;if(d[0]==='file')return true;let v=filed.get(d);if(v===undefined){filed.set(d,false);filed.set(d,v=['opt','list','map'].includes(d[0])?holds(d[1]):d[0]==='rec'?Object.values(d[1]).some(holds):d[0]==='kind'?Object.values(d[1]).some(q=>q&&Object.values(q).some(holds)):false)}return v}
const hand=(c,v,d)=>{if(v==null||!holds(d))return v;const all=q=>Object.fromEntries(Object.entries(v).map(([k,x])=>[k,q[k]?hand(c,x,q[k]):x]));switch(d[0]){case'file':return{...v,url:lend(c,v.url)};case'opt':return hand(c,v,d[1]);case'list':return v.map(x=>hand(c,x,d[1]));case'map':return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,hand(c,x,d[1])]));case'rec':return all(d[1]);case'kind':return typeof v==='object'?all(d[1][v.$]||{}):v}return v}
const take=(c,st,v)=>tight?Object.fromEntries(Object.entries(v).map(([k,x])=>{const s=Object.hasOwn(S(st).f,k)&&S(st).f[k];return[k,s&&holds(s.d)&&x!==undefined?as(far(c),x,s.d,k):x]})):v
const start=async(c,row,tag)=>{const t=book?host.token()+'.'+row.id:host.token(),id=sid(t);$db.tx(()=>{if(c.root.sid)db.session.del(c.root.sid);db.session.set(id,row.id,now()+LIFE*1000);book?.sign(c,'login',P0().user,row)},c);c.root.sid=id;c.root.me=row;c.out.cookies.push([t,LIFE]);if(tight)c.out.mark=tag||host.token().slice(0,22)}
const marked=c=>{const n=c.out.mark,row=n&&c.root.me&&db.get(P0().user,c.root.me.id);return row?`${n}.${tagOf(row,n)}`:''}
const hits=new Map(),guesses=new Map();let swept=0,room=10000
const old=(of,t)=>{for(const[a,x]of of)if(t-x.t>=2*x.ms)of.delete(a)}
const limit=(k,n,ms,cost=1,of=hits)=>{if(n===false)return true;const t=now();let h=of.get(k),w=h?Math.floor((t-h.t)/ms):0
if(!h){if(of===guesses){if(of.size>=room){old(of,t);room=Math.max(10000,2*of.size)}}else if(of.size>=50000){if(Math.abs(t-swept)>5000){old(of,t);swept=t}if(of.size>=50000)of.delete(of.keys().next().value)}of.set(k,h={t,ms,a:0,b:0})}
else if(w>0){h.b=w===1?h.a:0;h.a=0;h.t+=w*ms}
if(h.b*(1-(t-h.t)/ms)+h.a+cost>n)return false;h.a+=cost;return true}
const fits=(k,n,ms,of=hits)=>{const t=now(),h=of.get(k);if(!h)return n>=1;const w=Math.floor((t-h.t)/ms),a=w?0:h.a,b=w?w===1?h.a:0:h.b;return b*(1-((t-h.t)/ms-w))+a+1<=n}
const home=c=>c.root.home||c.ip
const payer=c=>tight&&c.me?'me '+c.me.id:home(c)
const spend=(c,kind,who=payer(c))=>{if(limits!==false&&c.ip&&!limit(kind+':'+who,limits[kind]??MAX[kind],60000))c.fail('slow',429)}
const pass=(c,rs,row)=>rs.some(q=>'all'in q?q.all:!(q.me&&!c.me)&&(()=>{const w=q.f(c.trust());return!!w.w(row)})())
const allowed=(c,verb,st,row,fields)=>{if(c.trusted)return true;const s=c.p.stores[st],fr=s.fr[verb]||{},own=fields?fields.filter(f=>fr[f]):[];if(own.some(f=>!pass(c,fr[f],row)))return false;return fields&&verb==='change'&&own.length===fields.length?true:pass(c,s.r[verb],row)}
const touch=(c,st)=>{c.root.writes++;(c.root.wrote||=new Set()).add(st);c.root.rows.clear();(touched||=new Set()).add(st);if(!depth)commit()}
const isRow=v=>typeof v.$st==='string'&&!Object.prototype.propertyIsEnumerable.call(v,'$st')
const fresh=new WeakMap(),late=new WeakMap(),isSec=(st,f)=>!!S(st).f[f]?.sec,keep1=(c,st,id,x)=>{x=Object.fromEntries(Object.entries(x).filter(([f])=>isSec(st,f)&&D(S(st).f[f].d)[3]!=='password'));let m=late.get(c.root);if(!m)late.set(c.root,m=new Map());m.set(st+':'+id,x)},part=(st,r)=>{const o={},x={};for(const f in r)(isSec(st,f)?x:o)[f]=r[f];return[o,x]}
const lock=(c,r,f)=>{if(r==null)return null;if(!isRow(r))return r[f]??null;const fr=c.p.stores[r.$st].fr.read?.[f];if(fr&&!c.trusted&&!pass(c,fr,r))return null;const x=fresh.get(r);if(x&&Object.hasOwn(x,f))return x[f]??null;const v=db.secret(r.$st,r.id,f),was=v===undefined&&late.get(c.root)?.get(r.$st+':'+r.id);if(v===undefined&&!(was&&Object.hasOwn(was,f)))c.fail('gone',404);return was?was[f]:v}
const cell=(c,r,f)=>{if(!isRow(r))return r[f]??null;const fr=(c?c.p:P0()).stores[r.$st].fr.read?.[f];return fr&&!c?.trusted&&!(c&&pass(c,fr,r))?null:r[f]??null}
const plain=(c,v,go)=>{if(typeof v==='function'){if(raw.has(v))return raw.get(v);if(theirs.has(v))return v;let m=gone.get(v);if(!m)gone.set(v,m=new WeakMap());let l=m.get(c);if(!l)m.set(c,l={});if(l[go])return l[go]
const f=like(v,function(...a){const x=Reflect.apply(v,this,a.map(y=>js(c,y,go!==2)));return typeof x?.then==='function'?x.then(y=>plain(c,y,go)):plain(c,x,go)});theirs.add(f);return l[go]=f}
if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(x=>plain(c,x,go));if(go>1&&!isRow(v)){if(raw.has(v))return raw.get(v);if(!simple(v))return v}const o={}
if(isRow(v)){o.id=v.id;for(const[f,q]of Object.entries(S(v.$st).f))if(!q.sec){const x=plain(c,cell(c,v,f),go);o[f]=go===1?hand(c,x,q.d):x}}else for(const k of Object.keys(v))if(k!=='__proto__')o[k]=plain(c,v[k],go)
return o}
const theirs=new WeakSet(),raw=new WeakMap(),gone=new WeakMap(),like=(v,f)=>Object.defineProperty(f,'length',{value:v.length,configurable:true})
const simple=v=>{const p=Object.getPrototypeOf(v);return p===null||p===Object.prototype||Array.isArray(v)}
const mark=v=>{const seen=new Set(),todo=[v];for(let n=0;todo.length&&n<10000;n++){const x=todo.pop();if(typeof x==='function')theirs.add(x);else if(x!==null&&typeof x==='object'&&!seen.has(x)&&simple(x)){seen.add(x);for(const k of Object.keys(x).slice(0,10000)){const y=Object.getOwnPropertyDescriptor(x,k)?.value;if(typeof y==='object'||typeof y==='function')todo.push(y)}}}}
const inn=(c,v,own)=>{if(typeof v==='function'){if(raw.has(v))return v;const f=like(v,(...a)=>inn(c,Reflect.apply(v,own,a.map(x=>plain(c,x,3)))));raw.set(f,own?(...a)=>Reflect.apply(v,own,a):v);return f}
if(v===null||typeof v!=='object')return v;if(typeof v.then==='function')return Promise.resolve(v).then(x=>inn(c,x))
const get=k=>{const x=Reflect.get(v,k,v);return inn(c,x,typeof x==='function'?v:undefined)}
if(Array.isArray(v)){const l=Array.from(v,x=>inn(c,x));for(let p=v;p&&p!==Array.prototype&&p!==Object.prototype;p=Object.getPrototypeOf(p))for(const k of p===v&&Object.keys(v).length===v.length?[]:Object.getOwnPropertyNames(p))if(!(k in l))Object.defineProperty(l,k,{get:()=>get(k),configurable:true});return l}
const p=new Proxy({},{get:(_,k)=>get(k),has:(_,k)=>k in v,ownKeys:()=>Reflect.ownKeys(v),getOwnPropertyDescriptor:(_,k)=>{const d=Object.getOwnPropertyDescriptor(v,k);return d&&{value:get(k),enumerable:d.enumerable,writable:true,configurable:true}}});raw.set(p,v);return p}
const js=(c,v,fn)=>{if(v!==null&&typeof v==='object'&&typeof v.then==='function')return Promise.resolve(v).then(x=>js(c,x,fn));if(fn)return inn(c,v);mark(v);return v}
const still=new WeakMap(),hush=(v,d)=>{if(v==null)return v;if(d===1){let f=still.get(v);if(!f)still.set(v,f=like(v,(...a)=>{const x=v(...a);return typeof x?.then==='function'?x.then(()=>null):null}));return f}if(Array.isArray(d))return Array.isArray(v)?v.map(x=>hush(x,d[0])):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,hush(x,d[0])]));const o={...v};for(const k in d)o[k]=hush(v[k],d[k]);return o}
const spread=(c,r,fs)=>{const o={};if(r)for(const f of fs)o[f]=f==='id'?r.id:!isRow(r)?r[f]??null:D(S(r.$st).f[f].d)[0]==='row'?$db.rel(c,r,f):isSec(r.$st,f)?lock(c,r,f):cell(c,r,f);return o}
const norm=(c,st,f,v)=>{const s=S(st).f[f];if(!s)DESC_FAIL(c,'type',f);let x=as(c,v,s.d,f);const d=D(s.d);if(x===null)return null;if(d[0]==='row'){if(!db.get(d[1],x.id))c.fail('gone',404);return x.id}if(s.sec&&d[3]==='password')return host.hashPw(x);return typeof x==='object'?plain(c,x):x}
const loose=(row,fs)=>{for(const f of fs){const v=isSec(row.$st,f)?D(S(row.$st).f[f].d)[3]==='password'?null:db.secret(row.$st,row.id,f):row[f];if(v&&typeof v!=='number')for(const id of fileIds(v))db.file.loose(id)}}
const uniq=(c,st,row,only)=>{for(const[f,s]of Object.entries(S(st).f))if(s.u&&row[f]!=null&&(!only||only.includes(f))){const o=db.find1(st,f,row[f]);if(o&&o.id!==row.id)DESC_FAIL(c,'unique',f)}}
const ruleSql=(c,st)=>{if(c.trusted)return{all:1};const rs=c.p.stores[st].r.read;if(rs.some(q=>q.all===true))return{all:1};const ps=rs.filter(q=>q.f&&!(q.me&&!c.me)).map(q=>q.f(c.trust()));if(!ps.length)return{none:1}
return{w:row=>ps.some(p=>p.w(row)),s:ps.every(p=>p.sw&&!p.rw)?{sw:'('+ps.map(p=>'('+p.sw+')').join(' OR ')+')',sb:ps.flatMap(p=>p.sb)}:null}}
const kept=(c,f)=>book?$db.tx(f,c):f()
const $db={find(c,p){c.root.reads?.add(p.st);const ru=ruleSql(c,p.st),zero={get:null,first:null,count:0,sum:0,empty:true}[p.get!==undefined?'get':p.agg]
if(ru.none)return zero===undefined?[]:zero
if(p.get!==undefined){const id=p.get?.id??p.get,k=p.st+':'+id,r=id==null?null:c.root.rows.get(k)||db.get(p.st,String(id));if(r)c.root.rows.set(k,r);return r&&(ru.all||ru.w(r))?r:null}
const conds=[],js=[];let sql=db.sql
if(sql){if(!ru.all)ru.s?conds.push(ru.s):js.push(ru.w);if(p.sw)conds.push(p);if(p.rw)js.push(p.rw);else if(p.w&&!p.sw)js.push(p.w)}else{if(!ru.all)js.push(ru.w);if(p.w)js.push(p.w)}
const pure=sql&&!js.length,w=conds.map(x=>x.sw).join(' AND '),b=conds.flatMap(x=>x.sb)
if(pure&&p.agg&&p.agg!=='first'&&p.lim==null)return db.agg(p.st,p.agg,p.sel,w,b)
const lim=p.agg==='first'?1:p.lim,so=!p.by||p.so
let rows=sql?db.all(p.st,{w,b,so:so?p.so:null,lim:pure&&so?lim:null,skip:pure&&so?p.skip:null}):db.all(p.st)
if(js.length)rows=rows.filter(r=>js.every(f=>f(r)))
if(!(pure&&so))rows=std.$q(rows,null,(sql&&so)||!p.by?null:p.by,lim,p.skip)
switch(p.agg){case'count':return rows.length;case'empty':return!rows.length;case'first':return rows[0]||null;case'sum':return rows.reduce((a,r)=>a+(r[p.sel]||0),0)}return rows},lock,same(c,row,f){if(row==null)return null;const fr=isRow(row)&&c.p.stores[row.$st].fr.read?.[f];return fr&&!c.trusted&&!pass(c,fr,row)?NaN:isRow(row)&&isSec(row.$st,f)?lock(c,row,f):row[f]??null},get1(c,row,f){if(row==null)return null;const st=row.$st;return cell(c,row,f)},add(c,st,rec,signup){const s=c.p.stores[st],all={id:host.uid()};for(const k in rec)if(!s.f[k])DESC_FAIL(c,'type',k)
for(const[f,q]of Object.entries(s.f)){if(Object.hasOwn(rec,f)&&rec[f]!==undefined)all[f]=norm(c,st,f,rec[f]);else if(q.init){const v=q.init(c);if(v==null&&q.d[0]!=='opt'&&q.d[0]!=='json')c.fail('sign',401);all[f]=norm(c,st,f,v)}else if(q.d[0]==='opt')all[f]=null;else DESC_FAIL(c,'need',f)}
const[row,hid]=part(st,all);tag(st,row);fresh.set(row,hid);if(!signup&&!allowed(c,'create',st,row,Object.keys(rec)))c.deny();uniq(c,st,all);kept(c,()=>{db.insert(st,all);touch(c,st);book?.add(c,st,db.full(st,row.id))});fresh.delete(row);if(depth&&Object.keys(hid).length)undo.push(()=>keep1(c,st,row.id,hid));return row},set(c,st,row,patch){if(row==null)c.fail('gone',404);const old=db.get(st,row.id);if(!old)c.fail('gone',404);const fs=Object.keys(patch);if(!allowed(c,'change',st,old,fs))c.deny()
const p={};for(const f of fs)p[f]=norm(c,st,f,patch[f]);const[pub,hid]=part(st,p),next=tag(st,{...old,...pub}),seen=Object.keys(pub);fresh.set(next,hid);if(!allowed(c,'change',st,next,fs))c.deny();uniq(c,st,{...next,...p},fs);loose(old,fs);kept(c,()=>{const was=book&&db.full(st,row.id);db.update(st,row.id,p);book?.set(c,st,was,db.full(st,row.id))});const hold=o=>{if(depth){const was=Object.fromEntries(seen.map(f=>[f,o[f]]));undo.push(()=>Object.assign(o,was))}if(isRow(o))return Object.assign(o,pub);for(const f of seen)o[f]=cell(c,next,f)};hold(row);if(st===P0().user&&fs.some(f=>S(st).f[f].sec)){const own=c.root.me?.id===row.id;db.session.drop(row.id,own?c.root.sid:null);if(own&&tight&&c.ip)c.out.mark||=host.token().slice(0,22)}if(c.root.me&&c.root.me!==row&&c.root.me.id===row.id&&st===P0().user)hold(c.root.me);touch(c,st);return row},del(c,st,x){for(const r of Array.isArray(x)?[...x]:[x]){if(r==null)continue;const old=db.get(st,r.id);if(!old)continue;if(!allowed(c,'delete',st,old))c.deny()
const empty=[];for(const o of names())for(const[f,q]of Object.entries(S(o).f)){const d=D(q.d);if(d[0]!=='row'||d[1]!==st)continue;const n=db.count1(o,f,r.id);if(!n)continue;if(q.d[0]==='opt'){empty.push([o,f])}else if($db.find(c,{st:o,agg:'count',w:x=>(isSec(o,f)?lock:cell)(c,x,f)===r.id})===n)c.fail('used',409,{n,st:o});else c.fail('held',409)}
kept(c,()=>{for(const[o,f]of empty){const L=book?db.using(o,f,r.id).map(x=>db.full(o,x.id)):[];db.nullify(o,f,r.id);touch(c,o);for(const x of L)if(!(o===st&&x.id===r.id))book.set(c,o,x,{...x,[f]:null})}const last=book&&db.full(st,r.id),kept1=Object.keys(S(st).f).filter(f=>isSec(st,f)&&D(S(st).f[f].d)[3]!=='password');if(kept1.length)keep1(c,st,r.id,Object.fromEntries(kept1.map(f=>[f,db.secret(st,r.id,f)])));loose(old,Object.keys(S(st).f));db.remove(st,r.id);book?.del(c,st,last)});if(st===P0().user)db.session.drop(r.id);touch(c,st)}},mark(c){const k={d:depth,n:++marks,u:undo.length,l:later.length,t:touched&&new Set(touched),c};if(depth)db.save(k.n);else db.begin();depth++;return k},keep(k){if(k.done)return;if(k.d)db.keep(k.n);else db.commit();k.done=1;depth=k.d;if(depth)return;undo=[];const L=later;later=[];if(touched)commit();L.forEach(bg)},back(k){if(k.done)return;k.done=1;depth=k.d;if(k.d)db.back(k.n);else db.rollback();while(undo.length>k.u)undo.pop()();later.length=k.l;touched=k.t;k.c?.root.rows.clear()},tx(f,c){if(depth)return f();const k=$db.mark(c);try{const r=f();$db.keep(k);return r}catch(e){$db.back(k);throw e}},all(f,a){return $db.tx(()=>f(...a),a[0])},try(c,f){const k=$db.mark(c);try{const v=f();$db.keep(k);return v}catch{$db.back(k);return null}}}
const tag=(st,r)=>{Object.defineProperty(r,'$st',{value:st,enumerable:false,configurable:true});return r};db.tag=tag
$db.rel=(c,row,f)=>{if(row==null)return null;if(!isRow(row))return typeof row[f]==='object'?row[f]:null;const id=isSec(row.$st,f)?lock(c,row,f):cell(c,row,f);if(id==null)return null;if(typeof id==='object')return id;const st=D(S(row.$st).f[f].d)[1],k=st+':'+id;c.root.reads?.add(st);let r=c.root.rows.get(k);if(!r){r=db.get(st,id);if(r)c.root.rows.set(k,r)}if(!r)return null;if(c.trusted)return r;const ru=ruleSql(c,st);return ru.all||(!ru.none&&ru.w(r))?r:null}
const project=(c,p,r)=>{if(r==null||typeof r!=='object')return null;const o={id:r.id??null},st=!isRow(r)?null:S(r.$st),fr=st&&c.p.stores[r.$st].fr.read;for(const f in p){if(f==='id')continue;if(fr&&fr[f]&&!c.trusted&&!pass(c,fr[f],r)){o[f]=null;continue}if(Array.isArray(p[f])){const q=$db.rel(c,r,f);o[f]=q===null?null:project(c,p[f][1],q)}else o[f]=(st?hand(c,r[f],st.f[f]?.d):plain(c,r[f],1))??null}return o}
const out=(c,v,d)=>{if(v==null)return null
switch(d[0]){case'unit':return null;case'json':return plain(c,v,1);case'file':return hand(c,plain(c,v),d);case'opt':return out(c,v,d[1]);case'never':throw Error('A secret was about to leave the server');case'row':return project(c,d[2]||{},v);case'list':return v.map(x=>out(c,x,d[1]));case'map':return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,out(c,x,d[1])]));case'rec':return Object.fromEntries(Object.keys(d[1]).map(k=>[k,out(c,v[k],d[1][k])]));case'kind':{if(typeof v!=='object')return v;const o={$:v.$};for(const k in d[1][v.$])o[k]=out(c,v[k],d[1][v.$][k]);return o}}return typeof v==='object'?plain(c,v,1):v}
const me=c=>c.me&&P0().user?project(c,P0().me,c.me):null
const auth=async(c,op,a)=>{c.root.via||='page'
const p=c.p;if(!p.user||typeof op!=='string'||!p.auth.includes(op))c.fail('bad');if(op==='login')return c.login(a?.[0],a?.[1],true);if(op==='logout')return c.logout();spend(c,'change')
const v=a&&typeof a==='object'?a:{};if(Object.keys(v).some(f=>!p.signup.includes(f)))c.fail('bad');return c.signup(take(c,p.user,v))}
const run=(c,id,a)=>{if(typeof id!=='string'||!Array.isArray(a))c.fail('bad')
if(id.startsWith('f:')){const n=id.slice(2);if(Object.hasOwn(c.p.actions,n)&&c.p.actions[n].w)c.fail('bad');return act(c,n,a,true)}
const q=Object.hasOwn(c.p.queries,id)&&c.p.queries[id];if(!q||a.length!==q.a.length)c.fail('bad')
const was=c.root.reads,seen=c.root.reads=new Set(q.s);try{const v=$db.find(c,q.f(c,q.a.map((d,i)=>as(far(c),a[i],d))));return pack(q.k==='list'?v.map(r=>project(c,q.p,r)):q.k==='get'||q.k==='first'?project(c,q.p,v):v,seen)}finally{c.root.reads=was}}
const pack=(v,deps)=>{const q=[v,hash(JSON.stringify(v??null))];q.deps=[...deps];return q}
const load=(c,d,v)=>{if(v==null||!Array.isArray(d))return v;if(d[0]==='opt')return load(c,d[1],v);if(d[0]==='row'){const r=$db.find(c,{st:d[1],get:v.id});if(!r)c.fail('gone',404);return r}if(d[0]==='list')return v.map(x=>load(c,d[1],x));if(d[0]==='rec')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,load(c,d[1][k],x)]));if(d[0]==='map')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,load(c,d[1],x)]));if(d[0]==='kind'&&v.$)return{$:v.$,...Object.fromEntries(Object.entries(d[1][v.$]).map(([k,q])=>[k,load(c,q,v[k])]))};return v}
const act=(c,name,a,live)=>{c.root.via||=typeof name==='string'?name:''
const f=Object.hasOwn(c.p.actions,name)&&c.p.actions[name];if(!f||a.length!==f.a.length)c.fail('bad');const args=f.a.map((d,i)=>load(c,d,as(far(c),a[i],d)))
const seen=c.root.reads=new Set(),end=v=>{const o=out(c,v,f.o);if(c.me)seen.add(P0().user);return live?pack(o,c.root.writes?[]:seen):o},sync=f.f.constructor.name!=='AsyncFunction'
if(sync)return end($db.tx(()=>f.f(c,...args)));return f.f(c,...args).then(end)}
const mutate=(c,m)=>{c.root.via||='page'
const q=typeof m.m==='string'&&Object.hasOwn(P0().muts,m.m)&&P0().muts[m.m];if(!q)c.fail('bad');const only=v=>{if(!v||typeof v!=='object')c.fail('bad');for(const k of Object.keys(v))if(!q.f.includes(k))c.fail('bad')}
return $db.tx(()=>{if(q.v==='create'){only(m.v);return project(c,q.p,$db.add(c,q.st,take(c,q.st,m.v)))}const get=id=>{const r=$db.find(c,{st:q.st,get:String(id)});if(!r)c.fail('gone',404);return r};if(q.v==='change'){only(m.v);$db.set(c,q.st,get(m.id),take(c,q.st,m.v));return null}$db.del(c,q.st,(Array.isArray(m.id)?m.id.slice(0,1000):[m.id]).map(get));return null})}
const conns=new Map();let timer=0
const commit=()=>{if(timer||!touched)return;timer=1;host.soon(()=>{timer=0;const t=touched;touched=null;if(t)publish(t)})}
const ctxOf=k=>{const c=new Ctx({lang:k.lang,ip:k.ip});if(k.sid){const s=db.session.get(k.sid);if(s&&s.exp>now()){c.sid=k.sid;c.me=db.get(P0().user,s.user)}}return c}
const refresh=async(k,t,memo)=>{const c=k.of?k.of():ctxOf(k),u=[];let m
for(const[key,s]of k.subs)if(!t||s.deps.some(x=>t.has(x)))try{const mk=k.lang+'|'+(c.me?.id||'')+'|'+key;let q=memo?.get(mk);if(!q){q=await run(c,s.id,s.a);memo?.set(mk,q)}s.deps=q.deps;if(q[1]!==s.h){s.h=q[1];u.push([key,q[0],q[1]])}}catch(e){if(!std.$failed(e))host.log(e)}
if(k.meh!==undefined&&(!t||t.has(P0().user))){const v=me(c),h=JSON.stringify(v);if(h!==k.meh){k.meh=h;m=v}}return{u,...(m!==undefined?{me:m}:{})}}
const publish=async t=>{const memo=new Map();for(const k of conns.values()){const r=await refresh(k,t,memo);if(r.u.length||'me'in r)k.send(r)}}
const sub=(k,id,a,q)=>{const key=id+JSON.stringify(a);k.subs.delete(key);if(k.subs.size>=500)k.subs.delete(k.subs.keys().next().value);k.subs.set(key,{id,a,h:q[1],deps:q.deps})}
const V=meta.visitor,inside=to=>{try{const u=new URL(to,'http://h');return u.host==='h'&&u.protocol==='http:'?u.pathname.replace(/^\/+/,'/')+u.search+u.hash:'/'}catch{return'/'}}
const page=async(c,url,k)=>{const s=url.split(/[?#]/)[0].split('/'),l=langs.slice(1).includes(s[1])?s[1]:langs[0];c.lang=l;let path=l===langs[0]?url.split(/[?#]/)[0]:'/'+s.slice(2).join('/');if(path.length>1)path=path.replace(/\/$/,'')||'/'
const doc=new Doc(),el=doc.createElement('div');let err=null
const E={doc,root:el,ssr:1,ext:host.ext,raw:rawInto,path,lang:l,langs,base:meta.base,me:me(c),dark:c.dark,plain:V&&!c.me&&!V.layout,cache:{},status:200,heads:{},head(a,v){E.heads[a]=v},oops(e){err||=e||Error('A library threw '+e)},later(){},ask(e){const key=e.id+JSON.stringify(e.a),got=q=>{E.cache[key]=q;if(k)sub(k,e.id,e.a,q);return q},r=run(c,e.id,e.a);return r.then?r.then(got):got(r)},send(){throw Error('A page cannot change data while it is being drawn')}}
const A=client(E);if(A.env){A.env.now=null}A.boot();const stop=now()+15000;while(E.n>0){await new Promise(r=>{E.idle=r;host.wait?.(r,1000)});A.flush();if(now()>stop)throw Error('The page took too long to load its data')}A.flush();if(err)throw err
if(E.redirect||E.went)return{to:inside(E.redirect||E.went),status:302}
const pg=A.match(path)?.p;return{status:E.status,body:serialize(el).replace(/^<div>|<\/div>$/g,''),cache:E.cache,me:E.me,heads:E.heads,lang:l,path,live:!pg||pg.live!==0}}
const e=v=>std.$esc(v??'')
const shell=(r,o={})=>{const L=v=>v&&typeof v==='object'?v[r.lang]??Object.values(v)[0]:v,t=r.heads?.title,site=L(meta.title),title=t&&site&&t!==site?`${t} · ${site}`:t||site,desc=r.heads?.description||L(meta.description),base=meta.url||o.origin||'',at=l=>base+(l===langs[0]?'':'/'+l)+(r.path==='/'&&l!==langs[0]?'':std.$coded(r.path))
const own=u=>meta.base&&u[0]==='/'&&u[1]!=='/'?meta.base+u:u,out=V&&!r.me,js=r.live&&(out?V.js:meta.js),json=JSON.stringify({path:r.path,lang:r.lang,langs,...(out&&r.status===403?{deny:1}:{}),...(meta.base!=null?{base:meta.base}:{}),me:r.me,cache:Object.fromEntries(Object.entries(r.cache||{}).map(([k,q])=>[k,[q[0],q[1]]])),...(dev?{dev:1}:{})}).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')
return`<!doctype html><html lang="${r.lang}" dir="${RTL.has(r.lang)?'rtl':'ltr'}"${o.mode?` data-mode="${o.mode}"`:''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title>${desc?`<meta name="description" content="${e(desc)}"><meta property="og:description" content="${e(desc)}">`:''}<meta property="og:title" content="${e(title)}"><meta property="og:type" content="website">${meta.image?`<meta property="og:image" content="${e(/^http/.test(meta.image)?meta.image:base+meta.image)}">`:''}${r.status===404?'<meta name="robots" content="noindex">':base?`<link rel="canonical" href="${e(at(r.lang))}">`:''}${langs.length>1&&base&&r.status!==404?langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${e(at(l))}">`).join(''):''}${meta.icon?`<link rel="icon" href="${e(own(meta.icon))}">`:'<link rel="icon" href="data:,">'}<link rel="stylesheet" href="${own(meta.css)}">${js?`<script type="module" src="${own(js)}"></script>`:''}${o.head||''}</head><body><div id="app">${r.body}</div>${js?`<script type="application/json" id="_d">${json}</script>`:''}</body></html>`}
const api=async(c,method,path,req)=>{path=std.$seg(path)
for(const a of c.p.apis){if(a.method!==method)continue;const m=a.re.exec(path);if(!m)continue;c.request=req;c.root.via=method+' '+a.path;const ps=a.ps.map((d,i)=>{const v=decodeURIComponent(m[i+1]);return load(c,d,as(far(c),D(d)[0]==='int'?Number(v):v,d))});let b={};if(a.bs.length){b=req.query;if(method!=='GET'){try{b=fromJson(req.body||'{}')}catch{c.fail('bad')}}}const bs=a.bs.map(([n,d,o])=>{let v=b?.[n];if(method==='GET'&&v!=null)v=['int','num','money','time'].includes(D(d)[0])?Number(v):D(d)[0]==='flag'?v==='true'||v==='1'||v==='yes':v;return v==null&&o?undefined:load(c,d,as(far(c),v,d,n))});return{v:out(c,await(method==='GET'?a.run(c,...ps,...bs):whole(a.run,c,...ps,...bs)),a.out)??null}}
return null}
const A=P0().audit;let was=null
if(A){key=host.auditKey||(db.mem?host.token():'');const shapes={};for(const[st,s]of Object.entries(P0().stores))if(!s.built&&!A.skip.includes(st))shapes[st]=shapeOf(st,s,A)
book=ledger({db,mac:host.hmac,key,now,shapes,login:P0().user&&S(P0().user).login,touch:c=>{(c.root.wrote||=new Set()).add('Audit');(touched||=new Set()).add('Audit')}});was=book.ready()}
db.init(P0().stores,{after:()=>{if(book){depth++;try{book.open(new Ctx({}),was)}finally{depth--;touched=null}}},log:host.log,now:now(),defaults(st,f,q){if(!q.init)return null;const c=new Ctx({}).trust();let v;try{v=q.init(c)}catch{return null}return v==null?null:norm(c,st,f,v)}})
const whole=(f,...a)=>f.constructor.name==='AsyncFunction'?f(...a):$db.tx(()=>f(...a))
const jobs=()=>P0().jobs.map(j=>host.every(j.every,async()=>{try{await whole(j.run,new Ctx({via:'every'}).trust())}catch(x){host.log(x)}}))
const seed=async()=>{const f=P0().seed;if(!f||db.mark('seed'))return;const c=new Ctx({via:'seed'}).trust();if(f.constructor.name==='AsyncFunction'){await f(c);db.mark('seed',1)}else $db.tx(()=>{f(c);db.mark('seed',1)})}
return{Ctx,prog,seed,spend,payer,marked,lend,lent,client,ext:host.ext,page,shell,run,act,auth,mutate,api,conns,sub,refresh,me,limit,langs,$db,jobs,as,say,commit:()=>new Promise(r=>host.soon(r)),audit:book,session(t){if(!t)return null;const id=sid(t),s=db.session.get(id);return s&&s.exp>now()&&(!book||t.split('.')[1]===s.user)?{id,user:s.user}:null},user:id=>db.get(P0().user,id),db,meta,parseInto}}
return{fileIds,MAX,hash,as,fromJson,createApp}})();$m[6]=(()=>{const{fileIds}=$m[1]
function memdb(){const eq=(a,b)=>a===b||(a!==null&&b!==null&&typeof a==='object'&&typeof b==='object'&&JSON.stringify(a)===JSON.stringify(b))
let T={},defs={},snaps=[],files=new Map(),ses=new Map();const marks=new Set(),db={sql:false,mem:true,tag:(s,r)=>r,init(stores,{after=()=>{}}={}){defs=stores;for(const s in stores)T[s]||=new Map();after()},audit:{has:()=>!!T.Audit,all:()=>logs(),last(){const a=logs(),e=a.at(-1);return e?{...e,prev:a.at(-2)?.seal||''}:null},marks:()=>logs().filter(e=>e.verb==='begin'||e.verb==='end'),of:(st,n)=>logs().filter(e=>e.store===st&&e.n>n).reverse(),tail:n=>logs().slice(-n).reverse(),rows:st=>T[st]?[...T[st]]:null},out:(st,r)=>r&&db.tag(st,Object.fromEntries(Object.entries(r).filter(([f])=>!defs[st].f[f]?.sec).map(([f,v])=>[f,structuredClone(v)]))),secret:(st,id,f)=>{const r=T[st].get(id);return r&&structuredClone(r[f]??null)},full:(st,id)=>structuredClone(T[st].get(id)),all:st=>[...T[st].values()].map(r=>db.out(st,r)),get:(st,id)=>db.out(st,T[st].get(id))||null,find1:(st,f,v)=>{for(const r of T[st].values())if(eq(r[f],v))return db.out(st,r);return null},count1:(st,f,v)=>{let n=0;for(const r of T[st].values())if(r[f]===v)n++;return n},using:(st,f,v)=>[...T[st].values()].filter(r=>r[f]===v).map(r=>db.out(st,r)),nullify(st,f,v){for(const r of T[st].values())if(r[f]===v)r[f]=null},insert(st,r){T[st].set(r.id,structuredClone(r))},update(st,id,p){Object.assign(T[st].get(id),structuredClone(p))},remove(st,id){T[st].delete(id)},mark(k,on){if(on)marks.add(k);else return marks.has(k)},begin(){snaps=[copy()]},commit(){snaps=[]},rollback(){if(snaps.length)restore(snaps[0]);snaps=[]},save(){snaps.push(copy())},keep(){snaps.pop()},back(){restore(snaps.pop())},file:{put:(id,f)=>files.set(id,{...f,used:0}),get:id=>files.get(id),loose:id=>{const f=files.get(id);if(f){f.used=0;f.at=Date.now()}},sweep:t=>{const old=[...files].filter(([,f])=>!f.used&&f.at<t).map(([id])=>id);if(!old.length)return old;const held=new Set(Object.entries(T).flatMap(([s,m])=>defs[s]?.built?[]:[...m.values()].flatMap(fileIds)));return old.filter(id=>held.has(id)?(files.get(id).used=1,false):files.delete(id))}},session:{set:(id,user,exp)=>ses.set(id,{user,exp}),get:id=>ses.get(id),del:id=>ses.delete(id),drop:(u,but)=>{for(const[k,s]of ses)if(s.user===u&&k!==but)ses.delete(k)}},dump:()=>Object.fromEntries(Object.entries(T).map(([s,m])=>[s,[...m.values()]]))},logs=()=>[...(T.Audit?.values()||[])].map(e=>({...e,changes:JSON.stringify(e.changes)})),dup=m=>new Map([...m].map(([k,v])=>[k,{...v}])),copy=()=>[Object.fromEntries(Object.entries(T).map(([s,m])=>[s,dup(m)])),dup(files),dup(ses)],restore=s=>{[T,files,ses]=s};return db}
return{memdb}})();$m[7]=(()=>{const K=[],P=[];for(let n=2;P.length<64;n++)if(P.every(p=>n%p)){P.push(n);K.push((Math.cbrt(n)%1)*2**32|0)}
const H0=P.slice(0,8).map(p=>(Math.sqrt(p)%1)*2**32|0),R=(x,n)=>(x>>>n)|(x<<(32-n)),utf=s=>typeof s==='string'?new TextEncoder().encode(s):s
function digest(b){const L=b.length,n=((L+8)>>6)+1,m=new Uint8Array(n*64),v=new DataView(m.buffer),h=H0.slice(),w=new Int32Array(64);m.set(b);m[L]=128;v.setUint32(n*64-8,Math.floor(L/2**29));v.setUint32(n*64-4,L<<3)
for(let o=0;o<m.length;o+=64){for(let i=0;i<64;i++)w[i]=i<16?v.getInt32(o+i*4):(R(w[i-2],17)^R(w[i-2],19)^(w[i-2]>>>10))+w[i-7]+(R(w[i-15],7)^R(w[i-15],18)^(w[i-15]>>>3))+w[i-16]|0
let[a,c,d,e,f,g,x,y]=h
for(let i=0;i<64;i++){const t=y+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&x))+K[i]+w[i]|0,u=(R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d))|0;y=x;x=g;g=f;f=e+t|0;e=d;d=c;c=a;a=t+u|0}[a,c,d,e,f,g,x,y].forEach((q,i)=>{h[i]=h[i]+q|0})}
const o=new Uint8Array(32);h.forEach((x,i)=>new DataView(o.buffer).setInt32(i*4,x));return o}
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join(''),cat=(a,b)=>{const o=new Uint8Array(a.length+b.length);o.set(a);o.set(b,a.length);return o}
const sha256=s=>hex(digest(utf(s)))
function hmac(k,t){k=utf(k);if(k.length>64)k=digest(k);const q=new Uint8Array(64);q.set(k);return hex(digest(cat(q.map(x=>x^0x5c),digest(cat(q.map(x=>x^0x36),utf(t))))))}
return{sha256,hmac}})();$m[0]=(()=>{const{createApp}=$m[1]
const{memdb}=$m[6]
const{$Fail}=$m[3]
const{$failed}=$m[2]
const{sha256,hmac}=$m[7]
for(const k of['RTCPeerConnection','webkitRTCPeerConnection','WebTransport'])try{delete window[k];Object.defineProperty(window,k,{value:undefined})}catch{}
const D=document,W=window,up=window.parent,say=(type,x={})=>up.postMessage({hariri:1,type,...x},'*'),RTL=['ar','he','fa','ur']
const uid=(n=26)=>{let s='';for(const b of crypto.getRandomValues(new Uint8Array(n)))s+='abcdefghijklmnopqrstuvwxyz234567'[b&31];return s}
const show=v=>typeof v==='string'?v:v===undefined?'none':JSON.stringify(v)
const oops=e=>say('error',{text:String(e?.message||e),stack:$failed(e)?'':String(e?.stack||'')})
console.log=(...a)=>say('log',{text:a.map(show).join(' ')});console.warn=(...a)=>say('warn',{text:a.map(show).join(' ')});console.error=(...a)=>a[0]instanceof Error?oops(a[0]):say('error',{text:a.map(show).join(' '),stack:''})
addEventListener('error',e=>{oops(e.error||e.message)});addEventListener('unhandledrejection',e=>{e.preventDefault();oops(e.reason)})
let t0=0;globalThis.$spin=()=>{const n=performance.now();if(!t0){t0=n;setTimeout(()=>{t0=0})}else if(n-t0>1500){t0=0;throw new Error('This loop ran for more than 1.5 seconds, so the playground stopped it')}return true}
function hostOf(after){const made={},files=new Map();return{files,file:u=>files.get(u),now:Date.now,log:oops,ext:{},soon:f=>setTimeout(f),wait:(f,ms)=>setTimeout(f,ms),every:(ms,f)=>{const t=setInterval(async()=>{await f();after()},Math.max(1000,ms));return()=>clearInterval(t)},uid,token:()=>uid(40),sha:sha256,hmac:(t,k)=>hmac(k,t),same:(a,b)=>sha256(a)===sha256(b),secret(n){if(!made[n]){made[n]=uid(20);say('warn',{text:`${n} is a secret, so the playground made up a value for it: ${made[n]}`})}return made[n]},hashPw(p){const s=uid(12);let h=p;for(let i=0;i<200;i++)h=sha256(s+h);return s+'$'+h},async checkPw(p,x){const s=(x||'none$').split('$')[0];let h=p;for(let i=0;i<200;i++)h=sha256(s+h);return!!x&&x===s+'$'+h},async http(){throw new $Fail('The playground has no network')}}}
async function run(m){const css=new CSSStyleSheet();css.replaceSync(m.css);D.adoptedStyleSheets=[css];if(m.mode)D.documentElement.dataset.mode=m.mode
const go=(arg,code,name)=>(0,eval)(`(${arg}=>{${code}\n})\n//# sourceURL=${name}`),client=go('E',m.client,'hariri-page.js'),server=go('$rt',m.server,'hariri-server.js'),db=memdb(),host=hostOf(()=>told()),app=createApp({client,server,meta:m.meta,db,host})
await app.seed()
const langs=app.langs,split=u=>{const p=u.split(/[?#]/)[0],s=p.split('/'),l=langs.slice(1).includes(s[1])?s[1]:langs[0];return[l,l===langs[0]?p:'/'+s.slice(2).join('/')]},[lang,path]=split(m.path||'/')
let me=null,A=null;const past=[],k={id:uid(9),sid:uid(9),lang,subs:new Map(),send:r=>A?.apply(r)},ctx=()=>{const c=new app.Ctx({lang:k.lang,ip:'here'});if(me)c.me=app.user(me);return c};k.of=ctx;k.meh='null';app.conns.set(k.id,k)
const tables=()=>{const t=db.dump(),p=app.prog(langs[0]);return Object.fromEntries(Object.entries(t).map(([s,rows])=>[s,{count:rows.length,rows:rows.slice(-20).map(r=>{const o={...r};delete o.$st;if(s===p.user)for(const f in o)if(typeof o[f]==='string'&&/^\w{12}\$[0-9a-f]{64}$/.test(o[f]))o[f]='(hash)';return o})}]))},told=()=>say('data',{tables:tables()})
const root=D.getElementById('app'),html=D.documentElement;html.lang=lang;html.dir=RTL.includes(lang)?'rtl':'ltr'
const local=v=>JSON.parse(JSON.stringify(v)),E={doc:D,root,local:1,path,lang,langs,me:null,cache:{},status:200,cells:new Map(),anim:!matchMedia('(prefers-reduced-motion:reduce)').matches,dark:m.mode?m.mode==='dark':matchMedia('(prefers-color-scheme:dark)').matches,ext:{},title:'',head(x,v){if(x==='title'){D.title=v;say('title',{text:v})}},later:f=>setTimeout(f,4000),unsub:e=>k.subs.delete(e.k),moved(u,push,l){if(push)past.push(E.here||u);E.here=u;E.path=u;k.lang=l;html.lang=l;html.dir=RTL.includes(l)?'rtl':'ltr';say('path',{text:u})},ask:e=>{const c=ctx(),r=app.run(c,e.id,e.a),ok=q=>{if(e.k)app.sub(k,e.id,e.a,q);return local(q)};return r.then?r.then(q=>Object.assign(ok(q),{})):ok(r)},async send(q){const c=ctx();let r=null
if(q.auth){await app.auth(c,q.auth,q.a);me=c.root.me?.id||null;told();return{me:app.me(c)}}
r=q.f?await app.act(c,q.f,local(q.a)):app.mutate(c,local(q));if(c.out.cookies.length)me=c.root.me?.id||null
const o={r:r??null,...(c.wrote?await app.refresh(k,c.wrote):{}),me:app.me(ctx())};if(c.wrote)told();return local(o)},async up(f){const q={url:URL.createObjectURL(f),name:f.name,size:f.size,type:f.type};host.files.set(q.url,q);return q},oops:e=>{if($failed(e))A.notice(e.message,'bad');else{oops(e);A.notice(html.lang==='ar'?'صار خطأ، شوف الكونسول':'Something broke, see the console','bad')}},leave(u){say('warn',{text:`The page wants to open ${u}. The playground does not leave this window.`})},setDark(v){html.dataset.mode=v?'dark':'light'},copy:t=>say('copy',{text:t}),download:(n,t)=>say('download',{name:n,text:t}),scroll:id=>D.getElementById(id)?.scrollIntoView({behavior:'smooth'}),focus:id=>D.getElementById(id)?.focus(),confirm:t=>W.confirm(t),reload:()=>say('reload'),watchSize(n,f){const o=new MutationObserver(f);o.observe(n,{childList:true,subtree:true,characterData:true});return()=>o.disconnect()},arrived(q,push){const h=/#(.+)$/.exec(q);if(h)D.getElementById(decodeURIComponent(h[1]))?.scrollIntoView();else if(push)scrollTo(0,0)}}
D.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const u=a.getAttribute('href');if(u[0]==='#')return;e.preventDefault();if(u[0]!=='/'||u[1]==='/')return E.leave(a.href);const[,p]=split(u);if(/^\/(api|_h)\//.test(p))return E.leave(u);A.nav(u,1).catch(oops)})
addEventListener('message',e=>{if(e.source!==up||!e.data?.hariri)return;if(e.data.type==='go')A.nav(e.data.path,1).catch(oops);if(e.data.type==='back'&&past.length)A.nav(past.pop(),0).catch(oops)})
E.here=m.path||'/';A=app.client(E);A.boot(false);while(E.redirect){E.here=E.redirect;const[l,p]=split(E.redirect);E.redirect=null;E.path=p;E.lang=k.lang=l;root.textContent='';A=app.client(E);A.boot(false)}
app.jobs()
say('path',{text:E.here});told();say('ready')}
if(W.origin!=='null')D.body.textContent='This page only runs inside the Hariri playground.'
else{addEventListener('message',function first(e){if(e.source!==up||e.data?.type!=='run'||!e.data.hariri)return;removeEventListener('message',first);run(e.data).catch(oops)})
say('hello')}
return{}})()})();
