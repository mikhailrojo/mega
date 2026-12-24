import type { Coordinates } from '../domain/source-data.js';
import { normalizeDegrees, toDegrees, toRadians } from './angles.js';

const MILLISECONDS_IN_DAY = 86_400_000;
const UNIX_EPOCH_JULIAN_DAY = 2_440_587.5;
const J2000_JULIAN_DAY = 2_451_545;
const MEAN_LONGITUDE_AT_J2000 = 280.46;
const MEAN_LONGITUDE_RATE = 0.9856474;
const MEAN_ANOMALY_AT_J2000 = 357.528;
const MEAN_ANOMALY_RATE = 0.9856003;
const CENTER_FIRST_TERM = 1.915;
const CENTER_SECOND_TERM = 0.02;
const OBLIQUITY_AT_J2000 = 23.439;
const OBLIQUITY_RATE = 0.0000004;
const SIDEREAL_HOURS_AT_J2000 = 18.697374558;
const SIDEREAL_HOURS_RATE = 24.06570982441908;
const HOURS_IN_DAY = 24;
const DEGREES_PER_HOUR = 15;

export const getSunElevation = (timeMs: number, { latitude, longitude }: Coordinates): number => {
  const daysSinceJ2000 = timeMs / MILLISECONDS_IN_DAY + UNIX_EPOCH_JULIAN_DAY - J2000_JULIAN_DAY;
  const meanLongitude = normalizeDegrees(MEAN_LONGITUDE_AT_J2000 + MEAN_LONGITUDE_RATE * daysSinceJ2000);
  const meanAnomaly = toRadians(normalizeDegrees(MEAN_ANOMALY_AT_J2000 + MEAN_ANOMALY_RATE * daysSinceJ2000));
  const eclipticLongitude = toRadians(
    meanLongitude + CENTER_FIRST_TERM * Math.sin(meanAnomaly) + CENTER_SECOND_TERM * Math.sin(2 * meanAnomaly),
  );
  const obliquity = toRadians(OBLIQUITY_AT_J2000 - OBLIQUITY_RATE * daysSinceJ2000);
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude));
  const rightAscension = toDegrees(Math.atan2(Math.cos(obliquity) * Math.sin(eclipticLongitude), Math.cos(eclipticLongitude)));
  const siderealHours = (SIDEREAL_HOURS_AT_J2000 + SIDEREAL_HOURS_RATE * daysSinceJ2000) % HOURS_IN_DAY;
  const hourAngle = toRadians(normalizeDegrees(siderealHours * DEGREES_PER_HOUR + longitude - rightAscension));
  const latitudeRadians = toRadians(latitude);
  return toDegrees(
    Math.asin(
      Math.sin(latitudeRadians) * Math.sin(declination) + Math.cos(latitudeRadians) * Math.cos(declination) * Math.cos(hourAngle),
    ),
  );
};
