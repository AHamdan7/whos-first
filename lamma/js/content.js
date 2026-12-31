// Everything the family reads: [English, Arabic]. In questions the first option is the right one; the game shuffles them.
export const CATS = {
  animal: ['Animal', 'حيوان'], thing: ['Thing', 'شيء'], food: ['Food', 'أكل'], country: ['Country', 'بلد'],
  city: ['City', 'مدينة'], colour: ['Colour', 'لون'], name: ['Name', 'اسم'],
};
// One sound, both alphabets: a round of "B / ب" takes Bread or بطة.
export const LETTERS = {
  both: [['A', 'ا', 'ع'], ['B', 'ب'], ['D', 'د', 'ض'], ['F', 'ف'], ['G', 'غ', 'ج'], ['H', 'ه', 'ح'], ['J', 'ج'], ['K', 'ك', 'ق'],
    ['L', 'ل'], ['M', 'م'], ['N', 'ن'], ['R', 'ر'], ['S', 'س', 'ص'], ['T', 'ت', 'ط']].map(([en, ...ar]) => ({ en, ar })),
  en: [...'ABCDEFGHIJKLMNOPRSTW'].map(en => ({ en, ar: [] })),
  ar: [...'ابتجحخدرزسشصطعفقكلمنهوي'].map(a => ({ en: '', ar: [a] })),
};

export const PACKS = { world: ['World', 'العالم'], nature: ['Nature', 'الطبيعة'], food: ['Food', 'الطعام'], curious: ['Curious', 'غرائب'] };
export const QUIZ = [
  ['world', ['Which country has the most people?', 'ما أكثر دولة في عدد السكان؟'], [['India', 'الهند'], ['China', 'الصين'], ['United States', 'الولايات المتحدة'], ['Indonesia', 'إندونيسيا']]],
  ['world', ['Which ocean is the largest?', 'ما أكبر محيط في العالم؟'], [['Pacific', 'الهادئ'], ['Atlantic', 'الأطلسي'], ['Indian', 'الهندي'], ['Arctic', 'المتجمد الشمالي']]],
  ['world', ['Which continent has the most countries?', 'أي قارة فيها أكبر عدد من الدول؟'], [['Africa', 'أفريقيا'], ['Europe', 'أوروبا'], ['Asia', 'آسيا'], ['South America', 'أمريكا الجنوبية']]],
  ['world', ['Which country looks like a boot on the map?', 'أي بلد يشبه الجزمة على الخريطة؟'], [['Italy', 'إيطاليا'], ['Greece', 'اليونان'], ['Norway', 'النرويج'], ['Chile', 'تشيلي']]],
  ['world', ['Which country has the longest coastline?', 'أي بلد يملك أطول ساحل؟'], [['Canada', 'كندا'], ['Australia', 'أستراليا'], ['Brazil', 'البرازيل'], ['Italy', 'إيطاليا']]],
  ['world', ['Which city sits on two continents?', 'أي مدينة تقع في قارتين؟'], [['Istanbul', 'إسطنبول'], ['Athens', 'أثينا'], ['Dubai', 'دبي'], ['Rome', 'روما']]],
  ['world', ['What is the capital of Australia?', 'ما عاصمة أستراليا؟'], [['Canberra', 'كانبرا'], ['Sydney', 'سيدني'], ['Melbourne', 'ملبورن'], ['Perth', 'بيرث']]],
  ['world', ['Where is the ancient city of Petra?', 'أين تقع مدينة البتراء القديمة؟'], [['Jordan', 'الأردن'], ['Egypt', 'مصر'], ['Morocco', 'المغرب'], ['Turkey', 'تركيا']]],
  ['world', ['What is the smallest country in the world?', 'ما أصغر دولة في العالم؟'], [['Vatican City', 'الفاتيكان'], ['Monaco', 'موناكو'], ['Malta', 'مالطا'], ['San Marino', 'سان مارينو']]],
  ['world', ['Which country has more ancient pyramids than Egypt?', 'أي بلد فيه أهرامات قديمة أكثر من مصر؟'], [['Sudan', 'السودان'], ['Greece', 'اليونان'], ['Jordan', 'الأردن'], ['Italy', 'إيطاليا']]],
  ['world', ['Mount Everest is on the border of Nepal and…', 'يقع جبل إيفرست على الحدود بين نيبال و…'], [['China', 'الصين'], ['Pakistan', 'باكستان'], ['Japan', 'اليابان'], ['Thailand', 'تايلاند']]],
  ['world', ['Which country gave America the Statue of Liberty?', 'أي بلد أهدى أمريكا تمثال الحرية؟'], [['France', 'فرنسا'], ['Spain', 'إسبانيا'], ['Italy', 'إيطاليا'], ['Britain', 'بريطانيا']]],
  ['nature', ['How many hearts does an octopus have?', 'كم قلباً للأخطبوط؟'], [['3', '3'], ['1', '1'], ['2', '2'], ['8', '8']]],
  ['nature', ['Which is the fastest animal on land?', 'ما أسرع حيوان على اليابسة؟'], [['Cheetah', 'الفهد'], ['Lion', 'الأسد'], ['Horse', 'الحصان'], ['Ostrich', 'النعامة']]],
  ['nature', ['Which bird can fly backwards?', 'أي طائر يستطيع الطيران إلى الخلف؟'], [['Hummingbird', 'الطائر الطنان'], ['Eagle', 'النسر'], ['Parrot', 'الببغاء'], ['Owl', 'البومة']]],
  ['nature', ["What is inside a camel's hump?", 'ماذا يوجد داخل سنام الجمل؟'], [['Fat', 'دهون'], ['Water', 'ماء'], ['Air', 'هواء'], ['Bone', 'عظم']]],
  ['nature', ['Which is the largest animal alive?', 'ما أكبر حيوان في العالم اليوم؟'], [['Blue whale', 'الحوت الأزرق'], ['Elephant', 'الفيل'], ['Giraffe', 'الزرافة'], ['Great white shark', 'القرش الأبيض']]],
  ['nature', ['Which planet is closest to the Sun?', 'ما أقرب كوكب إلى الشمس؟'], [['Mercury', 'عطارد'], ['Venus', 'الزهرة'], ['Mars', 'المريخ'], ['Earth', 'الأرض']]],
  ['nature', ['Which mammal can truly fly?', 'أي حيوان ثديي يستطيع الطيران حقاً؟'], [['Bat', 'الخفاش'], ['Flying squirrel', 'السنجاب الطائر'], ['Dolphin', 'الدلفين'], ['Monkey', 'القرد']]],
  ['nature', ['What do pandas mostly eat?', 'ماذا تأكل الباندا غالباً؟'], [['Bamboo', 'الخيزران'], ['Fish', 'السمك'], ['Honey', 'العسل'], ['Berries', 'التوت']]],
  ['nature', ['How long does sunlight take to reach Earth?', 'كم يستغرق ضوء الشمس ليصل إلى الأرض؟'], [['About 8 minutes', 'حوالي 8 دقائق'], ['About 8 seconds', 'حوالي 8 ثوانٍ'], ['About 8 hours', 'حوالي 8 ساعات'], ['About 8 days', 'حوالي 8 أيام']]],
  ['nature', ['Which planet has the brightest rings?', 'أي كوكب له أوضح حلقات؟'], [['Saturn', 'زحل'], ['Mars', 'المريخ'], ['Venus', 'الزهرة'], ['Mercury', 'عطارد']]],
  ['food', ['To a scientist, which of these is a berry?', 'علمياً، أي من هذه الفواكه تُعدّ ثمرة عنبية؟'], [['Banana', 'الموز'], ['Strawberry', 'الفراولة'], ['Raspberry', 'توت العليق'], ['Cherry', 'الكرز']]],
  ['food', ['What is tahini made from?', 'ممّ تُصنع الطحينة؟'], [['Sesame', 'السمسم'], ['Almonds', 'اللوز'], ['Peanuts', 'الفول السوداني'], ['Sunflower seeds', 'بذور دوّار الشمس']]],
  ['food', ['Which spice costs the most by weight?', 'ما أغلى أنواع التوابل وزناً؟'], [['Saffron', 'الزعفران'], ['Cinnamon', 'القرفة'], ['Cardamom', 'الهيل'], ['Cumin', 'الكمّون']]],
  ['food', ['Which nut is marzipan made from?', 'من أي مكسّرات يُصنع المرزبان؟'], [['Almond', 'اللوز'], ['Walnut', 'الجوز'], ['Pistachio', 'الفستق'], ['Cashew', 'الكاجو']]],
  ['food', ['Which food can keep for centuries if sealed?', 'أي طعام يبقى صالحاً لقرون إذا كان محكم الإغلاق؟'], [['Honey', 'العسل'], ['Cheese', 'الجبن'], ['Bread', 'الخبز'], ['Yoghurt', 'اللبن']]],
  ['food', ['Where does the coffee plant first come from?', 'من أين جاءت نبتة القهوة أول مرة؟'], [['Ethiopia', 'إثيوبيا'], ['Brazil', 'البرازيل'], ['Italy', 'إيطاليا'], ['Colombia', 'كولومبيا']]],
  ['food', ['What makes bread rise?', 'ما الذي يجعل الخبز ينتفخ؟'], [['Yeast', 'الخميرة'], ['Salt', 'الملح'], ['Oil', 'الزيت'], ['Water', 'الماء']]],
  ['food', ['Chocolate comes from the seeds of which plant?', 'من بذور أي نبات تأتي الشوكولاتة؟'], [['Cacao', 'الكاكاو'], ['Coffee', 'البن'], ['Date palm', 'النخيل'], ['Fig', 'التين']]],
  ['curious', ['How many squares are on a chessboard, counting every size?', 'كم مربعاً على رقعة الشطرنج إذا عددنا كل الأحجام؟'], [['204', '204'], ['64', '64'], ['65', '65'], ['100', '100']]],
  ['curious', ['How many dots are on a pair of dice?', 'كم نقطة على حجري النرد معاً؟'], [['42', '42'], ['36', '36'], ['24', '24'], ['48', '48']]],
  ['curious', ['How many keys does a standard piano have?', 'كم مفتاحاً في البيانو العادي؟'], [['88', '88'], ['76', '76'], ['64', '64'], ['100', '100']]],
  ['curious', ['How many minutes are in a week?', 'كم دقيقة في الأسبوع؟'], [['10,080', '10,080'], ['7,200', '7,200'], ['5,040', '5,040'], ['12,600', '12,600']]],
  ['curious', ['Which metal is liquid at room temperature?', 'أي معدن يكون سائلاً في درجة حرارة الغرفة؟'], [['Mercury', 'الزئبق'], ['Silver', 'الفضة'], ['Lead', 'الرصاص'], ['Tin', 'القصدير']]],
  ['curious', ['How many bones does an adult have?', 'كم عظمة في جسم الإنسان البالغ؟'], [['206', '206'], ['106', '106'], ['306', '306'], ['406', '406']]],
  ['curious', ['Which was invented first?', 'أيها اختُرع أولاً؟'], [['Printing press', 'آلة الطباعة'], ['Telephone', 'الهاتف'], ['Aeroplane', 'الطائرة'], ['Television', 'التلفاز']]],
  ['curious', ['Who painted the Mona Lisa?', 'من رسم الموناليزا؟'], [['Leonardo da Vinci', 'ليوناردو دافنشي'], ['Pablo Picasso', 'بابلو بيكاسو'], ['Vincent van Gogh', 'فنسنت فان غوخ'], ['Claude Monet', 'كلود مونيه']]],
  ['curious', ['Which language has the most native speakers?', 'أي لغة لها أكبر عدد من المتحدثين الأصليين؟'], [['Mandarin Chinese', 'الصينية'], ['English', 'الإنجليزية'], ['Spanish', 'الإسبانية'], ['Arabic', 'العربية']]],
  ['curious', ['What is the hardest natural material?', 'ما أقسى مادة طبيعية؟'], [['Diamond', 'الألماس'], ['Iron', 'الحديد'], ['Gold', 'الذهب'], ['Marble', 'الرخام']]],
];

export const FORECAST = [
  [['Which resolution would you break first?', 'ما أول قرار ستتخلى عنه في السنة الجديدة؟'], [['🏋️', 'Exercise', 'الرياضة'], ['📵', 'Less phone', 'هاتف أقل'], ['🍰', 'Less sugar', 'سكر أقل'], ['⏰', 'Sleeping early', 'النوم باكراً']]],
  [["You're late. What do you say?", 'تأخرت عن الموعد، ماذا تقول؟'], [['🖐️', 'Five minutes!', 'خمس دقائق وأصل!'], ['🛋️', "On my way (still at home)", 'أنا في الطريق (وأنت في البيت)'], ['🚗', 'Traffic!', 'زحمة سير!'], ['😇', "I'm never late", 'أنا لا أتأخر أبداً']]],
  [['What would you miss most for a week?', 'أي شيء ستشتاق إليه أكثر لو اختفى أسبوعاً؟'], [['📱', 'My phone', 'هاتفي'], ['☕', 'Coffee or tea', 'القهوة أو الشاي'], ['🍞', 'Bread', 'الخبز'], ['🛏️', 'My own bed', 'سريري']]],
  [["The guests won't leave. What do you do?", 'الضيوف لا يريدون المغادرة، ماذا تفعل؟'], [['🥱', 'Yawn loudly', 'أتثاءب بصوت عالٍ'], ['🧹', 'Start cleaning', 'أبدأ بتنظيف البيت'], ['☕', 'Offer more coffee', 'أقدّم قهوة مرة أخرى'], ['👚', 'Come back in pyjamas', 'أعود بالبيجاما']]],
  [['2027 will be our family’s year of…', 'سنة 2027 ستكون لعائلتنا سنة…'], [['😂', 'Laughter', 'الضحك'], ['✈️', 'Travel and visits', 'السفر واللقاء'], ['🍽️', 'Huge meals', 'الموائد الكبيرة'], ['😴', 'Rest', 'الراحة']]],
  [['The last slice is on the plate. You…', 'بقيت القطعة الأخيرة في الصحن، ماذا تفعل؟'], [['🏃', 'Take it, fast', 'آخذها بسرعة'], ['🔪', 'Cut it in half', 'أقسمها نصفين'], ['🙊', 'Offer it and hope', 'أعرضها على غيري وأتمنى'], ['🌙', 'Come back at midnight', 'أعود لها في منتصف الليل']]],
  [['What do you do in a group photo?', 'ماذا تفعل في الصورة الجماعية؟'], [['😑', 'Blink', 'أغمض عينيّ'], ['📸', 'Say “one more!”', 'أقول: صورة أخرى!'], ['🙈', 'Hide at the back', 'أختبئ في الخلف'], ['😎', 'Look perfect', 'أبدو بأفضل حال']]],
  [['The family group chat has 87 new messages. You…', 'في مجموعة العائلة 87 رسالة جديدة، ماذا تفعل؟'], [['📖', 'Read them all', 'أقرؤها كلها'], ['❤️', 'Send one heart', 'أرسل قلباً واحداً'], ['🔕', 'Mute it', 'أكتم الإشعارات'], ['☎️', 'Ring someone to ask', 'أتصل بأحدهم لأسأل']]],
  [['Your superpower for one day?', 'ما قوتك الخارقة ليوم واحد؟'], [['🕊️', 'Flying', 'الطيران'], ['👻', 'Being invisible', 'الاختفاء'], ['🧠', 'Reading minds', 'قراءة الأفكار'], ['🧽', 'Dishes wash themselves', 'الصحون تغسل نفسها']]],
  [['What wakes you up best?', 'ما أفضل شيء يوقظك من النوم؟'], [['⏰', 'The third alarm', 'المنبّه الثالث'], ['🥐', 'The smell of breakfast', 'رائحة الفطور'], ['📣', 'Someone shouting', 'أحدهم يصرخ'], ['🐦', 'I wake up by myself', 'أستيقظ وحدي']]],
  [['How do you leave a family visit?', 'كيف تغادر زيارة العائلة؟'], [['🚪', 'One hour at the door', 'ساعة كاملة عند الباب'], ['🥷', 'Vanish quietly', 'أختفي بهدوء'], ['🥡', 'With a box of food', 'ومعي علبة طعام'], ['🛌', "I don't, I sleep over", 'لا أغادر، أنام عندهم']]],
  [['You win a big prize. First you…', 'ربحت جائزة كبيرة، ما أول شيء تفعله؟'], [['🤫', 'Tell nobody', 'لا أخبر أحداً'], ['📞', 'Ring everybody', 'أتصل بالجميع'], ['🍖', 'Host a feast', 'أقيم وليمة'], ['✈️', 'Book a flight', 'أحجز رحلة']]],
  [['Which job at a barbecue is yours?', 'ما مهمتك في حفلة الشواء؟'], [['🔥', 'The fire', 'النار'], ['🥗', 'The salad', 'السلطة'], ['🗣️', 'Giving advice', 'تقديم النصائح'], ['😋', 'Tasting', 'التذوّق']]],
  [['What do you always lose?', 'ما الشيء الذي تضيّعه دائماً؟'], [['🔑', 'Keys', 'المفاتيح'], ['🕶️', 'Glasses', 'النظارة'], ['🧦', 'One sock', 'فردة جورب'], ['⌛', 'Track of time', 'الإحساس بالوقت']]],
];

// How many … all of us together. The number is the most one person can sensibly enter.
export const COUNT = [
  [['Cups of tea and coffee we all drank today', 'أكواب الشاي والقهوة التي شربناها كلنا اليوم'], 20],
  [['Pairs of shoes we all own', 'أزواج الأحذية التي نملكها كلنا'], 100],
  [['Hours we all slept last night', 'ساعات نومنا كلنا الليلة الماضية'], 16],
  [['Countries each of us has visited, added up', 'عدد البلدان التي زارها كل واحد منا، بالمجموع'], 100],
  [['Pillows on all our beds', 'الوسائد على كل أسرّتنا'], 20],
  [['Times we all said “five more minutes” this week', 'كم مرة قلنا كلنا "خمس دقائق أخرى" هذا الأسبوع'], 50],
  [['Mugs in all our kitchens', 'الأكواب في كل مطابخنا'], 80],
  [['Alarms we all have set for tomorrow', 'المنبّهات التي ضبطناها كلنا للغد'], 20],
  [['Plants in all our homes', 'النباتات في كل بيوتنا'], 100],
  [['Phone chargers we all own', 'شواحن الهاتف التي نملكها كلنا'], 40],
];

export const DRAW = [
  ['A cat riding a bicycle', 'قطة تركب دراجة'], ['A camel in the rain', 'جمل تحت المطر'], ['A chicken in high heels', 'دجاجة بكعب عالٍ'],
  ['An elephant on a phone call', 'فيل يتكلم بالهاتف'], ['A teapot with muscles', 'إبريق شاي بعضلات'], ['A fish drinking coffee', 'سمكة تشرب القهوة'],
  ['Your host as a superhero', 'مدير اللعبة بطل خارق'], ['A snowman on the beach', 'رجل ثلج على الشاطئ'], ['A dancing aubergine', 'باذنجانة ترقص'],
  ['A giraffe in a tiny car', 'زرافة في سيارة صغيرة'], ['A sheep with a new haircut', 'خروف بقصّة شعر جديدة'], ['Two birds arguing', 'عصفوران يتشاجران'],
];

export const TITLES = {
  win: ['Soul of the party', 'روح السهرة'], letters: ['Word machine', 'آلة الكلمات'], quiz: ['Family encyclopedia', 'موسوعة العائلة'],
  forecast: ['Family radar', 'رادار العائلة'], count: ['Human calculator', 'آلة حاسبة بشرية'], draw: ['Art for a museum', 'فنّ يستحق المتحف'],
  odd: ['Eagle eyes', 'عين الصقر'], blink: ['Camera memory', 'ذاكرة كاميرا'], buzz: ['Fastest thumb', 'أسرع إبهام'],
  words: ['Reader of minds', 'قارئ الأفكار'], cards: ['Card shark', 'ملك الورق'], sketch: ['Family Picasso', 'بيكاسو العائلة'], guess: ['Quick guesser', 'صاحب الحدس السريع'], baby: ['Never forgets a face', 'لا ينسى وجهاً'],
};
export const SPARE_TITLES = [
  ['Suspiciously calm', 'هدوء مريب'], ['Here for the food', 'من أجل الأكل فقط'], ['Heart of the table', 'قلب السفرة'], ['Best supporting laugh', 'أفضل ضحكة مساندة'],
  ['Secret weapon', 'السلاح السرّي'], ['Chaos department', 'قسم الفوضى'], ['Effortless stardom', 'نجومية بلا مجهود'], ['Champion in training', 'بطولة قيد التحضير'],
  ['Minister of snacks', 'وزارة التسالي'], ['Mystery guest', 'لغز السهرة'], ['Good vibes only', 'طاقة إيجابية فقط'], ['Director of applause', 'إدارة التصفيق'],
  ['Undercover genius', 'عبقرية متخفّية'], ['Keeper of the remote', 'حراسة جهاز التحكم'], ['Next year’s favourite', 'مفاجأة السنة القادمة'],
];

// Words for the pretend players only.
export const BOT_WORDS = {
  B: { animal: ['Bear', 'بطة', 'Butterfly', 'بقرة'], thing: ['Balloon', 'باب', 'Button'], food: ['Bread', 'بطيخ', 'Banana', 'بامية'], country: ['Brazil', 'البحرين', 'Belgium'], city: ['Beirut', 'بغداد', 'Berlin'], colour: ['Blue', 'بني', 'Black', 'برتقالي'], name: ['Basma', 'بلال', 'Ben'] },
  M: { animal: ['Monkey', 'ماعز', 'Mouse'], thing: ['Mirror', 'مفتاح', 'Mop'], food: ['Mango', 'موز', 'Molokhia'], country: ['Morocco', 'مصر', 'Malta'], city: ['Madrid', 'مسقط', 'Manchester'], colour: ['Maroon', 'Mint', 'Magenta'], name: ['Maya', 'محمود', 'Mona'] },
  S: { animal: ['Snake', 'سمكة', 'Swan'], thing: ['Spoon', 'ساعة', 'Sofa'], food: ['Soup', 'سمبوسك', 'Salad'], country: ['Sudan', 'سوريا', 'Spain'], city: ['Sydney', 'صنعاء', 'Seville'], colour: ['Silver', 'Sky blue', 'سماوي'], name: ['Sara', 'سمير', 'Sam'] },
};
