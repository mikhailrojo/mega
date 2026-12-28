import { describe, expect, it } from 'vitest';

import { getThinnedRoute, type RoutePoint } from './route';

const METERS_PER_LATITUDE_DEGREE = 111195;

const getLine = (count: number, stepMeters: number): RoutePoint[] =>
  Array.from({ length: count }, (_, index) => ({ latitude: 59.4 + (index * stepMeters) / METERS_PER_LATITUDE_DEGREE, longitude: 24.75, recordedAt: index * 1000 }));

describe('getThinnedRoute', () => {
  it('keeps short routes as they are', () => {
    const route = getLine(2, 10);
    expect(getThinnedRoute(route)).toEqual(route);
  });

  it('keeps about one point per 75 m and always the first and last point', () => {
    const route = getLine(101, 10);
    const thinned = getThinnedRoute(route);
    expect(thinned.at(0)).toEqual(route.at(0));
    expect(thinned.at(-1)).toEqual(route.at(-1));
    expect(thinned.length).toBeGreaterThanOrEqual(12);
    expect(thinned.length).toBeLessThanOrEqual(15);
  });

  it('caps very long routes at 500 points and keeps the ends', () => {
    const route = getLine(3000, 100);
    const thinned = getThinnedRoute(route);
    expect(thinned).toHaveLength(500);
    expect(thinned.at(0)).toEqual(route.at(0));
    expect(thinned.at(-1)).toEqual(route.at(-1));
  });
});
