/**
 * Russian names for clubs, keyed by the English name API-Football returns (case-insensitive).
 * Unknown clubs keep their English name. Add more lines as needed.
 */
const RU: Record<string, string> = {
  // England
  "manchester city": "Манчестер Сити", arsenal: "Арсенал", liverpool: "Ливерпуль", chelsea: "Челси",
  "manchester united": "Манчестер Юнайтед", tottenham: "Тоттенхэм", newcastle: "Ньюкасл", "aston villa": "Астон Вилла",
  brighton: "Брайтон", "west ham": "Вест Хэм", "crystal palace": "Кристал Пэлас", fulham: "Фулхэм",
  brentford: "Брентфорд", everton: "Эвертон", "nottingham forest": "Ноттингем Форест", wolves: "Вулверхэмптон",
  bournemouth: "Борнмут", burnley: "Бёрнли", leeds: "Лидс", sunderland: "Сандерленд",
  "sheffield utd": "Шеффилд Юнайтед", "leicester": "Лестер", ipswich: "Ипсвич", southampton: "Саутгемптон",
  "luton": "Лутон", "west brom": "Вест Бромвич", norwich: "Норвич", coventry: "Ковентри", middlesbrough: "Мидлсбро",
  // Spain
  "real madrid": "Реал Мадрид", barcelona: "Барселона", "atletico madrid": "Атлетико", sevilla: "Севилья",
  "real sociedad": "Реал Сосьедад", villarreal: "Вильярреал", "real betis": "Бетис", "athletic club": "Атлетик",
  valencia: "Валенсия", girona: "Жирона", "celta vigo": "Сельта", osasuna: "Осасуна", getafe: "Хетафе",
  mallorca: "Мальорка", "rayo vallecano": "Райо Вальекано", alaves: "Алавес", espanyol: "Эспаньол",
  "las palmas": "Лас-Пальмас", leganes: "Леганес", "valladolid": "Вальядолид", levante: "Леванте", elche: "Эльче",
  oviedo: "Овьедо", "real oviedo": "Овьедо", granada: "Гранада", cadiz: "Кадис", almeria: "Альмерия",
  // Germany
  "bayern munich": "Бавария", "bayern münchen": "Бавария", "borussia dortmund": "Боруссия Д",
  "bayer leverkusen": "Байер", "rb leipzig": "РБ Лейпциг", "vfb stuttgart": "Штутгарт", "eintracht frankfurt": "Айнтрахт",
  "vfl wolfsburg": "Вольфсбург", "union berlin": "Унион", "sc freiburg": "Фрайбург", "borussia mönchengladbach": "Боруссия М",
  "borussia monchengladbach": "Боруссия М", "werder bremen": "Вердер", "1899 hoffenheim": "Хоффенхайм",
  "fsv mainz 05": "Майнц", "fc augsburg": "Аугсбург", "1. fc köln": "Кёльн", "1.fc köln": "Кёльн", "fc st. pauli": "Санкт-Паули",
  "hamburger sv": "Гамбург", "1. fc heidenheim": "Хайденхайм", "vfl bochum": "Бохум", "holstein kiel": "Хольштайн",
  // Italy
  inter: "Интер", "ac milan": "Милан", juventus: "Ювентус", napoli: "Наполи", "as roma": "Рома", lazio: "Лацио",
  atalanta: "Аталанта", fiorentina: "Фиорентина", bologna: "Болонья", torino: "Торино", genoa: "Дженоа",
  udinese: "Удинезе", "hellas verona": "Верона", lecce: "Лечче", cagliari: "Кальяри", empoli: "Эмполи",
  parma: "Парма", como: "Комо", monza: "Монца", venezia: "Венеция", sassuolo: "Сассуоло", pisa: "Пиза", cremonese: "Кремонезе",
  // France
  "paris saint germain": "ПСЖ", marseille: "Марсель", monaco: "Монако", lyon: "Лион", lille: "Лилль", nice: "Ницца",
  lens: "Ланс", rennes: "Ренн", "stade brestois 29": "Брест", reims: "Реймс", strasbourg: "Страсбур", toulouse: "Тулуза",
  nantes: "Нант", montpellier: "Монпелье", "le havre": "Гавр", auxerre: "Осер", angers: "Анже", "saint etienne": "Сент-Этьен",
  lorient: "Лорьян", metz: "Мец", "paris fc": "Пари",
  // Russia
  "zenit saint petersburg": "Зенит", "zenit": "Зенит", "spartak moscow": "Спартак", "cska moscow": "ЦСКА",
  "lokomotiv moscow": "Локомотив", "dinamo moscow": "Динамо", "dynamo moscow": "Динамо", krasnodar: "Краснодар",
  "fk krasnodar": "Краснодар", rostov: "Ростов", "fk rostov": "Ростов", "rubin kazan": "Рубин", "rubin": "Рубин",
  "akhmat grozny": "Ахмат", akhmat: "Ахмат", "krylya sovetov": "Крылья Советов", "fakel voronezh": "Факел", fakel: "Факел",
  orenburg: "Оренбург", "gazovik orenburg": "Оренбург", "pari nizhniy novgorod": "Пари НН", "nizhny novgorod": "Пари НН",
  "dinamo makhachkala": "Динамо Мх", "dynamo makhachkala": "Динамо Мх", "fk khimki": "Химки", khimki: "Химки",
  "akron togliatti": "Акрон", akron: "Акрон", "baltika": "Балтика", "baltika kaliningrad": "Балтика",
  "sochi": "Сочи", "pfc sochi": "Сочи", "torpedo moscow": "Торпедо", "ural": "Урал",
  // Other European clubs often seen in the Champions League
  benfica: "Бенфика", porto: "Порту", "sporting cp": "Спортинг", ajax: "Аякс", psv: "ПСВ", "psv eindhoven": "ПСВ",
  feyenoord: "Фейеноорд", "club brugge kv": "Брюгге", celtic: "Селтик", "red bull salzburg": "Зальцбург",
  galatasaray: "Галатасарай", fenerbahce: "Фенербахче", besiktas: "Бешикташ", "shakhtar donetsk": "Шахтёр",
  "dinamo zagreb": "Динамо Загреб", "young boys": "Янг Бойз", olympiakos: "Олимпиакос", "slavia praha": "Славия",
  "sparta praha": "Спарта", copenhagen: "Копенгаген", "fc copenhagen": "Копенгаген", "bodo/glimt": "Будё-Глимт",
  "union st. gilloise": "Юнион", qarabag: "Карабах", kairat: "Кайрат", "kairat almaty": "Кайрат", pafos: "Пафос",
};

export function ruTeamName(name: string): string {
  return RU[name.trim().toLowerCase()] ?? name;
}

/** Three-letter abbreviation for the badge fallback. */
export function shortName(name: string): string {
  const words = name.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0] + (words[2]?.[0] ?? words[1][1] ?? "")).toUpperCase();
  return name.slice(0, 3).toUpperCase();
}

/** English API names matching a Russian (or English) search query, so «Спартак» finds "Spartak Moscow". */
export function englishQueries(query: string): string[] {
  const q = query.trim().toLowerCase();
  const hits = Object.entries(RU)
    .filter(([en, ru]) => ru.toLowerCase().includes(q) || en.includes(q))
    .map(([en]) => en);
  return [...new Set(hits)].slice(0, 4);
}
