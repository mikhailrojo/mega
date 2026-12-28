import { StyleSheet, View } from 'react-native';
import { AppleMaps } from 'expo-maps';

import { COLORS } from '../theme';
import { getRouteCamera, type TripPoints } from '../trips/map-camera';
import { useTripRoute } from './use-trip-route';

const ROUTE_WIDTH = 4;

export const TripMap = ({ trip, tripStartedAt }: { trip: TripPoints; tripStartedAt: number }) => {
  const { route, hasRoute } = useTripRoute(trip, tripStartedAt);
  const camera = getRouteCamera(route);
  const start = route.at(0);
  const end = route.at(-1);
  return (
    <View style={mapStyles.frame}>
      <AppleMaps.View
        style={mapStyles.map}
        cameraPosition={{ coordinates: { latitude: camera.latitude, longitude: camera.longitude }, zoom: camera.zoom }}
        polylines={hasRoute ? [{ id: 'route', coordinates: route, color: COLORS.accent, width: ROUTE_WIDTH }] : []}
        markers={[
          ...(start === undefined ? [] : [{ id: 'start', coordinates: start, title: trip.startLabel, tintColor: COLORS.ground }]),
          ...(end === undefined ? [] : [{ id: 'end', coordinates: end, title: trip.endLabel, tintColor: COLORS.accent }]),
        ]}
        uiSettings={{ compassEnabled: false, myLocationButtonEnabled: false, scaleBarEnabled: false, togglePitchEnabled: false }}
      />
    </View>
  );
};

const mapStyles = StyleSheet.create({
  frame: { height: 220, borderRadius: 18, overflow: 'hidden', backgroundColor: COLORS.line },
  map: { flex: 1 },
});
