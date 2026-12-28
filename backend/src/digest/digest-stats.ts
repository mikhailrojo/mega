const APP_OPEN_EVENT = 'app_open';
const PAYWALL_SHOWN_EVENT = 'paywall_shown';
const PURCHASE_STARTED_EVENT = 'purchase_started';
const PURCHASE_DONE_EVENT = 'purchase_done';
const SEPARATELY_COUNTED_EVENTS = [APP_OPEN_EVENT, PAYWALL_SHOWN_EVENT, PURCHASE_STARTED_EVENT, PURCHASE_DONE_EVENT];
const UNKNOWN_VALUE = '??';
const TOP_EVENT_TYPES_LIMIT = 8;
const PLATFORM_LABELS: Record<string, string> = { ios: 'iOS', android: 'Android' };

export type DigestEvent = {
  appId: string;
  deviceUuid: string;
  type: string;
  country: string | null;
  platform: string | null;
  appVersion: string | null;
};

export type DigestDevice = {
  appId: string;
  country: string | null;
  platform: string | null;
};

export type CountedValue = {
  value: string;
  count: number;
};

export type PaymentStats = {
  paywallDevices: number;
  startedDevices: number;
  paidDevices: number;
};

export type AppDigestStats = {
  appId: string;
  newDevices: number;
  newDevicesByCountry: CountedValue[];
  newDevicesByPlatform: CountedValue[];
  activeDevices: number;
  activeDevicesByCountry: CountedValue[];
  activeDevicesByPlatform: CountedValue[];
  activeDevicesByAppVersion: CountedValue[];
  opens: number;
  payments: PaymentStats;
  eventTypes: CountedValue[];
};

type ActiveDevice = {
  country: string;
  platform: string;
  appVersion: string;
};

const getCountedValues = (values: string[]): CountedValue[] =>
  Object.entries(
    values.reduce<Record<string, number>>((counts, value) => ({ ...counts, [value]: (counts[value] ?? 0) + 1 }), {}),
  )
    .map(([value, count]) => ({ value, count }))
    .sort((first, second) => second.count - first.count || first.value.localeCompare(second.value));

const getPlatformLabel = (platform: string | null): string =>
  platform ? (PLATFORM_LABELS[platform] ?? platform) : UNKNOWN_VALUE;

const getActiveDevices = (events: DigestEvent[]): ActiveDevice[] =>
  Object.values(
    events.reduce<Record<string, ActiveDevice>>(
      (devices, event) => ({
        ...devices,
        [event.deviceUuid]: devices[event.deviceUuid] ?? {
          country: event.country ?? UNKNOWN_VALUE,
          platform: getPlatformLabel(event.platform),
          appVersion: event.appVersion ?? UNKNOWN_VALUE,
        },
      }),
      {},
    ),
  );

const getDeviceCount = (events: DigestEvent[], type: string): number =>
  new Set(events.filter((event) => event.type === type).map((event) => event.deviceUuid)).size;

export const getDigestStats = (events: DigestEvent[], newDevices: DigestDevice[]): AppDigestStats[] => {
  const appIds = [...new Set([...events.map((event) => event.appId), ...newDevices.map((device) => device.appId)])];
  return appIds
    .map((appId) => {
      const appEvents = events.filter((event) => event.appId === appId);
      const appNewDevices = newDevices.filter((device) => device.appId === appId);
      const activeDevices = getActiveDevices(appEvents);
      return {
        appId,
        newDevices: appNewDevices.length,
        newDevicesByCountry: getCountedValues(appNewDevices.map((device) => device.country ?? UNKNOWN_VALUE)),
        newDevicesByPlatform: getCountedValues(appNewDevices.map((device) => getPlatformLabel(device.platform))),
        activeDevices: activeDevices.length,
        activeDevicesByCountry: getCountedValues(activeDevices.map((device) => device.country)),
        activeDevicesByPlatform: getCountedValues(activeDevices.map((device) => device.platform)),
        activeDevicesByAppVersion: getCountedValues(activeDevices.map((device) => device.appVersion)),
        opens: appEvents.filter((event) => event.type === APP_OPEN_EVENT).length,
        payments: {
          paywallDevices: getDeviceCount(appEvents, PAYWALL_SHOWN_EVENT),
          startedDevices: getDeviceCount(appEvents, PURCHASE_STARTED_EVENT),
          paidDevices: getDeviceCount(appEvents, PURCHASE_DONE_EVENT),
        },
        eventTypes: getCountedValues(appEvents.filter((event) => !SEPARATELY_COUNTED_EVENTS.includes(event.type)).map((event) => event.type)).slice(
          0,
          TOP_EVENT_TYPES_LIMIT,
        ),
      };
    })
    .sort((first, second) => second.activeDevices - first.activeDevices || first.appId.localeCompare(second.appId));
};
