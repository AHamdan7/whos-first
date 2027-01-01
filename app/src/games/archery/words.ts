import type { Phrase } from '../../words';

export const en = {
  'name': 'Archery', 'line': 'Six arrows, and the wind is against you',
  'how1': 'Hold to draw. Slide to aim', 'how2': 'The ribbon shows the wind. Aim against it', 'how3': 'Let go. The middle is worth ten',
  'now.play': 'Press and hold to draw the bow', 'now.aim': 'Slide to aim, then let go', 'now.lower': 'Let go here to lower the bow', 'now.hit': { one: '1 point', other: '{n} points' }, 'now.miss': 'Missed! Watch the ribbon',
  'far': '{n} metres', 'wind': 'Wind', 'wind.l': 'Wind {n}, to the left', 'wind.r': 'Wind {n}, to the right', 'wind.0': 'No wind', 'total': 'Your score', 'arrows': 'Your arrows: {list}', 'best': '{n} out of 10', 'best.gold': 'Right in the middle!',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'الرماية', 'line': 'ستة أسهم، والريح ليست معك',
  'how1': 'اضغط مطوّلاً لتشد القوس، وحرّك لتصوّب', 'how2': 'الشريط يبيّن الريح. صوّب عكسها', 'how3': 'ارفع إصبعك. الوسط بعشر نقاط',
  'now.play': 'اضغط مطوّلاً لتشد القوس', 'now.aim': 'حرّك إصبعك لتصوّب، ثم ارفعه', 'now.lower': 'ارفع إصبعك هنا لتنزل القوس', 'now.hit': { one: 'نقطة واحدة', two: 'نقطتان', few: '{n} نقاط', many: '{n} نقطة', other: '{n} نقطة' }, 'now.miss': 'لم تصب! راقب الشريط',
  'far': '{n} متراً', 'wind': 'الريح', 'wind.l': 'الريح {n} إلى اليسار', 'wind.r': 'الريح {n} إلى اليمين', 'wind.0': 'لا ريح', 'total': 'نقاطك', 'arrows': 'أسهمك: {list}', 'best': '{n} من 10', 'best.gold': 'في الوسط تماماً!',
};
