import fs from 'node:fs';
import natural from 'natural';

const raw = JSON.parse(fs.readFileSync('catalog_raw.json', 'utf8'));
const basic = JSON.parse(fs.readFileSync('catalog_basic.json', 'utf8'));
const curatedFile = JSON.parse(fs.readFileSync('catalog_curated_backup.json', 'utf8'));
const curated = curatedFile.words;

const THEME_ORDER = [
  'Еда',
  'Путешествия',
  'Работа',
  'Технологии',
  'Здоровье',
  'Природа',
  'Дом',
  'Учёба',
  'Люди',
  'Общество',
  'Город',
  'Транспорт',
  'Спорт',
  'Искусство',
  'Эмоции',
  'Действия',
  'Качества',
  'Разное',
];

const THEME_TERMS = {
  'Еда': {
    en: `food eat ate eaten eating meal breakfast lunch dinner supper drink beverage cook cooking chef fruit apple lemon orange cherry banana juice tea coffee milk water beer wine bread cheese meat chicken beef pork fish egg sugar salt pepper soup salad pasta rice potato tomato vegetable cake pie chocolate candy dessert restaurant cafe menu recipe taste tasty delicious hungry thirst sweet sour bitter spicy`.split(' '),
    ru: `еда еды еде пища пище пищу мясо мясн хлеб фрукт овощ молок сыр суп салат напит завтрак обед ужин голод вкус сладк солен горьк острый яйц чай кофе сахар торт пирог шоколад ресторан кафе курин рыб`.split(' '),
  },
  'Путешествия': {
    en: `travel trip journey tour tourist tourism vacation holiday airport flight fly hotel motel hostel ticket passport luggage baggage suitcase abroad destination guide map route visa reservation booking adventure camp camping beach cruise sightseeing explore departure arrival border customs backpack`.split(' '),
    ru: `путешеств поездк тур отпуск каникул аэропорт рейс отел гостиниц билет паспорт багаж чемодан направлен гид маршрут виз брон пляж круиз экскурс таможн границ`.split(' '),
  },
  'Работа': {
    en: `work job office career profession professional business company firm corporation employ employer employee employment staff boss manager management manage salary wage income earn hire interview resume meeting project client customer colleague coworker task deadline schedule shift overtime contract negotiate negotiation promote promotion retire retirement unemployed unemployment labor labour union workplace occupation`.split(' '),
    ru: `работ должност офис карьер професс бизнес компан фирм сотрудник начальник менеджер зарплат заработ нанимать нанят собеседован проект клиент задач срок график смен контракт переговор повышен увольн безработ труд`.split(' '),
  },
  'Технологии': {
    en: `technology technological computer internet website web software hardware program programming code data digital online email phone smartphone telephone device machine robot artificial algorithm network server cloud database app application download upload click screen keyboard printer camera video audio media cyber electronics electronic battery charge wireless wifi gadget platform virtual laptop tablet monitor password account file folder`.split(' '),
    ru: `технолог компьютер интернет сайт программ код данн цифров онлайн почт телефон устройств машин робот искусствен алгоритм сет сервер баз приложен скачивать загружать нажимать экран клавиатур принтер камер видео аудио медиа аккумулятор заряд беспровод гаджет платформ виртуальн`.split(' '),
  },
  'Здоровье': {
    en: `health healthy unhealthy medicine medical doctor hospital nurse patient illness disease sick sickness pain ache hurt cure treat treatment therapy therapist drug pharmacy pill vaccine vaccination virus infection fever flu cold allergy allergic surgery operation injury wound blood heart brain mental stress depression anxiety diet fitness exercise sleep insomnia hygiene pregnancy pregnant recover recovery symptom diagnose diagnosis cancer diabetes clinic ambulance dentist tooth teeth headache stomach muscle bone skin`.split(' '),
    ru: `здоров медицин врач больниц медсестр пациент болезн заболеван бол лечит лечен терап лекарств аптек таблет вакцин вирус инфекц температур грипп аллерг операц травм рана кров сердц мозг психическ стресс депресс тревог диет фитнес упражнен сон бессонн беремен выздорав симптом диагноз рак диабет клиник стоматолог зуб головн желудок мышц кост кож`.split(' '),
  },
  'Природа': {
    en: `nature natural animal wildlife plant tree flower grass forest wood bird fish insect bee butterfly dog cat horse cow pig sheep goat lion tiger bear wolf fox rabbit mouse elephant monkey snake frog whale dolphin shark eagle weather rain rainy snow snowy wind windy storm cloud cloudy sun sunny moon star sky earth sea ocean river lake mountain hill valley desert island beach climate environment environmental ecology pollution pollute energy leaf root seed soil stone rock water fire air season spring summer autumn winter temperature hot cold warm wet dry`.split(' '),
    ru: `природ животн растен дерев цвет трав лес птиц рыб насеком пчел собак кошк лошад коров свин овц коз лев тигр медвед волк лис кролик мыш слон обезьян зме лягушк кит дельфин акул орл погод дожд снег ветер шторм облак солн лун звезд неб земл мор океан рек озер гор холм долин пустын остров пляж климат окружающ эколог загрязн энерг лист корень сем почв камен вод огон воздух времен весн лет осен зим температур жарк холодн тепл`.split(' '),
  },
  'Дом': {
    en: `house home room bedroom kitchen bathroom toilet furniture table chair bed sofa door window wall floor ceiling roof stairs garden yard garage apartment flat building clean dirty tidy mess vacuum wash laundry towel soap mirror cupboard shelf curtain carpet lamp light key lock bell pillow blanket fridge refrigerator oven stove sink shower bath`.split(' '),
    ru: `дом комнат спальн кухн ванн туалет мебел стол стул кроват диван двер окн стен пол потолок крыш лестниц сад двор гараж квартир здан чист грязн порядок беспорядок пылесос стир полотенц мыл зеркал шкаф полк штор ковер ламп свет ключ замок звонок подушк одеял холодильник печ плит раковин душ`.split(' '),
  },
  'Учёба': {
    en: `study learn learning teach teaching teacher student school university college class classroom lesson course exam examination test homework book textbook notebook library read reading write writing spelling grammar vocabulary language English science scientific math mathematics history geography degree diploma education educational academic research knowledge skill practice exercise pencil pen paper page letter word sentence question answer explain explanation understand understanding memorize memory remember topic subject lecture professor scholarship`.split(' '),
    ru: `уч учит преподава студент школ универ колледж класс урок курс экзамен тест домашн книг учебник тетрад библиотек чит пис орфограф граммат слов язык английск наук матем истор географ степен диплом образова академ исследован знан навык практик упражнен карандаш ручк бумаг страниц букв предложен вопрос ответ объясн понима запомина памят тема предмет лекц профессор стипенд`.split(' '),
  },
  'Люди': {
    en: `person people human man men woman women child children baby boy girl family mother father parent parents son daughter brother sister husband wife friend friendship neighbor neighbour stranger guest host king queen name age adult teenager guy lady gentleman crowd individual member leader`.split(' '),
    ru: `человек люд мужчин женщин ребенок ребён мальчик девочк семь мать отец родител сын дочь брат сестр муж жен друг сосед гость хозяин король королев имя возраст взросл подрост парень дама господин толп лидер член`.split(' '),
  },
  'Общество': {
    en: `society social culture cultural politics political politician government state country nation national international law legal illegal police crime criminal court judge prison jail war peace army soldier weapon gun election vote democracy freedom rights religion religious god church economy economic money finance financial bank tax community public news history tradition custom ceremony festival marriage divorce population citizen immigration immigrant refugee charity volunteer protest revolution`.split(' '),
    ru: `общество социальн культур политик правительств государств стран наций национальн закон юридическ полици преступ суд тюрьм войн мир арми солдат оруж выбор голосован демократ свобод прав религи бог церков эконом деньг финанс банк налог общин публич новост традиц обыча церемон фестивал брак развод населен граждан иммигр бежен благотвор волонтер протест революц`.split(' '),
  },
  'Город': {
    en: `city town village street avenue square park shop store market mall bridge station downtown suburb neighborhood neighbourhood district capital`.split(' '),
    ru: `город улиц проспект площад парк магазин рынок торгов мост вокзал станци почт район пригород столиц квартал`.split(' '),
  },
  'Транспорт': {
    en: `car bus train plane airplane aircraft ship boat bike bicycle motorcycle taxi truck van subway metro tram drive driver ride fly pilot passenger traffic transport transportation vehicle engine wheel brake fuel gasoline petrol port harbor harbour road highway parking speed`.split(' '),
    ru: `машин автобус поезд самолет самолёт корабл лодк велосипед мотоцикл такси грузовик фургон метро трамвай водител пассажир движен транспорт двигател колес тормоз топлив бензин дорог шоссе парковк скорост`.split(' '),
  },
  'Спорт': {
    en: `sport sports game player team coach football soccer basketball tennis golf hockey baseball volleyball swim swimming run running race win lose victory defeat score goal match championship tournament gym training athlete champion medal Olympic referee fan stadium competition compete jump climb cycle cycling`.split(' '),
    ru: `спорт игр игрок команд тренер футбол баскетбол теннис гольф хокке бейсбол волейбол плаван бег гонк побед поражен счет счёт гол матч чемпионат турнир спортзал тренировк атлет чемпион медал олимпи судья болельщик стадион соревнован прыж лаза`.split(' '),
  },
  'Искусство': {
    en: `art artist artistic music musical musician song sing singer dance dancer paint painter painting draw drawing design designer film movie cinema theater theatre actor actress director concert band instrument guitar piano violin drum poem poetry poet novel story writer author literature literary photography photo photograph sculpture museum gallery creative creativity`.split(' '),
    ru: `искусств художник музык песн петь певец танец танц рисов рисунок живопис дизайн фильм кино театр актер актёр режиссер режиссёр концерт групп инструмент гитар пианино скрипк барабан стих поэт роман рассказ писател автор литератур фотограф фото скульптур музей галере творческ`.split(' '),
  },
  'Эмоции': {
    en: `emotion emotional feel feeling happy unhappy happiness sad sadness angry anger fear afraid scared scary worry worried anxiety anxious love lovely hate enjoy enjoyment joy hope hopeful hopeless proud pride shame ashamed embarrassed embarrassment jealous jealousy envy lonely loneliness calm relax relaxation excited excitement bore bored boring surprise surprised disappointing disappointed upset pleasure laugh laughter smile cry tears mood passion passionate desire courage brave confident confidence`.split(' '),
    ru: `эмоц чувств счаст груст печал зл гнев страх бояз тревог беспоко любов ненавист радост надежд горд стыд смущ ревн завист одинок спокой расслаб волн удивл разочаров расстро удовольств смех улыб плак слез слёз настроен страст желан смел храбр уверен`.split(' '),
  },
};

const THEME_SLUGS = {
  'Еда': 'food',
  'Путешествия': 'travel',
  'Работа': 'work',
  'Технологии': 'tech',
  'Здоровье': 'health',
  'Природа': 'nature',
  'Дом': 'home',
  'Учёба': 'study',
  'Люди': 'people',
  'Общество': 'society',
  'Город': 'city',
  'Транспорт': 'transport',
  'Спорт': 'sport',
  'Искусство': 'art',
  'Эмоции': 'emotions',
  'Действия': 'actions',
  'Качества': 'qualities',
  'Разное': 'misc',
};

const LEX_THEMES = {
  0: 'Качества',
  1: 'Качества',
  2: 'Разное',
  3: 'Разное',
  4: 'Действия',
  5: 'Природа',
  6: 'Разное',
  7: 'Качества',
  8: 'Здоровье',
  9: 'Учёба',
  10: 'Разное',
  11: 'Разное',
  12: 'Эмоции',
  13: 'Еда',
  14: 'Люди',
  15: 'Город',
  16: 'Эмоции',
  17: 'Разное',
  18: 'Люди',
  19: 'Природа',
  20: 'Природа',
  21: 'Разное',
  22: 'Действия',
  23: 'Разное',
  24: 'Разное',
  25: 'Качества',
  26: 'Разное',
  27: 'Природа',
  28: 'Разное',
  29: 'Действия',
  30: 'Действия',
  31: 'Действия',
  32: 'Действия',
  33: 'Спорт',
  34: 'Еда',
  35: 'Действия',
  36: 'Искусство',
  37: 'Эмоции',
  38: 'Действия',
  39: 'Действия',
  40: 'Действия',
  41: 'Действия',
  42: 'Действия',
  43: 'Природа',
  44: 'Качества',
};

const SPECIFIC_THEMES = new Set([
  'Еда',
  'Путешествия',
  'Работа',
  'Технологии',
  'Здоровье',
  'Природа',
  'Дом',
  'Учёба',
  'Люди',
  'Общество',
  'Город',
  'Транспорт',
  'Спорт',
  'Искусство',
  'Эмоции',
]);

const wordnet = new natural.WordNet();
const wordnetCache = new Map();

function lookupWordnet(word) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (results) => {
      if (settled) return;
      settled = true;
      resolve(results);
    };

    try {
      wordnet.lookup(word, finish);
    } catch {
      finish([]);
    }
    setTimeout(() => finish([]), 3000);
  });
}

async function classifyWordnet(english) {
  const query = english.toLowerCase().replace(/\s+/g, '_');
  if (wordnetCache.has(query)) return wordnetCache.get(query);

  const results = await lookupWordnet(query);
  const themes = results
    .map((result) => LEX_THEMES[result.lexFilenum])
    .filter((theme) => theme && theme !== 'Разное');

  const first = results[0];
  const picked = first ? LEX_THEMES[first.lexFilenum] ?? null : null;
  wordnetCache.set(query, picked);
  return picked;
}

const PROFANITY_EN = new Set([
  'fuck', 'fucking', 'fucked', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy',
  'asshole', 'bastard', 'whore', 'slut', 'nigger', 'nigga', 'faggot', 'piss',
  'rape', 'raped', 'penis', 'vagina',
]);
const PROFANITY_RU = ['трахать', 'хуй', 'пизд', 'бляд', 'блядь', 'сука', 'дерьм', 'говн', 'ебать', 'ебал', 'ёб'];

function normalize(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function cleanEnglish(value) {
  return normalize(value)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s*\/\s*/g, '/')
    .replace(/^[^A-Za-z]+|[^A-Za-z'.-]+$/g, '')
    .trim();
}

function englishVariants(value) {
  const cleaned = cleanEnglish(value);
  if (!cleaned) return [];
  const parts = cleaned.split('/').map((part) => part.trim()).filter(Boolean);
  return parts.map((part) => part.replace(/\s+/g, ' '));
}

function validEnglish(value) {
  return (
    value.length >= 2 &&
    value.length <= 40 &&
    /^[A-Za-z][A-Za-z' .-]*$/.test(value) &&
    !PROFANITY_EN.has(value.toLowerCase()) &&
    !value.includes('  ')
  );
}

function validTranslation(value) {
  if (!value || value.length < 1 || value.length > 160) return false;
  const lower = value.toLowerCase();
  return !PROFANITY_RU.some((term) => lower.includes(term));
}

function compileTerm(term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(
    `\\b${escaped}(?:s|es|ed|ing|er|ers|ly|ness|ion|ation|ment|al|ic)?\\b`,
    'i',
  );
}

const compiledThemes = THEME_ORDER.filter(
  (theme) => theme !== 'Разное' && theme !== 'Действия' && theme !== 'Качества',
).map((theme) => ({
  theme,
  en: THEME_TERMS[theme].en.map(compileTerm),
  ru: THEME_TERMS[theme].ru,
}));

function themeFor(english, translations) {
  const haystack = `${english} ${translations}`.toLowerCase();
  const russian = translations.toLowerCase();
  let bestTheme = '';
  let bestScore = 0;

  for (const candidate of compiledThemes) {
    let englishScore = 0;
    for (const regex of candidate.en) {
      if (regex.test(haystack)) englishScore += 2;
    }
    let russianScore = 0;
    for (const term of candidate.ru) {
      if (russian.includes(term)) russianScore += 1;
    }
    const score = englishScore + russianScore;
    if (score > bestScore) {
      bestScore = score;
      bestTheme = candidate.theme;
    }
  }

  return bestScore >= 2 ? bestTheme : null;
}

function levelForBasic(english) {
  return english.replace(/\s/g, '').length <= 4 ? 'A1' : 'A2';
}

function levelForMain(english) {
  return english.replace(/\s/g, '').length <= 6 ? 'B1' : 'B2';
}

function levelForInternational(english) {
  return english.replace(/\s/g, '').length <= 8 ? 'B1' : 'B2';
}

function levelForDerived(english) {
  return english.replace(/\s/g, '').length <= 10 ? 'C1' : 'C2';
}

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

const groups = new Map();

function addEntry(entry) {
  const variants = englishVariants(entry.english);
  const translation = normalize(entry.translation);
  if (!validTranslation(translation)) return;

  for (const english of variants) {
    if (!validEnglish(english)) continue;
    const key = english.toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ ...entry, english, translation });
  }
}

for (const entry of raw) {
  const source =
    entry.page < 159
      ? entry.number !== null
        ? 'main'
        : 'derived'
      : 'international';
  addEntry({ ...entry, source });
}

for (const entry of basic) {
  addEntry({ ...entry, source: 'basic' });
}

for (const entry of curated) {
  addEntry({
    english: entry.english,
    translation: entry.translation,
    source: 'curated',
    level: entry.level,
    theme: entry.theme,
    example: entry.example,
  });
}

const SOURCE_ORDER = { curated: 0, basic: 1, main: 2, derived: 3, international: 4 };

const groupEntries = [...groups.entries()];
const wordnetThemes = new Map();

{
  let cursor = 0;
  async function worker() {
    while (cursor < groupEntries.length) {
      const key = groupEntries[cursor][0];
      cursor += 1;
      wordnetThemes.set(key, await classifyWordnet(key));
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
}

console.log(
  'wordnet classified:',
  [...wordnetThemes.values()].filter(Boolean).length,
  'of',
  groupEntries.length,
);

const usedIds = new Set();
const words = [];

for (const [key, list] of groupEntries) {
  const curatedEntry = list.find((entry) => entry.source === 'curated');
  const sorted = [...list].sort(
    (a, b) =>
      SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source] ||
      (a.page ?? 0) - (b.page ?? 0) ||
      (a.number ?? 0) - (b.number ?? 0),
  );
  const primary = curatedEntry ?? sorted[0];

  let level;
  let theme;
  let example;

  if (curatedEntry) {
    level = curatedEntry.level;
    theme = curatedEntry.theme;
    example = curatedEntry.example;
  } else {
    if (list.some((entry) => entry.source === 'basic')) level = levelForBasic(primary.english);
    else if (list.some((entry) => entry.source === 'main')) level = levelForMain(primary.english);
    else if (list.some((entry) => entry.source === 'international')) {
      level = levelForInternational(primary.english);
    } else level = levelForDerived(primary.english);

    const keywordTheme = themeFor(
      primary.english,
      list.map((entry) => entry.translation).join(' '),
    );
    theme = keywordTheme ?? wordnetThemes.get(key) ?? 'Разное';
  }

  if (!THEME_ORDER.includes(theme)) theme = 'Разное';

  const themeSlug = THEME_SLUGS[theme];
  let id = `c-${level.toLowerCase()}-${themeSlug}-${slugify(primary.english)}`;
  let counter = 2;
  const baseId = id;
  while (usedIds.has(id)) {
    id = `${baseId}-${counter}`;
    counter += 1;
  }
  usedIds.add(id);

  const word = {
    id,
    english: primary.english,
    translation: primary.translation,
    level,
    theme,
    ...(example ? { example } : {}),
  };
  words.push(word);
}

words.sort((a, b) => a.english.localeCompare(b.english, 'en'));

fs.writeFileSync(
  'src/data/catalog.json',
  `${JSON.stringify({ words }, null, 2)}\n`,
  'utf8',
);

const levelCounts = {};
const themeCounts = {};
for (const word of words) {
  levelCounts[word.level] = (levelCounts[word.level] ?? 0) + 1;
  themeCounts[word.theme] = (themeCounts[word.theme] ?? 0) + 1;
}

console.log('groups:', groups.size, 'words:', words.length);
console.log('levels:', levelCounts);
console.log('themes:', themeCounts);
console.log('samples:', words.slice(0, 12).map((word) => JSON.stringify(word)).join('\n'));
console.log('A1 sample:', words.filter((word) => word.level === 'A1').slice(0, 8).map((word) => JSON.stringify(word)).join('\n'));
console.log('C2 sample:', words.filter((word) => word.level === 'C2').slice(0, 8).map((word) => JSON.stringify(word)).join('\n'));
