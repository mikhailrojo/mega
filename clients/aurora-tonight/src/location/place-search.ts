import * as Location from 'expo-location';
import type { ManualLocation } from '../storage/app-state';

export type PlaceResult = ManualLocation & {
  detail: string;
};

const MAX_RESULTS = 3;
const DETAIL_SEPARATOR = ', ';

const getPlaceResult = async ({ latitude, longitude }: Location.LocationGeocodedLocation): Promise<PlaceResult | undefined> => {
  const address = (await Location.reverseGeocodeAsync({ latitude, longitude })).at(0);
  const name = address?.city ?? address?.subregion ?? address?.district ?? address?.region;
  if (!name) {
    return undefined;
  }
  const detail = [address?.region, address?.country].filter((part): part is string => Boolean(part) && part !== name).join(DETAIL_SEPARATOR);
  return { latitude, longitude, name, detail };
};

export const getPlaceResults = async (query: string): Promise<PlaceResult[]> => {
  const geocodedLocations = (await Location.geocodeAsync(query)).slice(0, MAX_RESULTS);
  const placeResults = await Promise.all(geocodedLocations.map(getPlaceResult));
  return placeResults
    .filter((placeResult): placeResult is PlaceResult => placeResult !== undefined)
    .filter((placeResult, index, allResults) => allResults.findIndex((other) => `${other.name}${other.detail}` === `${placeResult.name}${placeResult.detail}`) === index);
};
