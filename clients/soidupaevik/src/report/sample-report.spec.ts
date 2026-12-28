import { describe, expect, it } from 'vitest';
import { EMPTY_PROFILE } from '../storage/profile-defaults';
import { getMonthSummary } from '../trips/month';
import { getSampleProfile, getSampleTrips, SAMPLE_SOURCE } from './sample-report';

const DECEMBER = { year: 2026, month: 11 };
const PURPOSES = ['Klient', 'Ladu', 'Pank', 'Objekt', 'Kohtumine'];

describe('getSampleTrips', () => {
  it('places sample trips in the shown month with a continuous odometer', () => {
    const trips = getSampleTrips(DECEMBER, PURPOSES);
    expect(trips).toHaveLength(5);
    expect(trips.map((trip) => trip.odometerStart)).toEqual([45024, 45210, 45219, 45223, 45246]);
    expect(trips.every((trip) => new Date(trip.startedAt).getMonth() === 11 && trip.source === SAMPLE_SOURCE)).toBe(true);
  });

  it('has one ignored trip so the report shows how it looks', () => {
    const trips = getSampleTrips(DECEMBER, PURPOSES);
    expect(trips.filter((trip) => trip.kind === 'personal')).toHaveLength(1);
    expect(trips.at(2)?.purpose).toBe('');
    expect(trips.at(3)?.purpose).toBe('Kohtumine');
  });

  it('gives negative ids so they never clash with saved trips', () => {
    expect(getSampleTrips(DECEMBER, PURPOSES).every((trip) => trip.id < 0)).toBe(true);
  });

  it('sums to 235 counted km in the month', () => {
    const summary = getMonthSummary(getSampleTrips(DECEMBER, PURPOSES), DECEMBER, 0.5, 550);
    expect(summary.workKm).toBe(235);
    expect(summary.workTrips).toBe(4);
    expect(summary.allTrips).toBe(5);
  });
});

describe('getSampleProfile', () => {
  it('keeps filled fields and fills the empty ones with sample data', () => {
    const profile = getSampleProfile({ ...EMPTY_PROFILE, driverName: 'Misha' });
    expect(profile.driverName).toBe('Misha');
    expect(profile.companyName).toBe('Näidis OÜ');
  });
});
