const DEGREES_IN_HALF_TURN = 180;
const DEGREES_IN_TURN = 360;

export const toRadians = (degrees: number): number => (degrees * Math.PI) / DEGREES_IN_HALF_TURN;

export const toDegrees = (radians: number): number => (radians * DEGREES_IN_HALF_TURN) / Math.PI;

export const normalizeDegrees = (degrees: number): number => ((degrees % DEGREES_IN_TURN) + DEGREES_IN_TURN) % DEGREES_IN_TURN;
