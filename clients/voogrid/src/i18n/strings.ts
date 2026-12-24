export type Language = 'ru' | 'et' | 'en';

export type CountryCode = 'EE' | 'LV' | 'LT' | 'FI';

export type Strings = {
  tabToday: string;
  tabFlows: string;
  tabWidgets: string;
  spot: string;
  comparisonMore: string;
  comparisonLess: string;
  centsPerKwhDaily: string;
  neighbours: string;
  byHour: string;
  flowsTitle: string;
  now: string;
  cameIn: string;
  wentOut: string;
  own: string;
  importLabel: string;
  exportLabel: string;
  demand: string;
  imported: string;
  further: string;
  remains: string;
  socketTitle: string;
  renewable: string;
  widgetsTitle: string;
  howToAdd: string;
  loading: string;
  loadFailed: string;
  retry: string;
  sizeSmall: string;
  sizeMedium: string;
  sizeLarge: string;
  sizeLock: string;
  importShort: string;
  widgetsComingSoon: string;
  homeSteps: string[];
  lockSteps: string[];
  settings: string;
  country: string;
  chooseCountry: string;
  language: string;
  languageAuto: string;
  feedback: string;
  feedbackPlaceholder: string;
  send: string;
  feedbackSent: string;
  feedbackFailed: string;
  aboutData: string;
  dataSources: string;
  version: string;
  privacyPolicy: string;
  close: string;
  countries: Record<CountryCode, string>;
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  ru: 'Русский',
  et: 'Eesti',
  en: 'English',
};

export const STRINGS_BY_LANGUAGE: Record<Language, Strings> = {
  ru: {
    tabToday: 'Сегодня',
    tabFlows: 'Потоки',
    tabWidgets: 'Виджеты',
    spot: 'спот',
    comparisonMore: 'дороже\nФинляндии',
    comparisonLess: 'дешевле\nФинляндии',
    centsPerKwhDaily: '¢ за кВт·ч, среднее за сутки',
    neighbours: 'Соседи',
    byHour: 'По часам',
    flowsTitle: 'Потоки',
    now: 'сейчас',
    cameIn: 'Пришло',
    wentOut: 'Ушло',
    own: 'Своя',
    importLabel: 'Импорт',
    exportLabel: 'Экспорт',
    demand: 'Нужно',
    imported: 'импорт',
    further: 'дальше',
    remains: 'остается',
    socketTitle: 'Что в розетке',
    renewable: 'ВИЭ',
    widgetsTitle: 'Виджеты',
    howToAdd: 'Как добавить',
    loading: 'Загружаем данные сети…',
    loadFailed: 'Не удалось загрузить данные',
    retry: 'Повторить',
    sizeSmall: 'Малый',
    sizeMedium: 'Средний',
    sizeLarge: 'Большой',
    sizeLock: 'Блокир.',
    importShort: 'имп',
    widgetsComingSoon: 'Виджеты появятся в следующей версии',
    homeSteps: [
      'Удерживайте палец на пустом месте экрана',
      'Нажмите «Изменить» или «+» вверху',
      'Найдите Voogrid в списке',
      'Выберите размер и «Добавить»',
    ],
    lockSteps: [
      'Удерживайте палец на экране блокировки',
      'Нажмите «Настроить» и выберите его',
      'Нажмите на поле под часами',
      'Выберите виджет Voogrid',
    ],
    settings: 'Настройки',
    country: 'Страна',
    chooseCountry: 'Выберите страну',
    language: 'Язык',
    languageAuto: 'Как в системе',
    feedback: 'Обратная связь',
    feedbackPlaceholder: 'Что улучшить, что сломалось, какую страну добавить?',
    send: 'Отправить',
    feedbackSent: 'Спасибо! Мы читаем каждое сообщение.',
    feedbackFailed: 'Не отправилось, попробуйте еще раз',
    aboutData: 'Данные',
    dataSources: 'Цены на сутки вперед и потоки: Elering, Nord Pool. Обновляется каждые 5 минут.',
    version: 'Версия',
    privacyPolicy: 'Политика конфиденциальности',
    close: 'Закрыть',
    countries: { EE: 'Эстония', LV: 'Латвия', LT: 'Литва', FI: 'Финляндия' },
  },
  et: {
    tabToday: 'Täna',
    tabFlows: 'Vood',
    tabWidgets: 'Vidinad',
    spot: 'börs',
    comparisonMore: 'kallim\nkui Soomes',
    comparisonLess: 'odavam\nkui Soomes',
    centsPerKwhDaily: '¢/kWh, ööpäeva keskmine',
    neighbours: 'Naabrid',
    byHour: 'Tundide kaupa',
    flowsTitle: 'Vood',
    now: 'praegu',
    cameIn: 'Sisse',
    wentOut: 'Välja',
    own: 'Oma',
    importLabel: 'Import',
    exportLabel: 'Eksport',
    demand: 'Tarbimine',
    imported: 'import',
    further: 'edasi',
    remains: 'jääb',
    socketTitle: 'Mis on pistikus',
    renewable: 'Taastuv',
    widgetsTitle: 'Vidinad',
    howToAdd: 'Kuidas lisada',
    loading: 'Laadime võrgu andmeid…',
    loadFailed: 'Andmete laadimine ebaõnnestus',
    retry: 'Proovi uuesti',
    sizeSmall: 'Väike',
    sizeMedium: 'Keskmine',
    sizeLarge: 'Suur',
    sizeLock: 'Lukk',
    importShort: 'imp',
    widgetsComingSoon: 'Vidinad tulevad järgmises versioonis',
    homeSteps: [
      'Hoia sõrme avakuva tühjal kohal',
      'Vajuta üleval „Muuda" või „+"',
      'Leia nimekirjast Voogrid',
      'Vali suurus ja vajuta „Lisa"',
    ],
    lockSteps: [
      'Hoia sõrme lukustuskuval',
      'Vajuta „Kohanda" ja vali lukustuskuva',
      'Vajuta kella all olevale alale',
      'Vali Voogrid vidin',
    ],
    settings: 'Seaded',
    country: 'Riik',
    chooseCountry: 'Vali riik',
    language: 'Keel',
    languageAuto: 'Nagu süsteemis',
    feedback: 'Tagasiside',
    feedbackPlaceholder: 'Mida parandada, mis on katki, millist riiki lisada?',
    send: 'Saada',
    feedbackSent: 'Aitäh! Loeme iga sõnumit.',
    feedbackFailed: 'Saatmine ebaõnnestus, proovi uuesti',
    aboutData: 'Andmed',
    dataSources: 'Järgmise päeva hinnad ja vood: Elering, Nord Pool. Uueneb iga 5 minuti järel.',
    version: 'Versioon',
    privacyPolicy: 'Privaatsuspoliitika',
    close: 'Sulge',
    countries: { EE: 'Eesti', LV: 'Läti', LT: 'Leedu', FI: 'Soome' },
  },
  en: {
    tabToday: 'Today',
    tabFlows: 'Flows',
    tabWidgets: 'Widgets',
    spot: 'spot',
    comparisonMore: 'pricier\nthan Finland',
    comparisonLess: 'cheaper\nthan Finland',
    centsPerKwhDaily: '¢ per kWh, daily average',
    neighbours: 'Neighbours',
    byHour: 'By hour',
    flowsTitle: 'Flows',
    now: 'now',
    cameIn: 'In',
    wentOut: 'Out',
    own: 'Own',
    importLabel: 'Import',
    exportLabel: 'Export',
    demand: 'Demand',
    imported: 'imported',
    further: 'passed on',
    remains: 'stays',
    socketTitle: 'In your socket',
    renewable: 'Renewable',
    widgetsTitle: 'Widgets',
    howToAdd: 'How to add',
    loading: 'Loading grid data…',
    loadFailed: 'Could not load data',
    retry: 'Retry',
    sizeSmall: 'Small',
    sizeMedium: 'Medium',
    sizeLarge: 'Large',
    sizeLock: 'Lock',
    importShort: 'imp',
    widgetsComingSoon: 'Widgets are coming in the next version',
    homeSteps: [
      'Touch and hold an empty area of the Home Screen',
      'Tap Edit or + at the top',
      'Find Voogrid in the list',
      'Choose a size and tap Add Widget',
    ],
    lockSteps: [
      'Touch and hold the Lock Screen',
      'Tap Customize, then Lock Screen',
      'Tap the area below the time',
      'Choose the Voogrid widget',
    ],
    settings: 'Settings',
    country: 'Country',
    chooseCountry: 'Choose country',
    language: 'Language',
    languageAuto: 'System default',
    feedback: 'Feedback',
    feedbackPlaceholder: 'What to improve, what broke, which country to add?',
    send: 'Send',
    feedbackSent: 'Thanks! We read every message.',
    feedbackFailed: 'Could not send, please try again',
    aboutData: 'Data',
    dataSources: 'Day-ahead prices and flows: Elering, Nord Pool. Updated every 5 minutes.',
    version: 'Version',
    privacyPolicy: 'Privacy Policy',
    close: 'Close',
    countries: { EE: 'Estonia', LV: 'Latvia', LT: 'Lithuania', FI: 'Finland' },
  },
};
