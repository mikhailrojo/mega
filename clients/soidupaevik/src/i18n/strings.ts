
import { PLATE_EXAMPLES, type Country } from '../country/country';
import { FI_STRINGS } from './strings-fi';
import { getCapitalized } from '../format';
import { getCommaPrice, getDotPrice } from '../subscription/prices';

export type Language = 'ru' | 'et' | 'fi' | 'en';

export type LanguageSetting = Language | 'auto';

export const LANGUAGES: Language[] = ['et', 'fi', 'ru', 'en'];

export const LANGUAGE_NAMES: Record<LanguageSetting, string> = { auto: 'Auto', ru: 'Русский', et: 'Eesti', fi: 'Suomi', en: 'English' };

export type DiagnosticsLabels = {
  location: string;
  updates: string;
  locationMode: string;
  modeIdle: string;
  modeTrip: string;
  modeOff: string;
  lastPoint: string;
  pointsToday: string;
  autoTrip: string;
  manualTrip: string;
  carNow: string;
  carLog: string;
  notifications: string;
  pushToken: string;
  shortcut: string;
  log: string;
  yes: string;
  no: string;
  none: string;
};

export type AutostartTrigger = 'carplay' | 'bluetooth' | 'focus';

export const AUTOSTART_TRIGGERS: AutostartTrigger[] = ['carplay', 'bluetooth', 'focus'];

export type AutostartLabels = Record<'automation' | 'runImmediately' | 'connected' | 'focusName' | 'turnsOn' | 'yourCar' | 'search' | 'actionName', string>;

export type BatteryVendor = 'xiaomi' | 'huawei' | 'samsung' | 'oneplus' | 'other';

export type CountryTexts = {
  getWelcomeTitle: (ratePrice: string) => string;
  welcomeText: string;
  payChecks: string[];
  companyPlaceholder: string;
  companySearchHint: string;
  getRegCode: (code: string) => string;
  placePlaceholder: string;
};

export type LanguageStrings = {
  km: string;
  minutes: string;
  months: string[];
  purposes: string[];
  liveTitle: string;
  cancel: string;
  done: string;
  next: string;
  back: string;
  close: string;
  storageFailedTitle: string;
  storageFailedText: string;
  storageRetry: string;
  send: string;
  enable: string;
  home: string;
  reports: string;
  settings: string;
  getMonthInReport: (month: string) => string;
  tripsLabel: string;
  limitLeft: string;
  startTrip: string;
  finishTrip: string;
  getTripRunning: (minutes: string) => string;
  getStartOdometer: (odometer: string) => string;
  trackingServiceTitle: string;
  trackingServiceTripTitle: string;
  trackingServiceBody: string;
  offerDismissedNote: string;
  noTripsYet: string;
  noTripsHint: string;
  showSample: string;
  sampleTag: string;
  samplePreviewOnly: string;
  inReportShort: string;
  notCountedTitle: string;
  countTitle: string;
  notCountedHint: string;
  notCountedOdometerHint: string;
  purposeOptional: string;
  purposePlaceholder: string;
  odometerStart: string;
  odometerFinish: string;
  deleteTrip: string;
  deleteConfirm: string;
  deleteAction: string;
  newTrip: string;
  odometerNowKm: string;
  odometerLastHint: string;
  odometerFirstHint: string;
  go: string;
  tripFinished: string;
  getGpsSum: (odometer: string, km: string) => string;
  howTitle: string;
  howAutostart: string;
  autostartTitle: string;
  autostartNames: Record<AutostartTrigger, string>;
  autostartOpenApp: string;
  autostartAutomation: string;
  autostartChoose: Record<AutostartTrigger, string>;
  autostartRun: Record<AutostartTrigger, string>;
  autostartAction: string;
  autostartLabels: AutostartLabels;
  getRateInvalid: (officialRate: string) => string;
  getRateTaxable: (officialRate: string) => string;
  getRateReset: (officialRate: string) => string;
  periodTitle: string;
  exportTitle: string;
  notCountedShort: string;
  getYearTitle: (year: number) => string;
  getWholeYear: (year: number) => string;
  howSteps: { title: string; text: string }[];
  addTripTitle: string;
  addTripAction: string;
  addTripButton: string;
  dayLabel: string;
  timeLabel: string;
  timeNotSet: string;
  fromLabel: string;
  toLabel: string;
  addModes: Record<'route' | 'km' | 'odometer', string>;
  kmFieldLabel: string;
  odometerStartShort: string;
  odometerEndShort: string;
  optionalPurpose: string;
  purposeLabel: string;
  routeCaption: string;
  getEndRouteKm: (km: string) => string;
  routeApproxCaption: string;
  routeLoading: string;
  routeFailed: string;
  routeNeedsPlaces: string;
  getOverlapTitle: (km: string) => string;
  overlapText: string;
  shiftOdometerAction: string;
  keepOdometerAction: string;
  getPayTitle: (trialDays: number) => string;
  payText: string;
  payLockedTitle: string;
  payLockedText: string;
  getTrialButton: (trialDays: number) => string;
  getTrialLeft: (daysLeft: number) => string;
  planYear: string;
  planYearBadge: string;
  planMonth: string;
  getPlanMonthPrice: (price: string) => string;
  getPayTerms: (yearPrice: string, monthPrice: string) => string;
  payCancelIos: string;
  payCancelAndroid: string;
  payTermsLink: string;
  payPrivacyLink: string;
  payRestore: string;
  formatPrice: (amount: number) => string;
  groupMoney: string;
  rate: string;
  limit: string;
  getLimitPerMonth: (euro: string) => string;
  groupReport: string;
  reportDetailsTitle: string;
  driver: string;
  driverPlaceholder: string;
  company: string;
  carPlate: string;
  carModel: string;
  autoHelpTitle: string;
  notificationsTitle: string;
  diagnosticsPushTest: string;
  restartOnboarding: string;
  unknownPlace: string;
  viewReports: string;
  tripTime: string;
  planLifetime: string;
  getPlanLifetimePrice: (price: string) => string;
  country: string;
  countryNames: Record<Country, string>;
  groupAutomation: string;
  groupSubscription: string;
  changePlan: string;
  getPlanYearPrice: (price: string) => string;
  payBuy: string;
  restoreNothing: string;
  subscriptionNone: string;
  getSubscriptionUntil: (plan: string, date: string) => string;
  subscriptionLifetimeActive: string;
  dataLocal: string;
  feedbackTitle: string;
  deviceIdTitle: string;
  diagnosticsTitle: string;
  diagnosticsCopy: string;
  diagnosticsLabels: DiagnosticsLabels;
  deviceIdHint: string;
  feedbackText: string;
  feedbackMessage: string;
  feedbackContact: string;
  feedbackSent: string;
  feedbackFailed: string;
  widgetTripActive: string;
  widgetOpenTrip: string;
  countryAndLanguage: string;
  languageTitle: string;
  companyShort: string;
  carRow: string;
  odometerShort: string;
  odometerRowSubtitle: string;
  locationTitle: string;
  locationSubtitle: string;
  settingOn: string;
  settingOnChecked: string;
  settingOff: string;
  autoHelpSubtitle: string;
  plansAction: string;
  manageShort: string;
  liveStoppedTitle: string;
  liveStoppedSubtitle: string;
  noLocationHint: string;
  batteryTitle: string;
  batteryHints: Record<BatteryVendor, string>;
  tileTitle: string;
  tileSubtitle: string;
  tileAdd: string;
  tileHintText: string;
  tileHowToAction: string;
  tileHowTo: string;
  alwaysDisclosureBody: string;
  alwaysDisclosureNext: string;
  alwaysDisclosureContinue: string;
  alwaysDisclosureLater: string;
  countryTexts: Record<Country, CountryTexts>;
};

export type Strings = Omit<LanguageStrings, 'countryTexts'> & CountryTexts & { platePlaceholder: string };

const RU: LanguageStrings = {
  km: 'км',
  minutes: 'мин',
  months: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  purposes: ['Клиент', 'Склад', 'Банк', 'Объект', 'Встреча', 'Закупка'],
  liveTitle: 'Поездка',
  cancel: 'Отмена',
  done: 'Готово',
  next: 'Дальше',
  back: 'Назад',
  close: 'Закрыть',
  storageFailedTitle: 'Не удалось открыть журнал',
  storageFailedText: 'Поездки не удалены. Попробуй ещё раз или перезапусти приложение.',
  storageRetry: 'Попробовать ещё раз',
  send: 'Отправить',
  enable: 'Включить',
  home: 'Главная',
  reports: 'Отчёты',
  settings: 'Настройки',
  getMonthInReport: (month) => `${getCapitalized(month)}, в отчёте`,
  tripsLabel: 'поездок',
  limitLeft: 'до лимита',
  startTrip: 'Начать поездку',
  finishTrip: 'Завершить поездку',
  getTripRunning: (minutes) => `Поездка идёт · ${minutes}`,
  getStartOdometer: (odometer) => `старт ${odometer}`,
  trackingServiceTitle: 'Oma Auto замечает поездки',
  trackingServiceTripTitle: 'Поездка идёт',
  trackingServiceBody: 'Километры считаются, пока приложение свёрнуто.',
  offerDismissedNote: 'Можно включить в настройках',
  noTripsYet: 'Поездок пока нет',
  noTripsHint: 'Они появятся здесь, когда начнёшь поездку',
  showSample: 'Посмотреть пример отчёта',
  sampleTag: 'Пример',
  samplePreviewOnly: 'Пример нельзя отправить - только посмотреть',
  inReportShort: 'в отчёт',
  notCountedTitle: 'Не учитывать',
  countTitle: 'Учитывать',
  notCountedHint: 'поездка не попадёт в отчёт',
  notCountedOdometerHint: 'км нужны только чтобы сходился одометр',
  purposeOptional: 'Цель, можно позже',
  purposePlaceholder: 'Например: встреча с клиентом',
  odometerStart: 'Одометр начало',
  odometerFinish: 'Одометр конец',
  deleteTrip: 'Удалить поездку',
  deleteConfirm: 'Поездка исчезнет из журнала. Запись об удалении останется в истории.',
  deleteAction: 'Удалить',
  newTrip: 'Новая поездка',
  odometerNowKm: 'Одометр сейчас, км',
  odometerLastHint: 'Как в конце прошлой поездки. Сверь с панелью.',
  odometerFirstHint: 'Посмотри на приборную панель и впиши пробег.',
  go: 'Поехали',
  tripFinished: 'Поездка завершена',
  getGpsSum: (odometer, km) => `${odometer} + ${km} км по GPS. Сверь с панелью.`,
  howAutostart: 'Старт тоже можно сделать автоматическим',
  autostartTitle: 'Автозапуск поездки',
  autostartNames: { carplay: 'CarPlay', bluetooth: 'Bluetooth машины', focus: 'Режим «За рулем»' },
  autostartOpenApp: 'Открой «Команды»',
  autostartAutomation: '**Автоматизация**, затем **+**',
  autostartChoose: {
    carplay: 'Выбери **CarPlay**',
    bluetooth: 'Выбери **Bluetooth** и свою машину',
    focus: 'Выбери **За рулем**',
  },
  autostartRun: {
    carplay: '**Подключается** и **Немедленный запуск**',
    bluetooth: '**Подключается** и **Немедленный запуск**',
    focus: '**Включается** и **Немедленный запуск**',
  },
  autostartAction: 'Действие **Начать поездку в Oma Auto**',
  autostartLabels: {
    automation: 'Автоматизация',
    runImmediately: 'Немедленный запуск',
    connected: 'Подключается',
    focusName: 'За рулем',
    turnsOn: 'Включается',
    yourCar: 'Твоя машина',
    search: 'Поиск: Oma Auto',
    actionName: 'Начать поездку в Oma Auto',
  },
  getRateInvalid: (official) => `Впиши ставку, например ${official}`,
  getRateTaxable: (official) => `Всё, что выше ${official} €/км, облагается налогом`,
  getRateReset: (official) => `Вернуть официальную, ${official} €/км`,
  periodTitle: 'Период',
  exportTitle: 'Экспорт',
  notCountedShort: 'не учтена',
  getYearTitle: (year) => `${year} год`,
  getWholeYear: (year) => `Весь ${year} год`,
  howTitle: 'Как это работает',
  howSteps: [
    { title: 'Старт одной кнопкой', text: 'Километры посчитаем' },
    { title: 'Финиш автоматически', text: 'Когда приедешь, поездка завершится' },
    { title: 'Можно и вручную', text: 'Добавь забытую поездку за любой день' },
    { title: 'Готовый отчёт всегда под рукой', text: 'За месяц или за год' },
  ],
  addTripTitle: 'Новая поездка',
  addTripAction: 'Добавить',
  addTripButton: 'Добавить поездку',
  dayLabel: 'День',
  timeLabel: 'Время',
  timeNotSet: 'не указано',
  fromLabel: 'Откуда',
  toLabel: 'Куда',
  addModes: { route: 'По маршруту', km: 'Ввести км', odometer: 'По одометру' },
  kmFieldLabel: 'Километры',
  odometerStartShort: 'Начало',
  odometerEndShort: 'Конец',
  optionalPurpose: 'Цель, необязательно',
  purposeLabel: 'Цель',
  routeCaption: 'по маршруту',
  getEndRouteKm: (km) => `≈ ${km} км примерно по маршруту`,
  routeApproxCaption: 'примерно',
  routeLoading: 'Считаем маршрут…',
  routeFailed: 'Маршрут не нашёлся - введите км',
  routeNeedsPlaces: 'Впишите, откуда и куда',
  getOverlapTitle: (km) => `Одометр заходит на следующую поездку на ${km} км`,
  overlapText: 'Следующая поездка начинается раньше, чем заканчивается эта.',
  shiftOdometerAction: 'Сдвинуть одометр у следующих поездок',
  keepOdometerAction: 'Оставить как есть',
  getPayTitle: (trialDays) => (trialDays === 7 ? 'Неделя бесплатно' : `${trialDays} дн. бесплатно`),
  payText: 'Поезди и посмотри, сколько набежало. Потом выберешь тариф.',
  payLockedTitle: 'Пробный период закончился',
  payLockedText: 'Выбери тариф, чтобы журнал вёлся дальше. Все поездки сохранены.',
  getTrialButton: (trialDays) => (trialDays === 7 ? 'Попробовать бесплатно неделю' : `Попробовать бесплатно ${trialDays} дн.`),
  getTrialLeft: (daysLeft) => `Пробный период · осталось ${daysLeft} дн.`,
  planYear: 'Год',
  planYearBadge: '−40%',
  planMonth: 'Месяц',
  getPlanMonthPrice: (price) => `${price} в месяц`,
  getPayTerms: (yearPrice, monthPrice) => `Подписка ${yearPrice} в год или ${monthPrice} в месяц продлевается автоматически, пока её не отменить.`,
  payCancelIos: 'Отменить можно в любой момент в настройках iPhone.',
  payCancelAndroid: 'Отменить можно в любой момент в Google Play.',
  payTermsLink: 'Условия',
  payPrivacyLink: 'Конфиденциальность',
  payRestore: 'Восстановить покупки',
  formatPrice: getCommaPrice,
  groupMoney: 'Компенсация',
  rate: 'Ставка, €/км',
  limit: 'Лимит',
  getLimitPerMonth: (euro) => `${euro} € в месяц`,
  groupReport: 'Для отчёта',
  reportDetailsTitle: 'Для журнала нужно ещё',
  driver: 'Водитель',
  driverPlaceholder: 'Имя Фамилия',
  company: 'Фирма, которая платит компенсацию',
  carPlate: 'Номер машины',
  carModel: 'Модель',
  autoHelpTitle: 'Определять поездки сами',
  notificationsTitle: 'Уведомления',
  diagnosticsPushTest: 'Тест Live Activity через пуш',
  restartOnboarding: 'Пройти знакомство заново',
  unknownPlace: 'Без адреса',
  viewReports: 'Посмотреть отчёты',
  tripTime: 'время',
  planLifetime: 'Навсегда',
  getPlanLifetimePrice: (price) => `${price} один раз`,
  country: 'Страна',
  countryNames: { ee: 'Эстония', fi: 'Финляндия' },
  groupAutomation: 'Запись поездок',
  groupSubscription: 'Подписка',
  changePlan: 'Сменить тариф',
  getPlanYearPrice: (price) => `${price} в год`,
  payBuy: 'Оформить',
  restoreNothing: 'Покупки не найдены',
  subscriptionNone: 'Без подписки',
  getSubscriptionUntil: (plan, date) => `Oma Auto Pro · ${plan}, до ${date}`,
  subscriptionLifetimeActive: 'Oma Auto Pro · навсегда',
  dataLocal: 'Поездки и данные хранятся только на этом телефоне.',
  feedbackTitle: 'Написать нам',
  diagnosticsTitle: 'Диагностика',
  diagnosticsCopy: 'Скопировать',
  diagnosticsLabels: {
    location: 'Геолокация',
    updates: 'Запись геопозиции идёт',
    locationMode: 'Режим геолокации',
    modeIdle: 'экономный',
    modeTrip: 'точный (поездка)',
    modeOff: 'выключен',
    lastPoint: 'Последняя точка',
    pointsToday: 'Точек сегодня',
    autoTrip: 'Автопоездка',
    manualTrip: 'Поездка кнопкой',
    carNow: 'CarPlay сейчас',
    carLog: 'CarPlay подкл. / откл.',
    notifications: 'Уведомления',
    pushToken: 'Токен Live Activity',
    shortcut: 'Последний запуск из Команд',
    log: 'События',
    yes: 'да',
    no: 'нет',
    none: 'ещё не было',
  },
  deviceIdTitle: 'ID устройства',
  deviceIdHint: 'Нажми, чтобы отправить. Пригодится, если захочешь удалить свои данные.',
  feedbackText: 'Что неудобно, чего не хватает? Читаем каждое сообщение.',
  feedbackMessage: 'Сообщение',
  feedbackContact: 'Email или телефон, если ждёшь ответ (необязательно)',
  feedbackSent: 'Спасибо, отправили!',
  feedbackFailed: 'Не получилось отправить. Попробуй ещё раз.',
  widgetTripActive: 'Поездка идёт',
  widgetOpenTrip: 'Открыть',
  countryAndLanguage: 'Страна и язык',
  languageTitle: 'Язык',
  companyShort: 'Фирма',
  carRow: 'Машина',
  odometerShort: 'Одометр',
  odometerRowSubtitle: 'поправь, если не сходится с машиной',
  locationTitle: 'Геолокация',
  locationSubtitle: 'считает км и маршрут',
  settingOn: 'Вкл',
  settingOnChecked: 'Вкл ✓',
  settingOff: 'Выкл',
  autoHelpSubtitle: 'геолокация «Всегда», по желанию',
  plansAction: 'Тарифы',
  manageShort: 'Управлять',
  liveStoppedTitle: 'Запись остановилась',
  liveStoppedSubtitle: 'Открой Oma Auto, чтобы продолжить',
  noLocationHint: 'Без геолокации км не считаются сами.',
  batteryTitle: 'Не давать системе выключать запись',
  batteryHints: {
    xiaomi: 'Xiaomi: ещё включи «Автозапуск» и в батарее приложения - «Без ограничений».',
    huawei: 'Huawei / Honor: Запуск приложений → Oma Auto → вручную, включи все три переключателя.',
    samsung: 'Samsung: в батарее приложения - «Без ограничений», и убери Oma Auto из спящих приложений.',
    oneplus: 'OnePlus / OPPO: в батарее приложения разреши фоновую активность.',
    other: 'Иначе Android может остановить запись поездки в фоне.',
  },
  tileTitle: 'Кнопка в быстрых настройках',
  tileSubtitle: 'начинать поездку из шторки',
  tileAdd: 'Добавить',
  tileHintText: 'Добавь кнопку «Начать поездку» в быстрые настройки.',
  tileHowToAction: 'Как?',
  tileHowTo: 'Потяни шторку вниз дважды → карандаш → перетащи «Oma Auto» наверх.',
  alwaysDisclosureBody: 'Oma Auto будет получать геолокацию в фоне, даже когда приложение закрыто или не используется, - чтобы само замечать поездки и считать километры. Маршруты остаются на телефоне.',
  alwaysDisclosureNext: 'На следующем экране выбери «Разрешить всегда».',
  alwaysDisclosureContinue: 'Продолжить',
  alwaysDisclosureLater: 'Не сейчас',
  countryTexts: {
    ee: {
      getWelcomeTitle: () => 'До 550 € в месяц за свою машину',
      welcomeText: 'Если ездишь по работе на своей машине, можно получать компенсацию без налога. Нужен только журнал поездок - Oma Auto ведёт его за тебя.',
      payChecks: ['Журнал, который примет бухгалтер и EMTA', 'Окупается с первой поездки', 'Без таблиц - одной кнопкой'],
      companyPlaceholder: 'Название OÜ',
      companySearchHint: 'Начни вводить - найдём в бизнес-регистре',
      getRegCode: (code) => `Регистрационный код ${code}`,
      placePlaceholder: 'Например, Tallinn',
    },
    fi: {
      getWelcomeTitle: (ratePrice) => `${ratePrice} за каждый рабочий километр`,
      welcomeText: 'Если ездишь по работе на своей машине, можно получать компенсацию за километры (kilometrikorvaus) без налога. Нужен только журнал поездок - Oma Auto ведёт его за тебя.',
      payChecks: ['Журнал, который примет бухгалтер и Vero', 'Окупается с первой поездки', 'Без таблиц - одной кнопкой'],
      companyPlaceholder: 'Название Oy',
      companySearchHint: 'Впиши название. Если найдём фирму в регистре, предложим её',
      getRegCode: (code) => `Y-tunnus ${code}`,
      placePlaceholder: 'Например, Helsinki',
    },
  },
};

const ET_MONTHS = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];

const ET: LanguageStrings = {
  km: 'km',
  minutes: 'min',
  months: ET_MONTHS,
  purposes: ['Klient', 'Ladu', 'Pank', 'Objekt', 'Kohtumine', 'Ost'],
  liveTitle: 'Sõit',
  cancel: 'Tühista',
  done: 'Valmis',
  next: 'Edasi',
  back: 'Tagasi',
  close: 'Sulge',
  storageFailedTitle: 'Päevikut ei õnnestunud avada',
  storageFailedText: 'Sõite ei ole kustutatud. Proovi uuesti või taaskäivita rakendus.',
  storageRetry: 'Proovi uuesti',
  send: 'Saada',
  enable: 'Lülita sisse',
  home: 'Avaleht',
  reports: 'Aruanded',
  settings: 'Seaded',
  getMonthInReport: (month) => `${getCapitalized(month)}, aruandes`,
  tripsLabel: 'sõite',
  limitLeft: 'piirini',
  startTrip: 'Alusta sõitu',
  finishTrip: 'Lõpeta sõit',
  getTripRunning: (minutes) => `Sõit käib · ${minutes}`,
  getStartOdometer: (odometer) => `algus ${odometer}`,
  trackingServiceTitle: 'Oma Auto märkab sõite',
  trackingServiceTripTitle: 'Sõit käib',
  trackingServiceBody: 'Kilomeetrid loetakse, kuni äpp on taustal.',
  offerDismissedNote: 'Saab sisse lülitada seadetes',
  noTripsYet: 'Sõite veel pole',
  noTripsHint: 'Need ilmuvad siia, kui alustad sõitu',
  showSample: 'Vaata aruande näidist',
  sampleTag: 'Näidis',
  samplePreviewOnly: 'Näidist ei saa saata - ainult vaadata',
  inReportShort: 'aruandesse',
  notCountedTitle: 'Ära arvesta',
  countTitle: 'Arvesta',
  notCountedHint: 'sõit ei lähe aruandesse',
  notCountedOdometerHint: 'km on vaja ainult selleks, et odomeeter klapiks',
  purposeOptional: 'Eesmärk, võib hiljem',
  purposePlaceholder: 'Näiteks: kohtumine kliendiga',
  odometerStart: 'Odomeeter algus',
  odometerFinish: 'Odomeeter lõpp',
  deleteTrip: 'Kustuta sõit',
  deleteConfirm: 'Sõit kaob päevikust. Kustutamise kirje jääb ajalukku.',
  deleteAction: 'Kustuta',
  newTrip: 'Uus sõit',
  odometerNowKm: 'Odomeeter praegu, km',
  odometerLastHint: 'Nagu eelmise sõidu lõpus. Kontrolli armatuurlaualt.',
  odometerFirstHint: 'Vaata armatuurlauale ja sisesta läbisõit.',
  go: 'Sõidame',
  tripFinished: 'Sõit lõppes',
  getGpsSum: (odometer, km) => `${odometer} + ${km} km GPS järgi. Kontrolli armatuurlaualt.`,
  howAutostart: 'Ka alguse saab teha automaatseks',
  autostartTitle: 'Sõidu automaatne algus',
  autostartNames: { carplay: 'CarPlay', bluetooth: 'Auto Bluetooth', focus: 'Režiim «Driving»' },
  autostartOpenApp: 'Ava «Shortcuts»',
  autostartAutomation: '**Automation**, siis **+**',
  autostartChoose: {
    carplay: 'Vali **CarPlay**',
    bluetooth: 'Vali **Bluetooth** ja oma auto',
    focus: 'Vali **Driving**',
  },
  autostartRun: {
    carplay: '**Is Connected** ja **Run Immediately**',
    bluetooth: '**Is Connected** ja **Run Immediately**',
    focus: '**Is Turned On** ja **Run Immediately**',
  },
  autostartAction: 'Toiming **Alusta sõitu Oma Autos**',
  autostartLabels: {
    automation: 'Automation',
    runImmediately: 'Run Immediately',
    connected: 'Is Connected',
    focusName: 'Driving',
    turnsOn: 'Is Turned On',
    yourCar: 'Sinu auto',
    search: 'Otsing: Oma Auto',
    actionName: 'Alusta sõitu Oma Autos',
  },
  getRateInvalid: (official) => `Sisesta määr, näiteks ${official}`,
  getRateTaxable: (official) => `Üle ${official} €/km osa maksustatakse`,
  getRateReset: (official) => `Taasta ametlik määr ${official} €/km`,
  periodTitle: 'Periood',
  exportTitle: 'Eksport',
  notCountedShort: 'ei arvestata',
  getYearTitle: (year) => `${year}. aasta`,
  getWholeYear: (year) => `Kogu ${year}. aasta`,
  howTitle: 'Kuidas see töötab',
  howSteps: [
    { title: 'Start ühe nupuga', text: 'Kilomeetrid loeme meie' },
    { title: 'Lõpp automaatselt', text: 'Kui jõuad kohale, sõit lõpeb' },
    { title: 'Saab ka käsitsi', text: 'Lisa ununenud sõit ükskõik mis päeva kohta' },
    { title: 'Valmis aruanne alati käepärast', text: 'Kuu või aasta kohta' },
  ],
  addTripTitle: 'Uus sõit',
  addTripAction: 'Lisa',
  addTripButton: 'Lisa sõit',
  dayLabel: 'Päev',
  timeLabel: 'Aeg',
  timeNotSet: 'määramata',
  fromLabel: 'Kust',
  toLabel: 'Kuhu',
  addModes: { route: 'Marsruudi järgi', km: 'Sisesta km', odometer: 'Odomeetri järgi' },
  kmFieldLabel: 'Kilomeetrid',
  odometerStartShort: 'Algus',
  odometerEndShort: 'Lõpp',
  optionalPurpose: 'Eesmärk, valikuline',
  purposeLabel: 'Eesmärk',
  routeCaption: 'marsruudi järgi',
  getEndRouteKm: (km) => `≈ ${km} km umbes marsruudi järgi`,
  routeApproxCaption: 'ligikaudu',
  routeLoading: 'Arvutame marsruuti…',
  routeFailed: 'Marsruuti ei leitud - sisesta km',
  routeNeedsPlaces: 'Kirjuta, kust ja kuhu',
  getOverlapTitle: (km) => `Odomeeter kattub järgmise sõiduga ${km} km`,
  overlapText: 'Järgmine sõit algab varem, kui see lõpeb.',
  shiftOdometerAction: 'Nihuta järgmiste sõitude odomeetrit',
  keepOdometerAction: 'Jäta nii',
  getPayTitle: (trialDays) => (trialDays === 7 ? 'Nädal tasuta' : `${trialDays} päeva tasuta`),
  payText: 'Sõida ja vaata, palju koguneb. Siis vali pakett.',
  payLockedTitle: 'Prooviperiood on läbi',
  payLockedText: 'Vali pakett, et päevik edasi peetaks. Kõik sõidud on alles.',
  getTrialButton: (trialDays) => (trialDays === 7 ? 'Proovi nädal tasuta' : `Proovi ${trialDays} päeva tasuta`),
  getTrialLeft: (daysLeft) => `Prooviperiood · jäänud ${daysLeft} p`,
  planYear: 'Aasta',
  planYearBadge: '−40%',
  planMonth: 'Kuu',
  getPlanMonthPrice: (price) => `${price} kuus`,
  getPayTerms: (yearPrice, monthPrice) => `Tellimus ${yearPrice} aastas või ${monthPrice} kuus pikeneb automaatselt, kuni selle tühistad.`,
  payCancelIos: 'Tühistada saab igal ajal iPhone’i seadetes.',
  payCancelAndroid: 'Tühistada saab igal ajal Google Plays.',
  payTermsLink: 'Tingimused',
  payPrivacyLink: 'Privaatsus',
  payRestore: 'Taasta ostud',
  formatPrice: getCommaPrice,
  groupMoney: 'Hüvitis',
  rate: 'Määr, €/km',
  limit: 'Piir',
  getLimitPerMonth: (euro) => `${euro} € kuus`,
  groupReport: 'Aruande jaoks',
  reportDetailsTitle: 'Päeviku jaoks on veel vaja',
  driver: 'Juht',
  driverPlaceholder: 'Ees- ja perekonnanimi',
  company: 'Firma, mis maksab hüvitist',
  carPlate: 'Auto number',
  carModel: 'Mudel',
  autoHelpTitle: 'Tuvasta sõidud ise',
  notificationsTitle: 'Teavitused',
  diagnosticsPushTest: 'Live Activity testimine pushiga',
  restartOnboarding: 'Läbi tutvustus uuesti',
  unknownPlace: 'Aadressita',
  viewReports: 'Vaata aruandeid',
  tripTime: 'aeg',
  planLifetime: 'Igaveseks',
  getPlanLifetimePrice: (price) => `${price} ühekordselt`,
  country: 'Riik',
  countryNames: { ee: 'Eesti', fi: 'Soome' },
  groupAutomation: 'Sõitude salvestamine',
  groupSubscription: 'Tellimus',
  changePlan: 'Muuda paketti',
  getPlanYearPrice: (price) => `${price} aastas`,
  payBuy: 'Telli',
  restoreNothing: 'Oste ei leitud',
  subscriptionNone: 'Tellimust pole',
  getSubscriptionUntil: (plan, date) => `Oma Auto Pro · ${plan}, kuni ${date}`,
  subscriptionLifetimeActive: 'Oma Auto Pro · igaveseks',
  dataLocal: 'Sõidud ja andmed on ainult selles telefonis.',
  feedbackTitle: 'Kirjuta meile',
  diagnosticsTitle: 'Diagnostika',
  diagnosticsCopy: 'Kopeeri',
  diagnosticsLabels: {
    location: 'Asukoht',
    updates: 'Asukoha salvestamine käib',
    locationMode: 'Asukoharežiim',
    modeIdle: 'säästlik',
    modeTrip: 'täpne (sõit)',
    modeOff: 'väljas',
    lastPoint: 'Viimane punkt',
    pointsToday: 'Punkte täna',
    autoTrip: 'Automaatne sõit',
    manualTrip: 'Nupuga sõit',
    carNow: 'CarPlay praegu',
    carLog: 'CarPlay ühend. / lahut.',
    notifications: 'Teavitused',
    pushToken: 'Live Activity token',
    shortcut: 'Viimane käivitus Shortcutsist',
    log: 'Sündmused',
    yes: 'jah',
    no: 'ei',
    none: 'pole veel',
  },
  deviceIdTitle: 'Seadme ID',
  deviceIdHint: 'Vajuta, et saata. Kulub ära, kui soovid oma andmed kustutada.',
  feedbackText: 'Mis on ebamugav, mis puudub? Loeme iga sõnumit.',
  feedbackMessage: 'Sõnum',
  feedbackContact: 'E-post või telefon, kui ootad vastust (valikuline)',
  feedbackSent: 'Aitäh, saadetud!',
  feedbackFailed: 'Saatmine ebaõnnestus. Proovi uuesti.',
  widgetTripActive: 'Sõit käib',
  widgetOpenTrip: 'Ava',
  countryAndLanguage: 'Riik ja keel',
  languageTitle: 'Keel',
  companyShort: 'Ettevõte',
  carRow: 'Auto',
  odometerShort: 'Odomeeter',
  odometerRowSubtitle: 'paranda, kui ei klapi autoga',
  locationTitle: 'Asukoht',
  locationSubtitle: 'arvutab km ja marsruudi',
  settingOn: 'Sees',
  settingOnChecked: 'Sees ✓',
  settingOff: 'Väljas',
  autoHelpSubtitle: 'asukoht «Alati», soovi korral',
  plansAction: 'Paketid',
  manageShort: 'Halda',
  liveStoppedTitle: 'Salvestamine peatus',
  liveStoppedSubtitle: 'Ava Oma Auto, et jätkata',
  noLocationHint: 'Ilma asukohata km ise ei arvutata.',
  batteryTitle: 'Ära lase süsteemil salvestust peatada',
  batteryHints: {
    xiaomi: 'Xiaomi: lülita sisse ka «Autostart» ja äpi aku all «Piiranguteta».',
    huawei: 'Huawei / Honor: Rakenduste käivitus → Oma Auto → käsitsi, lülita kõik kolm sisse.',
    samsung: 'Samsung: äpi aku all «Piiranguteta» ja eemalda Oma Auto unerežiimis äppidest.',
    oneplus: 'OnePlus / OPPO: luba äpi aku all taustategevus.',
    other: 'Muidu võib Android sõidu salvestamise taustal peatada.',
  },
  tileTitle: 'Nupp kiirseadetes',
  tileSubtitle: 'alusta sõitu teavituspaneelist',
  tileAdd: 'Lisa',
  tileHintText: 'Lisa nupp «Alusta sõitu» kiirseadetesse.',
  tileHowToAction: 'Kuidas?',
  tileHowTo: 'Tõmba paneel kaks korda alla → pliiats → lohista «Oma Auto» üles.',
  alwaysDisclosureBody: 'Oma Auto kasutab asukohta taustal ka siis, kui äpp on suletud või kasutusel pole, et sõite ise märgata ja kilomeetreid arvutada. Marsruudid jäävad telefoni.',
  alwaysDisclosureNext: 'Järgmisel ekraanil vali «Luba alati».',
  alwaysDisclosureContinue: 'Jätka',
  alwaysDisclosureLater: 'Mitte praegu',
  countryTexts: {
    ee: {
      getWelcomeTitle: () => 'Kuni 550 € kuus oma auto eest',
      welcomeText: 'Kui sõidad tööasjus oma autoga, saad hüvitist maksuvabalt. Vaja on ainult sõidupäevikut - Oma Auto peab seda sinu eest.',
      payChecks: ['Päevik, mille raamatupidaja ja EMTA aktsepteerivad', 'Tasub end ära esimese sõiduga', 'Ilma tabeliteta - ühe nupuga'],
      companyPlaceholder: 'OÜ nimi',
      companySearchHint: 'Hakka kirjutama - leiame äriregistrist',
      getRegCode: (code) => `Registrikood ${code}`,
      placePlaceholder: 'Näiteks Tallinn',
    },
    fi: {
      getWelcomeTitle: (ratePrice) => `${ratePrice} iga töökilomeetri eest`,
      welcomeText: 'Kui sõidad tööasjus oma autoga, saad kilomeetrihüvitist (kilometrikorvaus) maksuvabalt. Vaja on ainult sõidupäevikut - Oma Auto peab seda sinu eest.',
      payChecks: ['Päevik, mille raamatupidaja ja Vero aktsepteerivad', 'Tasub end ära esimese sõiduga', 'Ilma tabeliteta - ühe nupuga'],
      companyPlaceholder: 'Oy nimi',
      companySearchHint: 'Kirjuta nimi. Kui leiame firma registrist, pakume seda',
      getRegCode: (code) => `Y-tunnus ${code}`,
      placePlaceholder: 'Näiteks Helsinki',
    },
  },
};

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const EN: LanguageStrings = {
  km: 'km',
  minutes: 'min',
  months: EN_MONTHS,
  purposes: ['Client', 'Warehouse', 'Bank', 'Site', 'Meeting', 'Purchase'],
  liveTitle: 'Trip',
  cancel: 'Cancel',
  done: 'Done',
  next: 'Next',
  back: 'Back',
  close: 'Close',
  storageFailedTitle: 'Couldn’t open the log',
  storageFailedText: 'Your trips haven’t been deleted. Try again or restart the app.',
  storageRetry: 'Try again',
  send: 'Send',
  enable: 'Turn on',
  home: 'Home',
  reports: 'Reports',
  settings: 'Settings',
  getMonthInReport: (month) => `${month}, in the report`,
  tripsLabel: 'trips',
  limitLeft: 'to the limit',
  startTrip: 'Start a trip',
  finishTrip: 'Finish the trip',
  getTripRunning: (minutes) => `Trip in progress · ${minutes}`,
  getStartOdometer: (odometer) => `start ${odometer}`,
  trackingServiceTitle: 'Oma Auto notices your trips',
  trackingServiceTripTitle: 'Trip in progress',
  trackingServiceBody: 'Kilometres are counted while the app is in the background.',
  offerDismissedNote: 'You can turn it on in settings',
  noTripsYet: 'No trips yet',
  noTripsHint: 'They will show up here once you start a trip',
  showSample: 'See a sample report',
  sampleTag: 'Sample',
  samplePreviewOnly: 'A sample can’t be sent - only viewed',
  inReportShort: 'in the report',
  notCountedTitle: 'Don’t count',
  countTitle: 'Count',
  notCountedHint: 'the trip won’t go into the report',
  notCountedOdometerHint: 'the km only keep the odometer consistent',
  purposeOptional: 'Purpose, can be added later',
  purposePlaceholder: 'For example: client meeting',
  odometerStart: 'Odometer start',
  odometerFinish: 'Odometer end',
  deleteTrip: 'Delete trip',
  deleteConfirm: 'The trip disappears from the log. A record of the deletion stays in the history.',
  deleteAction: 'Delete',
  newTrip: 'New trip',
  odometerNowKm: 'Odometer now, km',
  odometerLastHint: 'As at the end of the last trip. Check the dashboard.',
  odometerFirstHint: 'Look at the dashboard and enter the mileage.',
  go: 'Let’s go',
  tripFinished: 'Trip finished',
  getGpsSum: (odometer, km) => `${odometer} + ${km} km by GPS. Check the dashboard.`,
  howAutostart: 'Starting can be automatic too',
  autostartTitle: 'Start trips automatically',
  autostartNames: { carplay: 'CarPlay', bluetooth: 'Car Bluetooth', focus: 'Driving Focus' },
  autostartOpenApp: 'Open Shortcuts',
  autostartAutomation: '**Automation**, then **+**',
  autostartChoose: {
    carplay: 'Choose **CarPlay**',
    bluetooth: 'Choose **Bluetooth** and your car',
    focus: 'Choose **Driving**',
  },
  autostartRun: {
    carplay: '**Is Connected** and **Run Immediately**',
    bluetooth: '**Is Connected** and **Run Immediately**',
    focus: '**Is Turned On** and **Run Immediately**',
  },
  autostartAction: 'Action **Start trip in Oma Auto**',
  autostartLabels: {
    automation: 'Automation',
    runImmediately: 'Run Immediately',
    connected: 'Is Connected',
    focusName: 'Driving',
    turnsOn: 'Is Turned On',
    yourCar: 'Your car',
    search: 'Search: Oma Auto',
    actionName: 'Start trip in Oma Auto',
  },
  getRateInvalid: (official) => `Enter a rate, for example ${official}`,
  getRateTaxable: (official) => `Anything above ${official} €/km is taxable`,
  getRateReset: (official) => `Back to the official ${official} €/km`,
  periodTitle: 'Period',
  exportTitle: 'Export',
  notCountedShort: 'not counted',
  getYearTitle: (year) => String(year),
  getWholeYear: (year) => `All of ${year}`,
  howTitle: 'How it works',
  howSteps: [
    { title: 'Start with one button', text: 'We count the kilometres' },
    { title: 'Finishes automatically', text: 'The trip ends when you arrive' },
    { title: 'By hand too', text: 'Add a forgotten trip for any day' },
    { title: 'A ready report, always at hand', text: 'For a month or a year' },
  ],
  addTripTitle: 'New trip',
  addTripAction: 'Add',
  addTripButton: 'Add a trip',
  dayLabel: 'Day',
  timeLabel: 'Time',
  timeNotSet: 'not set',
  fromLabel: 'From',
  toLabel: 'To',
  addModes: { route: 'By route', km: 'Enter km', odometer: 'By odometer' },
  kmFieldLabel: 'Kilometres',
  odometerStartShort: 'Start',
  odometerEndShort: 'End',
  optionalPurpose: 'Purpose, optional',
  purposeLabel: 'Purpose',
  routeCaption: 'by route',
  getEndRouteKm: (km) => `≈ ${km} km approximately by route`,
  routeApproxCaption: 'approximately',
  routeLoading: 'Finding the route…',
  routeFailed: 'No route found - enter the km',
  routeNeedsPlaces: 'Enter where from and where to',
  getOverlapTitle: (km) => `The odometer overlaps the next trip by ${km} km`,
  overlapText: 'The next trip starts before this one ends.',
  shiftOdometerAction: 'Shift the odometer of later trips',
  keepOdometerAction: 'Leave as is',
  getPayTitle: (trialDays) => (trialDays === 7 ? 'A week free' : `${trialDays} days free`),
  payText: 'Drive and see how much adds up. Then pick a plan.',
  payLockedTitle: 'Your free trial has ended',
  payLockedText: 'Pick a plan to keep the log going. All your trips are kept.',
  getTrialButton: (trialDays) => (trialDays === 7 ? 'Try free for a week' : `Try free for ${trialDays} days`),
  getTrialLeft: (daysLeft) => `Free trial · ${daysLeft} days left`,
  planYear: 'Year',
  planYearBadge: '−40%',
  planMonth: 'Month',
  getPlanMonthPrice: (price) => `${price} a month`,
  getPayTerms: (yearPrice, monthPrice) => `The subscription at ${yearPrice} a year or ${monthPrice} a month renews automatically until you cancel it.`,
  payCancelIos: 'Cancel any time in iPhone settings.',
  payCancelAndroid: 'Cancel any time in Google Play.',
  payTermsLink: 'Terms',
  payPrivacyLink: 'Privacy',
  payRestore: 'Restore purchases',
  formatPrice: getDotPrice,
  groupMoney: 'Compensation',
  rate: 'Rate, €/km',
  limit: 'Limit',
  getLimitPerMonth: (euro) => `${euro} € a month`,
  groupReport: 'For the report',
  reportDetailsTitle: 'The log also needs',
  driver: 'Driver',
  driverPlaceholder: 'First and last name',
  company: 'Company paying the compensation',
  carPlate: 'Plate number',
  carModel: 'Model',
  autoHelpTitle: 'Detect trips on its own',
  notificationsTitle: 'Notifications',
  diagnosticsPushTest: 'Test Live Activity via push',
  restartOnboarding: 'Show the introduction again',
  unknownPlace: 'No address',
  viewReports: 'See reports',
  tripTime: 'time',
  planLifetime: 'Lifetime',
  getPlanLifetimePrice: (price) => `${price} once`,
  country: 'Country',
  countryNames: { ee: 'Estonia', fi: 'Finland' },
  groupAutomation: 'Trip recording',
  groupSubscription: 'Subscription',
  changePlan: 'Change plan',
  getPlanYearPrice: (price) => `${price} a year`,
  payBuy: 'Subscribe',
  restoreNothing: 'No purchases found',
  subscriptionNone: 'No subscription',
  getSubscriptionUntil: (plan, date) => `Oma Auto Pro · ${plan}, until ${date}`,
  subscriptionLifetimeActive: 'Oma Auto Pro · lifetime',
  dataLocal: 'Trips and data are stored only on this phone.',
  feedbackTitle: 'Write to us',
  diagnosticsTitle: 'Diagnostics',
  diagnosticsCopy: 'Copy',
  diagnosticsLabels: {
    location: 'Location',
    updates: 'Location updates running',
    locationMode: 'Location mode',
    modeIdle: 'battery saving',
    modeTrip: 'precise (trip)',
    modeOff: 'off',
    lastPoint: 'Last point',
    pointsToday: 'Points today',
    autoTrip: 'Auto trip',
    manualTrip: 'Manual trip',
    carNow: 'CarPlay now',
    carLog: 'CarPlay connect / disconnect',
    notifications: 'Notifications',
    pushToken: 'Live Activity token',
    shortcut: 'Last run from Shortcuts',
    log: 'Events',
    yes: 'yes',
    no: 'no',
    none: 'not yet',
  },
  deviceIdTitle: 'Device ID',
  deviceIdHint: 'Tap to share. Useful if you want your data deleted.',
  feedbackText: 'What is inconvenient, what is missing? We read every message.',
  feedbackMessage: 'Message',
  feedbackContact: 'Email or phone if you want a reply (optional)',
  feedbackSent: 'Thanks, sent!',
  feedbackFailed: 'Could not send. Please try again.',
  widgetTripActive: 'Trip in progress',
  widgetOpenTrip: 'Open',
  countryAndLanguage: 'Country and language',
  languageTitle: 'Language',
  companyShort: 'Company',
  carRow: 'Car',
  odometerShort: 'Odometer',
  odometerRowSubtitle: 'fix it if it differs from the car',
  locationTitle: 'Location',
  locationSubtitle: 'counts km and the route',
  settingOn: 'On',
  settingOnChecked: 'On ✓',
  settingOff: 'Off',
  autoHelpSubtitle: 'location “Always”, optional',
  plansAction: 'Plans',
  manageShort: 'Manage',
  liveStoppedTitle: 'Recording stopped',
  liveStoppedSubtitle: 'Open Oma Auto to continue',
  noLocationHint: 'Without location, km aren’t counted.',
  batteryTitle: 'Don’t let the system stop recording',
  batteryHints: {
    xiaomi: 'Xiaomi: also turn on “Autostart” and set the app’s battery to “No restrictions”.',
    huawei: 'Huawei / Honor: App launch → Oma Auto → manage manually, turn on all three.',
    samsung: 'Samsung: set the app’s battery to “Unrestricted” and remove Oma Auto from sleeping apps.',
    oneplus: 'OnePlus / OPPO: allow background activity in the app’s battery settings.',
    other: 'Otherwise Android may stop recording a trip in the background.',
  },
  tileTitle: 'Quick Settings button',
  tileSubtitle: 'start a trip from the shade',
  tileAdd: 'Add',
  tileHintText: 'Add a “Start trip” button to Quick Settings.',
  tileHowToAction: 'How?',
  tileHowTo: 'Pull the shade down twice → pencil → drag “Oma Auto” up.',
  alwaysDisclosureBody: 'Oma Auto will use your location in the background, even when the app is closed or not in use, to notice trips and count kilometres on its own. Routes stay on your phone.',
  alwaysDisclosureNext: 'On the next screen choose “Allow all the time”.',
  alwaysDisclosureContinue: 'Continue',
  alwaysDisclosureLater: 'Not now',
  countryTexts: {
    ee: {
      getWelcomeTitle: () => 'Up to 550 € a month for your own car',
      welcomeText: 'If you drive your own car for work, you can get compensation tax-free. All it takes is a trip log - Oma Auto keeps it for you.',
      payChecks: ['A log your accountant and EMTA accept', 'Pays for itself with the first trip', 'No spreadsheets - one button'],
      companyPlaceholder: 'OÜ name',
      companySearchHint: 'Start typing - we search the business register',
      getRegCode: (code) => `Registry code ${code}`,
      placePlaceholder: 'E.g. Tallinn',
    },
    fi: {
      getWelcomeTitle: (ratePrice) => `${ratePrice} for every work kilometre`,
      welcomeText: 'If you drive your own car for work, you can get a kilometre allowance (kilometrikorvaus) tax-free. All it takes is a trip log - Oma Auto keeps it for you.',
      payChecks: ['A log your accountant and Vero accept', 'Pays for itself with the first trip', 'No spreadsheets - one button'],
      companyPlaceholder: 'Oy name',
      companySearchHint: 'Enter the name. If we find the company in the register, we’ll suggest it',
      getRegCode: (code) => `Y-tunnus ${code}`,
      placePlaceholder: 'E.g. Helsinki',
    },
  },
};

const STRINGS_BY_LANGUAGE: Record<Language, LanguageStrings> = { ru: RU, et: ET, fi: FI_STRINGS, en: EN };

export const getCountryStrings = (language: Language, country: Country): Strings => {
  const { countryTexts, ...languageStrings } = STRINGS_BY_LANGUAGE[language];
  return { ...languageStrings, ...countryTexts[country], platePlaceholder: PLATE_EXAMPLES[country] };
};
