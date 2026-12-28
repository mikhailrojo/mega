import { getParsedGroupCode } from '../group-code';
import type { MilestoneId } from '../milestones';
import type { Language } from './language';

type MilestoneWords = { name: string; than: string; until: string };

export type Strings = {
  decimalSeparator: string;
  secondsUnit: string;
  onboardingSoloTitle: string;
  onboardingSoloText: string;
  onboardingFriendsTitle: string;
  onboardingFriendsText: string;
  next: string;
  begin: string;
  appName: string;
  settings: string;
  runnerLabel: string;
  change: string;
  solo: string;
  runsCount: (count: number) => string;
  recordLabel: string;
  kmh: string;
  withFriends: string;
  groupCode: (code: string) => string;
  groupCodeText: (code: string) => string;
  groupClosed: string;
  closeGroup: string;
  closeGroupHint: string;
  closedLabel: string;
  codeAnimalLabel: string;
  placeOf: (place: number, total: number) => string;
  friendsInvite: string;
  friendsInviteAction: string;
  animalsPassed: (count: number, total: number) => string;
  run: string;
  whoRuns: string;
  profile: string;
  profileHint: string;
  noNameYet: string;
  needNameHint: string;
  collectionCardTitle: string;
  codeStartsWithAnimal: string;
  moreGroups: (count: number) => string;
  noRecordsYet: string;
  done: string;
  runsTitle: string;
  noRunsTitle: string;
  noRunsText: string;
  home: string;
  runsBack: string;
  getReady: string;
  go: string;
  goWord: string;
  cancel: string;
  faster: string;
  maximum: (speed: string) => string;
  finish: string;
  fasterThan: (milestone: MilestoneId) => string;
  untilNext: (milestone: MilestoneId, delta: string) => string;
  newRecord: string;
  newAnimal: (milestone: MilestoneId) => string;
  recordSoFar: (speed: string) => string;
  yourRun: string;
  maxLabel: string;
  average: string;
  placeInGroup: string;
  placeValue: (place: number, total: number) => string;
  again: string;
  collectionTitle: string;
  collectionCount: (count: number, total: number) => string;
  nextAnimal: string;
  nextAnimalLine: (milestone: MilestoneId, speed: number) => string;
  missing: (delta: string) => string;
  allAnimals: string;
  milestoneName: (milestone: MilestoneId) => string;
  groupLabel: string;
  invite: string;
  shareMessage: (code: string) => string;
  membersLive: (count: number) => string;
  offline: string;
  loading: string;
  runningNow: string;
  notRunYet: string;
  recordWord: string;
  you: string;
  leaveGroup: string;
  myGroups: string;
  groupsCount: (count: number) => string;
  addGroup: string;
  groupPlaceLine: (place: number, total: number) => string;
  setupTitle: string;
  yourName: string;
  namePlaceholder: string;
  yourAnimal: string;
  codeLabel: string;
  join: string;
  joining: string;
  createGroup: string;
  groupNotFound: string;
  noConnection: string;
  settingsTitle: string;
  youSection: string;
  name: string;
  languageSection: string;
  groupSection: string;
  noGroup: string;
  aboutSection: string;
  privacyPolicy: string;
  contactUs: string;
  version: string;
  feedbackPlaceholder: string;
  send: string;
  feedbackSent: string;
  locationDenied: string;
  today: string;
  stepOf: (step: number, total: number) => string;
  skip: string;
  fasterThanPlain: (milestone: MilestoneId) => string;
  passedCount: (count: number, total: number) => string;
  noAnimalsYet: string;
  firstRunHint: string;
  howWeRun: string;
  soloTitle: string;
  soloText: string;
  friendsTitle: string;
  friendsGroupLine: (digits: string, place: number | null, total: number) => string;
  runnerNow: (name: string) => string;
  soloChip: (record: string) => string;
  firstRunChip: string;
  runTip: string;
  nextLine: (milestone: MilestoneId, delta: string) => string;
  timeLabel: string;
  inGroup: string;
  nextCard: (milestone: MilestoneId, speed: number) => string;
  missingShort: (delta: string) => string;
  shareResult: (speed: string) => string;
  shareLabel: string;
  passedNote: string;
  laterNote: string;
  nextNote: (delta: string) => string;
  yesterday: string;
  recordBadge: string;
  runsSummary: (count: number, record: string) => string;
  membersCount: (count: number) => string;
  joinByCode: string;
  createNewGroup: string;
  setupHint: string;
  setupStepAnimal: string;
  setupStepDigits: string;
  youWillBe: string;
  profileSubtitle: string;
  animalSection: string;
  colorSection: string;
  hatSection: string;
  glassesSection: string;
  noHat: string;
  noGlasses: string;
  hatNames: Record<string, string>;
  glassesNames: Record<string, string>;
  colorNames: Record<string, string>;
  animalNames: Record<string, string>;
};

const RU_ANIMALS: Record<string, string> = { cat: 'Котик', bunny: 'Зайка', bear: 'Мишка', fox: 'Лиса', panda: 'Панда', frog: 'Лягушка', dog: 'Пёсик', pig: 'Хрюша', lion: 'Лёва', tiger: 'Тигрёнок', koala: 'Коала', unicorn: 'Единорог' };
const EN_ANIMALS: Record<string, string> = { cat: 'Kitty', bunny: 'Bunny', bear: 'Teddy', fox: 'Fox', panda: 'Panda', frog: 'Frog', dog: 'Puppy', pig: 'Piggy', lion: 'Lion', tiger: 'Tiger', koala: 'Koala', unicorn: 'Unicorn' };
const ET_ANIMALS: Record<string, string> = { cat: 'Kiisu', bunny: 'Jänku', bear: 'Mõmmi', fox: 'Rebane', panda: 'Panda', frog: 'Konn', dog: 'Kutsu', pig: 'Notsu', lion: 'Lõvi', tiger: 'Tiiger', koala: 'Koaala', unicorn: 'Ükssarvik' };

const RU_MILESTONES: Record<MilestoneId, MilestoneWords> = {
  penguin: { name: 'Пингвин', than: 'пингвина', until: 'пингвина' },
  mouse: { name: 'Мышь', than: 'мыши', until: 'мыши' },
  chicken: { name: 'Курица', than: 'курицы', until: 'курицы' },
  squirrel: { name: 'Белка', than: 'белки', until: 'белки' },
  elephant: { name: 'Слон', than: 'слона', until: 'слона' },
  giraffe: { name: 'Жираф', than: 'жирафа', until: 'жирафа' },
  bolt: { name: 'Чемпион мира', than: 'чемпиона мира', until: 'чемпиона мира' },
};

const EN_MILESTONES: Record<MilestoneId, MilestoneWords> = {
  penguin: { name: 'Penguin', than: 'a penguin', until: 'the penguin' },
  mouse: { name: 'Mouse', than: 'a mouse', until: 'the mouse' },
  chicken: { name: 'Chicken', than: 'a chicken', until: 'the chicken' },
  squirrel: { name: 'Squirrel', than: 'a squirrel', until: 'the squirrel' },
  elephant: { name: 'Elephant', than: 'an elephant', until: 'the elephant' },
  giraffe: { name: 'Giraffe', than: 'a giraffe', until: 'the giraffe' },
  bolt: { name: 'World champion', than: 'the world champion', until: 'the world champion' },
};

const ET_MILESTONES: Record<MilestoneId, MilestoneWords> = {
  penguin: { name: 'Pingviin', than: 'pingviin', until: 'pingviinini' },
  mouse: { name: 'Hiir', than: 'hiir', until: 'hiireni' },
  chicken: { name: 'Kana', than: 'kana', until: 'kanani' },
  squirrel: { name: 'Orav', than: 'orav', until: 'oravani' },
  elephant: { name: 'Elevant', than: 'elevant', until: 'elevandini' },
  giraffe: { name: 'Kaelkirjak', than: 'kaelkirjak', until: 'kaelkirjakuni' },
  bolt: { name: 'Maailmameister', than: 'maailmameister', until: 'maailmameistrini' },
};

const getCodeText = (code: string, animalNames: Record<string, string>): string => {
  const parsed = getParsedGroupCode(code);
  return parsed.animalId ? `${animalNames[parsed.animalId] ?? parsed.animalId} ${parsed.digits}` : parsed.digits;
};

const getRussianPlural = (count: number, one: string, few: string, many: string): string => {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) {
    return many;
  }
  if (last === 1) {
    return one;
  }
  return last >= 2 && last <= 4 ? few : many;
};

const ru: Strings = {
  decimalSeparator: ',',
  secondsUnit: 'с',
  onboardingSoloTitle: 'Узнай, как быстро ты бегаешь',
  onboardingSoloText: 'Беги с телефоном. Мы нарисуем график, запомним рекорд, а по дороге ты будешь обгонять зверей.',
  onboardingFriendsTitle: 'И кто быстрее из друзей',
  onboardingFriendsText: 'Создай группу и отправь друзьям код: зверёк и 4 цифры. Каждый бежит со своим телефоном, а рекорды видят все.',
  next: 'Дальше',
  begin: 'Начать',
  appName: 'Кто быстрее',
  settings: 'Настройки',
  runnerLabel: 'Бежит',
  change: 'Сменить',
  solo: 'ОДИН',
  runsCount: (count) => `${count} ${getRussianPlural(count, 'забег', 'забега', 'забегов')}`,
  recordLabel: 'км/ч рекорд',
  kmh: 'км/ч',
  withFriends: 'С ДРУЗЬЯМИ',
  groupCode: (code) => `Группа ${getCodeText(code, RU_ANIMALS)}`,
  groupCodeText: (code) => getCodeText(code, RU_ANIMALS),
  groupClosed: 'Группа закрыта, новых участников не пускают',
  closeGroup: 'Закрыть группу',
  closeGroupHint: 'Новые участники не смогут войти, даже если знают код',
  closedLabel: 'закрыта',
  codeAnimalLabel: 'Зверёк из кода',
  placeOf: (place, total) => `Ты ${place}-й из ${total}`,
  friendsInvite: 'Создай группу или войди по коду друга',
  friendsInviteAction: 'Начать',
  animalsPassed: (count, total) => `Зверей обогнал: ${count} из ${total}`,
  run: 'Бежать',
  whoRuns: 'Кто бежит?',
  profile: 'Профиль',
  profileHint: 'Так тебя видят друзья во всех группах. Новый зверёк будет бежать со следующего забега.',
  noNameYet: 'Как тебя зовут?',
  needNameHint: 'Сначала напиши имя в профиле, чтобы друзья тебя узнали',
  collectionCardTitle: 'КОГО ОБОГНАЛ',
  codeStartsWithAnimal: 'Код начинается со зверька',
  moreGroups: (count) => `и ещё ${count} ${getRussianPlural(count, 'группа', 'группы', 'групп')}`,
  noRecordsYet: 'Пока никто не бегал',
  done: 'Готово',
  runsTitle: 'Мои забеги',
  noRunsTitle: 'Пока ни одного забега',
  noRunsText: 'Нажми «Бежать» и беги. Здесь появится график твоей скорости.',
  home: '‹ Главная',
  runsBack: '‹ Забеги',
  getReady: 'Приготовься',
  go: 'Беги!',
  goWord: 'Марш!',
  cancel: 'Отмена',
  faster: 'Быстрее!',
  maximum: (speed) => `Максимум ${speed} км/ч`,
  finish: 'Финиш',
  fasterThan: (milestone) => `Быстрее ${RU_MILESTONES[milestone].than}!`,
  untilNext: (milestone, delta) => `До ${RU_MILESTONES[milestone].until} ${delta} км/ч`,
  newRecord: 'Новый рекорд',
  newAnimal: (milestone) => `Новый зверь: ${RU_MILESTONES[milestone].name.toLowerCase()}`,
  recordSoFar: (speed) => `Рекорд пока ${speed} км/ч`,
  yourRun: 'Забег',
  maxLabel: 'км/ч максимум',
  average: 'Средняя',
  placeInGroup: 'Место в группе',
  placeValue: (place, total) => `${place}-е из ${total}`,
  again: 'Ещё раз',
  collectionTitle: 'Кого ты обогнал',
  collectionCount: (count, total) => `${count} из ${total} зверей`,
  nextAnimal: 'Следующий',
  nextAnimalLine: (milestone, speed) => `${RU_MILESTONES[milestone].name}, ${speed} км/ч`,
  missing: (delta) => `Не хватает ${delta} км/ч до твоего рекорда`,
  allAnimals: 'Ты обогнал всех!',
  milestoneName: (milestone) => RU_MILESTONES[milestone].name,
  groupLabel: 'Группа',
  invite: 'Позвать друзей',
  shareMessage: (code) => `Давай узнаем, кто быстрее! Скачай «Кто быстрее» и введи код группы: ${getCodeText(code, RU_ANIMALS)}`,
  membersLive: (count) => `${count} ${getRussianPlural(count, 'участник', 'участника', 'участников')} · вживую`,
  offline: 'Нет связи, пробуем снова',
  loading: 'Загружаем…',
  runningNow: 'бежит сейчас',
  notRunYet: 'ещё не бегал',
  recordWord: 'рекорд',
  you: 'ты',
  leaveGroup: 'Выйти из группы',
  myGroups: 'Мои группы',
  groupsCount: (count) => `${count} ${getRussianPlural(count, 'группа', 'группы', 'групп')}`,
  addGroup: 'Добавить группу',
  groupPlaceLine: (place, total) => `ты ${place}-й из ${total}`,
  setupTitle: 'Бегать с друзьями',
  yourName: 'Как тебя зовут',
  namePlaceholder: 'Например, Саша',
  yourAnimal: 'Твой зверёк',
  codeLabel: 'Код группы, если друг уже создал: зверёк и 4 цифры',
  join: 'Войти по коду',
  joining: 'Подключаемся…',
  createGroup: 'Создать свою группу',
  groupNotFound: 'Группы с таким кодом нет',
  noConnection: 'Нет связи, попробуй ещё раз',
  settingsTitle: 'Настройки',
  youSection: 'ТЫ',
  name: 'Имя',
  languageSection: 'ЯЗЫК',
  groupSection: 'ГРУППА',
  noGroup: 'Пока без группы',
  aboutSection: 'О ПРИЛОЖЕНИИ',
  privacyPolicy: 'Политика конфиденциальности',
  contactUs: 'Написать нам',
  version: 'Версия',
  feedbackPlaceholder: 'Что понравилось, что сломалось, чего не хватает?',
  send: 'Отправить',
  feedbackSent: 'Спасибо! Сообщение отправлено',
  locationDenied: 'Разреши геопозицию в Настройках, без неё скорость не измерить',
  today: 'Сегодня',
  stepOf: (step, total) => `${step} из ${total}`,
  skip: 'Пропустить',
  fasterThanPlain: (milestone) => `Быстрее ${RU_MILESTONES[milestone].than}`,
  passedCount: (count, total) => `Обогнал ${count} из ${total} зверей`,
  noAnimalsYet: 'Пока никого не обогнал',
  firstRunHint: 'Беги, и тут появятся звери, которых ты обогнал',
  howWeRun: 'КАК БЕЖИМ?',
  soloTitle: 'Один',
  soloText: 'Побей свой рекорд',
  friendsTitle: 'С друзьями',
  friendsGroupLine: (digits, place, total) => (place === null ? `Группа ${digits}` : `Группа ${digits} · ты ${place}-й из ${total}`),
  runnerNow: (name) => `${name} бежит сейчас`,
  soloChip: (record) => `Бежишь один · рекорд ${record}`,
  firstRunChip: 'Первый забег',
  runTip: 'Беги по прямой на открытом месте, телефон держи с собой',
  nextLine: (milestone, delta) => `Следующий - ${RU_MILESTONES[milestone].name.toLowerCase()}, ещё ${delta}`,
  timeLabel: 'Время',
  inGroup: 'В группе',
  nextCard: (milestone, speed) => `Следующий - ${RU_MILESTONES[milestone].name.toLowerCase()}, ${speed} км/ч`,
  missingShort: (delta) => `Не хватает ${delta} км/ч`,
  shareResult: (speed) => `Я пробежал со скоростью ${speed} км/ч! А ты быстрее? Приложение «Кто быстрее»`,
  shareLabel: 'Поделиться',
  passedNote: 'обогнал',
  laterNote: 'потом',
  nextNote: (delta) => `ещё ${delta} км/ч`,
  yesterday: 'Вчера',
  recordBadge: 'РЕКОРД',
  runsSummary: (count, record) => `${count} ${getRussianPlural(count, 'забег', 'забега', 'забегов')} · рекорд ${record} км/ч`,
  membersCount: (count) => `${count} ${getRussianPlural(count, 'человек', 'человека', 'человек')}`,
  joinByCode: 'Вступить по коду',
  createNewGroup: 'Создать новую группу',
  setupHint: 'Спроси код у того, кто создал группу: зверёк и 4 цифры',
  setupStepAnimal: '1. КАКОЙ ЗВЕРЁК?',
  setupStepDigits: '2. КАКИЕ ЦИФРЫ?',
  youWillBe: 'В группе ты будешь',
  profileSubtitle: 'Так тебя увидят друзья в группе',
  animalSection: 'ЗВЕРЁК',
  colorSection: 'ЦВЕТ',
  hatSection: 'ШАПОЧКА',
  glassesSection: 'ОЧКИ',
  noHat: 'Без шапочки',
  noGlasses: 'Без очков',
  hatNames: { cap: 'Кепка', crown: 'Корона', party: 'Колпак', beanie: 'Шапка', bow: 'Бантик', headphones: 'Наушники' },
  glassesNames: { round: 'Круглые', sun: 'Тёмные', heart: 'Сердечки', star: 'Звёздочки', goggles: 'Маска' },
  colorNames: { '#F6EFE6': 'Песочный', '#FFE1DA': 'Персиковый', '#FFE9B8': 'Жёлтый', '#DDF3D2': 'Зелёный', '#D6ECFF': 'Голубой', '#E6DDFB': 'Сиреневый', '#FBD9EC': 'Розовый', '#E5E5EA': 'Серый' },
  animalNames: RU_ANIMALS,
};

const en: Strings = {
  decimalSeparator: '.',
  secondsUnit: 's',
  onboardingSoloTitle: 'Find out how fast you run',
  onboardingSoloText: 'Run with your phone. We draw your speed, keep your record, and you pass animals on the way.',
  onboardingFriendsTitle: 'And who is the fastest of your friends',
  onboardingFriendsText: 'Create a group and send friends the code: an animal and 4 digits. Everyone runs with their own phone and sees all records.',
  next: 'Next',
  begin: 'Start',
  appName: "Who's Faster",
  settings: 'Settings',
  runnerLabel: 'Running',
  change: 'Change',
  solo: 'SOLO',
  runsCount: (count) => `${count} ${count === 1 ? 'run' : 'runs'}`,
  recordLabel: 'km/h record',
  kmh: 'km/h',
  withFriends: 'WITH FRIENDS',
  groupCode: (code) => `Group ${getCodeText(code, EN_ANIMALS)}`,
  groupCodeText: (code) => getCodeText(code, EN_ANIMALS),
  groupClosed: 'This group is closed to new members',
  closeGroup: 'Close group',
  closeGroupHint: 'New members cannot join, even with the code',
  closedLabel: 'closed',
  codeAnimalLabel: 'Animal from the code',
  placeOf: (place, total) => `You are #${place} of ${total}`,
  friendsInvite: "Create a group or join with a friend's code",
  friendsInviteAction: 'Start',
  animalsPassed: (count, total) => `Animals passed: ${count} of ${total}`,
  run: 'Run',
  whoRuns: "Who's running?",
  profile: 'Profile',
  profileHint: 'This is how friends see you in all groups. A new animal runs from your next run.',
  noNameYet: "What's your name?",
  needNameHint: 'Add your name in the profile first so friends know you',
  collectionCardTitle: 'WHO YOU PASSED',
  codeStartsWithAnimal: 'The code starts with an animal',
  moreGroups: (count) => `and ${count} more ${count === 1 ? 'group' : 'groups'}`,
  noRecordsYet: 'Nobody has run yet',
  done: 'Done',
  runsTitle: 'My runs',
  noRunsTitle: 'No runs yet',
  noRunsText: 'Tap Run and go. Your speed chart will show up here.',
  home: '‹ Home',
  runsBack: '‹ Runs',
  getReady: 'Get ready',
  go: 'Run!',
  goWord: 'Go!',
  cancel: 'Cancel',
  faster: 'Faster!',
  maximum: (speed) => `Top ${speed} km/h`,
  finish: 'Finish',
  fasterThan: (milestone) => `Faster than ${EN_MILESTONES[milestone].than}!`,
  untilNext: (milestone, delta) => `${delta} km/h more to beat ${EN_MILESTONES[milestone].until}`,
  newRecord: 'New record',
  newAnimal: (milestone) => `New animal: ${EN_MILESTONES[milestone].name.toLowerCase()}`,
  recordSoFar: (speed) => `Record is ${speed} km/h`,
  yourRun: 'Run',
  maxLabel: 'km/h top',
  average: 'Average',
  placeInGroup: 'Place in group',
  placeValue: (place, total) => `#${place} of ${total}`,
  again: 'Run again',
  collectionTitle: 'Who you passed',
  collectionCount: (count, total) => `${count} of ${total} animals`,
  nextAnimal: 'Next',
  nextAnimalLine: (milestone, speed) => `${EN_MILESTONES[milestone].name}, ${speed} km/h`,
  missing: (delta) => `${delta} km/h above your record`,
  allAnimals: 'You passed everyone!',
  milestoneName: (milestone) => EN_MILESTONES[milestone].name,
  groupLabel: 'Group',
  invite: 'Invite friends',
  shareMessage: (code) => `Let's see who's faster! Get "Who's Faster" and enter group code: ${getCodeText(code, EN_ANIMALS)}`,
  membersLive: (count) => `${count} ${count === 1 ? 'runner' : 'runners'} · live`,
  offline: 'No connection, retrying',
  loading: 'Loading…',
  runningNow: 'running now',
  notRunYet: 'no runs yet',
  recordWord: 'record',
  you: 'you',
  leaveGroup: 'Leave group',
  myGroups: 'My groups',
  groupsCount: (count) => `${count} ${count === 1 ? 'group' : 'groups'}`,
  addGroup: 'Add a group',
  groupPlaceLine: (place, total) => `you are #${place} of ${total}`,
  setupTitle: 'Run with friends',
  yourName: 'Your name',
  namePlaceholder: 'For example, Sam',
  yourAnimal: 'Your animal',
  codeLabel: 'Group code, if a friend already made one: an animal and 4 digits',
  join: 'Join with code',
  joining: 'Connecting…',
  createGroup: 'Create my group',
  groupNotFound: 'No group with this code',
  noConnection: 'No connection, try again',
  settingsTitle: 'Settings',
  youSection: 'YOU',
  name: 'Name',
  languageSection: 'LANGUAGE',
  groupSection: 'GROUP',
  noGroup: 'No group yet',
  aboutSection: 'ABOUT',
  privacyPolicy: 'Privacy Policy',
  contactUs: 'Contact us',
  version: 'Version',
  feedbackPlaceholder: 'What do you like, what broke, what is missing?',
  send: 'Send',
  feedbackSent: 'Thank you! Message sent',
  locationDenied: 'Allow location in Settings, the speed cannot be measured without it',
  today: 'Today',
  stepOf: (step, total) => `${step} of ${total}`,
  skip: 'Skip',
  fasterThanPlain: (milestone) => `Faster than ${EN_MILESTONES[milestone].than}`,
  passedCount: (count, total) => `Passed ${count} of ${total} animals`,
  noAnimalsYet: 'No animals passed yet',
  firstRunHint: 'Run, and the animals you pass will show up here',
  howWeRun: 'HOW DO WE RUN?',
  soloTitle: 'Solo',
  soloText: 'Beat your record',
  friendsTitle: 'With friends',
  friendsGroupLine: (digits, place, total) => (place === null ? `Group ${digits}` : `Group ${digits} · you are #${place} of ${total}`),
  runnerNow: (name) => `${name} is running now`,
  soloChip: (record) => `Running solo · record ${record}`,
  firstRunChip: 'First run',
  runTip: 'Run straight in an open place and keep the phone with you',
  nextLine: (milestone, delta) => `Next: ${EN_MILESTONES[milestone].name.toLowerCase()}, ${delta} more`,
  timeLabel: 'Time',
  inGroup: 'In group',
  nextCard: (milestone, speed) => `Next: ${EN_MILESTONES[milestone].name.toLowerCase()}, ${speed} km/h`,
  missingShort: (delta) => `${delta} km/h to go`,
  shareResult: (speed) => `I ran ${speed} km/h! Are you faster? Who's Faster app`,
  shareLabel: 'Share',
  passedNote: 'passed',
  laterNote: 'later',
  nextNote: (delta) => `${delta} km/h to go`,
  yesterday: 'Yesterday',
  recordBadge: 'RECORD',
  runsSummary: (count, record) => `${count} ${count === 1 ? 'run' : 'runs'} · record ${record} km/h`,
  membersCount: (count) => `${count} ${count === 1 ? 'runner' : 'runners'}`,
  joinByCode: 'Join with code',
  createNewGroup: 'Create a new group',
  setupHint: 'Ask the group creator for the code: an animal and 4 digits',
  setupStepAnimal: '1. WHICH ANIMAL?',
  setupStepDigits: '2. WHICH DIGITS?',
  youWillBe: 'In the group you will be',
  profileSubtitle: 'This is how friends see you in a group',
  animalSection: 'ANIMAL',
  colorSection: 'COLOR',
  hatSection: 'HAT',
  glassesSection: 'GLASSES',
  noHat: 'No hat',
  noGlasses: 'No glasses',
  hatNames: { cap: 'Cap', crown: 'Crown', party: 'Party hat', beanie: 'Beanie', bow: 'Bow', headphones: 'Headphones' },
  glassesNames: { round: 'Round', sun: 'Sunglasses', heart: 'Hearts', star: 'Stars', goggles: 'Goggles' },
  colorNames: { '#F6EFE6': 'Sand', '#FFE1DA': 'Peach', '#FFE9B8': 'Yellow', '#DDF3D2': 'Green', '#D6ECFF': 'Blue', '#E6DDFB': 'Lilac', '#FBD9EC': 'Pink', '#E5E5EA': 'Gray' },
  animalNames: EN_ANIMALS,
};

const et: Strings = {
  decimalSeparator: ',',
  secondsUnit: 's',
  onboardingSoloTitle: 'Uuri, kui kiiresti sa jooksed',
  onboardingSoloText: 'Jookse telefoniga. Joonistame kiiruse graafiku, jätame rekordi meelde ja teel jõuad loomadest mööda.',
  onboardingFriendsTitle: 'Ja kes sõpradest on kiirem',
  onboardingFriendsText: 'Loo grupp ja saada sõpradele kood: loom ja 4 numbrit. Igaüks jookseb oma telefoniga ja kõik näevad rekordeid.',
  next: 'Edasi',
  begin: 'Alusta',
  appName: 'Kes on kiirem',
  settings: 'Seaded',
  runnerLabel: 'Jookseb',
  change: 'Muuda',
  solo: 'ÜKSI',
  runsCount: (count) => `${count} ${count === 1 ? 'jooks' : 'jooksu'}`,
  recordLabel: 'km/h rekord',
  kmh: 'km/h',
  withFriends: 'SÕPRADEGA',
  groupCode: (code) => `Grupp ${getCodeText(code, ET_ANIMALS)}`,
  groupCodeText: (code) => getCodeText(code, ET_ANIMALS),
  groupClosed: 'Grupp on uutele liikmetele suletud',
  closeGroup: 'Sulge grupp',
  closeGroupHint: 'Uued liikmed ei saa liituda, isegi koodiga',
  closedLabel: 'suletud',
  codeAnimalLabel: 'Loom koodist',
  placeOf: (place, total) => `Oled ${place}. ${total}-st`,
  friendsInvite: 'Loo grupp või liitu sõbra koodiga',
  friendsInviteAction: 'Alusta',
  animalsPassed: (count, total) => `Loomadest möödas: ${count}/${total}`,
  run: 'Jookse',
  whoRuns: 'Kes jookseb?',
  profile: 'Profiil',
  profileHint: 'Nii näevad sõbrad sind kõigis gruppides. Uus loom jookseb alates järgmisest jooksust.',
  noNameYet: 'Mis su nimi on?',
  needNameHint: 'Kirjuta esmalt profiili oma nimi, et sõbrad sind ära tunneksid',
  collectionCardTitle: 'KELLEST MÖÖDAS',
  codeStartsWithAnimal: 'Kood algab loomaga',
  moreGroups: (count) => `ja veel ${count} ${count === 1 ? 'grupp' : 'gruppi'}`,
  noRecordsYet: 'Keegi pole veel jooksnud',
  done: 'Valmis',
  runsTitle: 'Minu jooksud',
  noRunsTitle: 'Veel ühtegi jooksu',
  noRunsText: 'Vajuta «Jookse» ja jookse. Siia tuleb sinu kiiruse graafik.',
  home: '‹ Avaleht',
  runsBack: '‹ Jooksud',
  getReady: 'Valmis olla',
  go: 'Jookse!',
  goWord: 'Start!',
  cancel: 'Tühista',
  faster: 'Kiiremini!',
  maximum: (speed) => `Tipp ${speed} km/h`,
  finish: 'Finiš',
  fasterThan: (milestone) => `Kiirem kui ${ET_MILESTONES[milestone].than}!`,
  untilNext: (milestone, delta) => `${ET_MILESTONES[milestone].until.charAt(0).toUpperCase() + ET_MILESTONES[milestone].until.slice(1)} veel ${delta} km/h`,
  newRecord: 'Uus rekord',
  newAnimal: (milestone) => `Uus loom: ${ET_MILESTONES[milestone].name.toLowerCase()}`,
  recordSoFar: (speed) => `Rekord on ${speed} km/h`,
  yourRun: 'Jooks',
  maxLabel: 'km/h tipp',
  average: 'Keskmine',
  placeInGroup: 'Koht grupis',
  placeValue: (place, total) => `${place}. ${total}-st`,
  again: 'Veel kord',
  collectionTitle: 'Kellest jõudsid mööda',
  collectionCount: (count, total) => `${count}/${total} looma`,
  nextAnimal: 'Järgmine',
  nextAnimalLine: (milestone, speed) => `${ET_MILESTONES[milestone].name}, ${speed} km/h`,
  missing: (delta) => `Sinu rekordist ${delta} km/h kiirem`,
  allAnimals: 'Jõudsid kõigist mööda!',
  milestoneName: (milestone) => ET_MILESTONES[milestone].name,
  groupLabel: 'Grupp',
  invite: 'Kutsu sõpru',
  shareMessage: (code) => `Vaatame, kes on kiirem! Laadi alla «Kes on kiirem» ja sisesta grupi kood: ${getCodeText(code, ET_ANIMALS)}`,
  membersLive: (count) => `${count} jooksjat · reaalajas`,
  offline: 'Ühendus puudub, proovime uuesti',
  loading: 'Laadin…',
  runningNow: 'jookseb praegu',
  notRunYet: 'pole veel jooksnud',
  recordWord: 'rekord',
  you: 'sina',
  leaveGroup: 'Lahku grupist',
  myGroups: 'Minu grupid',
  groupsCount: (count) => `${count} ${count === 1 ? 'grupp' : 'gruppi'}`,
  addGroup: 'Lisa grupp',
  groupPlaceLine: (place, total) => `oled ${place}. ${total}-st`,
  setupTitle: 'Jookse sõpradega',
  yourName: 'Sinu nimi',
  namePlaceholder: 'Näiteks Mari',
  yourAnimal: 'Sinu loom',
  codeLabel: 'Grupi kood, kui sõber on selle juba loonud: loom ja 4 numbrit',
  join: 'Liitu koodiga',
  joining: 'Ühendan…',
  createGroup: 'Loo oma grupp',
  groupNotFound: 'Sellise koodiga gruppi pole',
  noConnection: 'Ühendus puudub, proovi uuesti',
  settingsTitle: 'Seaded',
  youSection: 'SINA',
  name: 'Nimi',
  languageSection: 'KEEL',
  groupSection: 'GRUPP',
  noGroup: 'Gruppi veel pole',
  aboutSection: 'RAKENDUSEST',
  privacyPolicy: 'Privaatsuspoliitika',
  contactUs: 'Kirjuta meile',
  version: 'Versioon',
  feedbackPlaceholder: 'Mis meeldis, mis läks katki, mis on puudu?',
  send: 'Saada',
  feedbackSent: 'Aitäh! Sõnum on saadetud',
  locationDenied: 'Luba seadetes asukoht, ilma selleta kiirust mõõta ei saa',
  today: 'Täna',
  stepOf: (step, total) => `${step}/${total}`,
  skip: 'Jäta vahele',
  fasterThanPlain: (milestone) => `Kiirem kui ${ET_MILESTONES[milestone].than}`,
  passedCount: (count, total) => `Möödas ${count} looma ${total}-st`,
  noAnimalsYet: 'Veel kellestki pole möödas',
  firstRunHint: 'Jookse ja siia tulevad loomad, kellest mööda jõudsid',
  howWeRun: 'KUIDAS JOOKSEME?',
  soloTitle: 'Üksi',
  soloText: 'Löö oma rekord',
  friendsTitle: 'Sõpradega',
  friendsGroupLine: (digits, place, total) => (place === null ? `Grupp ${digits}` : `Grupp ${digits} · oled ${place}. ${total}-st`),
  runnerNow: (name) => `${name} jookseb praegu`,
  soloChip: (record) => `Jooksed üksi · rekord ${record}`,
  firstRunChip: 'Esimene jooks',
  runTip: 'Jookse sirgelt avatud kohas ja hoia telefon enda juures',
  nextLine: (milestone, delta) => `Järgmine: ${ET_MILESTONES[milestone].name.toLowerCase()}, veel ${delta}`,
  timeLabel: 'Aeg',
  inGroup: 'Grupis',
  nextCard: (milestone, speed) => `Järgmine: ${ET_MILESTONES[milestone].name.toLowerCase()}, ${speed} km/h`,
  missingShort: (delta) => `Puudu ${delta} km/h`,
  shareResult: (speed) => `Jooksin ${speed} km/h! Kas sina oled kiirem? Rakendus «Kes on kiirem»`,
  shareLabel: 'Jaga',
  passedNote: 'möödas',
  laterNote: 'hiljem',
  nextNote: (delta) => `veel ${delta} km/h`,
  yesterday: 'Eile',
  recordBadge: 'REKORD',
  runsSummary: (count, record) => `${count} ${count === 1 ? 'jooks' : 'jooksu'} · rekord ${record} km/h`,
  membersCount: (count) => `${count} jooksjat`,
  joinByCode: 'Liitu koodiga',
  createNewGroup: 'Loo uus grupp',
  setupHint: 'Küsi koodi grupi loojalt: loom ja 4 numbrit',
  setupStepAnimal: '1. MILLINE LOOM?',
  setupStepDigits: '2. MILLISED NUMBRID?',
  youWillBe: 'Grupis oled sa',
  profileSubtitle: 'Nii näevad sõbrad sind grupis',
  animalSection: 'LOOM',
  colorSection: 'VÄRV',
  hatSection: 'MÜTS',
  glassesSection: 'PRILLID',
  noHat: 'Mütsita',
  noGlasses: 'Prillideta',
  hatNames: { cap: 'Nokamüts', crown: 'Kroon', party: 'Peomüts', beanie: 'Kootud müts', bow: 'Lips', headphones: 'Kõrvaklapid' },
  glassesNames: { round: 'Ümmargused', sun: 'Päikeseprillid', heart: 'Südamed', star: 'Tähed', goggles: 'Maskiprillid' },
  colorNames: { '#F6EFE6': 'Liiv', '#FFE1DA': 'Virsik', '#FFE9B8': 'Kollane', '#DDF3D2': 'Roheline', '#D6ECFF': 'Sinine', '#E6DDFB': 'Lilla', '#FBD9EC': 'Roosa', '#E5E5EA': 'Hall' },
  animalNames: ET_ANIMALS,
};

const STRINGS: Record<Language, Strings> = { ru, en, et };

export const getStrings = (language: Language): Strings => STRINGS[language];
