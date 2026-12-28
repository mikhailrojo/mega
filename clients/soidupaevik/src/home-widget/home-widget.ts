import { getEuroText, getKmText } from '../format';
import { getStrings } from '../i18n/language';
import type { Profile } from '../storage/profile';
import { getMonthKey, getMonthSummary } from '../trips/month';
import type { Trip } from '../trips/trip';
import HomeWidget from './HomeWidget';

const START_TRIP_URL = 'omaauto://start-trip';
const OPEN_APP_URL = 'omaauto://';
const CENTS = 100;

let lastTripWholeKm: number | null = null;

const getRoundedEuro = (euro: number): string => getEuroText(Math.round(euro * CENTS) / CENTS);

export const setHomeWidgetMonthShown = (trips: Trip[], profile: Profile, now: number): undefined => {
  const strings = getStrings(profile);
  const monthKey = getMonthKey(now);
  const summary = getMonthSummary(trips, monthKey, profile);
  lastTripWholeKm = null;
  try {
    HomeWidget.updateSnapshot({
      label: strings.getMonthInReport(strings.months[monthKey.month] ?? ''),
      value: `${getRoundedEuro(summary.compensationEur)} €`,
      detail: `${getKmText(summary.workKm)} ${strings.km}`,
      action: strings.startTrip,
      url: START_TRIP_URL,
    });
  } catch {
    return undefined;
  }
  return undefined;
};

export const setHomeWidgetTripShown = (distanceKm: number, euroText: string, profile: Profile): undefined => {
  const wholeKm = Math.floor(distanceKm);
  if (wholeKm === lastTripWholeKm) {
    return undefined;
  }
  lastTripWholeKm = wholeKm;
  const strings = getStrings(profile);
  try {
    HomeWidget.updateSnapshot({
      label: strings.widgetTripActive,
      value: `${getKmText(distanceKm)} ${strings.km}`,
      detail: euroText,
      action: strings.widgetOpenTrip,
      url: OPEN_APP_URL,
    });
  } catch {
    return undefined;
  }
  return undefined;
};
