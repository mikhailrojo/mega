import { LOCALES, type Locale } from './locales.ts';

type GuideMarket = 'ee' | 'fi';

export type Guide = {
  market: GuideMarket;
  slug: string;
  linkLabel: string;
  updated: string;
  updatedLabel: string;
  meta: { title: string; description: string };
  eyebrow: string;
  title: string;
  lead: string;
  calculator: { title: string; kmLabel: string; sumLabel: string; limitNote: string; ratePerKm: number; monthlyLimitEur: number | null; defaultKm: number };
  sections: { title: string; text: string; points?: string[] }[];
  example: { title: string; headers: string[]; rows: string[][] };
  faqTitle: string;
  faq: { question: string; answer: string }[];
  sourcesTitle: string;
  sources: { label: string; url: string }[];
  note: string;
};

const GUIDE_UPDATED = '2026-12-29';
const EMTA_DOCUMENTS_URL = 'https://emta.ee/ariklient/maksud-ja-tasumine/tulumaks-ja-sotsiaalmaks/erisoodustused/huvitise-maksmiseks-vajalikud-alusdokumendid';
const EMTA_LIMITS_URL = 'https://emta.ee/ariklient/maksud-ja-tasumine/tulumaks-ja-sotsiaalmaks/erisoodustused/maksuvaba-huvitise-piirmaarad';
const VERO_DECISION_URL =
  'https://www.vero.fi/syventavat-vero-ohjeet/paatokset/47405/verohallinnon-paatos-verovapaista-matkakustannusten-korvauksista-vuonna-2027/';
const VERO_ALLOWANCE_URL = 'https://www.vero.fi/henkiloasiakkaat/vahennykset/kilometrikorvaus-ja-paivaraha/';

export const EN_GUIDE: Guide = {
  market: 'ee',
  slug: 'mileage-log',
  linkLabel: 'Mileage log guide',
  updated: GUIDE_UPDATED,
  updatedLabel: 'Updated',
  meta: {
    title: 'Mileage log and car compensation in Estonia 2027 | Oma Auto',
    description: 'What a mileage log (sõidupäevik) must contain in Estonia and how much is tax-free: 0.50 €/km, up to 550 € a month. With a calculator.',
  },
  eyebrow: 'Guide',
  title: 'Mileage log (sõidupäevik) and personal car compensation in Estonia',
  lead: 'If you drive your own car for work, a company in Estonia can pay you up to 0.50 € per kilometre and up to 550 € a month tax-free. There is one condition: the trips must be recorded in a mileage log, a sõidupäevik.',
  calculator: {
    title: 'Compensation calculator',
    kmLabel: 'Work trips per month, km',
    sumLabel: 'Tax-free compensation per month',
    limitNote: 'The monthly limit of 550 € is reached at 1100 kilometres.',
    ratePerKm: 0.5,
    monthlyLimitEur: 550,
    defaultKm: 600,
  },
  sections: [
    {
      title: 'What the log must contain',
      text: 'According to EMTA, the Estonian Tax and Customs Board, the compensation is tax-free only if work trips are recorded. The log needs:',
      points: ['details of the person using the car', 'the registration number of the car', 'odometer readings at the start and end of every work trip', 'the date of the trip'],
    },
    {
      title: 'Should you write down the purpose',
      text: 'We recommend it. The purpose and destination, for example a client name, help to show later that the trip was for work.',
    },
    {
      title: 'What the employer has to do',
      text: 'Paying compensation needs a written decision by the employer with the name of the recipient, the amount and the date or period of the trips. The car must not be owned or held by the employer.',
    },
    {
      title: 'What happens without a log',
      text: 'Compensation paid without records is taxed as salary.',
    },
  ],
  example: {
    title: 'Example of a log',
    headers: ['Date', 'Route', 'Purpose', 'Odometer', 'km'],
    rows: [
      ['4 Dec', 'Tallinn → Tartu', 'Client', '45 024 - 45 210', '186'],
      ['7 Dec', 'Kesklinn → Ülemiste', 'Warehouse', '45 210 - 45 219', '9'],
      ['11 Dec', 'Tallinn → Maardu', 'Meeting', '45 223 - 45 246', '23'],
    ],
  },
  faqTitle: 'Common questions',
  faq: [
    { question: 'How much can be paid tax-free for a personal car?', answer: 'Up to 0.50 € per kilometre and no more than 550 € per calendar month from one employer.' },
    { question: 'How many kilometres make 550 €?', answer: 'At 0.50 € per kilometre the monthly limit is reached at 1100 kilometres.' },
    { question: 'Can the log be kept on a phone?', answer: 'What matters is that the log has all the required details. Oma Auto turns them into a monthly or yearly report in PDF and Excel, in Estonian.' },
  ],
  sourcesTitle: 'Sources',
  sources: [
    { label: 'EMTA: documents needed to pay compensation (in Estonian)', url: EMTA_DOCUMENTS_URL },
    { label: 'EMTA: tax-free compensation limits (in Estonian)', url: EMTA_LIMITS_URL },
  ],
  note: 'This guide is not tax advice. Ask your accountant how the rules apply to you.',
};

export const GUIDES: Partial<Record<Locale, Guide>> = {
  en: EN_GUIDE,
  et: {
    market: 'ee',
    slug: 'soidupaevik',
    linkLabel: 'Sõidupäevik ja hüvitis',
    updated: GUIDE_UPDATED,
    updatedLabel: 'Uuendatud',
    meta: {
      title: 'Sõidupäevik ja isikliku auto hüvitis 2027 | Oma Auto',
      description: 'Mida peab sõidupäevikus olema, kui palju saab isikliku auto eest maksuvabalt maksta (0,50 €/km, kuni 550 € kuus) ja kalkulaator.',
    },
    eyebrow: 'Juhend',
    title: 'Sõidupäevik ja isikliku auto hüvitis',
    lead: 'Kui sõidad tööasjus oma autoga, saab ettevõte maksta selle eest hüvitist maksuvabalt kuni 0,50 € kilomeetri eest ja kuni 550 € kuus. Tingimus on üks: sõitude kohta peab olema sõidupäevik.',
    calculator: {
      title: 'Hüvitise kalkulaator',
      kmLabel: 'Töösõite kuus, km',
      sumLabel: 'Maksuvaba hüvitis kuus',
      limitNote: 'Kuu piirmäär 550 € on täis alates 1100 kilomeetrist.',
      ratePerKm: 0.5,
      monthlyLimitEur: 550,
      defaultKm: 600,
    },
    sections: [
      {
        title: 'Mida peab sõidupäevikus olema',
        text: 'EMTA järgi on hüvitis maksuvaba ainult siis, kui töösõitude üle peetakse arvestust. Päevikus peavad olema:',
        points: ['auto kasutaja andmed', 'auto registreerimismärk', 'odomeetri alg- ja lõppnäit iga töösõidu kohta', 'sõidu kuupäev'],
      },
      {
        title: 'Kas sõidu eesmärk tuleb kirja panna',
        text: 'Soovitame küll. Eesmärk ja sihtkoht, näiteks kliendi nimi, aitavad hiljem näidata, et sõit oli tööasjus.',
      },
      {
        title: 'Mida peab tegema tööandja',
        text: 'Hüvitise maksmiseks on vaja tööandja kirjalikku otsust, milles on saaja nimi, summa ning sõidu kuupäev või periood. Auto ei tohi olla tööandja omandis ega valduses.',
      },
      {
        title: 'Mis juhtub ilma sõidupäevikuta',
        text: 'Kui hüvitist makstakse ilma arvestust pidamata, on see maksustatav palgana.',
      },
    ],
    example: {
      title: 'Sõidupäeviku näidis',
      headers: ['Kuupäev', 'Marsruut', 'Eesmärk', 'Odomeeter', 'km'],
      rows: [
        ['04.12', 'Tallinn → Tartu', 'Klient', '45 024 - 45 210', '186'],
        ['07.12', 'Kesklinn → Ülemiste', 'Ladu', '45 210 - 45 219', '9'],
        ['11.12', 'Tallinn → Maardu', 'Kohtumine', '45 223 - 45 246', '23'],
      ],
    },
    faqTitle: 'Korduvad küsimused',
    faq: [
      { question: 'Kui palju saab isikliku auto eest maksuvabalt maksta?', answer: 'Kuni 0,50 € kilomeetri eest ja kõige rohkem 550 € kalendrikuus ühe tööandja kohta.' },
      { question: 'Mitme kilomeetriga saab 550 € täis?', answer: 'Määraga 0,50 €/km on kuu piirmäär täis 1100 kilomeetriga.' },
      { question: 'Kas sõidupäevikut võib pidada telefonis?', answer: 'Oluline on, et päevikus oleksid kõik nõutud andmed. Oma Auto koostab neist kuu- või aastaaruande PDF-ina ja Excelis.' },
    ],
    sourcesTitle: 'Allikad',
    sources: [
      { label: 'EMTA: hüvitise maksmiseks vajalikud alusdokumendid', url: EMTA_DOCUMENTS_URL },
      { label: 'EMTA: maksuvaba hüvitise piirmäärad', url: EMTA_LIMITS_URL },
    ],
    note: 'See juhend ei ole maksunõu. Küsi raamatupidajalt, kuidas reeglid sind puudutavad.',
  },
  ru: {
    market: 'ee',
    slug: 'soidupaevik',
    linkLabel: 'Журнал и компенсация',
    updated: GUIDE_UPDATED,
    updatedLabel: 'Обновлено',
    meta: {
      title: 'Sõidupäevik: компенсация за личное авто 2027 | Oma Auto',
      description: 'Что должно быть в журнале поездок в Эстонии, сколько можно получать за личную машину без налога (0,50 €/км, до 550 € в месяц) и калькулятор.',
    },
    eyebrow: 'Инструкция',
    title: 'Журнал поездок (sõidupäevik) и компенсация за личное авто',
    lead: 'Если ездишь по работе на своей машине, фирма в Эстонии может платить за это без налога до 0,50 € за километр и до 550 € в месяц. Условие одно: на поездки должен быть журнал - sõidupäevik.',
    calculator: {
      title: 'Калькулятор компенсации',
      kmLabel: 'Рабочих поездок в месяц, км',
      sumLabel: 'Компенсация без налога в месяц',
      limitNote: 'Месячный лимит 550 € достигается на 1100 километрах.',
      ratePerKm: 0.5,
      monthlyLimitEur: 550,
      defaultKm: 600,
    },
    sections: [
      {
        title: 'Что должно быть в журнале',
        text: 'По правилам EMTA компенсация не облагается налогом, только если рабочие поездки учитываются. В журнале нужны:',
        points: ['данные того, кто пользуется машиной', 'номер машины', 'показания одометра в начале и в конце каждой рабочей поездки', 'дата поездки'],
      },
      {
        title: 'Нужно ли писать цель поездки',
        text: 'Советуем писать. Цель и место, например имя клиента, помогут потом показать, что поездка была рабочей.',
      },
      {
        title: 'Что нужно от работодателя',
        text: 'Для выплаты нужно письменное решение работодателя: кому, сколько и за какую дату или период. Машина не должна принадлежать работодателю или быть в его владении.',
      },
      {
        title: 'Что будет без журнала',
        text: 'Если компенсацию платят без учёта поездок, она облагается налогом как зарплата.',
      },
    ],
    example: {
      title: 'Пример журнала',
      headers: ['Дата', 'Маршрут', 'Цель', 'Одометр', 'км'],
      rows: [
        ['04.12', 'Таллинн → Тарту', 'Клиент', '45 024 - 45 210', '186'],
        ['07.12', 'Кесклинн → Юлемисте', 'Склад', '45 210 - 45 219', '9'],
        ['11.12', 'Таллинн → Маарду', 'Встреча', '45 223 - 45 246', '23'],
      ],
    },
    faqTitle: 'Частые вопросы',
    faq: [
      { question: 'Сколько можно получать за личную машину без налога?', answer: 'До 0,50 € за километр и не больше 550 € за календарный месяц от одного работодателя.' },
      { question: 'Сколько километров нужно, чтобы получить 550 €?', answer: 'При ставке 0,50 €/км лимит достигается на 1100 километрах в месяц.' },
      { question: 'Можно ли вести журнал в телефоне?', answer: 'Главное, чтобы в журнале были все нужные данные. Oma Auto собирает из них отчёт за месяц или год в PDF и Excel, на эстонском языке.' },
    ],
    sourcesTitle: 'Источники',
    sources: [
      { label: 'EMTA: документы для выплаты компенсации (на эстонском)', url: EMTA_DOCUMENTS_URL },
      { label: 'EMTA: лимиты компенсации без налога (на эстонском)', url: EMTA_LIMITS_URL },
    ],
    note: 'Это не налоговая консультация. Уточни у бухгалтера, как правила применяются к тебе.',
  },
  fi: {
    market: 'fi',
    slug: 'ajopaivakirja',
    linkLabel: 'Ajopäiväkirja ja korvaus',
    updated: GUIDE_UPDATED,
    updatedLabel: 'Päivitetty',
    meta: {
      title: 'Ajopäiväkirja ja kilometrikorvaus 2027 | Oma Auto',
      description: 'Kilometrikorvaus 2027 on 0,58 €/km. Laske korvaus laskurilla ja katso, mitä ajopäiväkirjaan kannattaa merkitä.',
    },
    eyebrow: 'Opas',
    title: 'Ajopäiväkirja ja kilometrikorvaus 2027',
    lead: 'Kun ajat työasioissa omalla autollasi, työnantaja voi maksaa verovapaata kilometrikorvausta enintään 0,58 € kilometriltä vuonna 2027. Kuukausirajaa ei ole, mutta ajoista tarvitaan luotettava selvitys, esimerkiksi ajopäiväkirja.',
    calculator: {
      title: 'Kilometrikorvauslaskuri 2027',
      kmLabel: 'Työajoja kuukaudessa, km',
      sumLabel: 'Verovapaa korvaus kuukaudessa',
      limitNote: 'Laskurissa on vuoden 2027 korvaus 0,58 €/km. Kuukausirajaa ei ole.',
      ratePerKm: 0.58,
      monthlyLimitEur: null,
      defaultKm: 600,
    },
    sections: [
      {
        title: 'Kilometrikorvaus 2025-2027',
        text: 'Verohallinto vahvistaa enimmäismäärän joka vuodelle. Korvaus määräytyy ajopäivän mukaan:',
        points: ['2025: 0,59 €/km', '2026: 0,55 €/km', '2027: 0,58 €/km'],
      },
      {
        title: 'Mitä ajopäiväkirjaan kannattaa merkitä',
        text: 'Merkitse ajot heti, älä jälkikäteen arvioiden:',
        points: ['päivämäärä sekä ajon alkamis- ja päättymisaika', 'lähtöpaikka, määränpää ja reitti', 'ajon tarkoitus', 'matkamittarin lukema alussa ja lopussa', 'ajetut kilometrit'],
      },
      {
        title: 'Kuka voi saada verovapaan korvauksen',
        text: 'Verovapaan kilometrikorvauksen maksaa työnantaja työntekijälle työmatkasta omalla autolla. Toiminimiyrittäjä ei voi maksaa korvausta itselleen, mutta voi tehdä vähennyksen verotuksessa.',
      },
    ],
    example: {
      title: 'Ajopäiväkirjan esimerkki',
      headers: ['Päivä', 'Reitti', 'Tarkoitus', 'Mittarilukema', 'km'],
      rows: [
        ['4.1.', 'Helsinki → Tampere', 'Asiakas', '45 024 - 45 202', '178'],
        ['7.1.', 'Kamppi → Vantaa', 'Varasto', '45 202 - 45 221', '19'],
        ['11.1.', 'Helsinki → Espoo', 'Tapaaminen', '45 221 - 45 240', '19'],
      ],
    },
    faqTitle: 'Usein kysyttyä',
    faq: [
      { question: 'Paljonko kilometrikorvaus on vuonna 2027?', answer: 'Omalla autolla enintään 0,58 € kilometriltä. Vuonna 2026 korvaus on 0,55 € kilometriltä.' },
      { question: 'Onko kilometrikorvauksella kuukausiraja?', answer: 'Ei ole. Korvaus lasketaan työajojen kilometreistä.' },
      { question: 'Voiko ajopäiväkirjaa pitää puhelimessa?', answer: 'Tärkeintä on, että tiedot ovat luotettavat. Oma Auto kokoaa ajoista kuukausi- ja vuosiraportin PDF:nä ja Excelissä.' },
    ],
    sourcesTitle: 'Lähteet',
    sources: [
      { label: 'Verohallinnon päätös verovapaista matkakustannusten korvauksista 2027', url: VERO_DECISION_URL },
      { label: 'Vero: kilometrikorvaus ja päiväraha', url: VERO_ALLOWANCE_URL },
    ],
    note: 'Opas ei ole veroneuvontaa. Kysy kirjanpitäjältäsi, miten säännöt koskevat sinua.',
  },
  sv: {
    market: 'fi',
    slug: 'korjournal',
    linkLabel: 'Körjournal och ersättning',
    updated: GUIDE_UPDATED,
    updatedLabel: 'Uppdaterad',
    meta: {
      title: 'Körjournal och kilometerersättning 2027 | Oma Auto',
      description: 'Kilometerersättningen i Finland är 0,58 €/km år 2027. Räkna ut ersättningen och se vad körjournalen bör innehålla.',
    },
    eyebrow: 'Guide',
    title: 'Körjournal och kilometerersättning i Finland 2027',
    lead: 'När du kör egen bil i jobbet kan arbetsgivaren betala skattefri kilometerersättning på högst 0,58 € per kilometer år 2027. Det finns ingen månadsgräns, men resorna måste kunna visas på ett tillförlitligt sätt, till exempel med en körjournal.',
    calculator: {
      title: 'Räkna ut kilometerersättningen 2027',
      kmLabel: 'Tjänsteresor per månad, km',
      sumLabel: 'Skattefri ersättning per månad',
      limitNote: 'Beräknas med ersättningen för 2027, 0,58 €/km. Det finns ingen månadsgräns.',
      ratePerKm: 0.58,
      monthlyLimitEur: null,
      defaultKm: 600,
    },
    sections: [
      {
        title: 'Kilometerersättning 2025-2027',
        text: 'Skatteförvaltningen fastställer maxbeloppet för varje år. Ersättningen beror på vilken dag du körde:',
        points: ['2025: 0,59 €/km', '2026: 0,55 €/km', '2027: 0,58 €/km'],
      },
      {
        title: 'Vad körjournalen bör innehålla',
        text: 'Anteckna resorna direkt, uppskatta dem inte i efterhand:',
        points: ['datum samt resans start- och sluttid', 'startplats, mål och rutt', 'resans syfte', 'mätarställning vid start och slut', 'körda kilometer'],
      },
      {
        title: 'Vem kan få skattefri ersättning',
        text: 'Arbetsgivaren betalar skattefri kilometerersättning till en anställd för tjänsteresor med egen bil. En företagare med firma kan inte betala ersättning till sig själv men kan göra ett avdrag i beskattningen.',
      },
    ],
    example: {
      title: 'Exempel på körjournal',
      headers: ['Datum', 'Rutt', 'Syfte', 'Mätarställning', 'km'],
      rows: [
        ['4.1', 'Helsingfors → Tammerfors', 'Kund', '45 024 - 45 202', '178'],
        ['7.1', 'Kampen → Vanda', 'Lager', '45 202 - 45 221', '19'],
        ['11.1', 'Helsingfors → Esbo', 'Möte', '45 221 - 45 240', '19'],
      ],
    },
    faqTitle: 'Vanliga frågor',
    faq: [
      { question: 'Hur stor är kilometerersättningen 2027?', answer: 'Högst 0,58 € per kilometer med egen bil. År 2026 är den 0,55 € per kilometer.' },
      { question: 'Finns det en månadsgräns?', answer: 'Nej. Ersättningen räknas på tjänsteresornas kilometer.' },
      { question: 'Kan man föra körjournal i telefonen?', answer: 'Det viktigaste är att uppgifterna är tillförlitliga. Oma Auto samlar resorna i en månads- eller årsrapport i PDF och Excel, på finska.' },
    ],
    sourcesTitle: 'Källor',
    sources: [
      { label: 'Skatteförvaltningens beslut om skattefria resekostnadsersättningar 2027 (på finska)', url: VERO_DECISION_URL },
      { label: 'Vero: kilometerersättning och dagtraktamente (på finska)', url: VERO_ALLOWANCE_URL },
    ],
    note: 'Guiden är inte skatterådgivning. Fråga din bokförare hur reglerna gäller dig.',
  },
};

export const getGuidePath = (locale: Locale): string | null => {
  const guide = GUIDES[locale];
  return guide === undefined ? null : `/${guide.slug}`;
};

export const getGuidePaths = (market: GuideMarket): Partial<Record<Locale, string>> =>
  Object.fromEntries(LOCALES.flatMap((locale) => (GUIDES[locale]?.market === market ? [[locale, getGuidePath(locale)]] : [])));
