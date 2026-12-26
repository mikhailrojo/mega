import { Injectable } from '@nestjs/common';
import { FMI_AURORA_ACTIVITY_URL } from '../constants/virmalised.constants.js';
import type { AuroraStation } from '../domain/source-data.js';
import type { FmiActivityResponse } from '../domain/source-responses.js';
import { fetchJson } from './fetch-source.js';
import { parseAuroraStations } from './source-parsers.js';

@Injectable()
export class FmiClient {
  async getAuroraStations(): Promise<AuroraStation[]> {
    return parseAuroraStations(await fetchJson<FmiActivityResponse>(FMI_AURORA_ACTIVITY_URL));
  }
}
