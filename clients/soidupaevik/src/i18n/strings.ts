import type { MotionAuthorization } from '../../modules/motion-activity';

import type { Country } from '../country/country';
import { getCapitalized } from '../format';
import { getCommaPrice, getDotPrice } from '../subscription/prices';
import type { AccessLevel } from '../tracking/tracking';

export type Language = 'ru' | 'et' | 'en';

export type LanguageSetting = Language | 'auto';

export const LANGUAGES: Language[] = ['ru', 'et', 'en'];

export const LANGUAGE_NAMES: Record<LanguageSetting, string> = { auto: 'Auto', ru: 'Русский', et: 'Eesti', en: 'English' };

export type DiagnosticsLabels = {
  location: string;
  updates: string;
  lastPoint: string;
  pointsToday: string;
  autoTrip: string;
  manualTrip: string;
  carNow: string;
  carLog: string;
  notifications: string;
  motion: string;
  pushToken: string;
  log: string;
  yes: string;
  no: string;
  none: string;
};

export type Strings = {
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
  offerAutoText: string;
  offerAutoTextAndroid: string;
  trackingServiceTitle: string;
  trackingServiceTripTitle: string;
  trackingServiceBody: string;
  offerAutoAction: string;
  offerDismissedNote: string;
  previousMonth: string;
  nextMonth: string;
  inReport: string;
  getTripsOf: (counted: number, all: number) => string;
  getDayTitle: (date: Date) => string;
  notCountedTag: string;
  sendReport: string;
  noTripsYet: string;
  noTripsHint: string;
  showSample: string;
  sampleTag: string;
  viewPdf: string;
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
  howSteps: { title: string; text: string }[];
  addTripTitle: string;
  addTripAction: string;
  addTripButton: string;
  dayLabel: string;
  timeLabel: string;
  timeNotSet: string;
  fromLabel: string;
  toLabel: string;
  placePlaceholder: string;
  addModes: Record<'route' | 'km' | 'odometer', string>;
  kmFieldLabel: string;
  odometerStartShort: string;
  odometerEndShort: string;
  optionalPurpose: string;
  purposeLabel: string;
  routeCaption: string;
  routeApproxCaption: string;
  routeLoading: string;
  routeFailed: string;
  routeNeedsPlaces: string;
  manualTag: string;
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
  payChecks: string[];
  planYear: string;
  getPlanYearPrice: (price: string, perMonth: string) => string;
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
  companyPlaceholder: string;
  companySearchHint: string;
  getRegCode: (code: string) => string;
  carPlate: string;
  carModel: string;
  odometerSettingsHint: string;
  groupApp: string;
  accessTitle: string;
  accessStatuses: Record<AccessLevel, string>;
  notificationsTitle: string;
  notificationsOn: string;
  notificationsOff: string;
  motionTitle: string;
  motionStatuses: Record<MotionAuthorization, string>;
  diagnosticsPushTest: string;
  openSettings: string;
  restartOnboarding: string;
  unknownPlace: string;
  welcomeTitles: Record<Country, string>;
  welcomeTexts: Record<Country, string>;
  firstTripHint: string;
  viewReports: string;
  offerNotificationsText: string;
  offerMotionText: string;
  tripTime: string;
  planLifetime: string;
  getPlanLifetimePrice: (price: string) => string;
  country: string;
  countryNames: Record<Country, string>;
  noLimit: string;
  getRateHint: (rate: string) => string;
  groupAutomation: string;
  groupSubscription: string;
  changePlan: string;
  getPlanYearStorePrice: (price: string) => string;
  payBuy: string;
  restoreNothing: string;
  subscriptionNone: string;
  getSubscriptionUntil: (plan: string, date: string) => string;
  subscriptionLifetimeActive: string;
  manageSubscription: string;
  subscribe: string;
  dataLocal: string;
  carTripStartedTitle: string;
  carTripStartedBody: string;
  carNeverConnected: string;
  getCarLastConnected: (dateTime: string) => string;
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
};

const RU_MONTHS_GENITIVE = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const RU_WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];


const RU: Strings = {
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
  offerAutoText: 'Разреши геолокацию «Всегда» - поездки будут записываться сами.',
  offerAutoTextAndroid: 'Разреши геолокацию «В любом режиме» - поездки будут записываться сами.',
  trackingServiceTitle: 'Oma Auto замечает поездки',
  trackingServiceTripTitle: 'Поездка идёт',
  trackingServiceBody: 'Километры считаются, пока приложение свёрнуто.',
  offerAutoAction: 'Разрешить',
  offerDismissedNote: 'Можно включить в настройках',
  previousMonth: 'Предыдущий месяц',
  nextMonth: 'Следующий месяц',
  inReport: 'в отчёте',
  getTripsOf: (counted, all) => `${counted} из ${all}`,
  getDayTitle: (date) => getCapitalized(`${RU_WEEKDAYS[date.getDay()] ?? ''}, ${date.getDate()} ${RU_MONTHS_GENITIVE[date.getMonth()] ?? ''}`),
  notCountedTag: 'не учитывается',
  sendReport: 'Отправить отчёт',
  noTripsYet: 'Поездок пока нет',
  noTripsHint: 'Они появятся здесь, когда начнёшь поездку',
  showSample: 'Посмотреть пример отчёта',
  sampleTag: 'Пример',
  viewPdf: 'Посмотреть PDF',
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
  howTitle: 'Всё в двух кнопках',
  howSteps: [
    { title: 'Начать поездку', text: 'Километры и маршрут считаем сами.' },
    { title: 'Отчёты', text: 'Сам решаешь, какие поездки отправить, и можешь их поправить.' },
    { title: 'Отправить', text: 'Готовый отчёт одним тапом.' },
  ],
  addTripTitle: 'Новая поездка',
  addTripAction: 'Добавить',
  addTripButton: 'Добавить поездку',
  dayLabel: 'День',
  timeLabel: 'Время',
  timeNotSet: 'не указано',
  fromLabel: 'Откуда',
  toLabel: 'Куда',
  placePlaceholder: 'Например, Tallinn',
  addModes: { route: 'По маршруту', km: 'Ввести км', odometer: 'По одометру' },
  kmFieldLabel: 'Километры',
  odometerStartShort: 'Начало',
  odometerEndShort: 'Конец',
  optionalPurpose: 'Цель, необязательно',
  purposeLabel: 'Цель',
  routeCaption: 'по маршруту',
  routeApproxCaption: 'примерно',
  routeLoading: 'Считаем маршрут…',
  routeFailed: 'Маршрут не нашёлся - введите км',
  routeNeedsPlaces: 'Впишите, откуда и куда',
  manualTag: 'вручную',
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
  payChecks: ['Журнал, который примет бухгалтер и EMTA', 'Окупается с первой поездки', 'Без таблиц - одной кнопкой'],
  planYear: 'Год',
  getPlanYearPrice: (price, perMonth) => `${price} в год · ${perMonth} в месяц`,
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
  groupMoney: 'Деньги',
  rate: 'Ставка, €/км',
  limit: 'Лимит',
  getLimitPerMonth: (euro) => `${euro} € в месяц`,
  groupReport: 'Для отчёта',
  reportDetailsTitle: 'Для журнала нужно ещё',
  driver: 'Водитель',
  driverPlaceholder: 'Имя Фамилия',
  company: 'Фирма, которая платит компенсацию',
  companyPlaceholder: 'Название OÜ',
  companySearchHint: 'Начни вводить - найдём в бизнес-регистре',
  getRegCode: (code) => `Регистрационный код ${code}`,
  carPlate: 'Номер машины',
  carModel: 'Модель',
  odometerSettingsHint: 'Сверь с приборной панелью. Новые поездки продолжат отсюда.',
  groupApp: 'Приложение',
  accessTitle: 'Запись поездок',
  accessStatuses: {
    always: 'Сама, пока приложение свёрнуто, не закрыто',
    whenInUse: 'Только после «Начать поездку»',
    none: 'Геолокация выключена - км по одометру',
  },
  notificationsTitle: 'Уведомления',
  notificationsOn: 'Включены',
  notificationsOff: 'Выключены',
  motionTitle: 'Распознавать машину',
  motionStatuses: { authorized: 'Включено: велосипед и ходьба не попадут в журнал', denied: 'Выключено в настройках iOS', restricted: 'Недоступно', notDetermined: 'Не спрошено', unavailable: 'Недоступно на этом телефоне' },
  diagnosticsPushTest: 'Тест Live Activity через пуш',
  openSettings: 'Открыть настройки iOS',
  restartOnboarding: 'Пройти знакомство заново',
  unknownPlace: 'Без адреса',
  welcomeTitles: { ee: 'До 550 € в месяц за свою машину', fi: '0,55 € за каждый рабочий километр' },
  welcomeTexts: {
    ee: 'Если ездишь по работе на своей машине, можно получать компенсацию без налога. Нужен только журнал поездок - Oma Auto ведёт его за тебя.',
    fi: 'Если ездишь по работе на своей машине, можно получать kilometrikorvaus без налога. Нужен только журнал поездок - Oma Auto ведёт его за тебя.',
  },
  firstTripHint: 'Нажми, когда садишься в машину - остальное посчитаем сами',
  viewReports: 'Посмотреть отчёты',
  offerNotificationsText: 'Разреши уведомления - напомним о поездке, когда сядешь в машину.',
  offerMotionText: 'Разреши «Движение и фитнес» - велосипед и прогулки не попадут в журнал.',
  tripTime: 'время',
  planLifetime: 'Навсегда',
  getPlanLifetimePrice: (price) => `${price} один раз`,
  country: 'Страна',
  countryNames: { ee: 'Эстония', fi: 'Финляндия' },
  noLimit: 'без лимита',
  getRateHint: (rate) => `Максимум без налога - ${rate} €/км`,
  groupAutomation: 'Автоматика',
  groupSubscription: 'Подписка',
  changePlan: 'Сменить тариф',
  getPlanYearStorePrice: (price) => `${price} в год`,
  payBuy: 'Оформить',
  restoreNothing: 'Покупки не найдены',
  subscriptionNone: 'Без подписки',
  getSubscriptionUntil: (plan, date) => `Oma Auto Pro · ${plan}, до ${date}`,
  subscriptionLifetimeActive: 'Oma Auto Pro · навсегда',
  manageSubscription: 'Управлять подпиской',
  subscribe: 'Оформить Oma Auto Pro',
  dataLocal: 'Данные хранятся только на этом телефоне',
  carTripStartedTitle: 'Поездка началась',
  carTripStartedBody: 'Телефон подключился к машине. Поездка закончится сама, когда он отключится.',
  carNeverConnected: 'Подключения к машине ещё не было',
  getCarLastConnected: (dateTime) => `Последнее подключение к машине: ${dateTime}`,
  feedbackTitle: 'Написать нам',
  diagnosticsTitle: 'Диагностика',
  diagnosticsCopy: 'Скопировать',
  diagnosticsLabels: {
    location: 'Геолокация',
    updates: 'Запись геопозиции идёт',
    lastPoint: 'Последняя точка',
    pointsToday: 'Точек сегодня',
    autoTrip: 'Автопоездка',
    manualTrip: 'Поездка кнопкой',
    carNow: 'CarPlay сейчас',
    carLog: 'CarPlay подкл. / откл.',
    notifications: 'Уведомления',
    motion: 'Движение и фитнес',
    pushToken: 'Токен Live Activity',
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
};

const ET_MONTHS = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const ET_WEEKDAYS = ['pühapäev', 'esmaspäev', 'teisipäev', 'kolmapäev', 'neljapäev', 'reede', 'laupäev'];

const ET: Strings = {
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
  offerAutoText: 'Luba asukoht «Alati» - sõidud salvestuvad ise.',
  offerAutoTextAndroid: 'Luba asukoht «Alati lubatud» - sõidud salvestuvad ise.',
  trackingServiceTitle: 'Oma Auto märkab sõite',
  trackingServiceTripTitle: 'Sõit käib',
  trackingServiceBody: 'Kilomeetrid loetakse, kuni äpp on taustal.',
  offerAutoAction: 'Luba',
  offerDismissedNote: 'Saab sisse lülitada seadetes',
  previousMonth: 'Eelmine kuu',
  nextMonth: 'Järgmine kuu',
  inReport: 'aruandes',
  getTripsOf: (counted, all) => `${counted}/${all}`,
  getDayTitle: (date) => getCapitalized(`${ET_WEEKDAYS[date.getDay()] ?? ''}, ${date.getDate()}. ${ET_MONTHS[date.getMonth()] ?? ''}`),
  notCountedTag: 'ei arvestata',
  sendReport: 'Saada aruanne',
  noTripsYet: 'Sõite veel pole',
  noTripsHint: 'Need ilmuvad siia, kui alustad sõitu',
  showSample: 'Vaata aruande näidist',
  sampleTag: 'Näidis',
  viewPdf: 'Vaata PDF-i',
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
  howTitle: 'Kõik kahe nupuga',
  howSteps: [
    { title: 'Alusta sõitu', text: 'Kilomeetrid ja marsruudi loeme ise.' },
    { title: 'Aruanded', text: 'Sina otsustad, milliseid sõite saata, ja saad neid parandada.' },
    { title: 'Saada', text: 'Valmis aruanne ühe puudutusega.' },
  ],
  addTripTitle: 'Uus sõit',
  addTripAction: 'Lisa',
  addTripButton: 'Lisa sõit',
  dayLabel: 'Päev',
  timeLabel: 'Aeg',
  timeNotSet: 'määramata',
  fromLabel: 'Kust',
  toLabel: 'Kuhu',
  placePlaceholder: 'Näiteks Tallinn',
  addModes: { route: 'Marsruudi järgi', km: 'Sisesta km', odometer: 'Odomeetri järgi' },
  kmFieldLabel: 'Kilomeetrid',
  odometerStartShort: 'Algus',
  odometerEndShort: 'Lõpp',
  optionalPurpose: 'Eesmärk, valikuline',
  purposeLabel: 'Eesmärk',
  routeCaption: 'marsruudi järgi',
  routeApproxCaption: 'ligikaudu',
  routeLoading: 'Arvutame marsruuti…',
  routeFailed: 'Marsruuti ei leitud - sisesta km',
  routeNeedsPlaces: 'Kirjuta, kust ja kuhu',
  manualTag: 'käsitsi',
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
  payChecks: ['Päevik, mille raamatupidaja ja EMTA aktsepteerivad', 'Tasub end ära esimese sõiduga', 'Ilma tabeliteta - ühe nupuga'],
  planYear: 'Aasta',
  getPlanYearPrice: (price, perMonth) => `${price} aastas · ${perMonth} kuus`,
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
  groupMoney: 'Raha',
  rate: 'Määr, €/km',
  limit: 'Piir',
  getLimitPerMonth: (euro) => `${euro} € kuus`,
  groupReport: 'Aruande jaoks',
  reportDetailsTitle: 'Päeviku jaoks on veel vaja',
  driver: 'Juht',
  driverPlaceholder: 'Ees- ja perekonnanimi',
  company: 'Firma, mis maksab hüvitist',
  companyPlaceholder: 'OÜ nimi',
  companySearchHint: 'Hakka kirjutama - leiame äriregistrist',
  getRegCode: (code) => `Registrikood ${code}`,
  carPlate: 'Auto number',
  carModel: 'Mudel',
  odometerSettingsHint: 'Kontrolli armatuurlaualt. Uued sõidud jätkavad siit.',
  groupApp: 'Rakendus',
  accessTitle: 'Sõitude salvestamine',
  accessStatuses: {
    always: 'Ise, kui äpp on taustal, mitte suletud',
    whenInUse: 'Ainult pärast «Alusta sõitu»',
    none: 'Asukoht on väljas - km odomeetri järgi',
  },
  notificationsTitle: 'Teavitused',
  notificationsOn: 'Sees',
  notificationsOff: 'Väljas',
  motionTitle: 'Tunne auto ära',
  motionStatuses: { authorized: 'Sees: ratta- ja jalgsikäigud päevikusse ei lähe', denied: 'iOS-i seadetes välja lülitatud', restricted: 'Pole saadaval', notDetermined: 'Pole küsitud', unavailable: 'Selles telefonis pole saadaval' },
  diagnosticsPushTest: 'Live Activity testimine pushiga',
  openSettings: 'Ava iOS-i seaded',
  restartOnboarding: 'Läbi tutvustus uuesti',
  unknownPlace: 'Aadressita',
  welcomeTitles: { ee: 'Kuni 550 € kuus oma auto eest', fi: '0,55 € iga töökilomeetri eest' },
  welcomeTexts: {
    ee: 'Kui sõidad tööasjus oma autoga, saad hüvitist maksuvabalt. Vaja on ainult sõidupäevikut - Oma Auto peab seda sinu eest.',
    fi: 'Kui sõidad tööasjus oma autoga, saad kilometrikorvaus’t maksuvabalt. Vaja on ainult sõidupäevikut - Oma Auto peab seda sinu eest.',
  },
  firstTripHint: 'Vajuta, kui istud autosse - ülejäänu arvutame ise',
  viewReports: 'Vaata aruandeid',
  offerNotificationsText: 'Luba teavitused - tuletame sõitu meelde, kui istud autosse.',
  offerMotionText: 'Luba «Liikumine ja treening» - rattasõidud ja jalutuskäigud päevikusse ei lähe.',
  tripTime: 'aeg',
  planLifetime: 'Igaveseks',
  getPlanLifetimePrice: (price) => `${price} ühekordselt`,
  country: 'Riik',
  countryNames: { ee: 'Eesti', fi: 'Soome' },
  noLimit: 'piiranguta',
  getRateHint: (rate) => `Maksuvaba maksimum - ${rate} €/km`,
  groupAutomation: 'Automaatika',
  groupSubscription: 'Tellimus',
  changePlan: 'Muuda paketti',
  getPlanYearStorePrice: (price) => `${price} aastas`,
  payBuy: 'Telli',
  restoreNothing: 'Oste ei leitud',
  subscriptionNone: 'Tellimust pole',
  getSubscriptionUntil: (plan, date) => `Oma Auto Pro · ${plan}, kuni ${date}`,
  subscriptionLifetimeActive: 'Oma Auto Pro · igaveseks',
  manageSubscription: 'Halda tellimust',
  subscribe: 'Telli Oma Auto Pro',
  dataLocal: 'Andmed on ainult selles telefonis',
  carTripStartedTitle: 'Sõit algas',
  carTripStartedBody: 'Telefon ühendus autoga. Sõit lõpeb ise, kui ühendus katkeb.',
  carNeverConnected: 'Autoga pole veel ühendatud',
  getCarLastConnected: (dateTime) => `Viimane ühendus autoga: ${dateTime}`,
  feedbackTitle: 'Kirjuta meile',
  diagnosticsTitle: 'Diagnostika',
  diagnosticsCopy: 'Kopeeri',
  diagnosticsLabels: {
    location: 'Asukoht',
    updates: 'Asukoha salvestamine käib',
    lastPoint: 'Viimane punkt',
    pointsToday: 'Punkte täna',
    autoTrip: 'Automaatne sõit',
    manualTrip: 'Nupuga sõit',
    carNow: 'CarPlay praegu',
    carLog: 'CarPlay ühend. / lahut.',
    notifications: 'Teavitused',
    motion: 'Liikumine ja treening',
    pushToken: 'Live Activity token',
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
};

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const EN: Strings = {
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
  offerAutoText: 'Allow location «Always» - trips will record themselves.',
  offerAutoTextAndroid: 'Allow location «All the time» - trips will record themselves.',
  trackingServiceTitle: 'Oma Auto notices your trips',
  trackingServiceTripTitle: 'Trip in progress',
  trackingServiceBody: 'Kilometres are counted while the app is in the background.',
  offerAutoAction: 'Allow',
  offerDismissedNote: 'You can turn it on in settings',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  inReport: 'in the report',
  getTripsOf: (counted, all) => `${counted} of ${all}`,
  getDayTitle: (date) => `${EN_WEEKDAYS[date.getDay()] ?? ''}, ${date.getDate()} ${EN_MONTHS[date.getMonth()] ?? ''}`,
  notCountedTag: 'not counted',
  sendReport: 'Send the report',
  noTripsYet: 'No trips yet',
  noTripsHint: 'They will show up here once you start a trip',
  showSample: 'See a sample report',
  sampleTag: 'Sample',
  viewPdf: 'View PDF',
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
  howTitle: 'Everything in two buttons',
  howSteps: [
    { title: 'Start a trip', text: 'We count the kilometres and the route.' },
    { title: 'Reports', text: 'You decide which trips to send and can correct them.' },
    { title: 'Send', text: 'A ready report in one tap.' },
  ],
  addTripTitle: 'New trip',
  addTripAction: 'Add',
  addTripButton: 'Add a trip',
  dayLabel: 'Day',
  timeLabel: 'Time',
  timeNotSet: 'not set',
  fromLabel: 'From',
  toLabel: 'To',
  placePlaceholder: 'E.g. Tallinn',
  addModes: { route: 'By route', km: 'Enter km', odometer: 'By odometer' },
  kmFieldLabel: 'Kilometres',
  odometerStartShort: 'Start',
  odometerEndShort: 'End',
  optionalPurpose: 'Purpose, optional',
  purposeLabel: 'Purpose',
  routeCaption: 'by route',
  routeApproxCaption: 'approximately',
  routeLoading: 'Finding the route…',
  routeFailed: 'No route found - enter the km',
  routeNeedsPlaces: 'Enter where from and where to',
  manualTag: 'added',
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
  payChecks: ['A log your accountant and the tax office accept', 'Pays for itself with the first trip', 'No spreadsheets - one button'],
  planYear: 'Year',
  getPlanYearPrice: (price, perMonth) => `${price} a year · ${perMonth} a month`,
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
  groupMoney: 'Money',
  rate: 'Rate, €/km',
  limit: 'Limit',
  getLimitPerMonth: (euro) => `${euro} € a month`,
  groupReport: 'For the report',
  reportDetailsTitle: 'The log also needs',
  driver: 'Driver',
  driverPlaceholder: 'First and last name',
  company: 'Company paying the compensation',
  companyPlaceholder: 'Company name',
  companySearchHint: 'Start typing - we search the business register',
  getRegCode: (code) => `Registry code ${code}`,
  carPlate: 'Plate number',
  carModel: 'Model',
  odometerSettingsHint: 'Check it against the dashboard. New trips continue from here.',
  groupApp: 'App',
  accessTitle: 'Trip recording',
  accessStatuses: {
    always: 'Automatic while the app is in the background, not closed',
    whenInUse: 'Only after «Start a trip»',
    none: 'Location is off - km from the odometer',
  },
  notificationsTitle: 'Notifications',
  notificationsOn: 'On',
  notificationsOff: 'Off',
  motionTitle: 'Recognise the car',
  motionStatuses: { authorized: 'On: bike rides and walks stay out of the log', denied: 'Turned off in iOS settings', restricted: 'Not available', notDetermined: 'Not asked yet', unavailable: 'Not available on this phone' },
  diagnosticsPushTest: 'Test Live Activity via push',
  openSettings: 'Open iOS settings',
  restartOnboarding: 'Show the introduction again',
  unknownPlace: 'No address',
  welcomeTitles: { ee: 'Up to 550 € a month for your own car', fi: '0.55 € for every work kilometre' },
  welcomeTexts: {
    ee: 'If you drive your own car for work, you can get compensation tax-free. All it takes is a trip log - Oma Auto keeps it for you.',
    fi: 'If you drive your own car for work, you can get kilometrikorvaus tax-free. All it takes is a trip log - Oma Auto keeps it for you.',
  },
  firstTripHint: 'Tap when you get in the car - we count the rest',
  viewReports: 'See reports',
  offerNotificationsText: 'Allow notifications - we remind you about the trip when you get in the car.',
  offerMotionText: 'Allow Motion & Fitness - bike rides and walks stay out of the log.',
  tripTime: 'time',
  planLifetime: 'Lifetime',
  getPlanLifetimePrice: (price) => `${price} once`,
  country: 'Country',
  countryNames: { ee: 'Estonia', fi: 'Finland' },
  noLimit: 'no limit',
  getRateHint: (rate) => `Tax-free maximum - ${rate} €/km`,
  groupAutomation: 'Automation',
  groupSubscription: 'Subscription',
  changePlan: 'Change plan',
  getPlanYearStorePrice: (price) => `${price} a year`,
  payBuy: 'Subscribe',
  restoreNothing: 'No purchases found',
  subscriptionNone: 'No subscription',
  getSubscriptionUntil: (plan, date) => `Oma Auto Pro · ${plan}, until ${date}`,
  subscriptionLifetimeActive: 'Oma Auto Pro · lifetime',
  manageSubscription: 'Manage subscription',
  subscribe: 'Get Oma Auto Pro',
  dataLocal: 'Data is stored only on this phone',
  carTripStartedTitle: 'Trip started',
  carTripStartedBody: 'Your phone connected to the car. The trip ends by itself when it disconnects.',
  carNeverConnected: 'No car connection yet',
  getCarLastConnected: (dateTime) => `Last car connection: ${dateTime}`,
  feedbackTitle: 'Write to us',
  diagnosticsTitle: 'Diagnostics',
  diagnosticsCopy: 'Copy',
  diagnosticsLabels: {
    location: 'Location',
    updates: 'Location updates running',
    lastPoint: 'Last point',
    pointsToday: 'Points today',
    autoTrip: 'Auto trip',
    manualTrip: 'Manual trip',
    carNow: 'CarPlay now',
    carLog: 'CarPlay connect / disconnect',
    notifications: 'Notifications',
    motion: 'Motion & Fitness',
    pushToken: 'Live Activity token',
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
};

export const STRINGS_BY_LANGUAGE: Record<Language, Strings> = { ru: RU, et: ET, en: EN };
