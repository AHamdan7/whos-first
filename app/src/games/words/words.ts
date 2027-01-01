import type { Phrase } from '../../words';

export const en = {
  'name': 'Secret Words', 'line': 'One clue, and your side finds its words',
  'how1': 'One of you sees whose words are whose', 'how2': 'They say one word and a number', 'how3': 'Find yours first. Avoid the dark one!',
  'sides': 'How many sides', 'auto': 'Auto', 'who': 'Who turns cards over', 'any': 'Anyone', 'cap': 'The captain',
  'role': 'I’ll give the clues', 'role.is': '{name} gives the clues',
  'warn': 'Only you can see the colours', 'warn.b': 'Don’t let your side see your screen.', 'warn.go': 'Show me',
  'clue': 'Your clue, in one word', 'clue.hint': 'One word', 'say': 'Say it: {n}', 'say.none': 'Say it', 'left': { one: '{n} guess left', other: '{n} guesses left' }, 'for': { one: 'for {n} word', other: 'for {n} words' },
  'think': '{name} is thinking', 'stop': 'Stop here', 'away': '{name} has gone', 'lead': 'I’ll do it', 'log': 'The sides, and the clues so far', 'log.none': 'No clues yet', 'to': { one: '{n} to find', other: '{n} to find' }, 'found': { one: 'found {n}', other: 'found {n}' },
  'was.ours': '{w} was yours!', 'was.side': '{w} was for {side}', 'was.free': '{w} was nobody’s', 'was.trap': '{w} was the dark one!', 'skip': '{side} found the dark one and miss a turn',
  'one': 'One word only', 'table': 'That word is on the table', 'sign.0': 'Red heart', 'sign.1': 'Gold circle', 'sign.2': 'Green triangle', 'sign.3': 'Blue square', 'free': 'nobody’s', 'trap': 'the dark one', 'open': 'turned over', 'mark': 'marked',
  'wins': '{side} found all their words', 'over': 'Here’s whose they were',
  'now.give': 'Tap your words, then say your clue', 'now.wait': '{name} is thinking of a clue', 'now.pick': 'Which words? Tap one', 'now.again': 'Tap it again to turn it over', 'now.tip': 'Suggest one. {name} decides', 'now.miss': 'Not yours. {side}’s turn', 'now.hush': 'Not a word! They’re guessing', 'now.them': '{side} are guessing', 'now.won': 'Your side wins!', 'now.lost': '{side} win', 'now.end': 'Time to see them all', 'now.warn': 'You give your side’s clues',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'الكلمات السرية', 'line': 'تلميح واحد، وفريقك يجد كلماته',
  'how1': 'واحد منكم يرى لمن كل كلمة', 'how2': 'يقول كلمة واحدة ورقماً', 'how3': 'جدوا كلماتكم أولاً، واحذروا البطاقة السوداء!',
  'sides': 'عدد الفرق', 'auto': 'تلقائي', 'who': 'من يكشف البطاقات', 'any': 'أي واحد', 'cap': 'القائد',
  'role': 'أنا أعطي التلميحات', 'role.is': 'التلميحات من {name}',
  'warn': 'أنت وحدك ترى الألوان', 'warn.b': 'لا تدع فريقك يرى شاشتك.', 'warn.go': 'أرني',
  'clue': 'تلميحك بكلمة واحدة', 'clue.hint': 'كلمة واحدة', 'say': 'قلها: {n}', 'say.none': 'قلها', 'left': { one: 'بقيت محاولة واحدة', two: 'بقيت محاولتان', few: 'بقيت {n} محاولات', many: 'بقيت {n} محاولة', other: 'بقيت {n} محاولة' }, 'for': { one: 'لكلمة واحدة', two: 'لكلمتين', few: 'لـ {n} كلمات', many: 'لـ {n} كلمة', other: 'لـ {n} كلمة' },
  'think': 'بانتظار {name}', 'stop': 'نكتفي بهذا', 'away': '{name} خارج الغرفة', 'lead': 'أنا مكانه', 'log': 'الفرق والتلميحات حتى الآن', 'log.none': 'لا تلميحات بعد', 'to': { one: 'بقيت كلمة واحدة', two: 'بقيت كلمتان', few: 'بقيت {n} كلمات', many: 'بقيت {n} كلمة', other: 'بقيت {n} كلمة' }, 'found': { one: 'كلمة واحدة', two: 'كلمتان', few: '{n} كلمات', many: '{n} كلمة', other: '{n} كلمة' },
  'was.ours': '{w} كانت لكم!', 'was.side': '{w} كانت لـ {side}', 'was.free': '{w} لم تكن لأحد', 'was.trap': '{w} كانت السوداء!', 'skip': '{side}: كشفوا السوداء ويخسرون دوراً',
  'one': 'كلمة واحدة فقط', 'table': 'هذه الكلمة على الطاولة', 'sign.0': 'قلب أحمر', 'sign.1': 'دائرة ذهبية', 'sign.2': 'مثلث أخضر', 'sign.3': 'مربع أزرق', 'free': 'ليست لأحد', 'trap': 'السوداء', 'open': 'مكشوفة', 'mark': 'معلّمة',
  'wins': '{side}: اكتملت كلماتهم كلها', 'over': 'هكذا كانت موزّعة',
  'now.give': 'اضغط كلماتك، ثم قل تلميحك', 'now.wait': 'بانتظار تلميح من {name}', 'now.pick': 'أي كلمات؟ اضغط واحدة', 'now.again': 'اضغطها مرة ثانية لكشفها', 'now.tip': 'اقترح كلمة، والقرار لـ {name}', 'now.miss': 'ليست لكم. الدور لـ {side}', 'now.hush': 'ولا كلمة! إنهم يخمّنون', 'now.them': 'التخمين الآن لـ {side}', 'now.won': 'فاز فريقك!', 'now.lost': 'الفوز لـ {side}', 'now.end': 'حان وقت كشفها كلها', 'now.warn': 'أنت تعطي تلميحات فريقك',
};
