import type { Phrase } from '../../words';

export const en = {
  'name': 'Odd One Out', 'line': 'One is different. How many can you find?',
  'how1': 'All the same but one. Tap it', 'how2': 'Then another, a little harder', 'how3': 'Find the most in 25 seconds',
  'rounds': 'Races', 'found': 'Found', 'up': 'Time’s up', 'cell': 'Number {n}', 'you': { one: 'You found one', other: 'You found {n}' }, 'you.0': 'None this time', 'top': { one: 'The most was one', other: 'The most was {n}' },
  'now.soon': 'Ready? Find the different one', 'now.find': 'Tap the one that’s different', 'now.watch': 'Look with them. It isn’t counted', 'now.up': 'Time’s up!', 'now.best': 'Nobody found more than you!', 'now.they': '{name} found the most', 'now.tie': 'It’s a tie at the top!', 'now.none': 'That was a hard one',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'جِد المختلف', 'line': 'واحد منها مختلف. كم واحداً ستجد؟',
  'how1': 'كلها متشابهة إلا واحداً. اضغط عليه', 'how2': 'ثم غيره، وأصعب قليلاً', 'how3': 'من يجد أكثر في 25 ثانية؟',
  'rounds': 'عدد السباقات', 'found': 'وجدت', 'up': 'انتهى الوقت', 'cell': 'رقم {n}', 'you': { one: 'وجدت واحداً', two: 'وجدت اثنين', few: 'وجدت {n}', many: 'وجدت {n}', other: 'وجدت {n}' }, 'you.0': 'لا شيء هذه المرة', 'top': { one: 'أكثر من وجد: واحد', two: 'أكثر من وجد: اثنان', few: 'أكثر من وجد: {n}', many: 'أكثر من وجد: {n}', other: 'أكثر من وجد: {n}' },
  'now.soon': 'مستعد؟ جِد المختلف', 'now.find': 'اضغط على المختلف', 'now.watch': 'ابحث معهم، لكنه لا يُحسب', 'now.up': 'انتهى الوقت!', 'now.best': 'لم يجد أحد أكثر منك!', 'now.they': '{name} وجد أكثر من الجميع', 'now.tie': 'تعادل في المقدمة!', 'now.none': 'كانت صعبة هذه المرة',
};
