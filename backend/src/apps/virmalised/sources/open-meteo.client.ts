import { Injectable } from '@nestjs/common';
import { OPEN_METEO_FORECAST_DAYS, OPEN_METEO_URL } from '../constants/virmalised.constants.js';
import type { CloudHour, Coordinates } from '../domain/source-data.js';
import type { OpenMeteoResponse } from '../domain/source-responses.js';
import { fetchJson } from './fetch-source.js';
import { parseCloudHours } from './source-parsers.js';

@Injectable()
export class OpenMeteoClient {
  async getCloudHours(coordinates: Coordinates): Promise<CloudHour[]> {
    const query = new URLSearchParams({
      latitude: String(coordinates.latitude),
      longitude: String(coordinates.longitude),
      hourly: 'cloud_cover',
      forecast_days: String(OPEN_METEO_FORECAST_DAYS),
      timezone: 'UTC',
    });
    return parseCloudHours(await fetchJson<OpenMeteoResponse>(`${OPEN_METEO_URL}?${query.toString()}`));
  }
}
