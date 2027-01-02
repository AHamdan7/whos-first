import type { Phrase } from '../../words';

// One place for every score: everything of mine, and each group's.
export const en = {
  'every': 'Everything', 'family': 'The family', 'whose': 'Whose scores', 'group.b': 'The link, the houses, and leaving', 'houses': 'Houses',
  'pts': 'points', 'games': 'Games', 'wins': 'Wins', 'nights': 'Game nights', 'n.pts': { one: '1 point', other: '{n} points' }, 'n.games': { one: '1 game', other: '{n} games' }, 'n.wins': { one: '1 win', other: '{n} wins' }, 'n.nights': { one: '1 game night', other: '{n} game nights' },
  'col.t': 'Your game nights', 'col.l': 'Your points on each of the last {n} game nights', 'col.b': 'Touch one to see it', 'mine': 'Your groups', 'top': 'You’re number {n}', 'best': 'Your best games', 'best.b': 'Points a game, out of 100', 'with': 'Who you play with',
  'race.t': 'The race so far', 'race.b': 'Every point, adding up night after night', 'race.l': 'Points adding up over {n} game nights', 'past': 'Past game nights', 'more': 'Show them all', 'tie': 'A tie: {names}', 'won': 'Won by {name}', 'fun': 'Just for fun', 'g.won': '{name} won', 'no.won': 'No winner', 'top3': 'The top three',
  'none': 'No scores yet', 'none.b': 'Play a game with two people or more, and it shows up here.', 'none.g': 'No scores in this group yet', 'none.gb': 'Any two of you are enough. Play in the same room, and it counts here.',
  'two': 'Any two of you are enough. Play in the same room, and it counts here.', 'one.t': 'Give the family its own group', 'one.b': 'One link, a street of houses, and every score so far comes along',
  // How safe it all is
  'safe': 'Everything is safe', 'safe.b': 'On this phone, with a copy online', 'wait': 'Safe on this phone', 'wait.b': 'The copy online waits for a connection', 'sign': 'Sign in, and nothing gets lost', 'sign.b': 'A new phone brings back your groups and scores', 'pin': 'Enter your PIN once more', 'pin.b': 'Then your groups come back on a new phone too', 'phones': 'Kept on everyone’s phones', 'phones.b': 'The group’s link brings it all back', 'look': 'Check for new scores', 'looked': 'All up to date', 'nolook': 'No connection. These are the scores from last time',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'every': 'الكل', 'family': 'العائلة', 'whose': 'نقاط من', 'group.b': 'الرابط والبيوت ومغادرة المجموعة', 'houses': 'البيوت',
  'pts': 'نقطة', 'games': 'ألعاب', 'wins': 'انتصارات', 'nights': 'ليالي الألعاب', 'n.pts': { one: 'نقطة واحدة', two: 'نقطتان', few: '{n} نقاط', many: '{n} نقطة', other: '{n} نقطة' }, 'n.games': { one: 'لعبة واحدة', two: 'لعبتان', few: '{n} ألعاب', many: '{n} لعبة', other: '{n} لعبة' }, 'n.wins': { one: 'فوز واحد', two: 'فوزان', few: '{n} انتصارات', many: '{n} فوزاً', other: '{n} فوز' }, 'n.nights': { one: 'ليلة واحدة', two: 'ليلتان', few: '{n} ليالٍ', many: '{n} ليلة', other: '{n} ليلة' },
  'col.t': 'ليالي ألعابك', 'col.l': 'نقاطك في آخر ليالي الألعاب، وعددها {n}', 'col.b': 'المس واحدة لتراها', 'mine': 'مجموعاتك', 'top': 'أنت في المركز {n}', 'best': 'أفضل ألعابك', 'best.b': 'معدل النقاط لكل لعبة، من 100', 'with': 'من تلعب معهم',
  'race.t': 'السباق حتى الآن', 'race.b': 'كل النقاط، ليلة بعد ليلة', 'race.l': 'مجموع النقاط ليلة بعد ليلة، وعدد الليالي {n}', 'past': 'الليالي السابقة', 'more': 'اعرضها كلها', 'tie': 'تعادل: {names}', 'won': 'الفوز من نصيب {name}', 'fun': 'للمرح فقط', 'g.won': 'الفوز من نصيب {name}', 'no.won': 'بلا فائز', 'top3': 'الثلاثة الأوائل',
  'none': 'لا نقاط بعد', 'none.b': 'العب مع شخص واحد على الأقل، فتظهر النقاط هنا.', 'none.g': 'لا نقاط في هذه المجموعة بعد', 'none.gb': 'يكفي أي شخصين منكم. العبا في الغرفة نفسها فتُحسب النقاط هنا.',
  'two': 'يكفي أي شخصين منكم. العبا في الغرفة نفسها فتُحسب النقاط هنا.', 'one.t': 'أنشئ مجموعة للعائلة', 'one.b': 'رابط واحد وشارع من البيوت، ومعها كل النقاط حتى الآن',
  'safe': 'كل شيء محفوظ', 'safe.b': 'على هذا الهاتف، ونسخة على الإنترنت', 'wait': 'محفوظ على هذا الهاتف', 'wait.b': 'النسخة على الإنترنت بانتظار الاتصال', 'sign': 'سجّل الدخول فلا يضيع شيء', 'sign.b': 'هاتف جديد يعيد مجموعاتك ونقاطك', 'pin': 'أدخل رمزك مرة أخرى', 'pin.b': 'فتعود مجموعاتك أيضاً على هاتف جديد', 'phones': 'محفوظ على هواتف الجميع', 'phones.b': 'رابط المجموعة يعيد كل شيء', 'look': 'ابحث عن نقاط جديدة', 'looked': 'كل شيء محدّث', 'nolook': 'لا يوجد اتصال. هذه النقاط من المرة السابقة',
};
