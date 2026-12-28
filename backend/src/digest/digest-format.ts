import { SOIDUPAEVIK_APP_ID } from '../apps-registry/apps-registry.constants.js';
import type { AppDigestStats, CountedValue, PaymentStats } from './digest-stats.js';

const TELEGRAM_TEXT_LIMIT = 4000;
const NO_ACTIVITY = 'Активности не было';
const OPENS_PER_DEVICE_DIGITS = 1;
const APP_LABELS: Record<string, string> = { [SOIDUPAEVIK_APP_ID]: 'Oma Auto' };

const formatCounts = (countedValues: CountedValue[]): string =>
  countedValues.map((countedValue) => `${countedValue.value} ${countedValue.count}`).join(', ');

const formatDevices = (total: number, byCountry: CountedValue[], byPlatform: CountedValue[]): string =>
  total === 0 ? '0' : `${total} · ${formatCounts(byPlatform)} · ${formatCounts(byCountry)}`;

const formatOpens = (stats: AppDigestStats): string =>
  stats.activeDevices === 0
    ? `${stats.opens}`
    : `${stats.opens} · ${(stats.opens / stats.activeDevices).toFixed(OPENS_PER_DEVICE_DIGITS)} на устройство`;

const getHasPayments = ({ paywallDevices, startedDevices, paidDevices }: PaymentStats): boolean =>
  paywallDevices + startedDevices + paidDevices > 0;

const formatPayments = ({ paywallDevices, startedDevices, paidDevices }: PaymentStats): string =>
  `видели тарифы ${paywallDevices} · начали покупку ${startedDevices} · купили ${paidDevices}`;

const formatApp = (stats: AppDigestStats): string =>
  [
    `▍${(APP_LABELS[stats.appId] ?? stats.appId).toUpperCase()}`,
    `Активные: ${formatDevices(stats.activeDevices, stats.activeDevicesByCountry, stats.activeDevicesByPlatform)}`,
    `Новые: ${formatDevices(stats.newDevices, stats.newDevicesByCountry, stats.newDevicesByPlatform)}`,
    `Открытия: ${formatOpens(stats)}`,
    ...(stats.activeDevices > 0 ? [`Версии: ${formatCounts(stats.activeDevicesByAppVersion)}`] : []),
    ...(getHasPayments(stats.payments) ? [`Оплаты: ${formatPayments(stats.payments)}`] : []),
    ...(stats.eventTypes.length > 0
      ? [`События: ${stats.eventTypes.map((eventType) => `${eventType.value} ${eventType.count}`).join(' · ')}`]
      : []),
  ].join('\n');

const formatTotals = (appStats: AppDigestStats[]): string => {
  const activeDevices = appStats.reduce((total, stats) => total + stats.activeDevices, 0);
  const newDevices = appStats.reduce((total, stats) => total + stats.newDevices, 0);
  return `Всего: ${activeDevices} активных, ${newDevices} новых`;
};

export const getDigestText = (title: string, appStats: AppDigestStats[]): string =>
  (appStats.length === 0
    ? [title, '', NO_ACTIVITY]
    : [title, formatTotals(appStats), '', appStats.map(formatApp).join('\n\n')]
  )
    .join('\n')
    .slice(0, TELEGRAM_TEXT_LIMIT);
