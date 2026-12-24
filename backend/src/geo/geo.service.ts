import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { join } from 'node:path';
import { open } from 'maxmind';
import type { CountryResponse, Reader } from 'maxmind';
import { COUNTRY_DB_FILE, GEO_DATA_DIR } from './geo.constants.js';

const GEO_DB_MISSING = 'GEO_DB_MISSING';

@Injectable()
export class GeoService implements OnModuleInit {
  private readonly logger = new Logger(GeoService.name);
  private countryReader: Reader<CountryResponse> | null = null;

  async onModuleInit(): Promise<undefined> {
    try {
      this.countryReader = await open<CountryResponse>(join(process.cwd(), GEO_DATA_DIR, COUNTRY_DB_FILE));
    } catch (error) {
      this.logger.warn(`${GEO_DB_MISSING} ${String(error)}`);
    }
    return undefined;
  }

  getCountry(ip: string | null): string | null {
    if (!ip || !this.countryReader) {
      return null;
    }
    return this.countryReader.get(ip)?.country?.iso_code ?? null;
  }
}
