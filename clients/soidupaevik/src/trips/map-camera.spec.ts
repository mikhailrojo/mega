import { describe, expect, it } from 'vitest';

import { getHasCoordinates, getRouteCamera, getRouteSketch, getTripCamera, getTripCoordinates } from './map-camera';
import type { Trip } from './trip';

const TRIP: Trip = {
  id: 1,
  startedAt: 0,
  endedAt: 0,
  distanceKm: 186,
  kind: 'work',
  source: 'manual',
  purpose: '',
  comment: '',
  startLabel: 'Tallinn',
  endLabel: 'Tartu',
  startLatitude: 59.437,
  startLongitude: 24.7536,
  endLatitude: 58.378,
  endLongitude: 26.729,
  odometerStart: 0,
  odometerEnd: 186,
};

describe('getTripCamera', () => {
  it('centres between start and end', () => {
    const camera = getTripCamera(TRIP);
    expect(camera.latitude).toBeCloseTo(58.9075, 3);
    expect(camera.longitude).toBeCloseTo(25.7413, 3);
  });

  it('zooms out for a long trip and in for a short one', () => {
    const shortTrip = { ...TRIP, endLatitude: 59.44, endLongitude: 24.76 };
    expect(getTripCamera(TRIP).zoom).toBeLessThan(getTripCamera(shortTrip).zoom);
  });

  it('stays within zoom limits when start and end are the same point', () => {
    const samePoint = { ...TRIP, endLatitude: TRIP.startLatitude, endLongitude: TRIP.startLongitude };
    expect(getTripCamera(samePoint).zoom).toBeLessThanOrEqual(15);
  });
});

describe('getHasCoordinates', () => {
  it('is false when a point is missing', () => {
    expect(getHasCoordinates({ ...TRIP, startLatitude: 0 })).toBe(false);
  });
});

describe('getRouteSketch', () => {
  const BOX = { width: 300, height: 200, padding: 30 };

  it('places a south-east trip from top left to bottom right inside the box', () => {
    const [start, end] = getRouteSketch(getTripCoordinates(TRIP), BOX);
    expect(start?.x).toBeLessThan(end?.x ?? 0);
    expect(start?.y).toBeLessThan(end?.y ?? 0);
    [start, end].forEach((point) => {
      expect(point?.x).toBeGreaterThanOrEqual(BOX.padding - 0.001);
      expect(point?.x).toBeLessThanOrEqual(BOX.width - BOX.padding + 0.001);
      expect(point?.y).toBeGreaterThanOrEqual(BOX.padding - 0.001);
      expect(point?.y).toBeLessThanOrEqual(BOX.height - BOX.padding + 0.001);
    });
  });

  it('puts all points in the centre when they are the same', () => {
    const sketch = getRouteSketch(getTripCoordinates({ ...TRIP, endLatitude: TRIP.startLatitude, endLongitude: TRIP.startLongitude }), BOX);
    expect(sketch).toEqual([{ x: 150, y: 100 }, { x: 150, y: 100 }]);
  });
});

describe('getRouteCamera', () => {
  it('fits a detour that goes beyond the start and end points', () => {
    const direct = getTripCamera(TRIP);
    const withDetour = getRouteCamera([...getTripCoordinates(TRIP), { latitude: 60.2, longitude: 25 }]);
    expect(withDetour.zoom).toBeLessThan(direct.zoom);
  });
});
