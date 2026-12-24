import type { AppDigestStats, CountedValue } from './digest-stats.js';

const TELEGRAM_TEXT_LIMIT = 4000;
const NO_ACTIVITY = 'Активности не было';

const formatCounts = (countedValues: CountedValue[]): string =>
  countedValues.map((countedValue) => `${countedValue.value} ${countedValue.count}`).join(', ');

const formatApp = (stats: AppDigestStats): string =>
  [
    stats.appId,
    `  новые устройства: ${stats.newDevices}${stats.newDevices > 0 ? ` (${formatCounts(stats.newDevicesByCountry)})` : ''}`,
    `  активные устройства: ${stats.activeDevices}${stats.activeDevices > 0 ? ` (${formatCounts(stats.activeDevicesByCountry)})` : ''}`,
    `  открытия: ${stats.opens}`,
    ...(stats.eventTypes.length > 0 ? [`  события: ${formatCounts(stats.eventTypes)}`] : []),
  ].join('\n');

export const getDigestText = (title: string, appStats: AppDigestStats[]): string =>
  [title, '', appStats.length === 0 ? NO_ACTIVITY : appStats.map(formatApp).join('\n\n')].join('\n').slice(0, TELEGRAM_TEXT_LIMIT);
