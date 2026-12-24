export type UiLanguage = 'ru' | 'en' | 'ar';

export type Translations = {
  tabSearch: string;
  tabFavorites: string;
  tabSettings: string;
  searchPlaceholder: string;
  searchHint: string;
  recent: string;
  clearHistory: string;
  noResults: string;
  favoritesTitle: string;
  favoritesEmpty: string;
  settingsTitle: string;
  interfaceLanguage: string;
  interfaceLanguageHint: string;
  translationLanguage: string;
  translationLanguageHint: string;
  setupTitle: string;
  setupHint: string;
  setupDownloading: string;
  setupFailed: string;
  retry: string;
  feedbackTitle: string;
  feedbackHint: string;
  feedbackMessagePlaceholder: string;
  feedbackContactPlaceholder: string;
  feedbackSend: string;
  feedbackSuccess: string;
  feedbackError: string;
  megabytes: string;
  aboutTitle: string;
  aboutText: string;
  sourcesTitle: string;
  version: string;
  notTranslated: string;
  wordNotFound: string;
  play: string;
  addFavorite: string;
  removeFavorite: string;
  back: string;
  forms: string;
  allForms: string;
  rareForms: string;
  examples: string;
  idioms: string;
  compounds: string;
  synonyms: string;
  antonyms: string;
  partsOfSpeech: Record<string, string>;
  formLabels: Record<string, string>;
  msdTokens: Record<string, string>;
};

export const LANGUAGE_NAMES: Record<UiLanguage, string> = {
  ru: 'Русский',
  en: 'English',
  ar: 'العربية',
};

const ru: Translations = {
  tabSearch: 'Поиск',
  tabFavorites: 'Избранное',
  tabSettings: 'Настройки',
  searchPlaceholder: 'Слово на шведском или русском',
  searchHint: 'Можно вводить любую форму: gick найдёт går',
  recent: 'Недавние',
  clearHistory: 'Очистить',
  noResults: 'Ничего не нашлось',
  favoritesTitle: 'Избранное',
  favoritesEmpty: 'Нажмите на сердечко в статье, и слово появится здесь',
  settingsTitle: 'Настройки',
  interfaceLanguage: 'Язык интерфейса',
  interfaceLanguageHint: 'Язык меню и подсказок',
  translationLanguage: 'Язык перевода',
  translationLanguageHint: 'На этот язык переводятся слова и примеры',
  setupTitle: 'Выберите язык перевода',
  setupHint:
    'Словарь скачается один раз и дальше работает без интернета. Язык можно сменить в настройках',
  setupDownloading: 'Скачиваем словарь',
  setupFailed: 'Не получилось скачать словарь. Проверьте интернет',
  retry: 'Повторить',
  feedbackTitle: 'Обратная связь',
  feedbackHint:
    'Не хватает слова, ошибка в переводе или есть идея - напишите нам',
  feedbackMessagePlaceholder: 'Ваше сообщение',
  feedbackContactPlaceholder: 'Email или Telegram, если хотите ответ',
  feedbackSend: 'Отправить',
  feedbackSuccess: 'Спасибо! Сообщение отправлено',
  feedbackError: 'Не получилось отправить. Проверьте интернет',
  megabytes: 'МБ',
  aboutTitle: 'О словаре',
  aboutText:
    'Шведский словарь для изучающих язык. Работает без интернета. Переводы, примеры и идиомы из словаря Lexin, все формы слов из SALDO.',
  sourcesTitle: 'Источники',
  version: 'Версия',
  notTranslated:
    'Для этого слова пока нет перевода на русский. Показано шведское толкование.',
  wordNotFound: 'Слово не найдено',
  play: 'Послушать',
  addFavorite: 'Добавить в избранное',
  removeFavorite: 'Убрать из избранного',
  back: 'Назад',
  forms: 'Формы',
  allForms: 'Все формы',
  rareForms: 'Родительный падеж и устаревшие формы',
  examples: 'Примеры',
  idioms: 'Выражения',
  compounds: 'Составные слова',
  synonyms: 'Синонимы',
  antonyms: 'Антонимы',
  partsOfSpeech: {
    'subst.': 'сущ.',
    verb: 'глагол',
    'adj.': 'прил.',
    'adv.': 'нареч.',
    'pron.': 'местоим.',
    'prep.': 'предлог',
    'konj.': 'союз',
    'interj.': 'междом.',
    'räkn.': 'числит.',
    'förk.': 'сокращ.',
    namn: 'имя',
    förled: 'приставка',
  },
  formLabels: {
    'best.f.sing.': 'опр. ед.',
    'obest.f.pl.': 'неопр. мн.',
    'best.f.pl.': 'опр. мн.',
    infinitiv: 'инфинитив',
    imperfekt: 'прошедшее',
    supinum: 'супин',
    'perf.part.': 'причастие',
    imperativ: 'повелит.',
    tform: 'ett-форма',
    aform: 'мн. / опр.',
    komparativ: 'сравн.',
    superlativ: 'превосх.',
    maskulinum: 'муж.',
  },
  msdTokens: {
    sg: 'ед.',
    pl: 'мн.',
    indef: 'неопр.',
    def: 'опр.',
    gen: 'род. п.',
    pres: 'наст.',
    pret: 'прош.',
    konj: 'конъюнктив',
    's-form': 'пассив',
    imper: 'повелит.',
    inf: 'инфинитив',
    sup: 'супин',
    pres_part: 'прич. наст.',
    pret_part: 'прич. прош.',
    u: 'en-род',
    n: 'ett-род',
    masc: 'муж.',
    komp: 'сравн.',
    super: 'превосх.',
    invar: 'неизм.',
  },
};

const en: Translations = {
  tabSearch: 'Search',
  tabFavorites: 'Favorites',
  tabSettings: 'Settings',
  searchPlaceholder: 'Swedish or English word',
  searchHint: 'Any form works: gick finds går',
  recent: 'Recent',
  clearHistory: 'Clear',
  noResults: 'Nothing found',
  favoritesTitle: 'Favorites',
  favoritesEmpty: 'Tap the heart on a word to save it here',
  settingsTitle: 'Settings',
  interfaceLanguage: 'Interface language',
  interfaceLanguageHint: 'Language of menus and hints',
  translationLanguage: 'Translation language',
  translationLanguageHint:
    'Words and examples are translated into this language',
  setupTitle: 'Choose your translation language',
  setupHint:
    'The dictionary downloads once and then works offline. You can change the language in Settings',
  setupDownloading: 'Downloading the dictionary',
  setupFailed:
    "Couldn't download the dictionary. Check your internet connection",
  retry: 'Try again',
  feedbackTitle: 'Feedback',
  feedbackHint: 'A missing word, a wrong translation or an idea - write to us',
  feedbackMessagePlaceholder: 'Your message',
  feedbackContactPlaceholder: 'Email or Telegram if you want a reply',
  feedbackSend: 'Send',
  feedbackSuccess: 'Thank you! Your message was sent',
  feedbackError: "Couldn't send. Check your internet connection",
  megabytes: 'MB',
  aboutTitle: 'About',
  aboutText:
    'A Swedish dictionary for learners. Works offline. Translations, examples and idioms come from Lexin, all word forms from SALDO.',
  sourcesTitle: 'Sources',
  version: 'Version',
  notTranslated:
    'No English translation for this word yet. Showing the Swedish definition.',
  wordNotFound: 'Word not found',
  play: 'Listen',
  addFavorite: 'Add to favorites',
  removeFavorite: 'Remove from favorites',
  back: 'Back',
  forms: 'Forms',
  allForms: 'All forms',
  rareForms: 'Genitive and archaic forms',
  examples: 'Examples',
  idioms: 'Expressions',
  compounds: 'Compounds',
  synonyms: 'Synonyms',
  antonyms: 'Antonyms',
  partsOfSpeech: {
    'subst.': 'noun',
    verb: 'verb',
    'adj.': 'adj.',
    'adv.': 'adv.',
    'pron.': 'pron.',
    'prep.': 'prep.',
    'konj.': 'conj.',
    'interj.': 'interj.',
    'räkn.': 'num.',
    'förk.': 'abbr.',
    namn: 'name',
    förled: 'prefix',
  },
  formLabels: {
    'best.f.sing.': 'def. sg.',
    'obest.f.pl.': 'indef. pl.',
    'best.f.pl.': 'def. pl.',
    infinitiv: 'infinitive',
    imperfekt: 'past',
    supinum: 'supine',
    'perf.part.': 'participle',
    imperativ: 'imperative',
    tform: 'ett form',
    aform: 'pl. / def.',
    komparativ: 'compar.',
    superlativ: 'superl.',
    maskulinum: 'masc.',
  },
  msdTokens: {
    sg: 'sg.',
    pl: 'pl.',
    indef: 'indef.',
    def: 'def.',
    gen: 'gen.',
    pres: 'present',
    pret: 'past',
    konj: 'subjunctive',
    's-form': 'passive',
    imper: 'imperative',
    inf: 'infinitive',
    sup: 'supine',
    pres_part: 'pres. part.',
    pret_part: 'past part.',
    u: 'en word',
    n: 'ett word',
    masc: 'masc.',
    komp: 'compar.',
    super: 'superl.',
    invar: 'invariable',
  },
};

const ar: Translations = {
  tabSearch: 'بحث',
  tabFavorites: 'المفضلة',
  tabSettings: 'الإعدادات',
  searchPlaceholder: 'كلمة بالسويدية أو العربية',
  searchHint: 'يمكنك كتابة أي صيغة: gick تجد går',
  recent: 'الأخيرة',
  clearHistory: 'مسح',
  noResults: 'لم يتم العثور على نتائج',
  favoritesTitle: 'المفضلة',
  favoritesEmpty: 'اضغط على القلب في صفحة الكلمة لحفظها هنا',
  settingsTitle: 'الإعدادات',
  interfaceLanguage: 'لغة الواجهة',
  interfaceLanguageHint: 'لغة القوائم والتلميحات',
  translationLanguage: 'لغة الترجمة',
  translationLanguageHint: 'تُترجم الكلمات والأمثلة إلى هذه اللغة',
  setupTitle: 'اختر لغة الترجمة',
  setupHint:
    'يُحمَّل القاموس مرة واحدة ثم يعمل دون إنترنت. يمكنك تغيير اللغة من الإعدادات',
  setupDownloading: 'جارٍ تحميل القاموس',
  setupFailed: 'تعذّر تحميل القاموس. تحقّق من الاتصال بالإنترنت',
  retry: 'إعادة المحاولة',
  feedbackTitle: 'ملاحظاتك',
  feedbackHint: 'كلمة ناقصة أو ترجمة خاطئة أو فكرة - اكتب لنا',
  feedbackMessagePlaceholder: 'رسالتك',
  feedbackContactPlaceholder: 'البريد الإلكتروني أو تيليجرام إذا أردت ردًا',
  feedbackSend: 'إرسال',
  feedbackSuccess: 'شكرًا! تم إرسال رسالتك',
  feedbackError: 'تعذّر الإرسال. تحقّق من الاتصال بالإنترنت',
  megabytes: 'م.ب',
  aboutTitle: 'عن القاموس',
  aboutText:
    'قاموس سويدي لمتعلمي اللغة. يعمل بدون إنترنت. الترجمات والأمثلة والتعابير من قاموس Lexin، وجميع صيغ الكلمات من SALDO.',
  sourcesTitle: 'المصادر',
  version: 'الإصدار',
  notTranslated: 'لا توجد ترجمة عربية لهذه الكلمة بعد. يظهر الشرح السويدي.',
  wordNotFound: 'الكلمة غير موجودة',
  play: 'استمع',
  addFavorite: 'أضف إلى المفضلة',
  removeFavorite: 'احذف من المفضلة',
  back: 'رجوع',
  forms: 'الصيغ',
  allForms: 'جميع الصيغ',
  rareForms: 'صيغ الملكية والصيغ القديمة',
  examples: 'أمثلة',
  idioms: 'تعابير',
  compounds: 'كلمات مركبة',
  synonyms: 'مرادفات',
  antonyms: 'أضداد',
  partsOfSpeech: {
    'subst.': 'اسم',
    verb: 'فعل',
    'adj.': 'صفة',
    'adv.': 'ظرف',
    'pron.': 'ضمير',
    'prep.': 'حرف جر',
    'konj.': 'حرف عطف',
    'interj.': 'تعجب',
    'räkn.': 'عدد',
    'förk.': 'اختصار',
    namn: 'اسم علم',
    förled: 'بادئة',
  },
  formLabels: {
    'best.f.sing.': 'معرفة مفرد',
    'obest.f.pl.': 'نكرة جمع',
    'best.f.pl.': 'معرفة جمع',
    infinitiv: 'المصدر',
    imperfekt: 'الماضي',
    supinum: 'التام',
    'perf.part.': 'اسم المفعول',
    imperativ: 'الأمر',
    tform: 'صيغة ett',
    aform: 'جمع / معرفة',
    komparativ: 'تفضيل',
    superlativ: 'أفعل التفضيل',
    maskulinum: 'مذكر',
  },
  msdTokens: {
    sg: 'مفرد',
    pl: 'جمع',
    indef: 'نكرة',
    def: 'معرفة',
    gen: 'ملكية',
    pres: 'مضارع',
    pret: 'ماض',
    konj: 'شرطي',
    's-form': 'مبني للمجهول',
    imper: 'أمر',
    inf: 'مصدر',
    sup: 'تام',
    pres_part: 'اسم فاعل',
    pret_part: 'اسم مفعول',
    u: 'en',
    n: 'ett',
    masc: 'مذكر',
    komp: 'تفضيل',
    super: 'أفعل التفضيل',
    invar: 'ثابت',
  },
};

export const TRANSLATIONS: Record<UiLanguage, Translations> = { ru, en, ar };
