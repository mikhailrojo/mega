import { getDistanceMeters } from './geo';

export type RoutePoint = {
  latitude: number;
  longitude: number;
  recordedAt: number;
};

export const ROUTE_MIN_STEP_METERS = 75;
export const ROUTE_MAX_POINTS = 500;

const getEvenlySampled = (points: RoutePoint[], maxPoints: number): RoutePoint[] => {
  const step = (points.length - 1) / (maxPoints - 1);
  return Array.from({ length: maxPoints }, (_, index) => points[Math.round(index * step)]).filter((point): point is RoutePoint => point !== undefined);
};

export const getThinnedRoute = (points: RoutePoint[], minStepMeters = ROUTE_MIN_STEP_METERS, maxPoints = ROUTE_MAX_POINTS): RoutePoint[] => {
  const lastPoint = points.at(-1);
  if (lastPoint === undefined || points.length <= 2) {
    return points;
  }
  const spaced = points.slice(1, -1).reduce<RoutePoint[]>((kept, point) => {
    const previous = kept.at(-1);
    return previous !== undefined && getDistanceMeters(previous, point) >= minStepMeters ? [...kept, point] : kept;
  }, points.slice(0, 1));
  const withEnd = [...spaced, lastPoint];
  return withEnd.length > maxPoints ? getEvenlySampled(withEnd, maxPoints) : withEnd;
};
