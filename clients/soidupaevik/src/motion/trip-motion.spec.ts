import { describe, expect, it } from 'vitest';

import type { MotionActivityRecord } from '../../modules/motion-activity';
import { getTripMotion } from './trip-motion';

const MINUTE = 60_000;
const START = 1_800_000_000_000;

const BASE: MotionActivityRecord = {
  startedAt: START,
  automotive: false,
  cycling: false,
  walking: false,
  running: false,
  stationary: false,
  unknown: false,
  confidence: 2,
};

const getActivity = (minute: number, changes: Partial<MotionActivityRecord>): MotionActivityRecord => ({ ...BASE, startedAt: START + minute * MINUTE, ...changes });

describe('getTripMotion', () => {
  it('treats a drive as a car trip', () => {
    const activities = [getActivity(0, { walking: true }), getActivity(2, { automotive: true }), getActivity(25, { walking: true })];
    expect(getTripMotion(activities, START, START + 27 * MINUTE)).toBe('car');
  });

  it('recognises a bicycle ride', () => {
    const activities = [getActivity(0, { cycling: true }), getActivity(18, { stationary: true }), getActivity(20, { cycling: true })];
    expect(getTripMotion(activities, START, START + 30 * MINUTE)).toBe('bicycle');
  });

  it('recognises walking and running as on foot', () => {
    const activities = [getActivity(0, { walking: true }), getActivity(10, { running: true })];
    expect(getTripMotion(activities, START, START + 20 * MINUTE)).toBe('foot');
  });

  it('counts a car stopped at a light as car time', () => {
    const activities = [getActivity(0, { automotive: true, stationary: true }), getActivity(5, { cycling: true })];
    expect(getTripMotion(activities, START, START + 8 * MINUTE)).toBe('car');
  });

  it('ignores low-confidence readings and activity outside the trip', () => {
    const activities = [getActivity(-30, { cycling: true }), getActivity(0, { automotive: true, confidence: 0 }), getActivity(5, { automotive: true })];
    expect(getTripMotion(activities, START, START + 15 * MINUTE)).toBe('car');
  });

  it('is unknown without readings', () => {
    expect(getTripMotion([], START, START + 10 * MINUTE)).toBe('unknown');
    expect(getTripMotion([getActivity(0, { stationary: true })], START, START + 10 * MINUTE)).toBe('unknown');
  });
});
