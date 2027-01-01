// Questions for looking at the five question games: each kind once, and the longest anyone can write. All made up.
const LONG = 'If everyone in the whole family had to live together in one small house by the sea for a full year, which single thing do you think we would all argue about most?';
export const FAMILY = [
  { q: 'Which pudding does Grandma make every Eid?', o: ['Rice pudding', 'Trifle', 'Apple crumble', 'Jelly'], note: 'She learned it from her own mother, and she has never told anyone what the secret spice is.' },
  { q: LONG.slice(0, 160), o: ['Who used all of the hot water before anybody else was even awake today', 'What we are going to eat tonight, and who is going to cook it for us all', 'The television remote', 'Whose turn it is to take the bins out in the rain on a dark Monday night'] },
  { q: 'We once missed a plane because of a sandwich.', k: 'tf', a: 0, x2: 1 },
  { q: 'How many cousins came to the last wedding?', k: 'num', a: 43, note: 'And that was only one side.' },
  { q: 'Where was this taken?', o: ['The village', 'The beach', 'The airport'], p: 1, blur: 1 },
  { q: 'ما الطبق الذي يطبخه جدّو كل يوم جمعة؟', o: ['المجدّرة', 'الملوخية', 'الكبة بالصينية', 'لا يطبخ أبداً'] },
], VOTES = [
  { q: 'Beach or mountains?', k: 'vote', o: ['Beach', 'Mountains', 'Just leave me at home with a good book and a very large pot of tea'] },
  { q: 'Who would get lost first in an airport?', k: 'vote', who: 1 },
];
/** Gives the room a quiz by `by`. It makes the picture itself. */
export const give = (list, by, fun = false) => `async r => { const list = ${JSON.stringify(list)}; for (const q of list) if (q.p) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#F2B66B'); g.addColorStop(.55, '#D96C4A'); g.addColorStop(.56, '#28566B'); g.addColorStop(1, '#123240'); x.fillStyle = g; x.fillRect(0, 0, 600, 400); x.fillStyle = '#FFF1CF'; x.beginPath(); x.arc(400, 170, 46, 0, 7); x.fill(); x.fillStyle = '#1B2A30'; x.fillRect(90, 120, 60, 150); x.fillRect(160, 160, 80, 110); Object.assign(q, gn.pics.add(c.toDataURL('image/jpeg', .7).split(',')[1], true)); } r.setQuiz({ name: 'Karim', list }, ${JSON.stringify(by)}, ${fun}); }`;
/** Puts these questions first, whatever was dealt. */
export const first = list => `r => { const d = r.deal.bind(r); r.deal = (...a) => { const y = d(...a); if (y) r.G.list.splice(0, ${list.length}, ...${JSON.stringify(list)}); return y; }; }`;
/** The one with the longest texts of some questions, in each language. */
export const longest = (list, text) => [0, 1].map(L => [...list].sort((a, b) => Math.max(...text(b).map(x => x[L].length)) - Math.max(...text(a).map(x => x[L].length)))[0]);
