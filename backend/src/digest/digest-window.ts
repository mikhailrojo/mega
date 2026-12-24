const DIGEST_TIME_ZONE = 'Europe/Tallinn';
const DATE_LOCALE = 'en-CA';
const LABEL_LOCALE = 'ru-RU';
const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000;
const DAYS_IN_WEEK = 7;
const ISO_MONDAY = 1;
const ISO_SUNDAY = 7;
const NOON_UTC = 'T12:00:00Z';
const MIDNIGHT_UTC = 'T00:00:00Z';
const OFFSET_PREFIX = 'GMT';
const UTC_OFFSET = '+00:00';

export type DigestKind = 'daily' | 'weekly' | 'monthly';

export type DigestWindow = {
  kind: DigestKind;
  start: Date;
  end: Date;
  key: string;
  title: string;
};

const dateFormatter = new Intl.DateTimeFormat(DATE_LOCALE, { timeZone: DIGEST_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const offsetFormatter = new Intl.DateTimeFormat(DATE_LOCALE, { timeZone: DIGEST_TIME_ZONE, timeZoneName: 'longOffset' });
const dayLabelFormatter = new Intl.DateTimeFormat(LABEL_LOCALE, { timeZone: DIGEST_TIME_ZONE, day: 'numeric', month: 'short' });
const monthLabelFormatter = new Intl.DateTimeFormat(LABEL_LOCALE, { timeZone: DIGEST_TIME_ZONE, month: 'long', year: 'numeric' });

const getTallinnDate = (moment: Date): string => dateFormatter.format(moment);

const getShiftedDate = (date: string, days: number): string =>
  new Date(Date.parse(`${date}${NOON_UTC}`) + days * MILLISECONDS_IN_DAY).toISOString().slice(0, 10);

const getTallinnMidnight = (date: string): Date => {
  const zoneName = offsetFormatter.formatToParts(new Date(`${date}${MIDNIGHT_UTC}`)).find((part) => part.type === 'timeZoneName')?.value;
  const offset = zoneName?.replace(OFFSET_PREFIX, '') ?? '';
  return new Date(`${date}T00:00:00${offset === '' ? UTC_OFFSET : offset}`);
};

const getIsoWeekday = (date: string): number => {
  const weekday = new Date(`${date}${NOON_UTC}`).getUTCDay();
  return weekday === 0 ? ISO_SUNDAY : weekday;
};

const getMonthStart = (date: string): string => `${date.slice(0, 8)}01`;

const getPreviousMonthStart = (date: string): string => getMonthStart(getShiftedDate(getMonthStart(date), -1));

const getDayLabel = (moment: Date): string => dayLabelFormatter.format(moment);

export const getDigestWindow = (kind: DigestKind, now: Date): DigestWindow => {
  const today = getTallinnDate(now);
  if (kind === 'daily') {
    const startDate = getShiftedDate(today, -1);
    const start = getTallinnMidnight(startDate);
    return { kind, start, end: getTallinnMidnight(today), key: `${kind}:${startDate}`, title: `Итог дня · ${getDayLabel(start)}` };
  }
  if (kind === 'weekly') {
    const endDate = getShiftedDate(today, ISO_MONDAY - getIsoWeekday(today));
    const startDate = getShiftedDate(endDate, -DAYS_IN_WEEK);
    const start = getTallinnMidnight(startDate);
    const end = getTallinnMidnight(endDate);
    return {
      kind,
      start,
      end,
      key: `${kind}:${startDate}`,
      title: `Итог недели · ${getDayLabel(start)} - ${getDayLabel(getTallinnMidnight(getShiftedDate(endDate, -1)))}`,
    };
  }
  const startDate = getPreviousMonthStart(today);
  const start = getTallinnMidnight(startDate);
  return {
    kind,
    start,
    end: getTallinnMidnight(getMonthStart(today)),
    key: `${kind}:${startDate}`,
    title: `Итог месяца · ${monthLabelFormatter.format(start)}`,
  };
};
