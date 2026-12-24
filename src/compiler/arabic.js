// الكلمات العربية مرادفات كاملة: نفس الشجرة ونفس الناتج
import { bare } from './bare.js'
export const AR = {
  'تطبيق': 'app', 'لغات': 'languages', 'عملة': 'currency', 'هوية': 'theme', 'تعبئة': 'seed', 'استخدم': 'use', 'من': 'from',
  'مخزن': 'store', 'شكل': 'shape', 'نوع': 'kind', 'دالة': 'fn', 'مكون': 'view', 'صفحة': 'page', 'إطار': 'layout',
  'مظهر': 'look', 'حركة': 'motion', 'اختبار': 'test', 'سر': 'secret', 'موثوقة': 'trusted', 'يتطلب': 'needs',
  'ثابت': 'let', 'متغير': 'var', 'إذا': 'if', 'ثم': 'then', 'وإلا': 'else', 'لكل': 'for', 'في': 'in', 'طالما': 'while',
  'طابق': 'match', 'أرجع': 'return', 'أضف': 'add', 'احذف': 'delete', 'اذهب': 'go', 'نبه': 'notice',
  'حيث': 'where', 'حسب': 'by', 'تنازلي': 'desc', 'حد': 'limit', 'عند': 'on', 'توقع': 'expect', 'معا': 'together',
  'و': 'and', 'أو': 'or', 'ليس': 'not', 'نعم': 'yes', 'لا': 'no', 'فارغ': 'none', 'أنا': 'me', 'الآن': 'now',
  'اقرأ': 'read', 'أنشئ': 'create', 'غير': 'change', 'امسح': 'remove', 'الجميع': 'everyone', 'متى': 'when',
  'عمود': 'column', 'صف': 'row', 'شبكة': 'grid', 'بطاقة': 'card', 'قسم': 'section', 'عنوان': 'h1', 'عنوان٢': 'h2', 'عنوان٣': 'h3',
  'نص': 'text', 'زر': 'button', 'رابط': 'link', 'إلى': 'to', 'صورة': 'image', 'حقل': 'field', 'خانة': 'check',
  'نموذج': 'form', 'إرسال': 'submit', 'رئيسي': 'primary', 'هادئ': 'quiet', 'خطر': 'danger', 'فجوة': 'gap', 'حشوة': 'pad', 'عرض': 'width',
  'خلفية': 'bg', 'لون': 'color', 'عريض': 'bold', 'وسط': 'center', 'مقاس': 'size', 'عدد': 'int', 'رقم': 'num', 'مال': 'money', 'علامة': 'flag', 'وقت': 'time', 'قائمة': 'list',
  'اليوم': 'today', 'عنصر': 'item', 'خيار': 'choice', 'شارة': 'badge', 'صغير': 'little', 'خافت': 'muted', 'ينمو': 'grow', 'بين': 'between', 'يظهر': 'enter', 'يختفي': 'exit',
  'ضغطة': 'click', 'كتابة': 'input', 'مفتاح': 'key', 'مرور': 'hover', 'خروج': 'leave', 'تركيز': 'focus', 'بداية': 'start', 'نهاية': 'end', 'فوق': 'top', 'تحت': 'bottom', 'أفقي': 'x', 'عمودي': 'y', 'توقف': 'stop', 'هبوط': 'drop',
  'تلاش': 'fade', 'صعود': 'rise', 'انزلاق': 'slide', 'بروز': 'pop', 'ضباب': 'blur', 'انقلاب': 'flip', 'رسم': 'draw', 'طفو': 'float', 'نبض': 'pulse', 'دوران': 'spin', 'تمايل': 'sway', 'شريط': 'marquee', 'وميض': 'blink',
  'هامش': 'margin', 'ارتفاع': 'height', 'بطول_الشاشة': 'tall', 'سماكة': 'weight', 'مائل': 'italic', 'خط_الكود': 'mono', 'خط_العناوين': 'display', 'خط_الكتابة': 'font', 'أحرف_كبيرة': 'upper', 'مشطوب': 'strike', 'مسطر': 'underline', 'سادة': 'plain', 'سطر_واحد': 'nowrap', 'بأسطره': 'prewrap', 'كما_هو': 'asis', 'متوازن': 'balance', 'تباعد': 'track', 'تباعد_الأسطر': 'lead', 'محاذاة': 'align',
  'برواز': 'border', 'حافة': 'edge', 'تدوير': 'radius', 'دائري': 'round', 'ظل': 'shadow', 'شفافية': 'opacity', 'مغبش': 'blurred',
  'بالنص': 'middle', 'متوسط': 'centered', 'العناصر': 'items', 'دفع': 'push', 'نفسه': 'self', 'وسط_أفقي': 'hcenter', 'متراص': 'tight', 'ثابت_الحجم': 'fixed', 'أدنى': 'min', 'أعمدة': 'columns', 'امتداد': 'span', 'نسبة': 'ratio', 'يغطي': 'cover', 'يحتوي': 'contain', 'ملتصق': 'sticky', 'مثبت': 'pin', 'نسبي': 'relative', 'طبقة': 'layer', 'تمرير': 'scroll', 'قص': 'clip', 'مخفي': 'hide',
  'لف': 'rotate', 'تكبير': 'scale', 'إزاحة': 'shift', 'ارفع': 'lift', 'ناعم': 'smooth', 'يكشف': 'reveal', 'باستمرار': 'loop', 'بعد': 'after', 'تسارع': 'ease', 'تتابع': 'stagger', 'ينتقل': 'move', 'يتبع': 'follow',
  'كبير': 'big', 'وصف': 'alt', 'تلميح': 'hint', 'مثال': 'placeholder', 'معرف': 'id', 'اسم': 'name', 'منطوق': 'spoken', 'معطل': 'disabled', 'مطلوب': 'required', 'جاهز': 'autofocus', 'تبويب_جديد': 'newtab', 'أسطر': 'rows', 'ضمن': 'within', 'تسمية_مخفية': 'hidelabel', 'أزرار': 'controls', 'تلقائي': 'autoplay', 'غلاف': 'poster', 'تنزيل': 'download', 'يقبل': 'accept', 'معلن': 'live', 'يسار_يمين': 'ltr', 'يمين_يسار': 'rtl', 'زينة': 'decorative', 'فورا': 'eager',
  'طبقات': 'stack', 'صندوق': 'box', 'فراغ': 'spacer', 'رأس': 'header', 'تذييل': 'footer', 'محتوى': 'main', 'تنقل': 'nav', 'جانب': 'aside', 'مقال': 'article', 'عنوان٤': 'h4', 'نص_صغير': 'small', 'مهم': 'strong', 'تشديد': 'em', 'اقتباس': 'quote', 'كود': 'code', 'نص_خام': 'pre', 'فاصل': 'divider', 'فيديو': 'video', 'صوت': 'audio', 'أيقونة': 'icon', 'جدول': 'table', 'سطر': 'tr', 'رأس_عمود': 'th', 'خلية': 'td', 'مساحة': 'area', 'تبديل': 'toggle', 'منزلق': 'slider', 'انتقاء': 'pick', 'نافذة': 'dialog', 'طية': 'fold', 'تقدم': 'progress', 'ماركداون': 'markdown', 'أصلي': 'native',
  'رسمة': 'svg', 'مجموعة': 'g', 'مسار': 'path', 'دائرة': 'circle', 'مستطيل': 'rect', 'خط': 'line', 'خط_منكسر': 'polyline', 'تسمية': 'label', 'عنوان_الصفحة': 'title', 'وصف_الصفحة': 'description',
  'مدة': 'duration', 'بريد': 'email', 'عنوان_ويب': 'url', 'كلمة_سر': 'password', 'ملف': 'file', 'بيانات_حرة': 'json', 'قاموس': 'map',
  'ضغط': 'press', 'جوال': 'phone', 'شاشة_عريضة': 'wide', 'داكن': 'dark',
  'خادم': 'server', 'متصفح': 'client', 'محل_المحتوى': 'slot', 'كل': 'every', 'واجهة': 'api', 'افشل': 'fail', 'حاول': 'try', 'التقط': 'catch', 'اطبع': 'print', 'تخط': 'skip', 'قف_هنا': 'pause', 'بالخلفية': 'background', 'يفشل': 'fails', 'بصفة': 'as', 'افتح': 'visit', 'بدون_إطار': 'bare', 'غير_موجود': 'missing', 'فريد': 'unique', 'مفهرس': 'index', 'لا_أحد': 'nobody', 'دخول': 'login', 'هو': 'it', 'اللغة': 'lang', 'العنوان_الحالي': 'route', 'باقي_القسمة': 'mod',
  'فيلم': 'film', 'مشهد': 'scene', 'فوق_المشاهد': 'over', 'لقطة': 'footage', 'كابشن': 'captions', 'تعليق_صوتي': 'voice', 'مؤثر_صوتي': 'sound', 'شغل': 'play', 'حتى': 'until', 'موضع': 'place', 'تداخل': 'dissolve', 'تقريب': 'zoom', 'توجيه': 'aim', 'سرعة': 'speed', 'مستوى_الصوت': 'volume', 'صامت': 'mute', 'كلمات': 'words', 'لحظة': 'at', 'تمييز': 'mark', 'فريمات': 'fps', 'جهارة': 'loudness', 'لغة': 'language', 'ساعة': 'clock',
  'إضاءة': 'bright', 'تباين': 'contrast', 'تشبع': 'saturate', 'رمادي': 'gray', 'معكوس': 'invert', 'صبغة': 'tint', 'منحنى': 'curve', 'امزج': 'blend', 'خلفه': 'backdrop', 'تنعيم_الأطراف': 'feather', 'اقتطع': 'crop', 'لف_بعمق': 'turn', 'ميلان': 'skew', 'درجة_اللون': 'hue', 'نقش': 'pattern', 'تعتيم_الأطراف': 'vignette', 'يسعه': 'fit', 'عبر': 'via', 'يقول': 'says', 'قبلها': 'early', 'اخفض': 'duck', 'كلام_المشهد': 'said', 'لحظة_قول': 'moment', 'قبل_النهاية': 'ending',
  'أساسي': 'brand', 'حبر': 'ink', 'ورق': 'paper', 'سطح': 'surface', 'ناجح': 'good', 'سيئ': 'bad', 'تحذير': 'warn', 'أبيض': 'white', 'أسود': 'black'
}
export const AR_REV = Object.fromEntries(Object.entries(AR).map(([a, b]) => [b, a]))
bare(AR)
