export const SPACE_WEATHER_TTL_MS = 15 * 60 * 1000;
export const CLOUDS_TTL_MS = 30 * 60 * 1000;
export const REQUEST_TIMEOUT_MS = 15_000;
export const MILLISECONDS_IN_HOUR = 60 * 60 * 1000;
export const KP_BLOCK_HOURS = 3;
export const PERCENT = 100;

export const NIGHTS_COUNT = 7;
export const NIGHT_START_HOUR_UTC = 12;
export const NIGHT_HOURS = 24;
export const NIGHT_ROLLOVER_HOURS = 6;

export const TWILIGHT_SUN_ELEVATION_DEGREES = -6;
export const FULL_DARK_SUN_ELEVATION_DEGREES = -12;
export const SYNODIC_MONTH_DAYS = 29.530588853;
export const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);
export const MOON_REFERENCE_HOUR_UTC = 22;
export const MOON_DECIMALS = 2;

export const GEOMAGNETIC_POLE_LATITUDE = 80.8;
export const GEOMAGNETIC_POLE_LONGITUDE = -72.7;
export const OVERHEAD_EDGE_AT_KP_ZERO = 66.5;
export const OVERHEAD_EDGE_DEGREES_PER_KP = 2;
export const HORIZON_VIEW_DEGREES = 1;
export const KP_SIGMOID_WIDTH = 0.6;
export const OUTLOOK_KP_OFFSET = 0.5;
export const CLOUD_EXPONENT = 1.5;
export const CLIMATE_CLOUD_COVER = 75;
export const WINDOW_SHARE_OF_BEST = 0.6;
export const WINDOW_MIN_CHANCE = 0.1;

export const LOCATION_ROUNDING_STEP = 0.25;
export const MIN_LATITUDE = -90;
export const MAX_LATITUDE = 90;
export const MIN_LONGITUDE = -180;
export const MAX_LONGITUDE = 180;

export const NOAA_KP_FORECAST_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json';
export const NOAA_OUTLOOK_URL = 'https://services.swpc.noaa.gov/text/27-day-outlook.txt';
export const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
export const OPEN_METEO_FORECAST_DAYS = 9;
export const FMI_AURORA_ACTIVITY_URL = 'https://space.fmi.fi/MIRACLE/RWC/data/r_index_latest_en.json';

export const SOURCE_NOAA = 'NOAA SWPC';
export const SOURCE_OPEN_METEO = 'Open-Meteo';
export const SOURCE_FMI = 'Finnish Meteorological Institute';
