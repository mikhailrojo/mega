import { COUNTRY_RULES, type Country } from '../country/country';
import { getFullDateText, getMonthNameEt, getMonthNameFi, getTimeText } from '../format';
import type { Profile } from '../storage/profile';
import type { MonthKey } from '../trips/month';
import { ADDED_SOURCE, type Trip } from '../trips/trip';

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const getMoney = (value: number): string => value.toFixed(2).replace('.', ',');

const getKm = (value: number): string => value.toFixed(1).replace('.', ',');

export type ReportTotals = {
  workKm: number;
  compensationEur: number;
};

type ReportLabels = {
  language: string;
  title: string;
  getMonthName: (month: number) => string;
  driver: string;
  car: string;
  plate: string;
  payer: string;
  getRate: (rate: string, limit: number | null) => string;
  date: string;
  route: string;
  purpose: string;
  odometerStart: string;
  odometerEnd: string;
  total: string;
  compensation: string;
  signature: string;
  confirmed: string;
  added: string;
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
    getRate: (rate, limit) => (limit === null ? `Hüvitise määr: ${rate} €/km` : `Hüvitise määr: ${rate} €/km, kuni ${limit} € kuus`),
    date: 'Kuupäev',
    route: 'Marsruut',
    purpose: 'Eesmärk',
    odometerStart: 'Odomeeter algus',
    odometerEnd: 'Odomeeter lõpp',
    total: 'Kokku',
    compensation: 'Hüvitis',
    signature: 'Juhi allkiri',
    confirmed: 'Kinnitatud',
    added: 'lisatud käsitsi',
  },
  fi: {
    language: 'fi',
    title: 'Ajopäiväkirja',
    getMonthName: getMonthNameFi,
    driver: 'Kuljettaja',
    car: 'Auto',
    plate: 'rek. nro',
    payer: 'Korvauksen maksaja',
    getRate: (rate) => `Kilometrikorvaus: ${rate} €/km`,
    date: 'Päivämäärä',
    route: 'Reitti',
    purpose: 'Matkan tarkoitus',
    odometerStart: 'Mittarilukema alussa',
    odometerEnd: 'Mittarilukema lopussa',
    total: 'Yhteensä',
    compensation: 'Kilometrikorvaus',
    signature: 'Kuljettajan allekirjoitus',
    confirmed: 'Vahvistettu',
    added: 'lisätty käsin',
  },
};

export const getReportHtml = (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals, now: number): string => {
  const labels = REPORT_LABELS[profile.country];
  const rows = [...trips]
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
  const company = profile.companyRegCode ? `${escapeHtml(profile.companyName)} (${escapeHtml(profile.companyRegCode)})` : escapeHtml(profile.companyName);
  return `<!DOCTYPE html><html lang="${labels.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
    *{box-sizing:border-box}
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#121513;margin:0;padding:20px;font-size:10px;max-width:100%}
    h1{font-size:18px;margin:0 0 6px}
    .meta{color:#5f6662;line-height:1.6;margin-bottom:14px;overflow-wrap:anywhere}
    table{width:100%;border-collapse:collapse;table-layout:fixed}
    th{text-align:left;color:#5f6662;font-weight:600;border-bottom:1px solid #cfd3cd;padding:5px 3px;vertical-align:bottom;overflow-wrap:anywhere;hyphens:auto}
    td{border-bottom:1px solid #e7e8e4;padding:5px 3px;vertical-align:top;overflow-wrap:anywhere}
    th:nth-child(1){width:17%}th:nth-child(2){width:27%}th:nth-child(3){width:20%}th:nth-child(4),th:nth-child(5){width:13%}th:nth-child(6){width:10%}
    .num{text-align:right}
    @page{margin:16mm}
    .muted{color:#5f6662}
    .total{font-weight:600;margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
    .sign{margin-top:32px;display:flex;flex-wrap:wrap;gap:12px 40px;color:#5f6662}
  </style></head><body>
    <h1>${labels.title} · ${labels.getMonthName(monthKey.month)} ${monthKey.year}</h1>
    <div class="meta">
      ${labels.driver}: ${escapeHtml(profile.driverName || '-')}<br>
      ${labels.car}: ${escapeHtml(profile.carModel || '-')}, ${labels.plate} ${escapeHtml(profile.carPlate || '-')}<br>
      ${labels.payer}: ${company || '-'}<br>
      ${labels.getRate(getMoney(profile.ratePerKm), COUNTRY_RULES[profile.country].monthlyLimitEur)}
    </div>
    <table>
      <thead><tr><th>${labels.date}</th><th>${labels.route}</th><th>${labels.purpose}</th><th class="num">${labels.odometerStart}</th><th class="num">${labels.odometerEnd}</th><th class="num">km</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="total"><span>${labels.total} ${getKm(totals.workKm)} km</span><span>${labels.compensation} ${getMoney(totals.compensationEur)} €</span></div>
    <div class="sign"><span>${labels.signature}: ____________________</span><span>${labels.confirmed}: ${getFullDateText(now)}</span></div>
  </body></html>`;
};

const REPORT_FILE_PREFIXES: Record<Country, string> = {
  ee: 'Soidupaevik',
  fi: 'Ajopaivakirja',
};

export const getReportFileName = (country: Country, monthKey: MonthKey): string =>
  `${REPORT_FILE_PREFIXES[country]}-${monthKey.year}-${String(monthKey.month + 1).padStart(2, '0')}.pdf`;
