import { getFullDateText, getMonthNameEt, getTimeText } from '../format';
import type { Profile } from '../storage/profile';
import type { MonthKey } from '../trips/month';
import type { Trip } from '../trips/trip';

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const getMoney = (value: number): string => value.toFixed(2).replace('.', ',');

const getKm = (value: number): string => value.toFixed(1).replace('.', ',');

export type ReportTotals = {
  workKm: number;
  compensationEur: number;
};

export const getReportHtml = (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals, now: number): string => {
  const rows = [...trips]
    .sort((left, right) => left.startedAt - right.startedAt)
    .map(
      (trip) => `<tr>
        <td>${getFullDateText(trip.startedAt)}<br><span class="muted">${getTimeText(trip.startedAt)}-${getTimeText(trip.endedAt)}</span></td>
        <td>${escapeHtml(trip.startLabel || '-')} → ${escapeHtml(trip.endLabel || '-')}</td>
        <td>${escapeHtml(trip.purpose || '-')}${trip.comment ? `<br><span class="muted">${escapeHtml(trip.comment)}</span>` : ''}</td>
        <td class="num">${Math.round(trip.odometerStart)}</td>
        <td class="num">${Math.round(trip.odometerEnd)}</td>
        <td class="num">${getKm(trip.distanceKm)}</td>
      </tr>`,
    )
    .join('');
  const company = profile.companyRegCode ? `${escapeHtml(profile.companyName)} (${escapeHtml(profile.companyRegCode)})` : escapeHtml(profile.companyName);
  return `<!DOCTYPE html><html lang="et"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#121513;margin:32px;font-size:11px}
    h1{font-size:20px;margin:0 0 6px}
    .meta{color:#5f6662;line-height:1.6;margin-bottom:16px}
    table{width:100%;border-collapse:collapse}
    th{text-align:left;color:#5f6662;font-weight:600;border-bottom:1px solid #cfd3cd;padding:6px 4px}
    td{border-bottom:1px solid #e7e8e4;padding:6px 4px;vertical-align:top}
    .num{text-align:right;white-space:nowrap}
    .muted{color:#5f6662}
    .total{font-weight:600;margin-top:12px;display:flex;justify-content:space-between}
    .sign{margin-top:36px;display:flex;gap:48px;color:#5f6662}
  </style></head><body>
    <h1>Sõidupäevik · ${getMonthNameEt(monthKey.month)} ${monthKey.year}</h1>
    <div class="meta">
      Juht: ${escapeHtml(profile.driverName || '-')}<br>
      Sõiduauto: ${escapeHtml(profile.carModel || '-')}, reg. nr ${escapeHtml(profile.carPlate || '-')}<br>
      Hüvitise maksja: ${company || '-'}<br>
      Hüvitise määr: ${getMoney(profile.ratePerKm)} €/km, kuni 550 € kuus
    </div>
    <table>
      <thead><tr><th>Kuupäev</th><th>Marsruut</th><th>Eesmärk</th><th class="num">Odomeeter algus</th><th class="num">Odomeeter lõpp</th><th class="num">km</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="total"><span>Kokku ${getKm(totals.workKm)} km</span><span>Hüvitis ${getMoney(totals.compensationEur)} €</span></div>
    <div class="sign"><span>Juhi allkiri: ____________________</span><span>Kinnitatud: ${getFullDateText(now)}</span></div>
  </body></html>`;
};
