// Конспекты реальных уроков Duolingo и Puzzle English: новые слова (сразу доступны
// для повторения в карточках) и грамматические правила с объяснением "почему так, а не иначе".
// Пополняется после каждого пройденного раздела.
//
// Формат записи:
// {
//   id: "2026-10-05", date: "2026-10-05", source: "duo" | "puzzle",
//   lessons: [{ skill: "Название раздела", module: "Раздел 3", lessonNum: "Урок 1 из 5", correct: 15, total: 15, perfect: true }],
//   newWords: ["word", "phrase"],            // ровно как в words.js
//   rules: [{ title: "...", explanation: "..." }],
// }
const DUO_LOG = [
  {
    id: "auto-duo-2026-11-04", date: "2026-11-04", source: "duo", units: [230],
    lessons: [
      { skill: "Подготовь вечеринку", lessonNum: "раздел пройден ✓" },
      { skill: "Спланируйте вечеринку", lessonNum: "раздел пройден ✓" },
      { skill: "Обсудим праздничное меню", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["too bad", "although", "chili", "plus", "whether", "shown", "pea", "cabbage", "roll", "in my opinion", "imagine", "response", "increase", "look like", "seem like", "shrimp"],
    rules: [
      {
        title: "IT LOOKS LIKE / IT SEEMS LIKE + целое предложение",
        explanation:
          "It seems like they aren't coming to the party. — Кажется, они не придут.\n" +
          "It looks like Lisa can't come. — Похоже, Лиза не сможет прийти.\n" +
          "«Похоже, что…» — начинаем с IT. Lisa looks like… значит «Лиза похожа на…».",
      },
      {
        title: "IMAGINE WHAT… WHEN THEY SEE — после when настоящее время",
        explanation:
          "Imagine what the kids will do when they see the pool. — Представь, что сделают дети, когда увидят бассейн.\n" +
          "После WHEN / IF о будущем — Present Simple (see), не will see.",
      },
      {
        title: "…, WHICH IS ON SALE — уточнение через запятую",
        explanation:
          "Let's get fresh shrimp, which is on sale. — Давай возьмём креветки, которые со скидкой.\n" +
          "WHICH после запятой добавляет информацию о предмете (о людях — WHO).",
      },
    ],
  },
  {
    id: "auto-pz-2026-11-03", date: "2026-11-03", source: "puzzle", units: [],
    lessons: [
      { skill: "Мой словарь Puzzle: «Волшебник из страны Оз» и уроки", lessonNum: "слова из словаря" },
    ],
    newWords: ["find someone guilty", "deceased", "seeing is believing", "idiot box", "resolve", "dash", "fright", "drag", "pressure", "cellar", "glance", "shed", "stock", "ripple", "whistling", "sharp", "dearly", "obesity", "frayed", "deprived", "deprivation", "do well", "for goodness' sake", "arrangement"],
    rules: [
    ],
  },
  {
    id: "auto-duo-2026-11-02", date: "2026-11-02", source: "duo", units: [225],
    lessons: [
      { skill: "Поговори о свиданиях", lessonNum: "раздел пройден ✓" },
      { skill: "Расскажи о личной жизни", lessonNum: "раздел пройден ✓" },
      { skill: "Поговорим об отношениях", lessonNum: "раздел пройден ✓" },
      { skill: "Опиши характер друга", lessonNum: "раздел пройден ✓" },
      { skill: "Опиши его характер", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["careless", "nightlife", "clever", "nightclub", "social", "web", "accountant", "tax", "inch", "however", "know how to", "religion"],
    rules: [
      {
        title: "BREAK UP WITH, BE IN LOVE WITH — предлог WITH",
        explanation:
          "Max broke up with his girlfriend yesterday. — Макс вчера расстался с девушкой.\n" +
          "Emma is definitely in love with Maria. — Эмма определённо влюблена в Марию.\n" +
          "Расстаться С, влюблён В — в обоих случаях WITH.",
      },
      {
        title: "DO YOU KNOW WHERE SHE MET HIM? — внутри вопроса прямой порядок",
        explanation:
          "Where did she meet him? — Где она с ним познакомилась?\n" +
          "Do you know where she met him? — Ты знаешь, где она с ним познакомилась?\n" +
          "Вопрос внутри вопроса: без did, порядок как в утверждении — where she met, where you are going.",
      },
      {
        title: "I'VE WORKED … SINCE 2010 — Present Perfect с since",
        explanation:
          "I've worked for six different airlines since 2010. — Я работаю (работал) в шести авиакомпаниях с 2010 года.\n" +
          "SINCE — «с какого-то момента до сих пор», поэтому have + 3-я форма. Работать в компании — work FOR.",
      },
    ],
  },
  {
    id: "auto-duo-2026-10-29", date: "2026-10-29", source: "duo", units: [220],
    lessons: [
      { skill: "Расскажи о детстве", lessonNum: "раздел пройден ✓" },
      { skill: "Обсуди детский досуг", lessonNum: "раздел пройден ✓" },
      { skill: "Вспомним старые привычки", lessonNum: "раздел пройден ✓" },
      { skill: "Спроси о школе", lessonNum: "раздел пройден ✓" },
      { skill: "Обсудить перемены в жизни", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["use to", "indoors", "didn't use to", "swept", "outdoors", "corn", "fewer", "sunrise", "stream"],
    rules: [
      {
        title: "USED TO — «раньше…, а теперь нет»",
        explanation:
          "We used to wake up before sunrise. — Раньше мы просыпались до восхода.\n" +
          "Grandma didn't use to have a washing machine. — У бабушки раньше не было стиральной машины.\n" +
          "How did people use to chat before the internet? — Как люди общались до интернета?\n" +
          "В вопросе и отрицании после DID — USE TO без d. С never — used to: We never used to have a TV.",
      },
      {
        title: "LOVE / HATE + -ING",
        explanation:
          "We loved being outdoors. — Мы очень любили бывать на улице.\n" +
          "I hated being indoors on sunny days. — Я ненавидела сидеть дома в солнечные дни.\n" +
          "После love, hate, enjoy — глагол с -ing. «В солнечные дни» — ON sunny days.",
      },
      {
        title: "FEWER или LESS",
        explanation:
          "FEWER — с тем, что можно посчитать: fewer cars, fewer people.\n" +
          "LESS — с неисчисляемым: less time, less money.",
      },
    ],
  },
  {
    id: "auto-duo-2026-10-26", date: "2026-10-26", source: "duo", units: [215],
    lessons: [
      { skill: "Расскажи о диких животных", lessonNum: "раздел пройден ✓" },
      { skill: "Обсуди диких животных", lessonNum: "раздел пройден ✓" },
      { skill: "Опиши животных на сафари", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["ahead", "the environment", "go back", "leaf", "loudly", "quietly", "penguin", "giraffe", "dolphin", "beside", "earth", "zebra", "parrot", "jungle", "stone", "tiger"],
    rules: [
      {
        title: "THERE'S A LION… — когда предмет появляется впервые",
        explanation:
          "Oh, there's a lion beside that tree! — Ой, рядом с тем деревом лев!\n" +
          "Говорим о чём-то впервые («там есть…») — начинаем с THERE IS / THERE'S. Один лев — IS, не are.",
      },
      {
        title: "HARD TO FIND — прилагательное + TO + глагол",
        explanation:
          "Wild tigers are hard to find. — Диких тигров трудно найти.\n" +
          "Схема: кто + BE + hard / easy / nice + TO + глагол. Глагол BE обязателен: are hard.",
      },
      {
        title: "LOUD → LOUDLY, QUIET → QUIETLY",
        explanation:
          "Прилагательное отвечает на «какой?» (a loud parrot), наречие с -LY — на «как?» (it talks loudly).\n" +
          "LEAF → LEAVES: f меняется на v во множественном числе.",
      },
    ],
  },
  {
    id: "auto-duo-2026-10-25", date: "2026-10-25", source: "duo", units: [210],
    lessons: [
      { skill: "Расскажи об ограблении", lessonNum: "раздел пройден ✓" },
      { skill: "Поговорить о правосудии", lessonNum: "раздел пройден ✓" },
      { skill: "Обсуди фейковые новости", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["court", "jail", "steal", "check in", "flight"],
    rules: [
      {
        title: "Время до события: ONE HOUR BEFORE THE FLIGHT",
        explanation:
          "We have to check in one hour before the flight. — Нужно зарегистрироваться за час до вылета.\n" +
          "Сколько времени — без артикля: one hour, two days before…  Само событие конкретное — с THE: the flight, the party.\n" +
          "Наоборот, «через час после» — one hour after the flight.",
      },
      {
        title: "HAVE + событие: have a band, have a party",
        explanation:
          "Next time we should have a band instead of a DJ. — В следующий раз лучше пригласить группу, а не диджея.\n" +
          "HAVE часто значит «устроить, чтобы было»: have a party (устроить вечеринку), have a picnic, have a barbecue, have a band.\n" +
          "После SHOULD / CAN / MUST глагол обязателен: we should HAVE…, а не «we should a band».",
      },
      {
        title: "WON'T SHE…? — «Разве она не…? / Не… ли она?»",
        explanation:
          "Won't she go to court for stealing? — Не предстанет ли она перед судом за кражу?\n" +
          "WON'T = will not: вопрос с отрицанием о будущем. Так же: Won't you come? — Ты разве не придёшь?",
      },
    ],
  },
  {
    id: "duo-unit-world-news", date: "2026-10-22", source: "duo", units: [210],
    lessons: [
      { skill: "Новости", lessonNum: "Обсуди новости мира ✓" },
      { skill: "Новости", lessonNum: "Расскажи об ограблении — 5 из 7" },
    ],
    newWords: ["jail", "in court", "crime", "embassy", "mess", "report"],
    rules: [
      {
        title: "GO TO JAIL — без артикля",
        explanation:
          "She went to jail for stealing a car. — Она села в тюрьму за угон машины.\n" +
          "Когда речь о назначении места, артикль не нужен: go to jail, be in court, go to school, go to bed.\n" +
          "A car — машина одна, какая-то → A.",
      },
      {
        title: "A MESS — «беспорядок» с глаголом BE",
        explanation:
          "This room is a mess! — В этой комнате беспорядок!\n" +
          "По-русски «в комнате беспорядок», по-английски «комната ЕСТЬ беспорядок»: is a mess. Не «look mess».",
      },
      {
        title: "Present Continuous: «закрывает» прямо сейчас / в эти дни",
        explanation:
          "The country is closing its embassy. — Страна закрывает своё посольство.\n" +
          "IS + -ING обязательно вместе: is closing (не «closing» без is).\n" +
          "«Своё» о стране — ITS (или their, если думаем о людях страны).",
      },
    ],
  },
  {
    id: "duo-unit-news", date: "2026-10-21", source: "duo", units: [210],
    lessons: [
      { skill: "Аэропорт и поездки", lessonNum: "Попроси помощи в аэропорту ✓" },
      { skill: "Аэропорт и поездки", lessonNum: "Расскажи о своём приезде ✓" },
      { skill: "Аэропорт и поездки", lessonNum: "Говорить о поездках ✓" },
      { skill: "Аэропорт и поездки", lessonNum: "Готовиться к перелёту ✓" },
      { skill: "Обсуди последние новости", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["headline", "front page", "government", "leader", "spy", "border", "enemy", "gun", "billion", "jail", "in jail", "court", "in court", "expect", "in exchange for", "though", "bomb", "false", "crash", "to rob"],
    rules: [
      {
        title: "IN COURT, IN JAIL — без артикля",
        explanation:
          "Когда речь о назначении места, артикль не нужен: in court (в суде), in jail (в тюрьме), at school, in bed, at work, in hospital.\n" +
          "The lawyer stood next to the man in court. — Адвокат стоял рядом с мужчиной в суде.\n" +
          "С артиклем — когда это просто здание: The court is near the park.",
      },
      {
        title: "IT'S + прилагательное + TO — «это … (делать)»",
        explanation:
          "It's common to read the news on social media. — Читать новости в соцсетях — обычное дело.\n" +
          "It's important to do your homework.  It's easy to forget.\n" +
          "По-русски начинаем с действия, по-английски — с IT'S, а действие ставим в конец с TO.",
      },
      {
        title: "IT TAKES + время + TO — «занимает (время)»",
        explanation:
          "It took me a day to read. — Чтение заняло у меня один день.\n" +
          "How long does it take to open an account? — Сколько времени занимает открыть счёт?\n" +
          "Схема: IT + TAKE (в нужном времени) + (кому) + сколько + TO + действие. Не «To read took me…».",
      },
      {
        title: "Новости: headline, front page, government",
        explanation:
          "Did you see today's headlines? — Ты видела сегодняшние заголовки?\n" +
          "The newspaper prints important articles ON the front page. — на первой полосе (ON page, как on TV).\n" +
          "BILLION — без -s после числа: two billion people (как hundred, thousand, million).",
      },
    ],
  },
  {
    id: "duo-stories", date: "2026-10-16", source: "duo",
    lessons: [
      { skill: "Истории Duolingo", lessonNum: "68 прочитанных историй (уровни Intro – A1)" },
      { skill: "Истории Duolingo", lessonNum: "«Дневник», «Чрезвычайная ситуация», «Похороны рыбки», «Неожиданная концовка», «Проблема с машиной» и др." },
    ],
    newWords: ["diary", "handwriting", "emergency", "lifeguard", "drown", "uh-oh", "vanilla", "promote", "accidentally", "blank", "come out of", "recycling", "planet", "pour", "ground", "handsome", "lie", "dinosaur", "trunk", "gas", "secret", "knock on", "babysit", "bench", "marry", "sunny", "genius", "janitor", "model", "auto repair shop", "space", "robot", "crash", "ghost", "funeral", "burial", "alive", "get out of", "respond", "sail", "dough", "elegant"],
    rules: [
      {
        title: "LIE — два разных глагола",
        explanation:
          "LIE — врать: lie — lied — lied.  I lied about the ending. — Я соврал(а) про концовку.  I always know when you're lying.\n" +
          "LIE — лежать: lie — lay — lain.  Lie down! — Ляг!\n" +
          "-ING от обоих: lying (ie → y): Why are you lying? / He is lying on the bench.",
      },
      {
        title: "OUT OF — «из (чего-то наружу)»",
        explanation:
          "Lin gets out of the taxi. — Лин выходит из такси.\n" +
          "Eddy comes out of the bathroom. — Эдди выходит из ванной.\n" +
          "How do we get him out of the toilet? — Как нам достать его из унитаза?\n" +
          "GET OUT OF — выбраться/выйти из (транспорта), COME OUT OF — выйти (показаться) из комнаты.",
      },
      {
        title: "IS GOING TO + глагол = «вот-вот случится»",
        explanation:
          "The plane is going to crash! — Самолёт вот-вот разобьётся!\n" +
          "Going to — не только план, но и то, что уже видно: Look at the clouds — it's going to rain.",
      },
      {
        title: "Истории учат «живому» английскому",
        explanation:
          "Uh… / Uhh — «э-э» (думаю).  Huh? — «А? Что?».  Uh-oh — «ой-ой» (что-то пошло не так).  Whoa — «ого!».\n" +
          "ask someone to marry you — сделать предложение.  babysit — сидеть с ребёнком.  knock on the door — постучать в дверь.\n" +
          "accidentally — случайно: Ted accidentally spills his wine.",
      },
    ],
  },
  {
    id: "duo-unit-flight", date: "2026-10-16", source: "duo", units: [205],
    lessons: [
      { skill: "Раздел 74 · Одежда и покупки", lessonNum: "Купить одежду со скидкой ✓" },
      { skill: "Уточни детали перелёта", lessonNum: "раздел пройден ✓" },
    ],
    newWords: ["security", "spare", "visa", "abroad", "baggage", "front door", "embassy", "reservations", "transportation", "get in", "citizen", "canceled"],
    rules: [
      {
        title: "«Разве не…?» с модальными: Shouldn't we…? Can't I…? Couldn't they…?",
        explanation:
          "Shouldn't we look for a cheaper ticket? — Не поискать ли нам билет подешевле?\n" +
          "Can't I order a vegetarian meal instead? — Нельзя ли мне вместо этого заказать вегетарианское блюдо?\n" +
          "Couldn't they change my flight for free? — Разве они не могли бы поменять мой рейс бесплатно?\n\n" +
          "Модальный глагол + N'T в начале вопроса = мягкое предложение или «разве нельзя…?». После него — голый глагол.",
      },
      {
        title: "Где / как / что + TO: where to meet, how to get",
        explanation:
          "I told her where to meet us. — Я сказал ей, где нам встретиться.\n" +
          "Do you know how to make bagels? — Ты знаешь, как печь бублики?\n" +
          "Вопросительное слово + TO + глагол = «где/как/что (нужно) сделать». Короче, чем целая фраза.",
      },
      {
        title: "ABROAD — без предлога, как HOME",
        explanation:
          "go abroad — поехать за границу, live abroad — жить за границей, study abroad — учиться за рубежом.\n" +
          "Не говорят «to abroad» и «in abroad» — abroad уже содержит «за границу/за границей», как home и downtown.",
      },
      {
        title: "Present Continuous для планов: I'm not flying today",
        explanation:
          "I canceled my ticket, so I'm not flying today. — Я отменил билет, так что сегодня не лечу.\n" +
          "AM/IS/ARE + -ING часто говорит о том, что уже решено на ближайшее время: I'm meeting Anna tonight.",
      },
    ],
  },
  {
    id: "duo-unit-74", date: "2026-10-13", source: "duo", units: [200],
    lessons: [
      { skill: "Раздел 74 · Одежда и покупки", lessonNum: "Обосновать выбор одежды ✓" },
      { skill: "Раздел 74 · Одежда и покупки", lessonNum: "Оценить качество одежды ✓" },
      { skill: "Раздел 74 · Одежда и покупки", lessonNum: "Купить одежду в магазине ✓" },
      { skill: "Раздел 74 · Одежда и покупки", lessonNum: "Купим одежду и пообедаем ✓" },
      { skill: "Раздел 74 · Одежда и покупки", lessonNum: "Купить одежду со скидкой ✓" },
    ],
    newWords: ["percent", "cash register", "checkout", "underwear", "sleeve", "quality", "cotton", "tiny", "selfie", "afterward", "successful", "thrown", "sweatshirt", "coat", "try on", "wallet", "change", "leather", "purse", "pants"],
    rules: [
      {
        title: "«Разве…?» — вопрос с отрицанием",
        explanation:
          "Doesn't this coat look too big on me? — Разве это пальто на мне не слишком большое?\n" +
          "Weren't those leather purses so pretty? — Разве те кожаные сумочки не были такими красивыми?\n" +
          "Don't these pants look great on me? — Разве эти брюки на мне не смотрятся отлично?\n\n" +
          "Строится как обычный вопрос, только помощник с N'T: Doesn't / Don't / Isn't / Weren't + кто + глагол.\n" +
          "Так спрашивают, когда ждут согласия: «Ну правда же…?». Переводи «Разве…?» или «…, правда?».\n" +
          "Отвечают по факту: Yes, it does (да, большое) / No, it doesn't (нет, не большое).",
      },
      {
        title: "Как сидит одежда: look + прилагательное + on me",
        explanation:
          "This coat looks too big on me — это пальто на мне слишком большое (выглядит).\n" +
          "These pants look great on you — эти брюки на тебе отлично смотрятся.\n" +
          "LOOK + прилагательное (не наречие!): look great, look good — не «look well».\n" +
          "FIT — подходит по размеру (It doesn't fit — не подходит), TRY ON — примерить: Anna tried on different hats.",
      },
      {
        title: "Материал — прилагательное перед вещью",
        explanation:
          "a cotton shirt — хлопковая рубашка, leather purses — кожаные сумочки, a plastic container — пластиковый контейнер.\n" +
          "Материал ставится прямо перед вещью и не меняется: cotton, leather, wool, silver, gold.\n" +
          "Исключение-«прилагательное»: wood → wooden (деревянный).\n" +
          "Или через MADE OF: It's made of cotton — это сделано из хлопка.",
      },
      {
        title: "Could you…? — вежливая просьба",
        explanation:
          "Could you put the change in my wallet? — Не могли бы вы положить сдачу в мой кошелёк?\n" +
          "COULD YOU + глагол (без to) — самая вежливая просьба. Can you…? — попроще, между друзьями.\n" +
          "CHANGE здесь — «сдача» (а ещё «менять» и «перемена»).",
      },
      {
        title: "Let's … and … afterward",
        explanation:
          "Let's buy these shoes and get some lunch afterward. — Давай купим эти туфли и потом пообедаем.\n" +
          "LET'S + глагол = «давай(те) сделаем вместе».\n" +
          "GET + еда = взять, поесть: get some lunch (пообедать), get a coffee (взять кофе).\n" +
          "AFTERWARD — «потом, после этого» — обычно в конце фразы.",
      },
      {
        title: "Скидки и проценты",
        explanation:
          "20 percent off — скидка 20%.  It's on sale — со скидкой, по распродаже.  half price — за полцены.\n" +
          "PERCENT не меняется во множественном: 50 percent (не percents).\n" +
          "Касса: checkout / cash register; чек — receipt (не «рецепт»!).",
      },
      {
        title: "thrown — третья форма от throw",
        explanation: "throw — threw — thrown (семья «-EW / -OWN», как know — knew — known).\nThe ball was thrown — мяч был брошен.",
      },
    ],
  },
  {
    id: "duo-unit-73", date: "2026-10-09", source: "duo", units: [195],
    lessons: [{ skill: "Люди и семья", lessonNum: "новые слова, выученные до раздела 74" }],
    newWords: ["barber", "haircut", "marriage", "niece", "nephew", "spouse", "divorced", "lesbian", "gay", "a blind", "firefighter", "retire"],
    rules: [
      {
        title: "Семья: niece / nephew, spouse, divorced",
        explanation: "niece [нис] — племянница (рифмуется с piece — «маленький кусочек семьи»), nephew [нэфью] — племянник.\nspouse — супруг или супруга (одно слово для обоих).\nmarriage — брак, married — женат/замужем, divorced — в разводе: I am divorced / She got divorced.",
      },
      {
        title: "Профессии на -ER: barber, firefighter",
        explanation: "barber — мужской парикмахер (barbershop — барбершоп).  firefighter = fire (огонь) + fight (бороться) + ER — пожарный.\nПрофессия — всегда с A: He is a firefighter.\nretire — уйти на пенсию: She retired last year.",
      },
    ],
  },
];
