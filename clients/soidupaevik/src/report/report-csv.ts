import type { Country } from '../country/country';
import { getFullDateText, getRateText, getTimeText } from '../format';
import type { Profile } from '../storage/profile';
import { getMonthReports, getPaidTrips, type PaidTrip, type ReportPeriod } from '../trips/report-period';
import type { Trip } from '../trips/trip';

const BYTE_ORDER_MARK = '\uFEFF';
const SEPARATOR = ';';
const LINE_BREAK = '\r\n';
const FORMULA_START = /^\s*[=+\-@]/;
const NEEDS_QUOTES = /[;"\r\n]/;

const CSV_HEADERS: Record<Country, string[]> = {
  ee: ['Kuupäev', 'Juht', 'Reg. nr', 'Algus', 'Lõpp', 'Kust', 'Kuhu', 'Eesmärk', 'Odomeeter algus', 'Odomeeter lõpp', 'km', 'Määr €/km', 'Hüvitis €'],
  fi: ['Päivämäärä', 'Kuljettaja', 'Rek. nro', 'Alku', 'Loppu', 'Mistä', 'Mihin', 'Matkan tarkoitus', 'Mittarilukema alussa', 'Mittarilukema lopussa', 'km', 'Korvaus €/km', 'Kilometrikorvaus €'],
};

export const getCsvText = (value: string): string => {
  const safeValue = FORMULA_START.test(value) ? `'${value}` : value;
  return NEEDS_QUOTES.test(safeValue) ? `"${safeValue.replace(/"/g, '""')}"` : safeValue;
};

const getCsvNumber = (value: number): string => value.toFixed(2).replace('.', ',');

const getCsvRow = ({ trip, ratePerKm, amountEur }: PaidTrip, profile: Profile): string =>
  [
    getFullDateText(trip.startedAt),
    getCsvText(profile.driverName),
    getCsvText(profile.carPlate),
    getTimeText(trip.startedAt),
    getTimeText(trip.endedAt),
    getCsvText(trip.startLabel),
    getCsvText(trip.endLabel),
    getCsvText(trip.purpose),
    String(Math.round(trip.odometerStart)),
    String(Math.round(trip.odometerEnd)),
    getCsvNumber(trip.distanceKm),
    getRateText(ratePerKm),
    getCsvNumber(amountEur),
  ].join(SEPARATOR);

export const getReportCsv = (trips: Trip[], profile: Profile, period: ReportPeriod): string => {
  const rows = [...getMonthReports(trips, period, profile)]
    .reverse()
    .flatMap((report) => getPaidTrips(report, profile))
    .map((paidTrip) => getCsvRow(paidTrip, profile));
  return `${BYTE_ORDER_MARK}${[CSV_HEADERS[profile.country].join(SEPARATOR), ...rows].join(LINE_BREAK)}${LINE_BREAK}`;
};
