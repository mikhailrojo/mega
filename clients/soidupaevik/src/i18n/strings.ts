export type Language = 'ru' | 'et' | 'en';

export type LanguageSetting = Language | 'auto';

export const LANGUAGES: Language[] = ['ru', 'et', 'en'];

export const LANGUAGE_NAMES: Record<LanguageSetting, string> = { auto: 'Auto', ru: 'Русский', et: 'Eesti', en: 'English' };

export type Strings = {
  work: string;
  personal: string;
  pending: string;
  manually: string;
  km: string;
  minutes: string;
  months: string[];
  purposes: string[];
  defaultPurpose: string;
  reviewBody: string;
  getReviewTitle: (km: string) => string;
  liveTitle: string;
  startTrip: string;
  tabTrips: string;
  tabReport: string;
  settings: string;
  done: string;
  cancel: string;
  next: string;
  start: string;
  allow: string;
  fillLater: string;
  welcomeTitle: string;
  welcomeText: string;
  howTitle: string;
  howSteps: { title: string; text: string }[];
  lawNote: string;
  carTitle: string;
  carPlate: string;
  carModel: string;
  odometerNowKm: string;
  payerTitle: string;
  driver: string;
  driverPlaceholder: string;
  company: string;
  companyPlaceholder: string;
  companySearchHint: string;
  getRegCode: (code: string) => string;
  modeTitle: string;
  modeAutoTitle: string;
  modeAutoText: string;
  modeManualTitle: string;
  modeManualText: string;
  permissionsNote: string;
  monthWorkKm: (km: string) => string;
  monthLeft: (euro: string) => string;
  swipeHint: string;
  foundAutomatically: string;
  ifWork: (km: string, euro: string) => string;
  noTrips: string;
  noTripsHint: string;
  trackingOffTitle: string;
  trackingOffText: string;
  trackingOffButton: string;
  odometerNow: string;
  odometerHint: string;
  odometerFirstHint: string;
  odometerLabel: string;
  purpose: string;
  confirmStart: string;
  driving: string;
  gpsKm: string;
  getStartOdometer: (odometer: string) => string;
  backgroundHint: string;
  finish: string;
  tripFinished: string;
  getGpsSum: (odometer: string, km: string) => string;
  odometerEnd: string;
  comment: string;
  commentPlaceholder: string;
  discardTrip: string;
  save: string;
  report: string;
  kmWork: string;
  toPay: string;
  getReportMeta: (driver: string, car: string, rate: string) => string;
  reportMissing: string;
  noWorkTrips: string;
  pdf: string;
  toAccountant: string;
  previousMonth: string;
  nextMonth: string;
  getRouteOdometer: (route: string, from: string, to: string) => string;
  date: string;
  compensation: string;
  kind: string;
  odometerStart: string;
  odometerFinish: string;
  edits: string;
  deleteTrip: string;
  deleteConfirm: string;
  deleteAction: string;
  editFields: Record<string, string>;
  recorded: (isManual: boolean) => string;
  autoDetection: string;
  autoDetectionText: string;
  odometerSettingsHint: string;
  rate: string;
  rateHint: string;
  regCode: string;
  accountantEmail: string;
  optional: string;
  language: string;
  privacyNote: string;
  unknownPlace: string;
  restartOnboarding: string;
  back: string;
  sampleBadge: string;
  sampleText: string;
  sampleHide: string;
  close: string;
  share: string;
};

const RU: Strings = {
  work: 'Работа',
  personal: 'Личное',
  pending: 'Нужно отметить',
  manually: 'вручную',
  km: 'км',
  minutes: 'мин',
  months: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  purposes: ['Клиент', 'Склад', 'Банк', 'Объект', 'Встреча', 'Закупка'],
  defaultPurpose: 'Клиент',
  reviewBody: 'Это была рабочая поездка?',
  getReviewTitle: (km) => `Поездка ${km} км закончилась`,
  liveTitle: 'Рабочая поездка',
  startTrip: 'Начать рабочую поездку',
  tabTrips: 'Поездки',
  tabReport: 'Отчёт',
  settings: 'Настройки',
  done: 'Готово',
  cancel: 'Отмена',
  next: 'Дальше',
  start: 'Начать',
  allow: 'Разрешить',
  fillLater: 'Заполнить позже',
  welcomeTitle: 'До 550 € в месяц без налога',
  welcomeText: 'Ездишь по работе на своей машине? Приложение ведёт sõidupäevik за тебя - фирма выплачивает компенсацию без налога.',
  howTitle: 'Три шага, и журнал готов',
  howSteps: [
    { title: 'Едешь', text: 'Телефон сам замечает поездку и записывает километры.' },
    { title: 'Помечаешь', text: 'Один свайп: работа или личное.' },
    { title: 'Получаешь', text: 'В конце месяца журнал уходит бухгалтеру, выплата - без налога.' },
  ],
  lawNote: 'По закону: до 0,50 €/км и не больше 550 € в месяц. В журнале нужны дата, цель и одометр в начале и конце каждой поездки.',
  carTitle: 'Твоя машина',
  carPlate: 'Номер',
  carModel: 'Модель',
  odometerNowKm: 'Одометр сейчас, км',
  payerTitle: 'Кто ездит и кто платит',
  driver: 'Водитель',
  driverPlaceholder: 'Имя Фамилия',
  company: 'Фирма, которая платит компенсацию',
  companyPlaceholder: 'Название OÜ',
  companySearchHint: 'Начни вводить - найдём в бизнес-регистре',
  getRegCode: (code) => `Регистрационный код ${code}`,
  modeTitle: 'Как записывать поездки',
  modeAutoTitle: 'Автоматически',
  modeAutoText: 'Поездки записываются сами. Ты только помечаешь работу и личное.',
  modeManualTitle: 'Кнопкой',
  modeManualText: 'Нажимаешь «начать» перед рабочей поездкой и подтверждаешь одометр.',
  permissionsNote: 'Дальше iOS спросит разрешения: геолокацию выбери «Всегда» - иначе поездки не найдутся, пока приложение закрыто. Маршруты хранятся только на телефоне.',
  monthWorkKm: (km) => `без налога · ${km} км рабочих поездок`,
  monthLeft: (euro) => `ещё ${euro} € до лимита 550 €`,
  swipeHint: 'вправо работа, влево личное',
  foundAutomatically: 'Найдена автоматически',
  ifWork: (km, euro) => `${km} км · если работа: +${euro} €`,
  noTrips: 'Пока ни одной поездки',
  noTripsHint: 'Включи автоопределение - поездки будут находиться сами. Или начни рабочую поездку кнопкой.',
  trackingOffTitle: 'Автоопределение выключено',
  trackingOffText: 'Нужна геолокация «Всегда», чтобы поездки находились сами, даже когда приложение закрыто.',
  trackingOffButton: 'Включить',
  odometerNow: 'Одометр сейчас',
  odometerHint: 'Подставили конец прошлой поездки. Сверь с приборной панелью.',
  odometerFirstHint: 'Посмотри на приборную панель и впиши пробег.',
  odometerLabel: 'Показания, км',
  purpose: 'Цель поездки',
  confirmStart: 'Верно, поехали',
  driving: 'Рабочая поездка идёт',
  gpsKm: 'км по GPS',
  getStartOdometer: (odometer) => `Старт: одометр ${odometer}`,
  backgroundHint: 'Можно убрать телефон - запись идёт в фоне',
  finish: 'Завершить',
  tripFinished: 'Поездка завершена',
  getGpsSum: (odometer, km) => `${odometer} + ${km} км по GPS`,
  odometerEnd: 'Одометр в конце, км',
  comment: 'Комментарий',
  commentPlaceholder: 'Например: встреча с клиентом',
  discardTrip: 'Не сохранять поездку',
  save: 'Сохранить в журнал',
  report: 'Журнал',
  kmWork: 'км по работе',
  toPay: 'к выплате',
  getReportMeta: (driver, car, rate) => `Водитель: ${driver} · ${car} · ${rate} €/км`,
  reportMissing: 'Для журнала нужны водитель, номер машины и фирма - заполни их в настройках.',
  noWorkTrips: 'В этом месяце рабочих поездок нет',
  pdf: 'PDF',
  toAccountant: 'Бухгалтеру',
  previousMonth: 'Предыдущий месяц',
  nextMonth: 'Следующий месяц',
  getRouteOdometer: (route, from, to) => `${route} · одометр ${from} → ${to}`,
  date: 'Дата',
  compensation: 'Компенсация',
  kind: 'Тип',
  odometerStart: 'Одометр начало',
  odometerFinish: 'Одометр конец',
  edits: 'История правок',
  deleteTrip: 'Удалить поездку',
  deleteConfirm: 'Поездка исчезнет из журнала. Запись об удалении останется в истории.',
  deleteAction: 'Удалить',
  editFields: { kind: 'тип', purpose: 'цель', odometerStart: 'одометр начало', odometerEnd: 'одометр конец', distanceKm: 'км' },
  recorded: (isManual) => `записано ${isManual ? 'вручную' : 'автоматически'}`,
  autoDetection: 'Автоопределение поездок',
  autoDetectionText: 'Поездки записываются сами, даже когда приложение закрыто',
  odometerSettingsHint: 'Сверь с приборной панелью. Новые поездки продолжат отсюда.',
  rate: 'Ставка, €/км',
  rateHint: 'Максимум без налога - 0,50 €/км',
  regCode: 'Регистрационный код',
  accountantEmail: 'Email бухгалтера',
  optional: 'необязательно',
  language: 'Язык',
  privacyNote: 'Данные хранятся только на этом телефоне. История правок поездок не удаляется - на случай проверки EMTA.',
  unknownPlace: 'Без адреса',
  restartOnboarding: 'Пройти онбординг заново',
  back: 'Назад',
  sampleBadge: 'пример',
  sampleText: 'Так будет выглядеть журнал месяца. Нажми PDF, чтобы увидеть документ для бухгалтера. Пример исчезнет, когда появятся твои рабочие поездки.',
  sampleHide: 'Убрать пример',
  close: 'Закрыть',
  share: 'Поделиться',
};

const ET: Strings = {
  work: 'Töö',
  personal: 'Isiklik',
  pending: 'Vajab märkimist',
  manually: 'käsitsi',
  km: 'km',
  minutes: 'min',
  months: ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'],
  purposes: ['Klient', 'Ladu', 'Pank', 'Objekt', 'Kohtumine', 'Ost'],
  defaultPurpose: 'Klient',
  reviewBody: 'Kas see oli töösõit?',
  getReviewTitle: (km) => `Sõit ${km} km lõppes`,
  liveTitle: 'Töösõit',
  startTrip: 'Alusta töösõitu',
  tabTrips: 'Sõidud',
  tabReport: 'Aruanne',
  settings: 'Seaded',
  done: 'Valmis',
  cancel: 'Tühista',
  next: 'Edasi',
  start: 'Alusta',
  allow: 'Luba',
  fillLater: 'Täidan hiljem',
  welcomeTitle: 'Kuni 550 € kuus maksuvabalt',
  welcomeText: 'Sõidad tööasjus oma autoga? Äpp peab sõidupäevikut sinu eest - firma maksab hüvitise maksuvabalt.',
  howTitle: 'Kolm sammu ja päevik on valmis',
  howSteps: [
    { title: 'Sõidad', text: 'Telefon märkab sõitu ise ja loeb kilomeetrid.' },
    { title: 'Märgid', text: 'Üks libistus: töö või isiklik.' },
    { title: 'Saad', text: 'Kuu lõpus läheb päevik raamatupidajale, hüvitis on maksuvaba.' },
  ],
  lawNote: 'Seaduse järgi: kuni 0,50 €/km ja mitte üle 550 € kuus. Päevikus peab olema kuupäev, eesmärk ning odomeetri näit iga sõidu alguses ja lõpus.',
  carTitle: 'Sinu auto',
  carPlate: 'Registreerimisnumber',
  carModel: 'Mudel',
  odometerNowKm: 'Odomeetri näit praegu, km',
  payerTitle: 'Kes sõidab ja kes maksab',
  driver: 'Juht',
  driverPlaceholder: 'Ees- ja perekonnanimi',
  company: 'Firma, mis maksab hüvitist',
  companyPlaceholder: 'OÜ nimi',
  companySearchHint: 'Hakka kirjutama - leiame äriregistrist',
  getRegCode: (code) => `Registrikood ${code}`,
  modeTitle: 'Kuidas sõite salvestada',
  modeAutoTitle: 'Automaatselt',
  modeAutoText: 'Sõidud salvestuvad ise. Sina märgid ainult töö ja isikliku.',
  modeManualTitle: 'Nupuga',
  modeManualText: 'Vajutad enne töösõitu «alusta» ja kinnitad odomeetri näidu.',
  permissionsNote: 'Edasi küsib iOS lubasid: asukoha jaoks vali «Alati» - muidu ei leita sõite, kui äpp on suletud. Marsruudid jäävad ainult telefoni.',
  monthWorkKm: (km) => `maksuvabalt · ${km} km tööd`,
  monthLeft: (euro) => `veel ${euro} € 550 € piirini`,
  swipeHint: 'paremale töö, vasakule isiklik',
  foundAutomatically: 'Leitud automaatselt',
  ifWork: (km, euro) => `${km} km · tööna: +${euro} €`,
  noTrips: 'Sõite veel pole',
  noTripsHint: 'Lülita automaatne tuvastus sisse - sõidud leitakse ise. Või alusta töösõitu nupuga.',
  trackingOffTitle: 'Automaatne tuvastus on väljas',
  trackingOffText: 'Asukoht «Alati» on vajalik, et sõidud leitaks ka siis, kui äpp on suletud.',
  trackingOffButton: 'Lülita sisse',
  odometerNow: 'Odomeeter praegu',
  odometerHint: 'Panime eelmise sõidu lõpu. Kontrolli armatuurlaualt.',
  odometerFirstHint: 'Vaata armatuurlauale ja sisesta läbisõit.',
  odometerLabel: 'Näit, km',
  purpose: 'Sõidu eesmärk',
  confirmStart: 'Õige, sõidame',
  driving: 'Töösõit käib',
  gpsKm: 'km GPS järgi',
  getStartOdometer: (odometer) => `Algus: odomeeter ${odometer}`,
  backgroundHint: 'Telefoni võib ära panna - salvestamine käib taustal',
  finish: 'Lõpeta',
  tripFinished: 'Sõit lõppes',
  getGpsSum: (odometer, km) => `${odometer} + ${km} km GPS järgi`,
  odometerEnd: 'Odomeeter lõpus, km',
  comment: 'Kommentaar',
  commentPlaceholder: 'Näiteks: kohtumine kliendiga',
  discardTrip: 'Ära salvesta sõitu',
  save: 'Salvesta päevikusse',
  report: 'Päevik',
  kmWork: 'km tööd',
  toPay: 'maksta',
  getReportMeta: (driver, car, rate) => `Juht: ${driver} · ${car} · ${rate} €/km`,
  reportMissing: 'Päeviku jaoks on vaja juhti, auto numbrit ja firmat - täida need seadetes.',
  noWorkTrips: 'Sel kuul töösõite pole',
  pdf: 'PDF',
  toAccountant: 'Raamatupidajale',
  previousMonth: 'Eelmine kuu',
  nextMonth: 'Järgmine kuu',
  getRouteOdometer: (route, from, to) => `${route} · odomeeter ${from} → ${to}`,
  date: 'Kuupäev',
  compensation: 'Hüvitis',
  kind: 'Liik',
  odometerStart: 'Odomeeter algus',
  odometerFinish: 'Odomeeter lõpp',
  edits: 'Muudatuste ajalugu',
  deleteTrip: 'Kustuta sõit',
  deleteConfirm: 'Sõit kaob päevikust. Kustutamise kirje jääb ajalukku.',
  deleteAction: 'Kustuta',
  editFields: { kind: 'liik', purpose: 'eesmärk', odometerStart: 'odomeeter algus', odometerEnd: 'odomeeter lõpp', distanceKm: 'km' },
  recorded: (isManual) => `salvestatud ${isManual ? 'käsitsi' : 'automaatselt'}`,
  autoDetection: 'Sõitude automaatne tuvastus',
  autoDetectionText: 'Sõidud salvestuvad ise ka siis, kui äpp on suletud',
  odometerSettingsHint: 'Kontrolli armatuurlaualt. Uued sõidud jätkavad siit.',
  rate: 'Määr, €/km',
  rateHint: 'Maksuvaba maksimum - 0,50 €/km',
  regCode: 'Registrikood',
  accountantEmail: 'Raamatupidaja e-post',
  optional: 'valikuline',
  language: 'Keel',
  privacyNote: 'Andmed on ainult selles telefonis. Sõitude muudatuste ajalugu ei kustutata - EMTA kontrolli jaoks.',
  unknownPlace: 'Aadressita',
  restartOnboarding: 'Läbi tutvustus uuesti',
  back: 'Tagasi',
  sampleBadge: 'näidis',
  sampleText: 'Nii näeb kuu päevik välja. Vajuta PDF, et näha dokumenti raamatupidajale. Näidis kaob, kui tekivad sinu töösõidud.',
  sampleHide: 'Peida näidis',
  close: 'Sulge',
  share: 'Jaga',
};

const EN: Strings = {
  work: 'Work',
  personal: 'Personal',
  pending: 'To classify',
  manually: 'manual',
  km: 'km',
  minutes: 'min',
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  purposes: ['Client', 'Warehouse', 'Bank', 'Site', 'Meeting', 'Purchase'],
  defaultPurpose: 'Client',
  reviewBody: 'Was it a work trip?',
  getReviewTitle: (km) => `Trip of ${km} km ended`,
  liveTitle: 'Work trip',
  startTrip: 'Start a work trip',
  tabTrips: 'Trips',
  tabReport: 'Report',
  settings: 'Settings',
  done: 'Done',
  cancel: 'Cancel',
  next: 'Next',
  start: 'Get started',
  allow: 'Allow',
  fillLater: 'Fill in later',
  welcomeTitle: 'Up to 550 € a month tax-free',
  welcomeText: 'Driving your own car for work? The app keeps your sõidupäevik - your company pays the compensation tax-free.',
  howTitle: 'Three steps to a ready log',
  howSteps: [
    { title: 'Drive', text: 'Your phone notices the trip and counts the kilometres.' },
    { title: 'Mark', text: 'One swipe: work or personal.' },
    { title: 'Get paid', text: 'At month end the log goes to your accountant, the payout is tax-free.' },
  ],
  lawNote: 'By law: up to 0.50 €/km and no more than 550 € a month. The log needs the date, purpose and odometer at the start and end of each trip.',
  carTitle: 'Your car',
  carPlate: 'Plate number',
  carModel: 'Model',
  odometerNowKm: 'Odometer now, km',
  payerTitle: 'Who drives and who pays',
  driver: 'Driver',
  driverPlaceholder: 'First and last name',
  company: 'Company paying the compensation',
  companyPlaceholder: 'Company name',
  companySearchHint: 'Start typing - we search the business register',
  getRegCode: (code) => `Registry code ${code}`,
  modeTitle: 'How to record trips',
  modeAutoTitle: 'Automatically',
  modeAutoText: 'Trips record themselves. You only mark work or personal.',
  modeManualTitle: 'With a button',
  modeManualText: 'Tap «start» before a work trip and confirm the odometer.',
  permissionsNote: 'iOS will now ask for permissions: choose «Always» for location, otherwise trips are missed while the app is closed. Routes stay on your phone.',
  monthWorkKm: (km) => `tax-free · ${km} km of work trips`,
  monthLeft: (euro) => `${euro} € left to the 550 € limit`,
  swipeHint: 'right work, left personal',
  foundAutomatically: 'Found automatically',
  ifWork: (km, euro) => `${km} km · as work: +${euro} €`,
  noTrips: 'No trips yet',
  noTripsHint: 'Turn on auto detection and trips will be found on their own. Or start a work trip with the button.',
  trackingOffTitle: 'Auto detection is off',
  trackingOffText: 'Location «Always» is needed to find trips even when the app is closed.',
  trackingOffButton: 'Turn on',
  odometerNow: 'Odometer now',
  odometerHint: 'We filled in the end of your last trip. Check it against the dashboard.',
  odometerFirstHint: 'Look at the dashboard and enter the mileage.',
  odometerLabel: 'Reading, km',
  purpose: 'Trip purpose',
  confirmStart: 'Correct, let’s go',
  driving: 'Work trip in progress',
  gpsKm: 'km by GPS',
  getStartOdometer: (odometer) => `Start: odometer ${odometer}`,
  backgroundHint: 'You can put the phone away - recording runs in the background',
  finish: 'Finish',
  tripFinished: 'Trip finished',
  getGpsSum: (odometer, km) => `${odometer} + ${km} km by GPS`,
  odometerEnd: 'Odometer at the end, km',
  comment: 'Comment',
  commentPlaceholder: 'For example: client meeting',
  discardTrip: 'Don’t save this trip',
  save: 'Save to the log',
  report: 'Log',
  kmWork: 'km of work',
  toPay: 'to pay',
  getReportMeta: (driver, car, rate) => `Driver: ${driver} · ${car} · ${rate} €/km`,
  reportMissing: 'The log needs the driver, plate number and company - fill them in settings.',
  noWorkTrips: 'No work trips this month',
  pdf: 'PDF',
  toAccountant: 'To accountant',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  getRouteOdometer: (route, from, to) => `${route} · odometer ${from} → ${to}`,
  date: 'Date',
  compensation: 'Compensation',
  kind: 'Type',
  odometerStart: 'Odometer start',
  odometerFinish: 'Odometer end',
  edits: 'Edit history',
  deleteTrip: 'Delete trip',
  deleteConfirm: 'The trip disappears from the log. A record of the deletion stays in the history.',
  deleteAction: 'Delete',
  editFields: { kind: 'type', purpose: 'purpose', odometerStart: 'odometer start', odometerEnd: 'odometer end', distanceKm: 'km' },
  recorded: (isManual) => `recorded ${isManual ? 'manually' : 'automatically'}`,
  autoDetection: 'Automatic trip detection',
  autoDetectionText: 'Trips record themselves, even when the app is closed',
  odometerSettingsHint: 'Check it against the dashboard. New trips continue from here.',
  rate: 'Rate, €/km',
  rateHint: 'Tax-free maximum - 0.50 €/km',
  regCode: 'Registry code',
  accountantEmail: 'Accountant email',
  optional: 'optional',
  language: 'Language',
  privacyNote: 'Data is stored only on this phone. Trip edit history is never deleted - in case of a tax audit.',
  unknownPlace: 'No address',
  restartOnboarding: 'Show the introduction again',
  back: 'Back',
  sampleBadge: 'sample',
  sampleText: 'This is how the monthly log will look. Tap PDF to see the document for your accountant. The sample disappears once you have your own work trips.',
  sampleHide: 'Hide sample',
  close: 'Close',
  share: 'Share',
};

export const STRINGS_BY_LANGUAGE: Record<Language, Strings> = { ru: RU, et: ET, en: EN };
