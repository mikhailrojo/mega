import type { Weekday } from 'react-native-ios-alarmkit';

export type Language = 'ru' | 'et' | 'en';

export type Strings = {
  alarmTime: string;
  dialHint: string;
  weekdays: Record<Weekday, string>;
  once: string;
  everyDay: string;
  chooseSound: string;
  myMornings: string;
  wakeMeAt: (time: string) => string;
  scheduling: string;
  scheduled: (time: string, trackTitle: string) => string;
  backendUnavailable: string;
  noAlarms: string;
  unknownTrack: string;
  remove: string;
  removeAlarm: string;
  removeSound: (soundTitle: string) => string;
  renameSound: (soundTitle: string) => string;
  renameSoundTitle: string;
  cancel: string;
  seconds: string;
  listen: (trackTitle: string) => string;
  pause: (trackTitle: string) => string;
  trackLabel: (trackTitle: string, seconds: number) => string;
  addOwnSound: string;
  addOwnSoundHint: string;
  addOwnSoundHintAnyLength: string;
  recordSound: string;
  fromFiles: string;
  recordTitle: string;
  recordHint: string;
  startRecording: string;
  stopRecording: string;
  saveRecording: string;
  recordAgain: string;
  listenRecording: string;
  pauseRecording: string;
  recordingName: (time: string) => string;
  microphoneDenied: string;
  loadingSound: string;
  ownSound: string;
  importing: string;
  importFailed: string;
  alarmNotSupported: string;
  alarmNotAuthorized: string;
  alarmNotScheduled: string;
  stopAlarm: string;
  settings: string;
  close: string;
  language: string;
  languageAuto: string;
  feedback: string;
  feedbackPlaceholder: string;
  feedbackEmailPlaceholder: string;
  send: string;
  feedbackSent: string;
  feedbackFailed: string;
  aboutMusic: string;
  aboutMusicBody: string;
  version: string;
  widgetEmptyTitle: string;
  widgetEmptyHint: string;
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  ru: 'Русский',
  et: 'Eesti',
  en: 'English',
};

const RU: Strings = {
  alarmTime: 'Время будильника',
  dialHint: 'Веди солнце или нажми на время',
  weekdays: { monday: 'Пн', tuesday: 'Вт', wednesday: 'Ср', thursday: 'Чт', friday: 'Пт', saturday: 'Сб', sunday: 'Вс' },
  once: 'Один раз',
  everyDay: 'Каждый день',
  chooseSound: 'Чем будить',
  myMornings: 'Мои утра',
  wakeMeAt: (time) => `Разбудить в ${time}`,
  scheduling: 'Ставлю…',
  scheduled: (time, trackTitle) => `Разбужу в ${time} под «${trackTitle}»`,
  backendUnavailable: 'Не получилось загрузить мелодии. Проверь интернет.',
  noAlarms: 'Пока ни одного утра. Поставь первое.',
  unknownTrack: 'Мелодия',
  remove: 'Удалить',
  removeAlarm: 'Удалить будильник',
  removeSound: (soundTitle) => `Удалить звук ${soundTitle}`,
  renameSound: (soundTitle) => `Переименовать звук ${soundTitle}`,
  renameSoundTitle: 'Название звука',
  cancel: 'Отмена',
  seconds: 'с',
  listen: (trackTitle) => `Послушать ${trackTitle}`,
  pause: (trackTitle) => `Пауза ${trackTitle}`,
  trackLabel: (trackTitle, seconds) => `${trackTitle}, ${seconds} секунд`,
  addOwnSound: 'Свой звук',
  addOwnSoundHint: 'До 30 секунд',
  addOwnSoundHintAnyLength: 'Файлы любой длины',
  recordSound: 'Записать',
  fromFiles: 'Из файлов',
  recordTitle: 'Свой звук',
  recordHint: 'До 30 секунд. Спой, скажи что-нибудь бодрое или запиши кота.',
  startRecording: 'Начать запись',
  stopRecording: 'Стоп',
  saveRecording: 'Сохранить',
  recordAgain: 'Заново',
  listenRecording: 'Прослушать',
  pauseRecording: 'Пауза',
  recordingName: (time) => `Запись ${time}`,
  microphoneDenied: 'Нет доступа к микрофону: Настройки → Приложения → Ärka',
  loadingSound: 'Загружаю…',
  ownSound: 'Свой',
  importing: 'Готовлю трек…',
  importFailed: 'Не получилось открыть этот файл. Попробуй другой.',
  alarmNotSupported: 'Нужен iPhone с iOS 26 или новее',
  alarmNotAuthorized: 'Разреши будильники: Настройки → Приложения → Ärka',
  alarmNotScheduled: 'Не получилось поставить будильник',
  stopAlarm: 'Выключить',
  settings: 'Настройки',
  close: 'Готово',
  language: 'Язык',
  languageAuto: 'Как в системе',
  feedback: 'Обратная связь',
  feedbackPlaceholder: 'Что понравилось, что сломалось, чего не хватает?',
  feedbackEmailPlaceholder: 'Email для ответа, если хочешь',
  send: 'Отправить',
  feedbackSent: 'Спасибо! Сообщение отправлено.',
  feedbackFailed: 'Не получилось отправить. Попробуй ещё раз.',
  aboutMusic: 'Музыка',
  aboutMusicBody:
    '«Орущая коза» - shadeslayer99, «Злодейский хохот» - timtube, «Бешеная утка» - dumnezilla, все с Freesound. Записи в общественном достоянии (CC0).',
  version: 'Версия',
  widgetEmptyTitle: 'Утро свободно',
  widgetEmptyHint: 'Поставь будильник в Ärka',
};

const ET: Strings = {
  alarmTime: 'Äratuse aeg',
  dialHint: 'Libista päikest või puuduta aega',
  weekdays: { monday: 'E', tuesday: 'T', wednesday: 'K', thursday: 'N', friday: 'R', saturday: 'L', sunday: 'P' },
  once: 'Üks kord',
  everyDay: 'Iga päev',
  chooseSound: 'Millega äratada',
  myMornings: 'Minu hommikud',
  wakeMeAt: (time) => `Ärata mind ${time}`,
  scheduling: 'Panen…',
  scheduled: (time, trackTitle) => `Äratan kell ${time}: „${trackTitle}”`,
  backendUnavailable: 'Meloodiaid ei õnnestunud laadida. Kontrolli internetti.',
  noAlarms: 'Veel pole ühtegi hommikut. Pane esimene.',
  unknownTrack: 'Meloodia',
  remove: 'Kustuta',
  removeAlarm: 'Kustuta äratus',
  removeSound: (soundTitle) => `Kustuta heli ${soundTitle}`,
  renameSound: (soundTitle) => `Nimeta heli ${soundTitle} ümber`,
  renameSoundTitle: 'Heli nimi',
  cancel: 'Loobu',
  seconds: 's',
  listen: (trackTitle) => `Kuula ${trackTitle}`,
  pause: (trackTitle) => `Paus ${trackTitle}`,
  trackLabel: (trackTitle, seconds) => `${trackTitle}, ${seconds} sekundit`,
  addOwnSound: 'Oma heli',
  addOwnSoundHint: 'Kuni 30 sekundit',
  addOwnSoundHintAnyLength: 'Igas pikkuses failid',
  recordSound: 'Salvesta',
  fromFiles: 'Failidest',
  recordTitle: 'Oma heli',
  recordHint: 'Kuni 30 sekundit. Laula, ütle midagi rõõmsat või salvesta kass.',
  startRecording: 'Alusta salvestamist',
  stopRecording: 'Stopp',
  saveRecording: 'Salvesta',
  recordAgain: 'Uuesti',
  listenRecording: 'Kuula',
  pauseRecording: 'Paus',
  recordingName: (time) => `Salvestus ${time}`,
  microphoneDenied: 'Mikrofonile pole ligipääsu: Seaded → Rakendused → Ärka',
  loadingSound: 'Laadin…',
  ownSound: 'Oma',
  importing: 'Valmistan lugu ette…',
  importFailed: 'Seda faili ei õnnestunud avada. Proovi teist.',
  alarmNotSupported: 'Vaja on iPhone’i iOS 26 või uuemaga',
  alarmNotAuthorized: 'Luba äratused: Seaded → Rakendused → Ärka',
  alarmNotScheduled: 'Äratust ei õnnestunud panna',
  stopAlarm: 'Lülita välja',
  settings: 'Seaded',
  close: 'Valmis',
  language: 'Keel',
  languageAuto: 'Nagu süsteemis',
  feedback: 'Tagasiside',
  feedbackPlaceholder: 'Mis meeldis, mis läks katki, mis on puudu?',
  feedbackEmailPlaceholder: 'E-post vastuseks, kui soovid',
  send: 'Saada',
  feedbackSent: 'Aitäh! Sõnum on saadetud.',
  feedbackFailed: 'Saatmine ebaõnnestus. Proovi uuesti.',
  aboutMusic: 'Muusika',
  aboutMusicBody:
    '„Karjuv kits” - shadeslayer99, „Kurjami naer” - timtube, „Hull part” - dumnezilla, kõik Freesoundist. Salvestised on avalik omand (CC0).',
  version: 'Versioon',
  widgetEmptyTitle: 'Hommik on vaba',
  widgetEmptyHint: 'Pane äratus Ärkas',
};

const EN: Strings = {
  alarmTime: 'Alarm time',
  dialHint: 'Slide the sun or tap the time',
  weekdays: { monday: 'Mo', tuesday: 'Tu', wednesday: 'We', thursday: 'Th', friday: 'Fr', saturday: 'Sa', sunday: 'Su' },
  once: 'Once',
  everyDay: 'Every day',
  chooseSound: 'Wake me with',
  myMornings: 'My mornings',
  wakeMeAt: (time) => `Wake me at ${time}`,
  scheduling: 'Setting…',
  scheduled: (time, trackTitle) => `I’ll wake you at ${time} with “${trackTitle}”`,
  backendUnavailable: 'Couldn’t load the sounds. Check your connection.',
  noAlarms: 'No mornings yet. Set your first one.',
  unknownTrack: 'Sound',
  remove: 'Delete',
  removeAlarm: 'Delete alarm',
  removeSound: (soundTitle) => `Delete sound ${soundTitle}`,
  renameSound: (soundTitle) => `Rename sound ${soundTitle}`,
  renameSoundTitle: 'Sound name',
  cancel: 'Cancel',
  seconds: 's',
  listen: (trackTitle) => `Play ${trackTitle}`,
  pause: (trackTitle) => `Pause ${trackTitle}`,
  trackLabel: (trackTitle, seconds) => `${trackTitle}, ${seconds} seconds`,
  addOwnSound: 'Your own sound',
  addOwnSoundHint: 'Up to 30 seconds',
  addOwnSoundHintAnyLength: 'Files of any length',
  recordSound: 'Record',
  fromFiles: 'From Files',
  recordTitle: 'Your own sound',
  recordHint: 'Up to 30 seconds. Sing, say something cheerful or record your cat.',
  startRecording: 'Start recording',
  stopRecording: 'Stop',
  saveRecording: 'Save',
  recordAgain: 'Again',
  listenRecording: 'Listen',
  pauseRecording: 'Pause',
  recordingName: (time) => `Recording ${time}`,
  microphoneDenied: 'No microphone access: Settings → Apps → Ärka',
  loadingSound: 'Loading…',
  ownSound: 'Yours',
  importing: 'Preparing the track…',
  importFailed: 'Couldn’t open this file. Try another one.',
  alarmNotSupported: 'Needs an iPhone with iOS 26 or later',
  alarmNotAuthorized: 'Allow alarms: Settings → Apps → Ärka',
  alarmNotScheduled: 'Couldn’t set the alarm',
  stopAlarm: 'Stop',
  settings: 'Settings',
  close: 'Done',
  language: 'Language',
  languageAuto: 'System',
  feedback: 'Feedback',
  feedbackPlaceholder: 'What did you like, what broke, what’s missing?',
  feedbackEmailPlaceholder: 'Email for a reply, if you like',
  send: 'Send',
  feedbackSent: 'Thanks! Your message is on its way.',
  feedbackFailed: 'Couldn’t send it. Please try again.',
  aboutMusic: 'Music',
  aboutMusicBody:
    '“Screaming goat” by shadeslayer99, “Evil laugh” by timtube and “Crazy duck” by dumnezilla, all from Freesound. The recordings are in the public domain (CC0).',
  version: 'Version',
  widgetEmptyTitle: 'Morning is free',
  widgetEmptyHint: 'Set an alarm in Ärka',
};

export const STRINGS_BY_LANGUAGE: Record<Language, Strings> = { ru: RU, et: ET, en: EN };
