import {
  GEOMAGNETIC_POLE_LATITUDE,
  GEOMAGNETIC_POLE_LONGITUDE,
  HORIZON_VIEW_DEGREES,
  KP_SIGMOID_WIDTH,
  OVERHEAD_EDGE_AT_KP_ZERO,
  OVERHEAD_EDGE_DEGREES_PER_KP,
} from '../constants/virmalised.constants.js';
import type { Coordinates } from '../domain/source-data.js';
import { toDegrees, toRadians } from './angles.js';

export const getGeomagneticLatitude = ({ latitude, longitude }: Coordinates): number => {
  const latitudeRadians = toRadians(latitude);
  const poleLatitudeRadians = toRadians(GEOMAGNETIC_POLE_LATITUDE);
  const longitudeDifference = toRadians(longitude - GEOMAGNETIC_POLE_LONGITUDE);
  const sine =
    Math.sin(latitudeRadians) * Math.sin(poleLatitudeRadians) +
    Math.cos(latitudeRadians) * Math.cos(poleLatitudeRadians) * Math.cos(longitudeDifference);
  return toDegrees(Math.asin(sine));
};

export const getKpNeeded = (geomagneticLatitude: number): number =>
  Math.max(0, (OVERHEAD_EDGE_AT_KP_ZERO - Math.abs(geomagneticLatitude) - HORIZON_VIEW_DEGREES) / OVERHEAD_EDGE_DEGREES_PER_KP);

export const getActivityChance = (kp: number, kpNeeded: number): number =>
  1 / (1 + Math.exp(-(kp - kpNeeded) / KP_SIGMOID_WIDTH));
