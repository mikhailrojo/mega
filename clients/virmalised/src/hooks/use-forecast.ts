import { useQuery } from '@tanstack/react-query';
import { getForecast, type VirmalisedForecast } from '../api/forecast';
import { setPushSubscription } from '../api/push-subscription';
import { getDeviceUuid } from '../device/device-uuid';
import { getUserLocation } from '../location/user-location';
import { FORECAST_REFETCH_INTERVAL_MS, FORECAST_STALE_TIME_MS } from '../constants/api';
import { useI18n } from '../i18n/i18n-context';

const FORECAST_QUERY_KEY = 'forecast';
const PUSH_SUBSCRIPTION_FAILED = 'PUSH_SUBSCRIPTION_FAILED';

export type LocalForecast = {
  forecast: VirmalisedForecast;
  placeName: string;
  isSouthern: boolean;
};

const getLocalForecast = async (locale: string): Promise<LocalForecast> => {
  const [userLocation, deviceUuid] = await Promise.all([getUserLocation(), getDeviceUuid()]);
  const [forecast] = await Promise.all([
    getForecast(userLocation.coordinates, deviceUuid),
    setPushSubscription(userLocation.coordinates, locale, deviceUuid).catch((error: unknown) => {
      console.warn(PUSH_SUBSCRIPTION_FAILED, String(error));
      return false;
    }),
  ]);
  return { forecast, placeName: userLocation.name, isSouthern: userLocation.coordinates.latitude < 0 };
};

export const useForecast = () => {
  const { locale } = useI18n();
  return useQuery({
    queryKey: [FORECAST_QUERY_KEY, locale],
    queryFn: () => getLocalForecast(locale),
    staleTime: FORECAST_STALE_TIME_MS,
    refetchInterval: FORECAST_REFETCH_INTERVAL_MS,
    placeholderData: (previousData) => previousData,
  });
};
