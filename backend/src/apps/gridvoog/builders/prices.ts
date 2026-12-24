import { COMPARISON_ZONE, HOME_COUNTRY, MILLISECONDS_IN_HOUR, PERCENT } from '../constants/gridvoog.constants.js';
import type { PricePoint, PriceZone, ZonePrices } from '../domain/price-zone.js';
import type { PriceGap, PricesSnapshot } from '../domain/snapshot.js';
import type { TallinnDay } from '../domain/tallinn-day.js';
import { getTallinnClock } from '../utils/tallinn-time.js';

const PRICE_DECIMALS = 2;
const UNIT_EUR_MWH = 'EUR_MWH';

type ZoneEntry = [PriceZone, PricePoint[]];

const roundTo = (value: number, decimals: number): number => Number(value.toFixed(decimals));

const getAverage = (values: number[]): number =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

const getPointsInDay = (points: PricePoint[], day: TallinnDay): PricePoint[] =>
  points.filter((point) => point.timestampMs >= day.startMs && point.timestampMs < day.endMs);

const getHourCount = (day: TallinnDay): number => Math.round((day.endMs - day.startMs) / MILLISECONDS_IN_HOUR);

export const getHourlyAverages = (points: PricePoint[], day: TallinnDay): number[] => {
  const pointsInDay = getPointsInDay(points, day);
  return Array.from({ length: getHourCount(day) }, (_, hourIndex) => {
    const hourStart = day.startMs + hourIndex * MILLISECONDS_IN_HOUR;
    const hourPrices = pointsInDay
      .filter((point) => point.timestampMs >= hourStart && point.timestampMs < hourStart + MILLISECONDS_IN_HOUR)
      .map((point) => point.price);
    return roundTo(getAverage(hourPrices), PRICE_DECIMALS);
  });
};

const getZoneEntries = (prices: ZonePrices, day: TallinnDay): ZoneEntry[] =>
  Object.entries(prices)
    .map(([zone, points]): [string, PricePoint[]] => [zone, getPointsInDay(points ?? [], day)])
    .filter((entry): entry is ZoneEntry => entry[1].length > 0);

const getMaxGap = (home: number[], neighbour: number[], day: TallinnDay): PriceGap | null =>
  home.reduce<PriceGap | null>((bestGap, homePrice, hourIndex) => {
    const neighbourPrice = neighbour.at(hourIndex) ?? 0;
    if (neighbourPrice <= 0) {
      return bestGap;
    }
    const ratio = roundTo(homePrice / neighbourPrice, PRICE_DECIMALS);
    if (bestGap && bestGap.ratio >= ratio) {
      return bestGap;
    }
    return {
      hour: getTallinnClock(day.startMs + hourIndex * MILLISECONDS_IN_HOUR),
      home: homePrice,
      neighbour: neighbourPrice,
      ratio,
    };
  }, null);

export const getPricesSnapshot = (prices: ZonePrices, day: TallinnDay): PricesSnapshot => {
  const zoneEntries = getZoneEntries(prices, day);
  const averages = Object.fromEntries(
    zoneEntries.map(([zone, points]) => [zone, roundTo(getAverage(points.map((point) => point.price)), PRICE_DECIMALS)]),
  );
  const hourly = Object.fromEntries(zoneEntries.map(([zone, points]) => [zone, getHourlyAverages(points, day)]));
  const homeAverage = averages[HOME_COUNTRY];
  const comparisonAverage = averages[COMPARISON_ZONE];
  const homeHourly = hourly[HOME_COUNTRY];
  const comparisonHourly = hourly[COMPARISON_ZONE];
  return {
    date: day.date,
    unit: UNIT_EUR_MWH,
    averages,
    hourly,
    hours: Array.from({ length: getHourCount(day) }, (_, hourIndex) =>
      getTallinnClock(day.startMs + hourIndex * MILLISECONDS_IN_HOUR),
    ),
    comparison:
      homeAverage !== undefined && comparisonAverage !== undefined && comparisonAverage > 0
        ? { zone: COMPARISON_ZONE, percent: Math.round((homeAverage / comparisonAverage - 1) * PERCENT) }
        : null,
    maxGap: homeHourly && comparisonHourly ? getMaxGap(homeHourly, comparisonHourly, day) : null,
  };
};
