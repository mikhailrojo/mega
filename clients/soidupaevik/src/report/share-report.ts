import { cacheDirectory, deleteAsync, moveAsync } from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import type { Profile } from '../storage/profile';
import type { MonthKey } from '../trips/month';
import type { Trip } from '../trips/trip';
import { getReportFileName, getReportHtml, type ReportTotals } from './report-html';

const getReportFile = async (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals): Promise<string> => {
  const file = await Print.printToFileAsync({ html: getReportHtml(trips, profile, monthKey, totals, Date.now()) });
  if (cacheDirectory === null) {
    return file.uri;
  }
  const namedUri = `${cacheDirectory}${getReportFileName(profile.country, monthKey)}`;
  await deleteAsync(namedUri, { idempotent: true });
  await moveAsync({ from: file.uri, to: namedUri });
  return namedUri;
};

export const setReportShared = async (trips: Trip[], profile: Profile, monthKey: MonthKey, totals: ReportTotals): Promise<undefined> => {
  const uri = await getReportFile(trips, profile, monthKey, totals);
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  return undefined;
};
