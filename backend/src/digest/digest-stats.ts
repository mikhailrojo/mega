const APP_OPEN_EVENT = 'app_open';
const UNKNOWN_COUNTRY = '??';
const TOP_EVENT_TYPES_LIMIT = 8;

export type DigestEvent = {
  appId: string;
  deviceUuid: string;
  type: string;
  country: string | null;
};

export type DigestDevice = {
  appId: string;
  country: string | null;
};

export type CountedValue = {
  value: string;
  count: number;
};

export type AppDigestStats = {
  appId: string;
  newDevices: number;
  newDevicesByCountry: CountedValue[];
  activeDevices: number;
  activeDevicesByCountry: CountedValue[];
  opens: number;
  eventTypes: CountedValue[];
};

const getCountedValues = (values: string[]): CountedValue[] =>
  Object.entries(
    values.reduce<Record<string, number>>((counts, value) => ({ ...counts, [value]: (counts[value] ?? 0) + 1 }), {}),
  )
    .map(([value, count]) => ({ value, count }))
    .sort((first, second) => second.count - first.count || first.value.localeCompare(second.value));

const getActiveDeviceCountries = (events: DigestEvent[]): string[] =>
  Object.values(
    events.reduce<Record<string, string>>(
      (countries, event) => ({ ...countries, [event.deviceUuid]: countries[event.deviceUuid] ?? event.country ?? UNKNOWN_COUNTRY }),
      {},
    ),
  );

export const getDigestStats = (events: DigestEvent[], newDevices: DigestDevice[]): AppDigestStats[] => {
  const appIds = [...new Set([...events.map((event) => event.appId), ...newDevices.map((device) => device.appId)])].sort();
  return appIds.map((appId) => {
    const appEvents = events.filter((event) => event.appId === appId);
    const appNewDevices = newDevices.filter((device) => device.appId === appId);
    const activeDeviceCountries = getActiveDeviceCountries(appEvents);
    return {
      appId,
      newDevices: appNewDevices.length,
      newDevicesByCountry: getCountedValues(appNewDevices.map((device) => device.country ?? UNKNOWN_COUNTRY)),
      activeDevices: activeDeviceCountries.length,
      activeDevicesByCountry: getCountedValues(activeDeviceCountries),
      opens: appEvents.filter((event) => event.type === APP_OPEN_EVENT).length,
      eventTypes: getCountedValues(appEvents.filter((event) => event.type !== APP_OPEN_EVENT).map((event) => event.type)).slice(
        0,
        TOP_EVENT_TYPES_LIMIT,
      ),
    };
  });
};
