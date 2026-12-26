import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { CLOUDS_TTL_MS, LOCATION_ROUNDING_STEP, MILLISECONDS_IN_HOUR, SPACE_WEATHER_TTL_MS, SOURCE_OPEN_METEO } from './constants/virmalised.constants.js';
import { VirmalisedErrorCode } from './constants/error-codes.js';
import type { VirmalisedForecast } from './domain/forecast.js';
import type { CloudHour, Coordinates, SpaceWeather } from './domain/source-data.js';
import { buildForecast } from './builders/forecast.builder.js';
import { NoaaClient } from './sources/noaa.client.js';
import { OpenMeteoClient } from './sources/open-meteo.client.js';

type Cached<Value> = {
  value: Value;
  storedAtMs: number;
};

const NO_CLOUD_HOURS: CloudHour[] = [];

const roundCoordinate = (value: number): number => Math.round(value / LOCATION_ROUNDING_STEP) * LOCATION_ROUNDING_STEP;

const getRoundedCoordinates = (coordinates: Coordinates): Coordinates => ({
  latitude: roundCoordinate(coordinates.latitude),
  longitude: roundCoordinate(coordinates.longitude),
});

const getLocationKey = ({ latitude, longitude }: Coordinates): string => `${latitude}:${longitude}`;

const isFresh = <Value>(cached: Cached<Value>, ttlMs: number): boolean => Date.now() - cached.storedAtMs < ttlMs;

@Injectable()
export class ForecastService {
  private readonly logger = new Logger(ForecastService.name);
  private cachedSpaceWeather: Cached<SpaceWeather> | undefined;
  private pendingSpaceWeather: Promise<SpaceWeather> | undefined;
  private readonly cachedCloudHours = new Map<string, Cached<CloudHour[]>>();

  constructor(
    private readonly noaaClient: NoaaClient,
    private readonly openMeteoClient: OpenMeteoClient,
  ) {}

  async getForecast(coordinates: Coordinates): Promise<VirmalisedForecast> {
    const roundedCoordinates = getRoundedCoordinates(coordinates);
    const [spaceWeather, cloudHours] = await Promise.all([this.getSpaceWeather(), this.getCloudHours(roundedCoordinates)]);
    return buildForecast({ generatedAt: new Date(), coordinates: roundedCoordinates, spaceWeather, cloudHours });
  }

  async getCloudCover(coordinates: Coordinates, timeMs: number): Promise<number | undefined> {
    const roundedCoordinates = getRoundedCoordinates(coordinates);
    const hourStartMs = Math.floor(timeMs / MILLISECONDS_IN_HOUR) * MILLISECONDS_IN_HOUR;
    const cloudHours = await this.getCloudHours(roundedCoordinates);
    return cloudHours.find((cloudHour) => cloudHour.timeMs === hourStartMs)?.cloudCover;
  }

  private async getSpaceWeather(): Promise<SpaceWeather> {
    if (this.cachedSpaceWeather && isFresh(this.cachedSpaceWeather, SPACE_WEATHER_TTL_MS)) {
      return this.cachedSpaceWeather.value;
    }
    this.pendingSpaceWeather ??= this.getFreshSpaceWeather().finally(() => {
      this.pendingSpaceWeather = undefined;
    });
    return this.pendingSpaceWeather;
  }

  private async getFreshSpaceWeather(): Promise<SpaceWeather> {
    try {
      const [kpBlocks, outlookDays] = await Promise.all([this.noaaClient.getKpBlocks(), this.noaaClient.getOutlookDays()]);
      const spaceWeather = { kpBlocks, outlookDays };
      this.cachedSpaceWeather = { value: spaceWeather, storedAtMs: Date.now() };
      return spaceWeather;
    } catch (error) {
      this.logger.error(VirmalisedErrorCode.FORECAST_UNAVAILABLE, { error: String(error) });
      if (this.cachedSpaceWeather) {
        return this.cachedSpaceWeather.value;
      }
      throw new ServiceUnavailableException(VirmalisedErrorCode.FORECAST_UNAVAILABLE);
    }
  }

  private async getCloudHours(coordinates: Coordinates): Promise<CloudHour[]> {
    const locationKey = getLocationKey(coordinates);
    const cached = this.cachedCloudHours.get(locationKey);
    if (cached && isFresh(cached, CLOUDS_TTL_MS)) {
      return cached.value;
    }
    try {
      const cloudHours = await this.openMeteoClient.getCloudHours(coordinates);
      this.cachedCloudHours.set(locationKey, { value: cloudHours, storedAtMs: Date.now() });
      return cloudHours;
    } catch (error) {
      this.logger.warn(VirmalisedErrorCode.SOURCE_REQUEST_FAILED, { source: SOURCE_OPEN_METEO, error: String(error) });
      return cached?.value ?? NO_CLOUD_HOURS;
    }
  }
}
