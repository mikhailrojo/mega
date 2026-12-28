import { requireOptionalNativeModule } from 'expo';

export type DrivingRoutePoint = {
  latitude: number;
  longitude: number;
};

export type DrivingRoute = {
  distanceMeters: number;
  points: DrivingRoutePoint[];
};

type DrivingRouteNativeModule = {
  getDrivingRoute(fromLatitude: number, fromLongitude: number, toLatitude: number, toLongitude: number): Promise<DrivingRoute | null>;
};

const drivingRoute = requireOptionalNativeModule<DrivingRouteNativeModule>('DrivingRoute');

export const getDrivingRoute = async (from: DrivingRoutePoint, to: DrivingRoutePoint): Promise<DrivingRoute | null> => {
  if (drivingRoute === null) {
    return null;
  }
  try {
    return await drivingRoute.getDrivingRoute(from.latitude, from.longitude, to.latitude, to.longitude);
  } catch {
    return null;
  }
};
