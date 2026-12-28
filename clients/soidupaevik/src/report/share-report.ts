import { cacheDirectory, deleteAsync, moveAsync, writeAsStringAsync } from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import type { Profile } from '../storage/profile';
import type { ReportPeriod } from '../trips/report-period';
import type { Trip } from '../trips/trip';
import { getReportCsv } from './report-csv';
import { getReportFileName, getReportHtml, type ReportFormat } from './report-html';

const SHARING_OPTIONS: Record<ReportFormat, Sharing.SharingOptions> = {
  pdf: { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' },
  csv: { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' },
};

const getReportFile = async (trips: Trip[], profile: Profile, period: ReportPeriod, format: ReportFormat): Promise<string> => {
  const namedUri = `${cacheDirectory ?? ''}${getReportFileName(profile.country, period, format)}`;
  await deleteAsync(namedUri, { idempotent: true });
  if (format === 'csv') {
    await writeAsStringAsync(namedUri, getReportCsv(trips, profile, period));
    return namedUri;
  }
  const file = await Print.printToFileAsync({ html: getReportHtml(trips, profile, period, Date.now()) });
  await moveAsync({ from: file.uri, to: namedUri });
  return namedUri;
};

export const setReportShared = async (trips: Trip[], profile: Profile, period: ReportPeriod, format: ReportFormat): Promise<undefined> => {
  const uri = await getReportFile(trips, profile, period, format);
  await Sharing.shareAsync(uri, SHARING_OPTIONS[format]);
  return undefined;
};
