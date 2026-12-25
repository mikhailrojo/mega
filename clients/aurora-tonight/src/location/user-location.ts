import * as Location from 'expo-location';
import type { Coordinates } from '../api/forecast';
import { FALLBACK_LOCATION } from '../constants/forecast';
import { getAppState } from '../storage/app-state';

export type UserLocation = {
  coordinates: Coordinates;
  name: string;
};

const FALLBACK_USER_LOCATION: UserLocation = {
  coordinates: { latitude: FALLBACK_LOCATION.latitude, longitude: FALLBACK_LOCATION.longitude },
  name: FALLBACK_LOCATION.name,
};

export const requestLocationPermission = async (): Promise<boolean> =>
  (await Location.requestForegroundPermissionsAsync()).granted;

const getPlaceName = async (coordinates: Coordinates): Promise<string> => {
  const address = (await Location.reverseGeocodeAsync(coordinates)).at(0);
  return address?.city ?? address?.subregion ?? address?.region ?? FALLBACK_LOCATION.name;
};

export const getUserLocation = async (): Promise<UserLocation> => {
  const { manualLocation } = await getAppState();
  if (manualLocation) {
    return { coordinates: { latitude: manualLocation.latitude, longitude: manualLocation.longitude }, name: manualLocation.name };
  }
  try {
    if (!(await Location.getForegroundPermissionsAsync()).granted) {
      return FALLBACK_USER_LOCATION;
    }
    const position =
      (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    const coordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };
    return { coordinates, name: await getPlaceName(coordinates) };
  } catch {
    return FALLBACK_USER_LOCATION;
  }
};
