import type { Phrase } from '../../words';

// Groups: their street, starting one, coming in and coming back. Both Layalis use these; the first screen and `p.` are the friends' own.
export const en = {
  // The first screen
  'hi.am': 'Good morning', 'hi.pm': 'Good afternoon', 'hi.eve': 'Good evening', 'hi.name': '{hi}, {name}', 'ask.day': 'Who’s playing today?', 'ask.eve': 'Who’s playing tonight?',
  'begin': 'Start a group', 'have': 'I have a link or a code', 'tonight': 'Just play tonight', 'you': 'You', 'another': 'Another group', 'about': 'About this group',
  'go': 'Play tonight', 'go.any': 'Start it without waiting', 'come': 'Come in', 'again': 'Back to the room', 'hist': 'Scores and history',
  'nobody': 'Nobody’s started yet', 'nobody.b': '{name} usually starts. The windows light up when someone’s in.', 'nobody.own': 'Same link as always. The windows light up when people come in.', 'on': '{name} has started. Come in!', 'kept.q': 'Good night? Keep this group', 'kept.b': 'The same people and these scores, ready for next time.', 'kept.go': 'Keep it', 'kept': 'Kept. It’s on everyone’s phone',
  // Starting one
  'step': 'Step {n} of {of}', 'next': 'Next', 'k.t': 'Who is it for?', 'k.family': 'Family', 'k.family.b': 'Everyone related, in one house or many', 'k.friends': 'Friends', 'k.friends.b': 'Neighbours, old friends, people from work', 'k.tonight': 'Just tonight', 'k.tonight.b': 'No group to set up. You can keep it afterwards', 'k.once.b': 'No group to set up. Send a link, and play',
  'n.t': 'What’s it called?', 'n.own': 'Or your own', 'n.l': 'The group’s name', 'n.pic': 'A picture for it', 'n.bad': 'Give it a name first', 'n.scores': 'Bring our family’s scores', 'n.scores.b': 'Every game so far, and everyone who signed in',
  'n.family': 'The family · Sunday lunch · All the cousins', 'n.friends': 'Thursday night · The old gang · The neighbours', 'n.tonight': 'Tonight',
  'h.t': 'Which houses are playing?', 'h.b': 'Tap the ones you need. Each gets a place on the street. All in one place? Just tap Next.', 'h.family': 'Our house · Grandma’s · The cousins · Upstairs · Abroad', 'h.friends': 'Our house · Next door · Upstairs · Over the road · Abroad', 'h.own': 'Another house', 'h.ph': 'Dad’s place', 'h.add': 'Add it', 'h.full': 'Six houses is a full street', 'h.off': 'Take {name} off the street',
  'y.t': 'And you?', 'y.house': 'Your house', 'y.go': 'Open the street', 'y.just': 'Who are you?', 'y.justb': 'Only for tonight, unless you keep it at the end.',
  // Coming in
  'by': '{name} invited you', 'j.which': 'Which house are you in?', 'j.in': 'Tap the house to come in', 'j.none': 'My house isn’t here', 'j.new': 'What’s it called?', 'j.who': 'Who are you?', 'j.at': 'You’re in {house}', 'j.finding': 'Finding the others',
  // The street, in the room
  'here': { one: '1 person is in', other: '{n} people are in' }, 'tocome': { one: '1 still to come', other: '{n} still to come' }, 'now.ask': 'Invite everyone', 'now.ready': 'Start when everyone’s here', 'now.waits': '{name} starts the game', 'now.house': 'Tap your house', 'play': 'Start {game}', 'set': 'Settings', 'how': 'How to play', 'need2': 'You need one more person', 'choosing': 'Still choosing a house',
  'lights': '{house}: {who}', 'dark': '{house}: nobody yet', 'plus': '+{n}',
  // Inviting
  'inv.t': 'One link for the whole group', 'inv.b': 'Send it once, to your chat. It works every time, so nobody needs a new one.', 'inv.tb': 'Send it to whoever’s playing.', 'inv.wa': 'Send on WhatsApp', 'inv.copy': 'Copy the message', 'inv.copied': 'Copied. Paste it in a chat', 'inv.more': 'Send another way', 'inv.scan': 'In the same room? They can point their camera here.', 'inv.qr': 'A square code that opens this street', 'inv.read': 'Or read out the code',
  'inv.msg': '{group}: join us for game night! Tap to come in:\n{link}\nKeep this link, it’s the same every time.', 'inv.msg1': 'Game tonight! Tap to join us:\n{link}',
  // Changing it
  'e.t': 'The group', 'e.change': 'Change the name, picture or houses', 'e.houses': 'Houses', 'e.save': 'Save', 'e.saved': 'Changed for everyone', 'e.who': 'Who’s where', 'e.off': 'Take it off this phone', 'e.offt': 'Take {name} off this phone?', 'e.offb': 'Its people and scores go from this phone only. The others keep theirs, and the link brings it back.', 'e.no': 'Keep it here', 'e.link': 'Send the link', 'e.people': 'Who’s in it',
  // Scores
  's.ahead': 'Who’s ahead', 's.people': 'People', 's.houses': 'Houses', 's.nights': 'Game nights', 's.none': 'No scores yet', 's.noneb': 'They’ll be here after your first game.', 's.won': '{name} won', 's.tie': 'A tie: {names}', 's.fun': 'Just for fun', 's.only': 'Only the phones in this group have these.', 's.games': { one: '1 game', other: '{n} games' }, 's.avg': 'A house scores the average of whoever played for it.', 's.tonight': 'Houses tonight', 's.saved': 'Saved to {group}', 's.best': 'Three games or more', 's.pts': 'points', 's.group': 'The group',
  // Me
  'p.t': 'You', 'p.edit': 'Change your name or picture', 'p.save': 'Save', 'p.titles': 'Titles won', 'p.set': 'On this phone', 'p.lounge': 'Table, colours and light', 'p.copy': 'Layali {v} · {date}', 'p.keep': 'Your name, groups and scores are kept on this phone. The group’s link brings them back if it ever forgets.',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'hi.am': 'صباح الخير', 'hi.pm': 'مساء الخير', 'hi.eve': 'مساء الخير', 'hi.name': '{hi}، {name}', 'ask.day': 'من يلعب اليوم؟', 'ask.eve': 'من يلعب الليلة؟',
  'begin': 'أنشئ مجموعة', 'have': 'لديّ رابط أو رمز', 'tonight': 'نلعب الليلة فقط', 'you': 'أنت', 'another': 'مجموعة أخرى', 'about': 'عن هذه المجموعة',
  'go': 'لنلعب الليلة', 'go.any': 'ابدأ دون انتظار', 'come': 'ادخل', 'again': 'العودة إلى الغرفة', 'hist': 'النقاط والليالي السابقة',
  'nobody': 'لم يبدأ أحد بعد', 'nobody.b': 'البداية عادةً من {name}. تضيء النوافذ عندما يدخل أحد.', 'nobody.own': 'الرابط نفسه دائماً. تضيء النوافذ عندما يدخل الآخرون.', 'on': 'بدأت الليلة عند {name}. ادخل!', 'kept.q': 'ليلة جميلة؟ احتفظ بهذه المجموعة', 'kept.b': 'الأشخاص أنفسهم وهذه النقاط، جاهزة للمرة القادمة.', 'kept.go': 'احتفظ بها', 'kept': 'حُفظت على هواتف الجميع',
  'step': 'الخطوة {n} من {of}', 'next': 'التالي', 'k.t': 'لمن هذه المجموعة؟', 'k.family': 'العائلة', 'k.family.b': 'كل الأقارب، في بيت واحد أو بيوت كثيرة', 'k.friends': 'الأصدقاء', 'k.friends.b': 'الجيران والأصدقاء القدامى وزملاء العمل', 'k.tonight': 'الليلة فقط', 'k.tonight.b': 'بلا مجموعة. يمكنك الاحتفاظ بها بعد اللعب', 'k.once.b': 'بلا مجموعة. أرسل الرابط والعبوا',
  'n.t': 'ما اسمها؟', 'n.own': 'أو اسم من عندك', 'n.l': 'اسم المجموعة', 'n.pic': 'صورة لها', 'n.bad': 'اكتب اسماً لها أولاً', 'n.scores': 'أضف نقاط عائلتنا', 'n.scores.b': 'كل الألعاب حتى الآن، وكل من سجّل الدخول',
  'n.family': 'العائلة · غداء الأحد · كل أولاد العم', 'n.friends': 'سهرة الخميس · الشلّة القديمة · الجيران', 'n.tonight': 'الليلة',
  'h.t': 'أي بيوت ستلعب؟', 'h.b': 'اضغط على ما تحتاج إليه، ولكل بيت مكانه في الشارع. كلكم في مكان واحد؟ اضغط التالي.', 'h.family': 'بيتنا · بيت تيتا · أولاد العم · فوق · في الخارج', 'h.friends': 'بيتنا · الجيران · فوق · مقابلنا · في الخارج', 'h.own': 'بيت آخر', 'h.ph': 'بيت بابا', 'h.add': 'أضفه', 'h.full': 'ستة بيوت تملأ الشارع', 'h.off': 'إزالة {name} من الشارع',
  'y.t': 'وأنت؟', 'y.house': 'بيتك', 'y.go': 'افتح الشارع', 'y.just': 'من أنت؟', 'y.justb': 'لليلة فقط، إلا إذا احتفظت بها في النهاية.',
  'by': 'دعوة من {name}', 'j.which': 'في أي بيت أنت؟', 'j.in': 'اضغط على البيت لتدخل', 'j.none': 'بيتي ليس هنا', 'j.new': 'ما اسمه؟', 'j.who': 'من أنت؟', 'j.at': 'أنت في {house}', 'j.finding': 'نبحث عن الآخرين',
  'here': { one: 'شخص واحد هنا', two: 'شخصان هنا', few: '{n} أشخاص هنا', many: '{n} شخصاً هنا', other: '{n} شخص هنا' }, 'tocome': { one: 'بقي شخص واحد', two: 'بقي شخصان', few: 'بقي {n} أشخاص', many: 'بقي {n} شخصاً', other: 'بقي {n} شخص' }, 'now.ask': 'ادعُ الجميع', 'now.ready': 'ابدأ عندما يصل الجميع', 'now.waits': 'البداية بيد {name}', 'now.house': 'اضغط على بيتك', 'play': 'ابدأ {game}', 'set': 'الإعدادات', 'how': 'طريقة اللعب', 'need2': 'تحتاج إلى شخص آخر', 'choosing': 'لم يختاروا بيتاً بعد',
  'lights': '{house}: {who}', 'dark': '{house}: لا أحد بعد', 'plus': '+{n}',
  'inv.t': 'رابط واحد للمجموعة كلها', 'inv.b': 'أرسله مرة واحدة إلى محادثتكم. يعمل في كل مرة، فلا أحد يحتاج إلى رابط جديد.', 'inv.tb': 'أرسله إلى من سيلعب.', 'inv.wa': 'أرسل عبر واتساب', 'inv.copy': 'انسخ الرسالة', 'inv.copied': 'تم النسخ. الصقها في محادثة', 'inv.more': 'أرسل بطريقة أخرى', 'inv.scan': 'في الغرفة نفسها؟ يمكنهم توجيه الكاميرا إلى هنا.', 'inv.qr': 'مربع رمزي يفتح هذا الشارع', 'inv.read': 'أو اقرأ لهم الرمز',
  'inv.msg': '{group}: شاركونا ليلة الألعاب! اضغط للدخول:\n{link}\nاحتفظ بهذا الرابط، فهو نفسه في كل مرة.', 'inv.msg1': 'نلعب الليلة! اضغط للانضمام:\n{link}',
  'e.t': 'المجموعة', 'e.change': 'غيّر الاسم أو الصورة أو البيوت', 'e.houses': 'البيوت', 'e.save': 'حفظ', 'e.saved': 'تغيّرت عند الجميع', 'e.who': 'من في أي بيت', 'e.off': 'أزلها من هذا الهاتف', 'e.offt': 'إزالة {name} من هذا الهاتف؟', 'e.offb': 'يُحذف أشخاصها ونقاطها من هذا الهاتف فقط. تبقى عند الآخرين، والرابط يعيدها.', 'e.no': 'أبقِها هنا', 'e.link': 'أرسل الرابط', 'e.people': 'من فيها',
  's.ahead': 'من في المقدمة', 's.people': 'الأشخاص', 's.houses': 'البيوت', 's.nights': 'ليالي الألعاب', 's.none': 'لا نقاط بعد', 's.noneb': 'تظهر هنا بعد أول لعبة.', 's.won': 'الفوز لـ{name}', 's.tie': 'تعادل: {names}', 's.fun': 'للمتعة فقط', 's.only': 'هذه النقاط على هواتف هذه المجموعة فقط.', 's.games': { one: 'لعبة واحدة', two: 'لعبتان', few: '{n} ألعاب', many: '{n} لعبة', other: '{n} لعبة' }, 's.avg': 'نقاط البيت هي معدل نقاط من لعب منه.', 's.tonight': 'البيوت الليلة', 's.saved': 'حُفظت في {group}', 's.best': 'ثلاث ألعاب أو أكثر', 's.pts': 'نقطة', 's.group': 'المجموعة',
  'p.t': 'أنت', 'p.edit': 'غيّر اسمك أو صورتك', 'p.save': 'حفظ', 'p.titles': 'ألقابك', 'p.set': 'على هذا الهاتف', 'p.lounge': 'الطاولة والألوان والإضاءة', 'p.copy': 'ليالي {v} · {date}', 'p.keep': 'اسمك ومجموعاتك ونقاطك محفوظة على هذا الهاتف. وإن نسيها يوماً، فرابط المجموعة يعيدها.',
};
/** A phrase that's a list of suggestions. */
export const list = (s: string) => s.split(' · ');
/** Pictures for a group: a cedar, a lantern, a moon and so on. Each is one of the portraits. */
export const BADGES = [216, 220, 224, 217, 222, 227, 219, 218, 237, 221];
