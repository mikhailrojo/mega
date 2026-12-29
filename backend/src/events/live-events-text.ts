import type { EventRecord } from './event-input.js';

const DEVICE_LABEL_LENGTH = 6;
const DETAIL_MAX_LENGTH = 40;
const UNKNOWN_VALUE = '??';
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;
const FLAG_LETTER_OFFSET = 127397;
const PLATFORM_LABELS: Record<string, string> = { ios: 'iPhone', android: 'Android' };
const SOURCE_LABELS: Record<string, string> = {
  manual: 'кнопкой',
  auto: 'сама',
  carplay: 'от машины',
  shortcut: 'из Команд',
  widget: 'с виджета',
  standstill: 'по стоянке',
};

const EVENT_LABELS: Record<string, string> = {
  app_open: 'открыл приложение',
  onboarding_done: 'прошёл знакомство',
  language_changed: 'сменил язык',
  country_changed: 'сменил страну',
  trip_started: 'поездка началась',
  trip_saved: 'поездка сохранена',
  trip_added: 'добавил поездку вручную',
  trip_ignored_toggled: 'поменял «не учитывать»',
  report_opened: 'открыл отчёты',
  sample_report_opened: 'открыл пример отчёта',
  report_sent: 'выгрузил отчёт',
  paywall_shown: 'увидел тарифы',
  purchase_started: 'начал покупку',
  purchase_done: 'КУПИЛ',
  carplay_connected: 'подключился к машине',
  carplay_disconnected: 'отключился от машины',
  shortcut_run: 'сработала Команда',
  shortcut_guide_opened: 'открыл инструкцию автозапуска',
  feedback_sent: 'отправил отзыв',
};

const HIDDEN_EVENTS = ['permission_offer_shown', 'permission_offer_accepted', 'permission_offer_dismissed'];

const getText = (value: unknown): string => (typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, DETAIL_MAX_LENGTH) : '');

const getDetails = ({ payload }: EventRecord): string => {
  const source = getText(payload['source']);
  const km = getText(payload['km']);
  return [
    SOURCE_LABELS[source] ?? source,
    km === '' ? '' : `${km} км`,
    getText(payload['plan']),
    getText(payload['language']),
    getText(payload['country']),
    getText(payload['format']),
  ]
    .filter((detail) => detail !== '')
    .join(', ');
};

const getCountryText = (country: string | null): string =>
  country !== null && COUNTRY_CODE_PATTERN.test(country)
    ? `${String.fromCodePoint(...[...country].map((letter) => letter.charCodeAt(0) + FLAG_LETTER_OFFSET))} ${country}`
    : UNKNOWN_VALUE;

const getEventLine = (event: EventRecord): string => {
  const details = getDetails(event);
  return `${EVENT_LABELS[event.type] ?? event.type}${details === '' ? '' : ` (${details})`}`;
};

const getCountedLines = (lines: string[]): string[] =>
  [...new Set(lines)].map((line) => {
    const count = lines.filter((otherLine) => otherLine === line).length;
    return count === 1 ? `- ${line}` : `- ${line} ×${count}`;
  });

export const getLiveEventsText = (appLabel: string, events: EventRecord[], isNewDevice: boolean): string | null => {
  const lines = getCountedLines(events.filter((event) => !HIDDEN_EVENTS.includes(event.type)).map(getEventLine));
  const lastEvent = events.at(-1);
  if (lastEvent === undefined || lines.length === 0) {
    return null;
  }
  const platform = PLATFORM_LABELS[lastEvent.platform ?? ''] ?? UNKNOWN_VALUE;
  const title = [appLabel, platform, getCountryText(lastEvent.country), lastEvent.appVersion ?? UNKNOWN_VALUE, lastEvent.deviceUuid.slice(0, DEVICE_LABEL_LENGTH)].join(' · ');
  return [title, ...(isNewDevice ? ['Новый пользователь'] : []), ...lines].join('\n');
};
