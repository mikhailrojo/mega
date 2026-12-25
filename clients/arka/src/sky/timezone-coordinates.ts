export type Coordinates = { latitude: number; longitude: number };

export const TIMEZONE_COORDINATES: Record<string, Coordinates> = {
  'Europe/Tallinn': { latitude: 59.44, longitude: 24.75 },
  'Europe/Helsinki': { latitude: 60.17, longitude: 24.94 },
  'Europe/Riga': { latitude: 56.95, longitude: 24.11 },
  'Europe/Vilnius': { latitude: 54.69, longitude: 25.28 },
  'Europe/Stockholm': { latitude: 59.33, longitude: 18.07 },
  'Europe/Oslo': { latitude: 59.91, longitude: 10.75 },
  'Europe/Copenhagen': { latitude: 55.68, longitude: 12.57 },
  'Europe/Warsaw': { latitude: 52.23, longitude: 21.01 },
  'Europe/Berlin': { latitude: 52.52, longitude: 13.4 },
  'Europe/London': { latitude: 51.51, longitude: -0.13 },
  'Europe/Kyiv': { latitude: 50.45, longitude: 30.52 },
  'Europe/Minsk': { latitude: 53.9, longitude: 27.56 },
  'Europe/Moscow': { latitude: 55.76, longitude: 37.62 },
  'Europe/Kaliningrad': { latitude: 54.71, longitude: 20.51 },
};
