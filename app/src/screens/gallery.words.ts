// Words of the gallery and its sample screens. Made-up people and places. A game's words.ts has the same shape: `en`, and `ar` with the same names.
export const en = {
  'title': 'Every piece', 'about': 'Change these and everything below changes at once.', 'lounges': 'Four lounges',
 
  'text': 'Text', 'hero': 'Game night', 'ask': 'Which of these cities is the furthest north?', 'h1': 'A screen’s name', 'h2': 'A heading', 'h3': 'A row’s title', 'body': 'Ordinary words, for anything that takes a sentence or two to say.', 'meta': 'The smallest words in the app',
  'hear': 'Sounds', 'moves': 'Movement', 'sixty': 'Sixty cards at once', 'now': 'What to do now', 'bar': 'Top bar', 'btn': 'Buttons', 'main': 'The main one', 'quiet': 'A quiet one', 'danger': 'Close the room', 'big': 'For a hurry', 'off': 'Not yet', 'why': 'It needs two people', 'slow': 'Takes two seconds', 'small': 'A short one',
  'rows': 'Cards and rows', 'row1': 'Language and light', 'row2': 'Sounds', 'row2s': 'And the taps you can feel', 'row3': 'Bigger words', 'row4': 'Saved photo',
  'pick': 'Choosing', 'seg1': 'Short', 'seg2': 'Normal', 'seg3': 'Long', 'c1': 'Cards', 'c2': 'Sports', 'c3': 'Quiz', 'c4': 'Drawing', 'c5': 'Words',
  'field': 'Writing', 'name': 'Your name', 'nameh': 'This is what the others will see', 'badl': 'Your city', 'bad': 'Two letters or more, please', 'code': 'Room code', 'ph': 'Write here',
  'faces': 'People', 'board': 'Scores', 'peekt': 'Hold to see it in the other language', 'pq': 'A sport you play with your feet', 'sheet': 'Things that appear', 'open': 'Open a sheet', 'sheett': 'Leave the game?', 'sheetb': 'Your seat waits for you for two minutes. After that a computer plays your turns until you’re back.', 'stay': 'Stay', 'go': 'Leave', 'say': 'Say something happened', 'said': 'Code copied', 'said2': '{name} is back',
  'empty': 'No game nights yet', 'emptyb': 'When you’ve played one, it’s kept here.', 'emptya': 'Start the first one', 'lost': 'No connection', 'lostb': 'Your place is kept. This comes back by itself.',
  'cards': 'Cards and signs', 'icons': 'Small drawings', 'logo': 'Logo', 'bottom': 'Bottom bar', 'scene': 'The room and the table',
  'hello': 'Good evening, {name}', 'who': 'Who’s playing tonight?', 'start': 'Start a game night', 'join': 'Join with a code', 'last': 'Last time {name} won with {n}',
  'yours': 'Your code', 'share': 'Share', 'tonight': 'Tonight', 'g1': 'Colour Clash', 'g1s': 'Cards, 8 players', 'g2': 'The quiz', 'g2s': '10 questions', 'g3': 'Bowling', 'g3s': '5 frames each', 'begin': 'Start the first game',
  'now.card': 'Your turn: play a card', 'now.pick': 'Choose a colour', 'now.long': '{name} is choosing a colour', 'cardsn': { one: '1 card', other: '{n} cards' },
  'city1': 'Lisbon', 'city2': 'Cairo', 'city3': 'Toronto',
};
export const ar: Record<keyof typeof en, (typeof en)[keyof typeof en] | { one: string; two?: string; few?: string; many?: string; other: string }> = {
  'title': 'كل القطع', 'about': 'غيّر هذه فيتغيّر كل ما تحتها فوراً.', 'lounges': 'أربعة مجالس',
 
  'text': 'الكلمات', 'hero': 'ليلة ألعاب', 'ask': 'أي هذه المدن تقع في أقصى الشمال؟', 'h1': 'اسم الشاشة', 'h2': 'عنوان', 'h3': 'عنوان سطر', 'body': 'كلام عادي، لكل ما يحتاج جملة أو جملتين.', 'meta': 'أصغر الكلمات في التطبيق',
  'hear': 'الأصوات', 'moves': 'الحركة', 'sixty': 'ستون ورقة معاً', 'now': 'ما المطلوب الآن', 'bar': 'الشريط العلوي', 'btn': 'الأزرار', 'main': 'الزر الأساسي', 'quiet': 'زر هادئ', 'danger': 'إغلاق الغرفة', 'big': 'للسرعة', 'off': 'ليس بعد', 'why': 'يحتاج إلى شخصين', 'slow': 'يستغرق ثانيتين', 'small': 'زر قصير',
  'rows': 'البطاقات والأسطر', 'row1': 'اللغة والإضاءة', 'row2': 'الأصوات', 'row2s': 'والنقرات التي تحس بها', 'row3': 'كلمات أكبر', 'row4': 'الصورة المحفوظة',
  'pick': 'الاختيار', 'seg1': 'قصيرة', 'seg2': 'عادية', 'seg3': 'طويلة', 'c1': 'ورق', 'c2': 'رياضة', 'c3': 'أسئلة', 'c4': 'رسم', 'c5': 'كلمات',
  'field': 'الكتابة', 'name': 'اسمك', 'nameh': 'هذا ما سيراه الآخرون', 'badl': 'مدينتك', 'bad': 'حرفان على الأقل من فضلك', 'code': 'رمز الغرفة', 'ph': 'اكتب هنا',
  'faces': 'الأشخاص', 'board': 'النقاط', 'peekt': 'اضغط مطوّلاً لرؤيته باللغة الأخرى', 'pq': 'رياضة تلعبها بقدميك', 'sheet': 'ما يظهر فوق الشاشة', 'open': 'افتح اللوحة', 'sheett': 'هل تغادر اللعبة؟', 'sheetb': 'مقعدك ينتظرك دقيقتين. بعدها يلعب الكمبيوتر دورك حتى تعود.', 'stay': 'البقاء', 'go': 'مغادرة', 'say': 'أخبرني بما حدث', 'said': 'تم نسخ الرمز', 'said2': 'عاد {name}',
  'empty': 'لا ليالي ألعاب بعد', 'emptyb': 'عندما تلعبون واحدة، ستُحفظ هنا.', 'emptya': 'ابدأ الأولى', 'lost': 'لا يوجد اتصال', 'lostb': 'مكانك محفوظ، وسيعود الاتصال وحده.',
  'cards': 'الورق والرموز', 'icons': 'الرسوم الصغيرة', 'logo': 'الشعار', 'bottom': 'الشريط السفلي', 'scene': 'المجلس والطاولة',
  'hello': 'مساء الخير، {name}', 'who': 'من يلعب الليلة؟', 'start': 'ابدأ ليلة ألعاب', 'join': 'انضم برمز', 'last': 'في المرة الماضية فاز {name} بـ {n}',
  'yours': 'رمزك', 'share': 'مشاركة', 'tonight': 'الليلة', 'g1': 'صراع الألوان', 'g1s': 'ورق، 8 لاعبين', 'g2': 'الأسئلة', 'g2s': '10 أسئلة', 'g3': 'بولينغ', 'g3s': '5 جولات لكل لاعب', 'begin': 'ابدأ اللعبة الأولى',
  'now.card': 'دورك: العب ورقة', 'now.pick': 'اختر لوناً', 'now.long': 'بانتظار {name} لاختيار لون', 'cardsn': { one: 'ورقة واحدة', two: 'ورقتان', few: '{n} أوراق', many: '{n} ورقة', other: '{n} ورقة' },
  'city1': 'لشبونة', 'city2': 'القاهرة', 'city3': 'تورونتو',
};
