import type { AuroraStation, CloudHour, KpBlock, OutlookDay } from '../domain/source-data.js';
import type { FmiActivityResponse, FmiStationRow, NoaaKpRow, OpenMeteoResponse } from '../domain/source-responses.js';

const UTC_SUFFIX = 'Z';
const OUTLOOK_ROW_PATTERN = /^(\d{4}) (\w{3}) (\d{2})\s+\d+\s+\d+\s+(\d+)\s*$/;
const FMI_TIME_SEPARATOR = ' ';
const ISO_TIME_SEPARATOR = 'T';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const toUtcMs = (time: string): number => Date.parse(time.endsWith(UTC_SUFFIX) ? time : `${time}${UTC_SUFFIX}`);

export const parseKpForecast = (rows: NoaaKpRow[]): KpBlock[] =>
  rows
    .filter((row) => Number.isFinite(row.kp))
    .map((row) => ({ startMs: toUtcMs(row.time_tag), kp: row.kp }));

const parseOutlookLine = (line: string): OutlookDay | undefined => {
  const match = OUTLOOK_ROW_PATTERN.exec(line.trim());
  if (!match) {
    return undefined;
  }
  const [, year, monthName, day, largestKp] = match;
  const monthIndex = MONTHS.indexOf(monthName ?? '');
  if (monthIndex < 0) {
    return undefined;
  }
  return {
    date: `${year}-${String(monthIndex + 1).padStart(2, '0')}-${day}`,
    largestKp: Number(largestKp),
  };
};

export const parseOutlook = (text: string): OutlookDay[] =>
  text.split('\n').reduce<OutlookDay[]>((outlookDays, line) => {
    const outlookDay = parseOutlookLine(line);
    return outlookDay ? [...outlookDays, outlookDay] : outlookDays;
  }, []);

export const parseCloudHours = (response: OpenMeteoResponse): CloudHour[] =>
  response.hourly.time.reduce<CloudHour[]>((cloudHours, time, index) => {
    const cloudCover = response.hourly.cloud_cover.at(index);
    return typeof cloudCover === 'number' ? [...cloudHours, { timeMs: toUtcMs(time), cloudCover }] : cloudHours;
  }, []);

const getIsStationActive = (row: FmiStationRow): boolean => row['R-index'] !== null && row['R-index'] >= row['Limit value lower'];

export const parseAuroraStations = (response: FmiActivityResponse): AuroraStation[] =>
  Object.values(response.data).map((row) => ({
    name: row.Station,
    latitude: row['Geographic latitude'],
    longitude: row['Geographic longitude'],
    measuredAtMs: Date.parse(row.Time.replace(FMI_TIME_SEPARATOR, ISO_TIME_SEPARATOR)),
    isActive: getIsStationActive(row),
  }));
