export type TripKind = 'pending' | 'work' | 'personal';

export type TripSource = 'auto' | 'manual';

export type Trip = {
  id: number;
  startedAt: number;
  endedAt: number;
  distanceKm: number;
  kind: TripKind;
  source: TripSource;
  purpose: string;
  comment: string;
  startLabel: string;
  endLabel: string;
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  odometerStart: number;
  odometerEnd: number;
};

export type NewTrip = Omit<Trip, 'id'>;

export type TripEdit = {
  id: number;
  tripId: number;
  editedAt: number;
  field: string;
  oldValue: string;
  newValue: string;
};

export type GeoPoint = {
  latitude: number;
  longitude: number;
  recordedAt: number;
  speedKmh: number;
};

export type AutoTripState = {
  startedAt: number;
  lastPointAt: number;
  lastMovingAt: number;
  distanceKm: number;
  maxSpeedKmh: number;
  startLatitude: number;
  startLongitude: number;
  lastLatitude: number;
  lastLongitude: number;
  notificationId: string;
};

export type ManualTripState = {
  startedAt: number;
  odometerStart: number;
  distanceKm: number;
  purpose: string;
  startLatitude: number;
  startLongitude: number;
  lastLatitude: number;
  lastLongitude: number;
  lastPointAt: number;
};

export type MonthSummary = {
  workKm: number;
  workTrips: number;
  compensationEur: number;
  uncappedEur: number;
  leftEur: number;
  limitShare: number;
};
