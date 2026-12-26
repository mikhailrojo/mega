import * as MailComposer from 'expo-mail-composer';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { getMonthNameEt } from '../format';
import type { Profile } from '../storage/profile';
import type { MonthKey } from '../trips/month';
import type { Trip } from '../trips/trip';
import { getReportHtml, type ReportTotals } from './report-html';

const getReportFile = async (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals): Promise<string> => {
  const file = await Print.printToFileAsync({ html: getReportHtml(trips, profile, monthKey, totals, Date.now()) });
  return file.uri;
};

export const setReportShared = async (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals): Promise<undefined> => {
  const uri = await getReportFile(trips, profile, monthKey, totals);
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  return undefined;
};

export const setReportMailed = async (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals): Promise<undefined> => {
  const uri = await getReportFile(trips, profile, monthKey, totals);
  if (!(await MailComposer.isAvailableAsync())) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    return undefined;
  }
  await MailComposer.composeAsync({
    recipients: profile.accountantEmail ? [profile.accountantEmail] : [],
    subject: `Sõidupäevik ${getMonthNameEt(monthKey.month)} ${monthKey.year} - ${profile.driverName}`,
    body: `Tere! Lisatud sõidupäevik: ${totals.workKm.toFixed(1).replace('.', ',')} km, hüvitis ${totals.compensationEur.toFixed(2).replace('.', ',')} €.`,
    attachments: [uri],
  });
  return undefined;
};
