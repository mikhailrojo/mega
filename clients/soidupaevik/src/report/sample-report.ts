import type { Profile } from '../storage/profile';
import type { MonthKey } from '../trips/month';
import type { Trip, TripKind } from '../trips/trip';

type SampleTripSeed = {
  day: number;
  startHour: number;
  durationMinutes: number;
  distanceKm: number;
  kind: TripKind;
  purposeIndex: number;
  startLabel: string;
  endLabel: string;
  start: [number, number];
  end: [number, number];
};

const SAMPLE_SEEDS: SampleTripSeed[] = [
  { day: 4, startHour: 9, durationMinutes: 134, distanceKm: 186, kind: 'work', purposeIndex: 0, startLabel: 'Tallinn', endLabel: 'Tartu', start: [59.437, 24.7536], end: [58.378, 26.729] },
  { day: 7, startHour: 14, durationMinutes: 18, distanceKm: 9, kind: 'work', purposeIndex: 1, startLabel: 'Kesklinn', endLabel: 'Ülemiste', start: [59.4372, 24.7453], end: [59.4229, 24.7993] },
  { day: 9, startHour: 18, durationMinutes: 12, distanceKm: 4, kind: 'personal', purposeIndex: -1, startLabel: 'Mustamäe', endLabel: 'Rimi', start: [59.4067, 24.6863], end: [59.4136, 24.7095] },
  { day: 11, startHour: 10, durationMinutes: 31, distanceKm: 23, kind: 'work', purposeIndex: 4, startLabel: 'Tallinn', endLabel: 'Maardu', start: [59.437, 24.7536], end: [59.4766, 25.0177] },
  { day: 12, startHour: 8, durationMinutes: 27, distanceKm: 17, kind: 'work', purposeIndex: 0, startLabel: 'Haabersti', endLabel: 'Pirita', start: [59.4269, 24.6427], end: [59.4673, 24.8361] },
];

const SAMPLE_ODOMETER_START = 45024;
const MS_PER_MINUTE = 60000;

export const SAMPLE_SOURCE = 'sample';

export const getSampleTrips = (monthKey: MonthKey, purposes: string[]): Trip[] =>
  SAMPLE_SEEDS.reduce<Trip[]>((trips, seed, index) => {
    const odometerStart = trips.at(-1)?.odometerEnd ?? SAMPLE_ODOMETER_START;
    const startedAt = new Date(monthKey.year, monthKey.month, seed.day, seed.startHour).getTime();
    return [
      ...trips,
      {
        id: -(index + 1),
        startedAt,
        endedAt: startedAt + seed.durationMinutes * MS_PER_MINUTE,
        distanceKm: seed.distanceKm,
        kind: seed.kind,
        source: SAMPLE_SOURCE,
        purpose: seed.purposeIndex >= 0 ? (purposes.at(seed.purposeIndex) ?? '') : '',
        comment: '',
        startLabel: seed.startLabel,
        endLabel: seed.endLabel,
        startLatitude: seed.start[0],
        startLongitude: seed.start[1],
        endLatitude: seed.end[0],
        endLongitude: seed.end[1],
        odometerStart,
        odometerEnd: odometerStart + seed.distanceKm,
      },
    ];
  }, []);

export const getSampleProfile = (profile: Profile): Profile => ({
  ...profile,
  driverName: profile.driverName || 'Ivan Tamm',
  carPlate: profile.carPlate || '123 ABC',
  carModel: profile.carModel || 'Toyota Corolla',
  companyName: profile.companyName || 'Näidis OÜ',
});
