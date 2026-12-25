import type { PriceZone, VoogridSnapshot } from '../api/snapshot';
import type { Strings } from '../i18n/strings';
import { formatCents } from '../format/format';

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
  homeCents: string;
  neighbourCents: string;
  ratioLabel: string;
  ratioCaption: string;
  listTitle: string;
  zones: WidgetZone[];
};

export type VoogridWidgetEntry = {
  date: Date;
  props: VoogridWidgetProps;
};

type ZonePrice = {
  code: string;
  price: number;
};

const HOME_ZONE: PriceZone = 'EE';
const NEIGHBOUR_ZONE: PriceZone = 'FI';
const HOUR_LABEL_LENGTH = 2;
const RATIO_DECIMALS = 1;
const DECIMAL_SEPARATOR = ',';
const RATIO_ROUNDING_LIMIT = 10;
const CENTS_UNIT = '¢/kWh';

export const EMPTY_WIDGET_PROPS: VoogridWidgetProps = {
  isEmpty: true,
  emptyText: 'Voogu',
  homeCents: '',
  neighbourCents: '',
  ratioLabel: '',
  ratioCaption: '',
  listTitle: '',
  zones: [],
};

const getLocalDate = (moment: Date): string =>
  `${moment.getFullYear()}-${String(moment.getMonth() + 1).padStart(2, '0')}-${String(moment.getDate()).padStart(2, '0')}`;

const getHourStart = (moment: Date, hour: number): Date =>
  new Date(moment.getFullYear(), moment.getMonth(), moment.getDate(), hour, 0, 0, 0);

const getHourNumber = (hourLabel: string): number => Number(hourLabel.slice(0, HOUR_LABEL_LENGTH));

const getZoneRole = (code: string): WidgetZoneRole => {
  if (code === HOME_ZONE) {
    return 'home';
  }
  if (code === NEIGHBOUR_ZONE) {
    return 'neighbour';
  }
  return 'other';
};

export const getRatioLabel = (home: number, neighbour: number): string => {
  const high = Math.max(home, neighbour);
  const low = Math.min(home, neighbour);
  if (low <= 0) {
    return '-';
  }
  const ratio = high / low;
  return ratio >= RATIO_ROUNDING_LIMIT
    ? `×${Math.round(ratio)}`
    : `×${ratio.toFixed(RATIO_DECIMALS).replace('.', DECIMAL_SEPARATOR)}`;
};

const getProps = (zonePrices: ZonePrice[], strings: Strings): VoogridWidgetProps => {
  const home = zonePrices.find((zone) => zone.code === HOME_ZONE)?.price ?? 0;
  const neighbour = zonePrices.find((zone) => zone.code === NEIGHBOUR_ZONE)?.price ?? 0;
  const sortedZones = [...zonePrices].sort((first, second) => second.price - first.price);
  const maxPrice = Math.max(1, ...sortedZones.map((zone) => zone.price));
  return {
    isEmpty: false,
    emptyText: '',
    homeCents: formatCents(home),
    neighbourCents: formatCents(neighbour),
    ratioLabel: getRatioLabel(home, neighbour),
    ratioCaption: home >= neighbour ? strings.ratioMore : strings.ratioLess,
    listTitle: `${strings.now} · ${CENTS_UNIT}`,
    zones: sortedZones.map((zone) => ({
      code: zone.code,
      cents: formatCents(zone.price),
      share: Math.max(0, zone.price) / maxPrice,
      role: getZoneRole(zone.code),
    })),
  };
};

const getHourZonePrices = (snapshot: VoogridSnapshot, hourIndex: number): ZonePrice[] =>
  Object.entries(snapshot.prices.hourly).flatMap(([code, prices]) => {
    const price = prices?.at(hourIndex);
    return price === undefined ? [] : [{ code, price }];
  });

const getAverageZonePrices = (snapshot: VoogridSnapshot): ZonePrice[] =>
  Object.entries(snapshot.prices.averages).flatMap(([code, price]) => (price === undefined ? [] : [{ code, price }]));

export const getWidgetTimeline = (snapshot: VoogridSnapshot, strings: Strings, now: Date): VoogridWidgetEntry[] => {
  if (snapshot.prices.date !== getLocalDate(now)) {
    return [{ date: now, props: getProps(getAverageZonePrices(snapshot), strings) }];
  }
  const currentHour = now.getHours();
  return snapshot.prices.hours.flatMap((hourLabel, hourIndex) => {
    const hour = getHourNumber(hourLabel);
    if (hour < currentHour) {
      return [];
    }
    return [
      {
        date: hour === currentHour ? now : getHourStart(now, hour),
        props: getProps(getHourZonePrices(snapshot, hourIndex), strings),
      },
    ];
  });
};

export const getCurrentHourProps = (snapshot: VoogridSnapshot, strings: Strings, now: Date): VoogridWidgetProps =>
  getWidgetTimeline(snapshot, strings, now).at(0)?.props ?? EMPTY_WIDGET_PROPS;
