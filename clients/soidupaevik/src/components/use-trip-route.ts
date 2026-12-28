import { useEffect, useState } from 'react';

import { getTripRoute } from '../storage/database';
import { getTripCoordinates, type Coordinate, type TripPoints } from '../trips/map-camera';

const MIN_ROUTE_POINTS = 2;

export const useTripRoute = (trip: TripPoints, tripStartedAt: number): { route: Coordinate[]; hasRoute: boolean } => {
  const [routePoints, setRoutePoints] = useState<Coordinate[]>([]);
  useEffect(() => {
    void getTripRoute(tripStartedAt).then(setRoutePoints);
  }, [tripStartedAt]);
  const hasRoute = routePoints.length >= MIN_ROUTE_POINTS;
  return { route: hasRoute ? routePoints : getTripCoordinates(trip), hasRoute };
};
