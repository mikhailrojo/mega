import type { GridvoogSnapshot } from '../api/snapshot';
import type { Strings } from '../i18n/strings';
import { formatCents, formatSignedPercent } from '../format/format';

export type WidgetZoneRole = 'home' | 'neighbour' | 'other';

export type WidgetZone = {
  code: string;
  cents: string;
  share: number;
  role: WidgetZoneRole;
};

export type VoogridWidgetProps = {
  isEmpty: boolean;
  emptyText: string;
  percentLabel: string;
  caption: string;
  compareLabel: string;
  homeCents: string;
  neighbourCents: string;
  homeShare: number;
  neighbourShare: number;
  hourLabel: string;
  hourHomeCents: string;
  hourNeighbourCents: string;
  hourly: number[];
  currentHourIndex: number;
  zones: WidgetZone[];
  importPercent: number;
  importLabel: string;
};

export type VoogridWidgetEntry = {
  date: Date;
  props: VoogridWidgetProps;
};

const HOME_ZONE = 'EE';
const NEIGHBOUR_ZONE = 'FI';
const LINE_BREAK = '\n';
const SPACE = ' ';
const HOUR_LABEL_LENGTH = 2;

export const EMPTY_WIDGET_PROPS: VoogridWidgetProps = {
  isEmpty: true,
  emptyText: 'Voogrid',
  percentLabel: '',
  caption: '',
  compareLabel: 'EE vs FI',
  homeCents: '',
  neighbourCents: '',
  homeShare: 0,
  neighbourShare: 0,
  hourLabel: '',
  hourHomeCents: '',
  hourNeighbourCents: '',
  hourly: [],
  currentHourIndex: 0,
  zones: [],
  importPercent: 0,
  importLabel: '',
};

const getLocalDate = (moment: Date): string =>
  `${moment.getFullYear()}-${String(moment.getMonth() + 1).padStart(2, '0')}-${String(moment.getDate()).padStart(2, '0')}`;

const getHourStart = (moment: Date, hour: number): Date =>
  new Date(moment.getFullYear(), moment.getMonth(), moment.getDate(), hour, 0, 0, 0);

const getZoneRole = (code: string): WidgetZoneRole => {
  if (code === HOME_ZONE) {
    return 'home';
  }
  if (code === NEIGHBOUR_ZONE) {
    return 'neighbour';
  }
  return 'other';
};

const getBaseProps = (snapshot: GridvoogSnapshot, strings: Strings): VoogridWidgetProps => {
  const { prices } = snapshot;
  const homeAverage = prices.averages.EE ?? 0;
  const neighbourAverage = prices.averages.FI ?? 0;
  const maxAverage = Math.max(homeAverage, neighbourAverage, 1);
  const comparisonPercent = prices.comparison?.percent ?? 0;
  const homeHourly = prices.hourly.EE ?? [];
  const maxHourly = Math.max(1, ...homeHourly);
  const zoneEntries = Object.entries(prices.averages)
    .flatMap(([code, average]) => (average === undefined ? [] : [{ code, average }]))
    .sort((first, second) => second.average - first.average);
  const maxZoneAverage = Math.max(1, ...zoneEntries.map((zone) => zone.average));
  return {
    isEmpty: false,
    emptyText: '',
    percentLabel: formatSignedPercent(comparisonPercent),
    caption: (comparisonPercent >= 0 ? strings.comparisonMore : strings.comparisonLess).replace(LINE_BREAK, SPACE),
    compareLabel: `${HOME_ZONE} vs ${NEIGHBOUR_ZONE}`,
    homeCents: formatCents(homeAverage),
    neighbourCents: formatCents(neighbourAverage),
    homeShare: homeAverage / maxAverage,
    neighbourShare: neighbourAverage / maxAverage,
    hourLabel: '',
    hourHomeCents: '',
    hourNeighbourCents: '',
    hourly: homeHourly.map((price) => Math.max(0, price) / maxHourly),
    currentHourIndex: -1,
    zones: zoneEntries.map((zone) => ({
      code: zone.code,
      cents: formatCents(zone.average),
      share: zone.average / maxZoneAverage,
      role: getZoneRole(zone.code),
    })),
    importPercent: Math.round(snapshot.socket.importPercent),
    importLabel: strings.importLabel,
  };
};

const getHourProps = (baseProps: VoogridWidgetProps, snapshot: GridvoogSnapshot, hourIndex: number): VoogridWidgetProps => ({
  ...baseProps,
  currentHourIndex: hourIndex,
  hourLabel: snapshot.prices.hours.at(hourIndex) ?? '',
  hourHomeCents: formatCents(snapshot.prices.hourly.EE?.at(hourIndex) ?? 0),
  hourNeighbourCents: formatCents(snapshot.prices.hourly.FI?.at(hourIndex) ?? 0),
});

const getHourNumber = (hourLabel: string): number => Number(hourLabel.slice(0, HOUR_LABEL_LENGTH));

export const getWidgetTimeline = (snapshot: GridvoogSnapshot, strings: Strings, now: Date): VoogridWidgetEntry[] => {
  const baseProps = getBaseProps(snapshot, strings);
  if (snapshot.prices.date !== getLocalDate(now)) {
    return [{ date: now, props: baseProps }];
  }
  const currentHour = now.getHours();
  return snapshot.prices.hours.flatMap((hourLabel, hourIndex) => {
    const hour = getHourNumber(hourLabel);
    if (hour < currentHour) {
      return [];
    }
    const date = hour === currentHour ? now : getHourStart(now, hour);
    return [{ date, props: getHourProps(baseProps, snapshot, hourIndex) }];
  });
};
