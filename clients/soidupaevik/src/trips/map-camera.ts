import type { Trip } from './trip';

export type TripPoints = Pick<Trip, 'startLatitude' | 'startLongitude' | 'endLatitude' | 'endLongitude' | 'startLabel' | 'endLabel'>;

export type MapCamera = {
  latitude: number;
  longitude: number;
  zoom: number;
};

const FULL_CIRCLE_DEGREES = 360;
const SPAN_PADDING = 1.8;
const MIN_SPAN_DEGREES = 0.01;
const MIN_ZOOM = 4;
const MAX_ZOOM = 15;

export const getHasCoordinates = (trip: TripPoints): boolean => trip.startLatitude !== 0 && trip.endLatitude !== 0;

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export const getRouteCamera = (coordinates: Coordinate[]): MapCamera => {
  const latitudes = coordinates.map((coordinate) => coordinate.latitude);
  const longitudes = coordinates.map((coordinate) => coordinate.longitude);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const latitude = (minLatitude + maxLatitude) / 2;
  const longitude = (minLongitude + maxLongitude) / 2;
  const longitudeSpan = (maxLongitude - minLongitude) * Math.cos((latitude * Math.PI) / 180);
  const span = Math.max(maxLatitude - minLatitude, longitudeSpan, MIN_SPAN_DEGREES) * SPAN_PADDING;
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.log2(FULL_CIRCLE_DEGREES / span)));
  return { latitude, longitude, zoom };
};

export const getTripCoordinates = (trip: TripPoints): Coordinate[] => [
  { latitude: trip.startLatitude, longitude: trip.startLongitude },
  { latitude: trip.endLatitude, longitude: trip.endLongitude },
];

export const getTripCamera = (trip: TripPoints): MapCamera => getRouteCamera(getTripCoordinates(trip));

export type SketchPoint = {
  x: number;
  y: number;
};

export type SketchBox = {
  width: number;
  height: number;
  padding: number;
};

export const getRouteSketch = (coordinates: Coordinate[], box: SketchBox): SketchPoint[] => {
  const averageLatitude = coordinates.reduce((sum, coordinate) => sum + coordinate.latitude, 0) / Math.max(1, coordinates.length);
  const cosine = Math.cos((averageLatitude * Math.PI) / 180);
  const projected = coordinates.map((coordinate) => ({ x: coordinate.longitude * cosine, y: -coordinate.latitude }));
  const xs = projected.map((point) => point.x);
  const ys = projected.map((point) => point.y);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const scale = span === 0 ? 0 : Math.min(box.width - box.padding * 2, box.height - box.padding * 2) / span;
  const center = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 };
  return projected.map((point) => ({ x: box.width / 2 + (point.x - center.x) * scale, y: box.height / 2 + (point.y - center.y) * scale }));
};
