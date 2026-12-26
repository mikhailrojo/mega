import { MILLISECONDS_IN_HOUR, TWILIGHT_SUN_ELEVATION_DEGREES } from '../constants/virmalised.constants.js';
import type { AuroraStation, Coordinates } from '../domain/source-data.js';
import type { PushSubscriptionEntry } from '../../../push/domain/push.js';
import { getFirstNightDate } from '../builders/forecast.builder.js';
import { getDistanceKm } from '../model/distance.js';
import { getSunElevation } from '../model/sun.js';
import { ALERT_TEXTS } from './alert-texts.js';
import { getAlertLanguage, type AlertMessageText } from './alert-decision.js';

export type LiveAlert = {
  date: string;
  stationName: string;
};

export type LiveSky = {
  coordinates: Coordinates;
  cloudCover: number | undefined;
  nowMs: number;
};

const STATION_MAX_DISTANCE_KM = 300;
const STATION_MAX_AGE_MS = MILLISECONDS_IN_HOUR / 2;
const CLEAR_SKY_MAX_CLOUD_COVER = 50;

const getIsStationFresh = (station: AuroraStation, nowMs: number): boolean => nowMs - station.measuredAtMs <= STATION_MAX_AGE_MS;

export const getNearestStation = (stations: AuroraStation[], coordinates: Coordinates): AuroraStation | undefined =>
  stations
    .map((station) => ({ station, distanceKm: getDistanceKm(coordinates, station) }))
    .filter(({ distanceKm }) => distanceKm <= STATION_MAX_DISTANCE_KM)
    .reduce<{ station: AuroraStation; distanceKm: number } | undefined>(
      (nearest, candidate) => (!nearest || candidate.distanceKm < nearest.distanceKm ? candidate : nearest),
      undefined,
    )?.station;

export const getLiveAlert = (stations: AuroraStation[], { coordinates, cloudCover, nowMs }: LiveSky): LiveAlert | undefined => {
  const station = getNearestStation(stations, coordinates);
  if (!station || !station.isActive || !getIsStationFresh(station, nowMs)) {
    return undefined;
  }
  if (cloudCover === undefined || cloudCover > CLEAR_SKY_MAX_CLOUD_COVER) {
    return undefined;
  }
  if (getSunElevation(nowMs, coordinates) > TWILIGHT_SUN_ELEVATION_DEGREES) {
    return undefined;
  }
  return { date: getFirstNightDate(new Date(nowMs)), stationName: station.name };
};

export const getLiveAlertMessageText = (alert: LiveAlert, subscription: Pick<PushSubscriptionEntry, 'locale'>): AlertMessageText => {
  const texts = ALERT_TEXTS[getAlertLanguage(subscription.locale)];
  return { title: texts.liveTitle, body: texts.liveBody(alert.stationName, texts.lookNorth) };
};

export const getLiveAlertDedupeKey = (alert: LiveAlert): string => `live:${alert.date}`;
