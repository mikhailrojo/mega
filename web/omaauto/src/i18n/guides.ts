import type { Locale } from './locales.ts';

export type Guide = {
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

export const GUIDES: Partial<Record<Locale, Guide>> = {
  et: {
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
};

export const getGuidePath = (locale: Locale): string | null => {
  const guide = GUIDES[locale];
  return guide === undefined ? null : `/${guide.slug}`;
};

export const getGuideLocales = (slug: string, locales: Locale[]): Locale[] => locales.filter((locale) => GUIDES[locale]?.slug === slug);
