import type { Phrase } from '../../words';

export const en = {
  'name': 'Basketball', 'line': 'A minute of shooting, as fast as you can',
  'how1': 'Flick up, towards the hoop', 'how2': 'Two a basket, three for nothing but net', 'how3': 'Three in a row, and you’re on fire',
  'now.play': 'Flick up, towards the hoop', 'now.harder': 'Flick it up a bit harder', 'now.hot': 'On fire! One more for each', 'now.moves': 'Watch out, the hoop moves now', 'now.faster': 'And now a little faster', 'now.double': 'Last ten seconds: all doubled!',
  'score': 'Your score {n}. {left} seconds left. {run} in a row', 'secs': 'Seconds', 'row': 'In a row',
  'best.net': 'Nothing but net!', 'best.in': 'Off the iron, and in!',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'كرة السلة', 'line': 'دقيقة من الرميات بأسرع ما يمكنك',
  'how1': 'ادفع الكرة إلى الأعلى نحو السلة', 'how2': 'نقطتان لكل سلة، وثلاث إن لم تلمس الحلقة', 'how3': 'ثلاث متتالية، وتشتعل الكرة',
  'now.play': 'ادفع الكرة إلى الأعلى نحو السلة', 'now.harder': 'ادفعها إلى الأعلى بقوة أكبر', 'now.hot': 'اشتعلت! نقطة إضافية لكل سلة', 'now.moves': 'انتبه، السلة تتحرك الآن', 'now.faster': 'والآن أسرع قليلاً', 'now.double': 'آخر عشر ثوانٍ: كل شيء مضاعف!',
  'score': 'نقاطك {n}. بقي {left} ثانية. {run} على التوالي', 'secs': 'الثواني', 'row': 'على التوالي',
  'best.net': 'لم تلمس الحلقة!', 'best.in': 'لمست الحلقة ودخلت!',
};
