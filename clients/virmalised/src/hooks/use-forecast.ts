import { useQuery } from '@tanstack/react-query';
import { getForecast, type VirmalisedForecast } from '../api/forecast';
import { getDeviceUuid } from '../device/device-uuid';
import { getUserLocation } from '../location/user-location';
import { setTonightAlert } from '../notifications/notifications';
import { FORECAST_REFETCH_INTERVAL_MS, FORECAST_STALE_TIME_MS } from '../constants/api';

const FORECAST_QUERY_KEY = ['virmalised', 'forecast'];

export type LocalForecast = {
  forecast: VirmalisedForecast;
  placeName: string;
};

const getLocalForecast = async (): Promise<LocalForecast> => {
  const [userLocation, deviceUuid] = await Promise.all([getUserLocation(), getDeviceUuid()]);
  const forecast = await getForecast(userLocation.coordinates, deviceUuid);
  await setTonightAlert(forecast.nights.at(0), Date.now());
  return { forecast, placeName: userLocation.name };
};

export const useForecast = () =>
  useQuery({
    queryKey: FORECAST_QUERY_KEY,
    queryFn: getLocalForecast,
    staleTime: FORECAST_STALE_TIME_MS,
    refetchInterval: FORECAST_REFETCH_INTERVAL_MS,
  });
