import type { Profile } from '../storage/profile';
import type { MonthKey } from '../trips/month';
import type { Trip } from '../trips/trip';

type SampleTripSeed = {
  day: number;
  startHour: number;
  durationMinutes: number;
  distanceKm: number;
  purposeIndex: number;
  startLabel: string;
  endLabel: string;
};

const SAMPLE_SEEDS: SampleTripSeed[] = [
  { day: 3, startHour: 9, durationMinutes: 134, distanceKm: 186, purposeIndex: 0, startLabel: 'Tallinn', endLabel: 'Tartu' },
  { day: 4, startHour: 14, durationMinutes: 18, distanceKm: 9, purposeIndex: 1, startLabel: 'Kesklinn', endLabel: 'Ülemiste' },
  { day: 8, startHour: 10, durationMinutes: 31, distanceKm: 23, purposeIndex: 4, startLabel: 'Tallinn', endLabel: 'Maardu' },
];

const SAMPLE_ODOMETER_START = 45024;
const MS_PER_MINUTE = 60000;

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
        kind: 'work',
        source: 'auto',
        purpose: purposes[seed.purposeIndex] ?? '',
        comment: '',
        startLabel: seed.startLabel,
        endLabel: seed.endLabel,
        startLatitude: 0,
        startLongitude: 0,
        endLatitude: 0,
        endLongitude: 0,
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
