import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { COUNTRY_DB_FILE, GEO_DATA_DIR } from '../src/geo/geo.constants.js';

const DBIP_BASE_URL = 'https://download.db-ip.com/free';
const COUNTRY_MMDB_PREFIX = 'dbip-country-lite';
const MONTH_KEY_LENGTH = 7;

const getMonthKeys = (now: Date): string[] =>
  [now, new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))].map((moment) =>
    moment.toISOString().slice(0, MONTH_KEY_LENGTH),
  );

const getCountryDatabase = async (monthKeys: string[]): Promise<Buffer | null> => {
  const [monthKey, ...olderMonthKeys] = monthKeys;
  if (monthKey === undefined) {
    return null;
  }
  const response = await fetch(`${DBIP_BASE_URL}/${COUNTRY_MMDB_PREFIX}-${monthKey}.mmdb.gz`);
  if (!response.ok) {
    return getCountryDatabase(olderMonthKeys);
  }
  return gunzipSync(Buffer.from(await response.arrayBuffer()));
};

const buildGeo = async (): Promise<undefined> => {
  try {
    const countryDatabase = await getCountryDatabase(getMonthKeys(new Date()));
    if (!countryDatabase) {
      console.warn('GEO_DB_DOWNLOAD_FAILED');
      return undefined;
    }
    const geoDirectory = join(process.cwd(), GEO_DATA_DIR);
    await mkdir(geoDirectory, { recursive: true });
    await writeFile(join(geoDirectory, COUNTRY_DB_FILE), countryDatabase);
    console.log(`GEO_DB_READY ${countryDatabase.length} bytes`);
  } catch (error) {
    console.warn('GEO_DB_DOWNLOAD_FAILED', String(error));
  }
  return undefined;
};

void buildGeo();
