import {
  KNOWN_NEW_MOON_MS,
  MILLISECONDS_IN_HOUR,
  MOON_DECIMALS,
  MOON_REFERENCE_HOUR_UTC,
  NIGHT_START_HOUR_UTC,
  SYNODIC_MONTH_DAYS,
} from '../constants/virmalised.constants.js';

const MILLISECONDS_IN_DAY = 24 * MILLISECONDS_IN_HOUR;

export type Moon = {
  moonPhase: number;
  moonIllumination: number;
};

const roundTo = (value: number): number => Number(value.toFixed(MOON_DECIMALS));

export const getMoon = (nightStartMs: number): Moon => {
  const referenceMs = nightStartMs + (MOON_REFERENCE_HOUR_UTC - NIGHT_START_HOUR_UTC) * MILLISECONDS_IN_HOUR;
  const cycles = (referenceMs - KNOWN_NEW_MOON_MS) / MILLISECONDS_IN_DAY / SYNODIC_MONTH_DAYS;
  const moonPhase = cycles - Math.floor(cycles);
  return {
    moonPhase: roundTo(moonPhase),
    moonIllumination: roundTo((1 - Math.cos(2 * Math.PI * moonPhase)) / 2),
  };
};
