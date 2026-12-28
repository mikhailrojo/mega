import * as Location from 'expo-location';

import { getDrivingRoute, type DrivingRoutePoint } from '../../modules/driving-route';
import { METERS_PER_KM } from '../constants';
import { getApproximateRoadKm } from './added-trip';

export type AddedTripRoute = {
  km: number;
  isApproximate: boolean;
  from: DrivingRoutePoint;
  to: DrivingRoutePoint;
  points: DrivingRoutePoint[];
};

const getPlacePoint = async (placeName: string): Promise<DrivingRoutePoint | null> => {
  try {
    const results = await Location.geocodeAsync(placeName.trim());
    const first = results.at(0);
    return first === undefined ? null : { latitude: first.latitude, longitude: first.longitude };
  } catch {
    return null;
  }
};

export const getAddedTripRoute = async (fromName: string, toName: string): Promise<AddedTripRoute | null> => {
  if (fromName.trim() === '' || toName.trim() === '') {
    return null;
  }
  const [from, to] = await Promise.all([getPlacePoint(fromName), getPlacePoint(toName)]);
  if (from === null || to === null) {
    return null;
  }
  const drivingRoute = await getDrivingRoute(from, to);
  if (drivingRoute === null) {
    return { km: getApproximateRoadKm(from, to), isApproximate: true, from, to, points: [] };
  }
  return { km: drivingRoute.distanceMeters / METERS_PER_KM, isApproximate: false, from, to, points: drivingRoute.points };
};
