import {
  CLIMATE_CLOUD_COVER,
  CLOUD_EXPONENT,
  FULL_DARK_SUN_ELEVATION_DEGREES,
  KP_BLOCK_HOURS,
  MILLISECONDS_IN_HOUR,
  NIGHT_HOURS,
  NIGHT_ROLLOVER_HOURS,
  NIGHT_START_HOUR_UTC,
  NIGHTS_COUNT,
  OUTLOOK_KP_OFFSET,
  PERCENT,
  SOURCE_NOAA,
  SOURCE_OPEN_METEO,
  TWILIGHT_SUN_ELEVATION_DEGREES,
  WINDOW_MIN_CHANCE,
  WINDOW_SHARE_OF_BEST,
} from '../constants/virmalised.constants.js';
import type { ForecastNight, NightConfidence, VirmalisedForecast } from '../domain/forecast.js';
import type { CloudHour, Coordinates, KpBlock, OutlookDay, SourceData } from '../domain/source-data.js';
import { getActivityChance, getGeomagneticLatitude, getKpNeeded } from '../model/geomagnetic.js';
import { getSunElevation } from '../model/sun.js';
import { getMoon } from '../model/moon.js';

const HOURS_IN_DAY = 24;
const DATE_LENGTH = 10;
const KP_BLOCK_MS = KP_BLOCK_HOURS * MILLISECONDS_IN_HOUR;
const DAY_MS = HOURS_IN_DAY * MILLISECONDS_IN_HOUR;
const COORDINATE_DECIMALS = 2;

type NightContext = {
  coordinates: Coordinates;
  kpNeeded: number;
  kpBlocks: KpBlock[];
  outlookKpByDate: Map<string, number>;
  cloudCoverByTime: Map<number, number>;
};

type HourChance = {
  timeMs: number;
  chance: number;
};

type DarkHour = {
  timeMs: number;
  darknessShare: number;
};

const toUtcDate = (timeMs: number): string => new Date(timeMs).toISOString().slice(0, DATE_LENGTH);

const roundTo = (value: number, decimals: number): number => Number(value.toFixed(decimals));

const getBlockKp = (timeMs: number, kpBlocks: KpBlock[]): number | undefined =>
  kpBlocks.find((block) => block.startMs <= timeMs && timeMs < block.startMs + KP_BLOCK_MS)?.kp;

const getHourKp = (timeMs: number, context: NightContext): number | undefined => {
  const blockKp = getBlockKp(timeMs, context.kpBlocks);
  if (blockKp !== undefined) {
    return blockKp;
  }
  const outlookKp = context.outlookKpByDate.get(toUtcDate(timeMs));
  return outlookKp === undefined ? undefined : outlookKp - OUTLOOK_KP_OFFSET;
};

const getClearSkyShare = (cloudCover: number): number => Math.pow(1 - cloudCover / PERCENT, CLOUD_EXPONENT);

export const getDarknessShare = (sunElevation: number): number =>
  Math.min(1, Math.max(0, (TWILIGHT_SUN_ELEVATION_DEGREES - sunElevation) / (TWILIGHT_SUN_ELEVATION_DEGREES - FULL_DARK_SUN_ELEVATION_DEGREES)));

const getHourChance = ({ timeMs, darknessShare }: DarkHour, context: NightContext): number => {
  const kp = getHourKp(timeMs, context);
  if (kp === undefined) {
    return 0;
  }
  const cloudCover = context.cloudCoverByTime.get(timeMs) ?? CLIMATE_CLOUD_COVER;
  return getActivityChance(kp, context.kpNeeded) * getClearSkyShare(cloudCover) * darknessShare;
};

const getConfidence = (hoursMs: number[], kpBlocks: KpBlock[]): NightConfidence =>
  hoursMs.every((timeMs) => getBlockKp(timeMs, kpBlocks) !== undefined) ? 'forecast' : 'outlook';

const getWindow = (hourChances: HourChance[], bestChance: number): Pick<ForecastNight, 'windowStart' | 'windowEnd'> => {
  if (bestChance < WINDOW_MIN_CHANCE) {
    return { windowStart: null, windowEnd: null };
  }
  const threshold = Math.max(WINDOW_MIN_CHANCE, bestChance * WINDOW_SHARE_OF_BEST);
  const windowHours = hourChances.filter((hourChance) => hourChance.chance >= threshold);
  const firstHour = windowHours.at(0);
  const lastHour = windowHours.at(-1);
  if (!firstHour || !lastHour) {
    return { windowStart: null, windowEnd: null };
  }
  return {
    windowStart: new Date(firstHour.timeMs).toISOString(),
    windowEnd: new Date(lastHour.timeMs + MILLISECONDS_IN_HOUR).toISOString(),
  };
};

const buildNight = (date: string, context: NightContext): ForecastNight => {
  const nightStartMs = Date.parse(`${date}T${String(NIGHT_START_HOUR_UTC).padStart(2, '0')}:00:00Z`);
  const nightHoursMs = Array.from({ length: NIGHT_HOURS }, (_, index) => nightStartMs + index * MILLISECONDS_IN_HOUR);
  const darkHours = nightHoursMs
    .map((timeMs) => ({ timeMs, darknessShare: getDarknessShare(getSunElevation(timeMs, context.coordinates)) }))
    .filter((darkHour) => darkHour.darknessShare > 0);
  const darkHoursMs = darkHours.map((darkHour) => darkHour.timeMs);
  const hourChances = darkHours.map((darkHour) => ({ timeMs: darkHour.timeMs, chance: getHourChance(darkHour, context) }));
  const bestChance = hourChances.reduce((best, hourChance) => Math.max(best, hourChance.chance), 0);
  return {
    date,
    chance: Math.round(bestChance * PERCENT),
    confidence: getConfidence(darkHoursMs.length > 0 ? darkHoursMs : nightHoursMs, context.kpBlocks),
    isDark: darkHoursMs.length > 0,
    ...getWindow(hourChances, bestChance),
    ...getMoon(nightStartMs),
  };
};

const getOutlookKpByDate = (outlookDays: OutlookDay[]): Map<string, number> =>
  new Map(outlookDays.map((outlookDay) => [outlookDay.date, outlookDay.largestKp]));

const getCloudCoverByTime = (cloudHours: CloudHour[]): Map<number, number> =>
  new Map(cloudHours.map((cloudHour) => [cloudHour.timeMs, cloudHour.cloudCover]));

export const getFirstNightDate = (generatedAt: Date): string =>
  toUtcDate(generatedAt.getTime() - NIGHT_ROLLOVER_HOURS * MILLISECONDS_IN_HOUR);

export const buildForecast = ({ generatedAt, coordinates, spaceWeather, cloudHours }: SourceData): VirmalisedForecast => {
  const geomagneticLatitude = getGeomagneticLatitude(coordinates);
  const kpNeeded = getKpNeeded(geomagneticLatitude);
  const context: NightContext = {
    coordinates,
    kpNeeded,
    kpBlocks: spaceWeather.kpBlocks,
    outlookKpByDate: getOutlookKpByDate(spaceWeather.outlookDays),
    cloudCoverByTime: getCloudCoverByTime(cloudHours),
  };
  const firstNightMs = Date.parse(`${getFirstNightDate(generatedAt)}T00:00:00Z`);
  const nights = Array.from({ length: NIGHTS_COUNT }, (_, index) => buildNight(toUtcDate(firstNightMs + index * DAY_MS), context));
  return {
    generatedAt: generatedAt.toISOString(),
    location: {
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      geomagneticLatitude: roundTo(geomagneticLatitude, COORDINATE_DECIMALS),
      kpNeeded: roundTo(kpNeeded, COORDINATE_DECIMALS),
    },
    nights,
    sources: [SOURCE_NOAA, SOURCE_OPEN_METEO],
  };
};
