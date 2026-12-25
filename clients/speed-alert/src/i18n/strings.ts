import type { Language } from '../settings/settings';
import type { PermissionProblem } from '../tracking';

export type Strings = {
  welcomeTitle: string;
  welcomeText: string;
  next: string;
  permissionsTitle: string;
  permissionsText: string;
  location: string;
  notifications: string;
  allow: string;
  statusOff: string;
  statusOn: string;
  start: string;
  stop: string;
  speedUnit: string;
  settings: string;
  close: string;
  theme: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  language: string;
  languageAuto: string;
  feedback: string;
  feedbackPlaceholder: string;
  send: string;
  feedbackSent: string;
  feedbackFailed: string;
  version: string;
  permissionProblems: Record<PermissionProblem, string>;
  alertTitle: string;
  keepOpenHint: string;
  stoppedTitle: string;
  stoppedBody: string;
  getAlertBody: (speedKmh: number, limitKmh: number) => string;
  history: string;
  back: string;
  noTrips: string;
  limit: string;
  getMaxSpeed: (speedKmh: number) => string;
  getDuration: (minutes: number) => string;
  getOverspeedCount: (count: number) => string;
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  ru: 'Русский',
  et: 'Eesti',
  en: 'English',
};

const RUSSIAN: Strings = {
  welcomeTitle: 'Свой предел скорости',
  welcomeText: 'Скажем, когда превысишь. Работает в фоне, даже с погашенным экраном.',
  next: 'Дальше',
  permissionsTitle: 'Два разрешения',
  permissionsText: 'Геопозиция «Всегда» - чтобы видеть скорость в фоне. Уведомления - чтобы сигнал дошёл и до часов.',
  location: 'Геопозиция',
  notifications: 'Уведомления',
  allow: 'Разрешить',
  statusOff: 'Не слежу',
  statusOn: 'Слежу в фоне',
  start: 'Старт',
  stop: 'Стоп',
  speedUnit: 'КМ/Ч',
  settings: 'Настройки',
  close: 'Закрыть',
  theme: 'Тема',
  themeAuto: 'Авто',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  language: 'Язык',
  languageAuto: 'Как в системе',
  feedback: 'Обратная связь',
  feedbackPlaceholder: 'Что работает, что нет, чего не хватает?',
  send: 'Отправить',
  feedbackSent: 'Спасибо! Отправлено.',
  feedbackFailed: 'Не получилось отправить. Попробуй ещё раз.',
  version: 'Версия',
  permissionProblems: {
    notifications: 'Уведомления выключены - сигнал не придёт. Открыть Настройки',
    'foreground-location': 'Нет доступа к геопозиции. Открыть Настройки',
    'background-location': 'Выбери «Всегда» для геопозиции, иначе в фоне не работает. Открыть Настройки',
  },
  alertTitle: 'Скорость превышена',
  keepOpenHint: 'Не смахивай приложение из списка - иначе iOS остановит слежение',
  stoppedTitle: 'Speed Alert остановлен',
  stoppedBody: 'Приложение закрыли, слежение выключилось. Открой его, чтобы следить дальше.',
  getAlertBody: (speedKmh, limitKmh) => `${speedKmh} км/ч при пределе ${limitKmh}`,
  history: 'История',
  back: 'Назад',
  noTrips: 'Поездок пока нет. Нажми «Старт» и поезжай - маршрут появится здесь.',
  limit: 'ПРЕДЕЛ',
  getMaxSpeed: (speedKmh) => `макс. ${speedKmh} км/ч`,
  getDuration: (minutes) => `${minutes} мин`,
  getOverspeedCount: (count) => `Превышений: ${count}`,
};

const ESTONIAN: Strings = {
  welcomeTitle: 'Sinu kiiruspiirang',
  welcomeText: 'Anname märku, kui ületad. Töötab taustal, ka kustunud ekraaniga.',
  next: 'Edasi',
  permissionsTitle: 'Kaks luba',
  permissionsText: 'Asukoht „Alati“ - et näha kiirust taustal. Teavitused - et hoiatus jõuaks ka kellani.',
  location: 'Asukoht',
  notifications: 'Teavitused',
  allow: 'Luba',
  statusOff: 'Ei jälgi',
  statusOn: 'Jälgin taustal',
  start: 'Start',
  stop: 'Stopp',
  speedUnit: 'KM/H',
  settings: 'Seaded',
  close: 'Sulge',
  theme: 'Teema',
  themeAuto: 'Auto',
  themeLight: 'Hele',
  themeDark: 'Tume',
  language: 'Keel',
  languageAuto: 'Nagu süsteemis',
  feedback: 'Tagasiside',
  feedbackPlaceholder: 'Mis töötab, mis mitte, mis on puudu?',
  send: 'Saada',
  feedbackSent: 'Aitäh! Saadetud.',
  feedbackFailed: 'Saatmine ebaõnnestus. Proovi uuesti.',
  version: 'Versioon',
  permissionProblems: {
    notifications: 'Teavitused on välja lülitatud - hoiatus ei jõua kohale. Ava Seaded',
    'foreground-location': 'Asukohale puudub ligipääs. Ava Seaded',
    'background-location': 'Vali asukohale „Alati“, muidu taustal ei tööta. Ava Seaded',
  },
  alertTitle: 'Kiirus ületatud',
  keepOpenHint: 'Ära pühi rakendust loendist ära - muidu peatab iOS jälgimise',
  stoppedTitle: 'Speed Alert peatus',
  stoppedBody: 'Rakendus suleti ja jälgimine lülitus välja. Ava see, et jälgimist jätkata.',
  getAlertBody: (speedKmh, limitKmh) => `${speedKmh} km/h, piirang ${limitKmh}`,
  history: 'Ajalugu',
  back: 'Tagasi',
  noTrips: 'Sõite veel pole. Vajuta „Start“ ja sõida - teekond ilmub siia.',
  limit: 'PIIRANG',
  getMaxSpeed: (speedKmh) => `max ${speedKmh} km/h`,
  getDuration: (minutes) => `${minutes} min`,
  getOverspeedCount: (count) => `Ületamisi: ${count}`,
};

const ENGLISH: Strings = {
  welcomeTitle: 'Your own speed limit',
  welcomeText: "We'll tell you when you go over. Works in the background, even with the screen off.",
  next: 'Next',
  permissionsTitle: 'Two permissions',
  permissionsText: 'Location “Always” - to see your speed in the background. Notifications - so the alert reaches your watch too.',
  location: 'Location',
  notifications: 'Notifications',
  allow: 'Allow',
  statusOff: 'Not watching',
  statusOn: 'Watching in background',
  start: 'Start',
  stop: 'Stop',
  speedUnit: 'KM/H',
  settings: 'Settings',
  close: 'Close',
  theme: 'Theme',
  themeAuto: 'Auto',
  themeLight: 'Light',
  themeDark: 'Dark',
  language: 'Language',
  languageAuto: 'System',
  feedback: 'Feedback',
  feedbackPlaceholder: "What works, what doesn't, what's missing?",
  send: 'Send',
  feedbackSent: 'Thanks! Sent.',
  feedbackFailed: "Couldn't send. Please try again.",
  version: 'Version',
  permissionProblems: {
    notifications: "Notifications are off - the alert won't arrive. Open Settings",
    'foreground-location': 'No access to location. Open Settings',
    'background-location': 'Choose “Always” for location, otherwise it stops in the background. Open Settings',
  },
  alertTitle: 'Speed limit exceeded',
  keepOpenHint: "Don't swipe the app away - iOS would stop watching your speed",
  stoppedTitle: 'Speed Alert stopped',
  stoppedBody: 'The app was closed, so watching stopped. Open it to keep going.',
  getAlertBody: (speedKmh, limitKmh) => `${speedKmh} km/h, your limit is ${limitKmh}`,
  history: 'History',
  back: 'Back',
  noTrips: 'No trips yet. Tap Start and drive - your route will show up here.',
  limit: 'LIMIT',
  getMaxSpeed: (speedKmh) => `max ${speedKmh} km/h`,
  getDuration: (minutes) => `${minutes} min`,
  getOverspeedCount: (count) => `Over the limit: ${count}`,
};

export const STRINGS_BY_LANGUAGE: Record<Language, Strings> = {
  ru: RUSSIAN,
  et: ESTONIAN,
  en: ENGLISH,
};
