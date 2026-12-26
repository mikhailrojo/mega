import { describe, expect, it } from 'vitest';
import { EMPTY_PROFILE } from '../storage/profile-defaults';
import { getSampleProfile, getSampleTrips } from './sample-report';

describe('getSampleTrips', () => {
  it('builds three work trips in the month with a continuous odometer', () => {
    const trips = getSampleTrips({ year: 2026, month: 11 }, ['Klient', 'Ladu', 'Pank', 'Objekt', 'Kohtumine']);
    expect(trips).toHaveLength(3);
    expect(trips.map((trip) => trip.odometerStart)).toEqual([45024, 45210, 45219]);
    expect(trips.every((trip) => new Date(trip.startedAt).getMonth() === 11)).toBe(true);
    expect(trips.at(2)?.purpose).toBe('Kohtumine');
  });
});

describe('getSampleProfile', () => {
  it('keeps filled fields and fills the empty ones with sample data', () => {
    const profile = getSampleProfile({ ...EMPTY_PROFILE, driverName: 'Misha' });
    expect(profile.driverName).toBe('Misha');
    expect(profile.companyName).toBe('Näidis OÜ');
  });
});
