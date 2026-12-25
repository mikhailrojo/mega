import { TRIP_GAP_MS } from '../constants';
import type { LastTripPoint, SpeedSegment, TripCamera, TripPoint } from './trip';

const TILE_SIZE_POINTS = 256;
const MAP_VIEWPORT_POINTS = 340;
const CAMERA_PADDING_FACTOR = 1.5;
const MAX_CAMERA_ZOOM = 16;
const DEGREES_IN_CIRCLE = 360;

export const getTripId = (lastPoint: LastTripPoint | undefined, recordedAt: number): number => {
  if (lastPoint === undefined || recordedAt - lastPoint.recordedAt > TRIP_GAP_MS) {
    return recordedAt;
  }
  return lastPoint.tripId;
};

export const getSpeedSegments = (points: TripPoint[]): SpeedSegment[] =>
  points.reduce<SpeedSegment[]>((segments, point) => {
    const lastSegment = segments.at(-1);
    if (lastSegment === undefined) {
      return [{ isOver: point.isOver, points: [point] }];
    }
    if (lastSegment.isOver === point.isOver) {
      return [...segments.slice(0, -1), { ...lastSegment, points: [...lastSegment.points, point] }];
    }
    const connectingPoint = lastSegment.points.at(-1);
    const startPoints = connectingPoint === undefined ? [point] : [connectingPoint, point];
    return [...segments, { isOver: point.isOver, points: startPoints }];
  }, []);

const getFasterPoint = (fastestPoint: TripPoint, point: TripPoint): TripPoint => (point.speedKmh > fastestPoint.speedKmh ? point : fastestPoint);

export const getOverspeedPeaks = (points: TripPoint[]): TripPoint[] =>
  getSpeedSegments(points)
    .filter((segment) => segment.isOver)
    .map((segment) => segment.points.filter((point) => point.isOver))
    .flatMap((overPoints) => {
      const firstOverPoint = overPoints.at(0);
      return firstOverPoint === undefined ? [] : [overPoints.reduce(getFasterPoint, firstOverPoint)];
    });

const getMercatorY = (latitude: number): number => Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / DEGREES_IN_CIRCLE));

export const getTripCamera = (points: TripPoint[]): TripCamera | undefined => {
  if (points.length === 0) {
    return undefined;
  }
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const longitudeShare = (maxLongitude - minLongitude) / DEGREES_IN_CIRCLE;
  const latitudeShare = (getMercatorY(maxLatitude) - getMercatorY(minLatitude)) / (2 * Math.PI);
  const worldShare = Math.max(longitudeShare, latitudeShare) * CAMERA_PADDING_FACTOR;
  const zoom = worldShare === 0 ? MAX_CAMERA_ZOOM : Math.min(Math.log2(MAP_VIEWPORT_POINTS / TILE_SIZE_POINTS / worldShare), MAX_CAMERA_ZOOM);
  return {
    latitude: (minLatitude + maxLatitude) / 2,
    longitude: (minLongitude + maxLongitude) / 2,
    zoom,
  };
};
