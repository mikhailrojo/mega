import { getRateAt, MONTHLY_LIMITS_EUR, type Country } from '../country/country';
import { getFullDateText, getMonthNameEt, getMonthNameFi, getRateText, getTimeText } from '../format';
import type { Profile } from '../storage/profile';
import { getIsCounted } from '../trips/month';
import { getMonthReports, getPeriodId, getPeriodTotals, getRatePeriods, type MonthReport, type PeriodTotals, type ReportPeriod } from '../trips/report-period';
import { ADDED_SOURCE, type Trip } from '../trips/trip';

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const getMoney = (value: number): string => value.toFixed(2).replace('.', ',');

const getKm = (value: number): string => value.toFixed(1).replace('.', ',');

type ReportLabels = {
  language: string;
  title: string;
  getMonthName: (month: number) => string;
  driver: string;
  car: string;
  plate: string;
  payer: string;
  getRate: (rates: string, limit: number | null) => string;
  getRateFrom: (date: string) => string;
  date: string;
  route: string;
  purpose: string;
  odometerStart: string;
  odometerEnd: string;
  total: string;
  compensation: string;
  regCode: string;
  signature: string;
  confirmed: string;
  added: string;
  getYear: (year: number) => string;
};

const REPORT_LABELS: Record<Country, ReportLabels> = {
  ee: {
    language: 'et',
    title: 'Sõidupäevik',
    getMonthName: getMonthNameEt,
    driver: 'Juht',
    car: 'Sõiduauto',
    plate: 'reg. nr',
    payer: 'Hüvitise maksja',
    getRateFrom: (date) => `alates ${date}`,
    getRate: (rates, limit) => (limit === null ? `Hüvitise määr: ${rates}` : `Hüvitise määr: ${rates}, kuni ${limit} € kuus`),
    date: 'Kuupäev',
    route: 'Marsruut',
    purpose: 'Eesmärk',
    odometerStart: 'Odomeeter algus',
    odometerEnd: 'Odomeeter lõpp',
    total: 'Kokku',
    compensation: 'Hüvitis',
    regCode: 'registrikood',
    signature: 'Juhi allkiri',
    confirmed: 'Kinnitatud',
    added: 'lisatud käsitsi',
    getYear: (year) => `${year}. aasta`,
  },
  fi: {
    language: 'fi',
    title: 'Ajopäiväkirja',
    getMonthName: getMonthNameFi,
    driver: 'Kuljettaja',
    car: 'Auto',
    plate: 'rek. nro',
    payer: 'Korvauksen maksaja',
    getRateFrom: (date) => `${date} alkaen`,
    getRate: (rates) => `Kilometrikorvaus: ${rates}`,
    date: 'Päivämäärä',
    route: 'Reitti',
    purpose: 'Matkan tarkoitus',
    odometerStart: 'Mittari alussa',
    odometerEnd: 'Mittari lopussa',
    total: 'Yhteensä',
    compensation: 'Kilometrikorvaus',
    regCode: 'Y-tunnus',
    signature: 'Kuljettajan allekirjoitus',
    confirmed: 'Vahvistettu',
    added: 'lisätty käsin',
    getYear: (year) => `vuosi ${year}`,
  },
};

const getTripRows = (trips: Trip[], labels: ReportLabels): string =>
  trips
    .filter(getIsCounted)
    .sort((left, right) => left.startedAt - right.startedAt)
    .map(
      (trip) => `<tr>
        <td>${getFullDateText(trip.startedAt)}<br><span class="muted">${getTimeText(trip.startedAt)}-${getTimeText(trip.endedAt)}</span></td>
        <td>${escapeHtml(trip.startLabel || '-')} → ${escapeHtml(trip.endLabel || '-')}</td>
        <td>${escapeHtml(trip.purpose || '-')}${trip.comment ? `<br><span class="muted">${escapeHtml(trip.comment)}</span>` : ''}${trip.source === ADDED_SOURCE ? `<br><span class="muted">${labels.added}</span>` : ''}</td>
        <td class="num">${Math.round(trip.odometerStart)}</td>
        <td class="num">${Math.round(trip.odometerEnd)}</td>
        <td class="num">${getKm(trip.distanceKm)}</td>
      </tr>`,
    )
    .join('');

const getTotalText = (totals: PeriodTotals, labels: ReportLabels): string =>
  `<span>${labels.total} ${getKm(totals.workKm)} km</span><span>${labels.compensation} ${getMoney(totals.compensationEur)} €</span>`;

const getMonthRows = (report: MonthReport, labels: ReportLabels): string => `
  <tr class="month"><td colspan="6">${labels.getMonthName(report.period.month)} ${report.period.year}</td></tr>
  ${getTripRows(report.trips, labels)}
  <tr class="month-total"><td colspan="6"><div>${getTotalText(getPeriodTotals([report]), labels)}</div></td></tr>`;

const getPeriodStart = (period: ReportPeriod): number => new Date(period.year, period.kind === 'month' ? period.month : 0, 1).getTime();

const getRatesText = (trips: Trip[], profile: Profile, period: ReportPeriod, labels: ReportLabels): string => {
  const ratePeriods = getRatePeriods(trips, profile);
  if (ratePeriods.length === 0) {
    return `${getRateText(getRateAt(profile, getPeriodStart(period)))} €/km`;
  }
  return ratePeriods.map(({ from, ratePerKm }, index) => `${index === 0 ? '' : `${labels.getRateFrom(getFullDateText(from))} `}${getRateText(ratePerKm)} €/km`).join(', ');
};

export const getReportHtml = (trips: Trip[], profile: Profile, period: ReportPeriod, now: number): string => {
  const labels = REPORT_LABELS[profile.country];
  const reports = getMonthReports(trips.filter(getIsCounted), period, profile);
  const rows = period.kind === 'year' ? [...reports].reverse().map((report) => getMonthRows(report, labels)).join('') : getTripRows(reports.flatMap((report) => report.trips), labels);
  const periodTitle = period.kind === 'year' ? labels.getYear(period.year) : `${labels.getMonthName(period.month)} ${period.year}`;
  const company = profile.companyRegCode ? `${escapeHtml(profile.companyName)} (${labels.regCode} ${escapeHtml(profile.companyRegCode)})` : escapeHtml(profile.companyName);
  return `<!DOCTYPE html><html lang="${labels.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
    *{box-sizing:border-box}
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#121513;margin:0;padding:20px;font-size:10px;max-width:100%}
    h1{font-size:18px;margin:0 0 6px}
    .meta{color:#5f6662;line-height:1.6;margin-bottom:14px;overflow-wrap:anywhere}
    table{width:100%;border-collapse:collapse;table-layout:fixed}
    th{text-align:left;color:#5f6662;font-weight:600;border-bottom:1px solid #cfd3cd;padding:5px 3px;vertical-align:bottom;overflow-wrap:anywhere;hyphens:auto}
    td{border-bottom:1px solid #e7e8e4;padding:5px 3px;vertical-align:top;overflow-wrap:anywhere}
    th:nth-child(1){width:20%}th:nth-child(2){width:25%}th:nth-child(3){width:19%}td:first-child{white-space:nowrap}th:nth-child(4),th:nth-child(5){width:13%}th:nth-child(6){width:10%}
    .num{text-align:right}
    .month td{font-weight:600;font-size:12px;padding-top:16px;break-after:avoid}
    .month-total td{font-weight:600;border-bottom:1px solid #cfd3cd}
    .month-total div{display:flex;justify-content:space-between}
    @page{margin:16mm}
    .muted{color:#5f6662}
    .total{font-weight:600;margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
    .sign{margin-top:32px;display:flex;flex-wrap:wrap;gap:12px 40px;color:#5f6662}
  </style></head><body>
    <h1>${labels.title} · ${periodTitle}</h1>
    <div class="meta">
      ${labels.driver}: ${escapeHtml(profile.driverName || '-')}<br>
      ${labels.car}: ${escapeHtml(profile.carModel || '-')}, ${labels.plate} ${escapeHtml(profile.carPlate || '-')}<br>
      ${labels.payer}: ${company || '-'}<br>
      ${labels.getRate(getRatesText(reports.flatMap((report) => report.trips), profile, period, labels), MONTHLY_LIMITS_EUR[profile.country])}
    </div>
    <table>
      <thead><tr><th>${labels.date}</th><th>${labels.route}</th><th>${labels.purpose}</th><th class="num">${labels.odometerStart}</th><th class="num">${labels.odometerEnd}</th><th class="num">km</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="total">${getTotalText(getPeriodTotals(reports), labels)}</div>
    <div class="sign"><span>${labels.signature}: ____________________</span><span>${labels.confirmed}: ${getFullDateText(now)}</span></div>
  </body></html>`;
};

const REPORT_FILE_PREFIXES: Record<Country, string> = {
  ee: 'Soidupaevik',
  fi: 'Ajopaivakirja',
};

export type ReportFormat = 'pdf' | 'csv';

export const getReportFileName = (country: Country, period: ReportPeriod, format: ReportFormat): string => `${REPORT_FILE_PREFIXES[country]}-${getPeriodId(period)}.${format}`;
