// Eight ready-made family votes, for trying it out or when there is no time to write any. Kind to everyone.
const WHO = ['Who will fall asleep first tonight? · من سينام أولاً الليلة؟', 'Who is always late? · من يتأخر دائماً؟', 'Who takes the most photos? · من يلتقط أكثر الصور؟', 'Who would you call from a desert island? · بمن تتصل من جزيرة مهجورة؟', 'Who makes the best coffee? · من يحضّر أطيب قهوة؟', 'Who tells the longest stories? · من يحكي أطول القصص؟'];
export const sampleVotes = name => ({ name: name ?? 'Lamma', secs: 20, t: 1, list: [...WHO.slice(0, 3).map(q => ({ q, k: 'vote', who: 1 })),
  { q: 'Where should we all meet next? · أين نجتمع في المرة القادمة؟', k: 'vote', o: ['Lebanon · لبنان', 'London · لندن', 'Dubai · دبي', 'Somewhere new · مكان جديد'] }, ...WHO.slice(3).map(q => ({ q, k: 'vote', who: 1 })),
  { q: 'Best thing on the table? · أطيب شيء على المائدة؟', k: 'vote', o: ['Tabbouleh · تبولة', 'Hummus · حمّص', 'Kibbeh · كبّة', 'Dessert · الحلويات'] }] });
