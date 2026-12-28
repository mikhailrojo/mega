import { describe, expect, it } from 'vitest';
import { getMemberResult } from './sprint-race.validation.js';
import { SprintRaceErrorCode } from './constants/error-codes.js';

const VALID_INPUT = { name: ' Маша ', animalId: 'fox' };
const NO_LOOK = { hatId: null, glassesId: null, color: null };

describe('getMemberResult', () => {
  it('trims the name and defaults to not running without a speed', () => {
    expect(getMemberResult(VALID_INPUT)).toEqual({ entry: { name: 'Маша', animalId: 'fox', ...NO_LOOK, isRunning: false, top: null } });
  });

  it('keeps a running flag and rounds the speed to tenths', () => {
    expect(getMemberResult({ ...VALID_INPUT, isRunning: true, top: 21.456 })).toEqual({
      entry: { name: 'Маша', animalId: 'fox', ...NO_LOOK, isRunning: true, top: 21.5 },
    });
  });

  it('caps an impossible GPS speed', () => {
    expect(getMemberResult({ ...VALID_INPUT, top: 120 })).toEqual({ entry: { name: 'Маша', animalId: 'fox', ...NO_LOOK, isRunning: false, top: 45 } });
  });

  it('rejects an empty name', () => {
    expect(getMemberResult({ ...VALID_INPUT, name: '   ' })).toEqual({ errorCode: SprintRaceErrorCode.MEMBER_NAME_INVALID });
  });

  it('rejects an unknown animal', () => {
    expect(getMemberResult({ ...VALID_INPUT, animalId: 'dragon' })).toEqual({ errorCode: SprintRaceErrorCode.MEMBER_ANIMAL_INVALID });
  });

  it('rejects a negative or non-numeric speed', () => {
    expect(getMemberResult({ ...VALID_INPUT, top: -1 })).toEqual({ errorCode: SprintRaceErrorCode.MEMBER_SPEED_INVALID });
    expect(getMemberResult({ ...VALID_INPUT, top: 'fast' })).toEqual({ errorCode: SprintRaceErrorCode.MEMBER_SPEED_INVALID });
  });

  it('accepts the new animals', () => {
    expect(getMemberResult({ ...VALID_INPUT, animalId: 'unicorn' })).toEqual({
      entry: { name: 'Маша', animalId: 'unicorn', ...NO_LOOK, isRunning: false, top: null },
    });
  });

  it('keeps a known hat, glasses and color', () => {
    expect(getMemberResult({ ...VALID_INPUT, hatId: 'crown', glassesId: 'heart', color: '#D6ECFF' })).toEqual({
      entry: { name: 'Маша', animalId: 'fox', hatId: 'crown', glassesId: 'heart', color: '#D6ECFF', isRunning: false, top: null },
    });
  });

  it('drops an unknown hat, glasses or color instead of rejecting the member', () => {
    expect(getMemberResult({ ...VALID_INPUT, hatId: 'helmet', glassesId: 7, color: 'red' })).toEqual({
      entry: { name: 'Маша', animalId: 'fox', ...NO_LOOK, isRunning: false, top: null },
    });
  });
});
