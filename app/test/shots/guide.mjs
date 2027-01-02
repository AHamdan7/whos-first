import { guide } from '../help/guide.mjs';
export default guide({ home: { en: 'Host a night', ar: 'استضف ليلة ألعاب' }, host: (R, o) => R.host('Karim', o), come: (x, L) => x.p.getByRole('button', { name: L === 'ar' ? 'انضم' : 'Join', exact: true }).click(),
  steps: { en: ['One game, on every phone', 'One starts, the rest join', 'The top line says what to do', 'Play for the night'], ar: ['لعبة واحدة على كل الهواتف', 'واحد يبدأ والباقون ينضمون', 'السطر الأعلى يقول ما عليك فعله', 'العبوا على نقاط الليلة'] } });
