import type { Phrase } from '../../words';

export const en = {
  'name': 'Basketball', 'line': 'A minute of shooting, as fast as you can',
  'how1': 'Flick up, towards the hoop', 'how2': 'Two a basket, three if it only touches the net', 'how3': 'Three in a row, and each one counts for more',
  'now.play': 'Flick up, towards the hoop', 'now.harder': 'Push it further up', 'now.hot': 'Three in a row! One more for each', 'now.moves': 'Watch out, the hoop moves now', 'now.faster': 'And now a little faster', 'now.double': 'Last ten seconds: all doubled!',
  'score': 'Your score {n}. {left} seconds left. {run} in a row', 'secs': 'Seconds', 'row': 'In a row',
  'best.net': 'Nothing but net!', 'best.in': 'Off the rim, and in!',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'كرة السلة', 'line': 'دقيقة من الرميات بأسرع ما يمكنك',
  'how1': 'ادفع الكرة إلى الأعلى نحو السلة', 'how2': 'نقطتان لكل سلة، وثلاث إن لم تلمس الحلقة', 'how3': 'بعد ثلاث متتالية، تزيد نقاط كل سلة',
  'now.play': 'ادفع الكرة إلى الأعلى نحو السلة', 'now.harder': 'ادفعها أبعد إلى الأعلى', 'now.hot': 'اشتعلت! نقطة إضافية لكل سلة', 'now.moves': 'انتبه، السلة تتحرك الآن', 'now.faster': 'والآن أسرع قليلاً', 'now.double': 'آخر عشر ثوانٍ: كل شيء مضاعف!',
  'score': 'نقاطك {n}. بقي {left} ثانية. {run} على التوالي', 'secs': 'الثواني', 'row': 'على التوالي',
  'best.net': 'لم تلمس الحلقة!', 'best.in': 'لمست الحلقة ودخلت!',
};
