import type { en } from './en';
import type { Phrase } from './say';

// The same phrases in Arabic. A missing one fails the type check. Plain everyday Arabic that any of the family's countries would say.
export const ar: Record<keyof typeof en, Phrase> = {
  'back': 'رجوع', 'close': 'إغلاق', 'done': 'تم', 'cancel': 'إلغاء', 'save': 'حفظ', 'retry': 'حاول مرة أخرى', 'menu': 'القائمة', 'leave': 'مغادرة',
  'you': 'أنت', 'away': 'غير متصل', 'chosen': 'تم اختياره', 'busy': 'لحظة من فضلك',

  'now.you': 'دورك الآن',
  'now.wait': 'بانتظار {name}',
  'now.waitN': { one: 'بانتظار شخص واحد', two: 'بانتظار شخصين', few: 'بانتظار {n} أشخاص', many: 'بانتظار {n} شخصاً', other: 'بانتظار {n} شخص' },
  'now.turn': 'دور {name}',
  'now.next': 'دورك بعد قليل',
  'now.done': 'تم. بانتظار الآخرين',
  'now.ready': 'استعدوا',
  'now.watch': 'أنت تشاهد الآن',
  'now.watchNext': 'تشاهد الآن، وتلعب في القادمة',
  'now.paused': 'توقف مؤقت',

  'rounds': 'عدد الجولات', 'round': 'الجولة {n} من {of}',
  'secs': { one: 'بقيت ثانية واحدة', two: 'بقيت ثانيتان', few: 'بقيت {n} ثوانٍ', many: 'بقيت {n} ثانية', other: 'بقيت {n} ثانية' },
  'points': { one: 'نقطة واحدة', two: 'نقطتان', few: '{n} نقاط', many: '{n} نقطة', other: '{n} نقطة' },
  'place': 'المركز {n}',
  'more': 'و{n} غيرهم',
  'people': { one: 'شخص واحد', two: 'شخصان', few: '{n} أشخاص', many: '{n} شخصاً', other: '{n} شخص' },

  'nav.play': 'العب', 'nav.rankings': 'الترتيب', 'nav.me': 'ملفي',
  'peek': 'اضغط مطوّلاً لرؤيته بالإنجليزية',

  'lang': 'اللغة', 'lang.en': 'English', 'lang.ar': 'العربية',
  'light': 'الإضاءة', 'light.auto': 'مثل هاتفي', 'light.dark': 'داكنة', 'light.light': 'فاتحة',

  'text': 'حجم الخط', 'text.1': 'عادي', 'text.1.15': 'كبير', 'text.1.3': 'الأكبر', 'sound': 'الأصوات', 'sound.s': 'هادئة بما يكفي أثناء المكالمة', 'buzz': 'نقرات تحس بها',

  'lounge': 'مجلسك', 'lounge.only': 'هذا يغيّر هاتفك أنت فقط.', 'lounge.own': 'مزيجك الخاص',
  'lounge.ready': 'المجلس', 'lounge.table': 'الطاولة', 'lounge.wood': 'الخشب', 'lounge.tone': 'اللون', 'lounge.front': 'وجه الورق', 'lounge.back': 'ظهر الورق',
  'ready.layali': 'ليالي', 'ready.classic': 'كلاسيكي', 'ready.midnight': 'منتصف الليل', 'ready.velvet': 'مخمل', 'ready.coast': 'الساحل', 'ready.fig': 'تين', 'ready.ember': 'جمر', 'ready.desert': 'صحراء', 'ready.smoke': 'دخان',
  'table.green': 'أخضر', 'table.teal': 'بترولي', 'table.blue': 'أزرق', 'table.wine': 'عنّابي', 'table.plum': 'برقوقي', 'table.rust': 'قرميدي', 'table.sand': 'رملي', 'table.charcoal': 'فحمي',
  'wood.walnut': 'جوز', 'wood.oak': 'بلوط', 'wood.black': 'أسود',
  'tone.brass': 'نحاس أصفر', 'tone.copper': 'نحاس أحمر', 'tone.rose': 'وردي', 'tone.lilac': 'ليلكي', 'tone.sky': 'سماوي', 'tone.sea': 'بحري', 'tone.silver': 'فضي',
  'front.ivory': 'عاجي', 'front.night': 'ليلي', 'front.bold': 'ملوّن',
  'back.moon': 'القمر', 'back.seats': 'ستة مقاعد', 'back.stars': 'نجوم', 'back.lines': 'خطوط',
  'sign.heart': 'قلب', 'sign.circle': 'دائرة', 'sign.triangle': 'مثلث', 'sign.square': 'مربع',
};
