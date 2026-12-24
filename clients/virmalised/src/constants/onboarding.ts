import type { ForecastNight } from '../api/forecast';

export const ONBOARDING_STEPS_COUNT = 3;

const SAMPLE_CHANCES = [90, 55, 20, 10, 25, 15, 10];
const SAMPLE_START_DATE = '2026-12-24';
const DAY_MS = 86_400_000;
const DATE_LENGTH = 10;

export const SAMPLE_NIGHTS: ForecastNight[] = SAMPLE_CHANCES.map((chance, index) => ({
  date: new Date(Date.parse(SAMPLE_START_DATE) + index * DAY_MS).toISOString().slice(0, DATE_LENGTH),
  chance,
  confidence: 'forecast',
  isDark: true,
  windowStart: null,
  windowEnd: null,
}));

export const SAMPLE_PLACE_NAME = 'Tallinn';
export const SAMPLE_PUSH_TIME = '22:00';
