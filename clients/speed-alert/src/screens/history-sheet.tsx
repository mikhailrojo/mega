import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'expo-symbols';
import { AppleMaps } from 'expo-maps';

import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { useSettings } from '../settings/settings-provider';
import { FONTS } from '../theme/palettes';
import type { TripCamera, TripPoint, TripSummary } from '../trips/trip';
import { getOverspeedPeaks, getSpeedSegments, getTripCamera } from '../trips/trip-analysis';
import { getTripPoints, getTripSummaries } from '../trips/trip-storage';

const MS_PER_MINUTE = 60 * 1000;
const ROUTE_WIDTH = 5;
const LIVE_REFRESH_INTERVAL_MS = 3000;
const HEADER_BUTTON_SIZE = 44;
const TRIP_DATE_FORMAT: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };

const getTripMinutes = (trip: TripSummary): number => Math.max(1, Math.round((trip.endedAt - trip.startedAt) / MS_PER_MINUTE));

type HeaderButtonProps = {
  symbol: SFSymbol;
  accessibilityLabel: string;
  onPress: () => void;
};

const HeaderButton = ({ symbol, accessibilityLabel, onPress }: HeaderButtonProps) => {
  const { palette } = useSettings();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{
        width: HEADER_BUTTON_SIZE,
        height: HEADER_BUTTON_SIZE,
        borderRadius: HEADER_BUTTON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: palette.sheetControl,
      }}
    >
      <SymbolView name={symbol} size={18} weight="bold" tintColor={palette.text} />
    </Pressable>
  );
};

const TripStats = ({ trip }: { trip: TripSummary }) => {
  const { palette, strings } = useSettings();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 }}>
      <Text style={{ fontFamily: FONTS.semiBold, fontSize: 14, color: palette.muted }}>{strings.getDuration(getTripMinutes(trip))}</Text>
      <Text style={{ fontFamily: FONTS.semiBold, fontSize: 14, color: palette.muted }}>{strings.getMaxSpeed(trip.maxSpeedKmh)}</Text>
      <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: trip.overspeedCount > 0 ? palette.accent : palette.muted }}>
        {strings.getOverspeedCount(trip.overspeedCount)}
      </Text>
    </View>
  );
};

const TripMap = ({ points, camera }: { points: TripPoint[]; camera: TripCamera | undefined }) => {
  const { palette } = useSettings();
  const polylines = getSpeedSegments(points).map((segment, index) => ({
    id: String(index),
    coordinates: segment.points.map((point) => ({ latitude: point.latitude, longitude: point.longitude })),
    color: segment.isOver ? palette.accent : palette.routeNormal,
    width: ROUTE_WIDTH,
  }));
  const annotations = getOverspeedPeaks(points).map((point) => ({
    id: String(point.recordedAt),
    coordinates: { latitude: point.latitude, longitude: point.longitude },
    text: String(point.speedKmh),
    textColor: palette.onAccent,
    backgroundColor: palette.accent,
  }));
  return (
    <AppleMaps.View
      style={{ flex: 1 }}
      {...(camera ? { cameraPosition: { coordinates: { latitude: camera.latitude, longitude: camera.longitude }, zoom: camera.zoom } } : {})}
      polylines={polylines}
      annotations={annotations}
      properties={{ isMyLocationEnabled: true }}
      uiSettings={{ compassEnabled: true, scaleBarEnabled: true, myLocationButtonEnabled: true }}
    />
  );
};

export const HistorySheet = ({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) => {
  const { palette, strings, language } = useSettings();
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<TripSummary | undefined>(undefined);
  const [selectedPoints, setSelectedPoints] = useState<TripPoint[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<TripCamera | undefined>(undefined);
  const selectedTripId = selectedTrip?.tripId;

  useEffect(() => {
    if (isVisible) {
      track(ANALYTICS_EVENTS.historyOpened);
    }
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) {
      return undefined;
    }
    const refresh = async () => {
      const tripSummaries = await getTripSummaries();
      setTrips(tripSummaries);
      if (selectedTripId === undefined) {
        return;
      }
      setSelectedPoints(await getTripPoints(selectedTripId));
      setSelectedTrip(tripSummaries.find((trip) => trip.tripId === selectedTripId));
    };
    void refresh();
    const interval = setInterval(() => void refresh(), LIVE_REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isVisible, selectedTripId]);

  const openTrip = async (trip: TripSummary) => {
    const tripPoints = await getTripPoints(trip.tripId);
    setSelectedPoints(tripPoints);
    setSelectedCamera(getTripCamera(tripPoints));
    setSelectedTrip(trip);
    track(ANALYTICS_EVENTS.tripOpened, { overspeedCount: trip.overspeedCount });
  };

  const closeTrip = () => {
    setSelectedTrip(undefined);
    setSelectedPoints([]);
    setSelectedCamera(undefined);
  };

  const closeSheet = () => {
    closeTrip();
    onClose();
  };

  const getTripDate = (trip: TripSummary): string => new Date(trip.startedAt).toLocaleString(language, TRIP_DATE_FORMAT);

  return (
    <Modal visible={isVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeSheet}>
      <View style={{ flex: 1, backgroundColor: palette.sheetBackground }}>
        {selectedTrip ? (
          <>
            <View style={{ padding: 24, paddingBottom: 16, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <HeaderButton symbol="chevron.left" accessibilityLabel={strings.back} onPress={closeTrip} />
                <Text accessibilityRole="header" style={{ fontFamily: FONTS.black, fontSize: 20, color: palette.text }}>
                  {getTripDate(selectedTrip)}
                </Text>
                <HeaderButton symbol="xmark" accessibilityLabel={strings.close} onPress={closeSheet} />
              </View>
              <View style={{ alignItems: 'center' }}>
                <TripStats trip={selectedTrip} />
              </View>
            </View>
            <TripMap points={selectedPoints} camera={selectedCamera} />
          </>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48, gap: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text accessibilityRole="header" style={{ fontFamily: FONTS.black, fontSize: 28, color: palette.text }}>
                {strings.history}
              </Text>
              <HeaderButton symbol="xmark" accessibilityLabel={strings.close} onPress={closeSheet} />
            </View>
            {trips.length === 0 ? (
              <Text style={{ fontFamily: FONTS.semiBold, fontSize: 16, lineHeight: 22, color: palette.muted }}>{strings.noTrips}</Text>
            ) : (
              <View style={{ borderRadius: 18, backgroundColor: palette.sheetControl, paddingHorizontal: 16 }}>
                {trips.map((trip, index) => (
                  <Pressable
                    key={trip.tripId}
                    accessibilityRole="button"
                    onPress={() => void openTrip(trip)}
                    style={{
                      minHeight: 64,
                      paddingVertical: 12,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTopWidth: index === 0 ? 0 : 1,
                      borderTopColor: palette.sheetDivider,
                    }}
                  >
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ fontFamily: FONTS.extraBold, fontSize: 16, color: palette.text }}>{getTripDate(trip)}</Text>
                      <TripStats trip={trip} />
                    </View>
                    <SymbolView name="chevron.right" size={14} weight="bold" tintColor={palette.muted} />
                  </Pressable>
                ))}
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};
