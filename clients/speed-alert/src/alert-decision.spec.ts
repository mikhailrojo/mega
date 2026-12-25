import { describe, expect, it } from 'vitest';

import { getAlertDecision } from './alert-decision';
import { NOT_ALERTED } from './constants';

const LIMIT_KMH = 60;

describe('getAlertDecision', () => {
  it('stays silent below the limit', () => {
    expect(getAlertDecision({ speedKmh: 50, limitKmh: LIMIT_KMH, alertedLevel: NOT_ALERTED })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: NOT_ALERTED,
    });
  });

  it('stays silent exactly at the limit', () => {
    expect(getAlertDecision({ speedKmh: 60, limitKmh: LIMIT_KMH, alertedLevel: NOT_ALERTED })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: NOT_ALERTED,
    });
  });

  it('stays silent when standing still with a zero limit', () => {
    expect(getAlertDecision({ speedKmh: 0, limitKmh: 0, alertedLevel: NOT_ALERTED })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: NOT_ALERTED,
    });
  });

  it('alerts when moving with a zero limit', () => {
    expect(getAlertDecision({ speedKmh: 4, limitKmh: 0, alertedLevel: NOT_ALERTED })).toEqual({
      shouldAlert: true,
      nextAlertedLevel: 0,
    });
  });

  it('alerts when going over the limit', () => {
    expect(getAlertDecision({ speedKmh: 61, limitKmh: LIMIT_KMH, alertedLevel: NOT_ALERTED })).toEqual({
      shouldAlert: true,
      nextAlertedLevel: 0,
    });
  });

  it('does not repeat within the same 10 km/h step', () => {
    expect(getAlertDecision({ speedKmh: 68, limitKmh: LIMIT_KMH, alertedLevel: 0 })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: 0,
    });
  });

  it('alerts again on each next 10 km/h step', () => {
    expect(getAlertDecision({ speedKmh: 71, limitKmh: LIMIT_KMH, alertedLevel: 0 })).toEqual({
      shouldAlert: true,
      nextAlertedLevel: 1,
    });
  });

  it('alerts once when jumping several steps at once', () => {
    expect(getAlertDecision({ speedKmh: 85, limitKmh: LIMIT_KMH, alertedLevel: NOT_ALERTED })).toEqual({
      shouldAlert: true,
      nextAlertedLevel: 2,
    });
  });

  it('keeps the step when slowing down just under the limit', () => {
    expect(getAlertDecision({ speedKmh: 57, limitKmh: LIMIT_KMH, alertedLevel: 1 })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: 1,
    });
  });

  it('does not re-alert after hovering around the limit', () => {
    expect(getAlertDecision({ speedKmh: 61, limitKmh: LIMIT_KMH, alertedLevel: 0 })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: 0,
    });
  });

  it('resets after slowing well below the limit', () => {
    expect(getAlertDecision({ speedKmh: 54, limitKmh: LIMIT_KMH, alertedLevel: 1 })).toEqual({
      shouldAlert: false,
      nextAlertedLevel: NOT_ALERTED,
    });
  });
});
