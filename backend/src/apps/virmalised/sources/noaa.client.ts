import { Injectable } from '@nestjs/common';
import { NOAA_KP_FORECAST_URL, NOAA_OUTLOOK_URL } from '../constants/virmalised.constants.js';
import type { KpBlock, OutlookDay } from '../domain/source-data.js';
import type { NoaaKpRow } from '../domain/source-responses.js';
import { fetchJson, fetchText } from './fetch-source.js';
import { parseKpForecast, parseOutlook } from './source-parsers.js';

@Injectable()
export class NoaaClient {
  async getKpBlocks(): Promise<KpBlock[]> {
    return parseKpForecast(await fetchJson<NoaaKpRow[]>(NOAA_KP_FORECAST_URL));
  }

  async getOutlookDays(): Promise<OutlookDay[]> {
    return parseOutlook(await fetchText(NOAA_OUTLOOK_URL));
  }
}
