export type TripPoint = {
  tripId: number;
  recordedAt: number;
  latitude: number;
  longitude: number;
  speedKmh: number;
  limitKmh: number;
  isOver: boolean;
};

export type NewTripPoint = Omit<TripPoint, 'tripId'>;

export type LastTripPoint = Pick<TripPoint, 'tripId' | 'recordedAt'>;

export type TripSummary = {
  tripId: number;
  startedAt: number;
  endedAt: number;
  maxSpeedKmh: number;
  overspeedCount: number;
};

export type SpeedSegment = {
  isOver: boolean;
  points: TripPoint[];
};

export type TripCamera = {
  latitude: number;
  longitude: number;
  zoom: number;
};
