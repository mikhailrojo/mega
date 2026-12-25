import type { ForecastNight } from '../api/forecast';
import { LIKELY_CHANCE, MAYBE_CHANCE } from '../constants/forecast';
import type { Strings } from '../i18n/strings';
import { formatTime, formatWeekday } from './format';

export type VerdictKind = 'yes' | 'maybe' | 'later' | 'quiet';

export type Verdict = {
  kind: VerdictKind;
  title: string;
  subtitle: string;
  peakIndex: number | null;
};

export type ChanceLevel = 'likely' | 'maybe' | 'quiet';

export type VerdictOptions = {
  strings: Strings;
  locale: string;
  isSouthern: boolean;
  timeZone?: string;
  areAlertsOn?: boolean;
};

export const getChanceLevel = (chance: number): ChanceLevel => {
  if (chance >= LIKELY_CHANCE) {
    return 'likely';
  }
  return chance >= MAYBE_CHANCE ? 'maybe' : 'quiet';
};

export const getPeakIndex = (nights: ForecastNight[]): number | null => {
  const peakIndex = nights.reduce(
    (bestIndex, night, index) => (night.chance > (nights.at(bestIndex)?.chance ?? 0) ? index : bestIndex),
    0,
  );
  const peakNight = nights.at(peakIndex);
  return peakNight && getChanceLevel(peakNight.chance) !== 'quiet' ? peakIndex : null;
};

const getWindowTime = (night: ForecastNight, { locale, timeZone }: VerdictOptions): string | null =>
  night.windowStart ? formatTime(night.windowStart, locale, timeZone) : null;

const getTonightVerdict = (tonight: ForecastNight, peakIndex: number | null, options: VerdictOptions): Verdict | undefined => {
  const { strings, isSouthern } = options;
  const level = getChanceLevel(tonight.chance);
  const lookText = isSouthern ? strings.lookSouth : strings.lookNorth;
  const windowTime = getWindowTime(tonight, options);
  if (level === 'likely') {
    return { kind: 'yes', title: strings.yesTonight, subtitle: windowTime ? `${strings.afterTime(windowTime)} ${lookText}` : lookText, peakIndex: 0 };
  }
  if (level === 'maybe' && peakIndex === 0) {
    return { kind: 'maybe', title: strings.maybeTonight, subtitle: windowTime ? strings.worthALook(windowTime) : lookText, peakIndex: 0 };
  }
  return undefined;
};

export const getVerdict = (nights: ForecastNight[], options: VerdictOptions): Verdict => {
  const { strings, locale } = options;
  const peakIndex = getPeakIndex(nights);
  const tonight = nights.at(0);
  const tonightVerdict = tonight ? getTonightVerdict(tonight, peakIndex, options) : undefined;
  if (tonightVerdict) {
    return tonightVerdict;
  }
  const peakNight = peakIndex === null ? undefined : nights.at(peakIndex);
  if (peakIndex !== null && peakNight) {
    return {
      kind: 'later',
      title: strings.inNights(peakIndex),
      subtitle: strings.dayAt(formatWeekday(peakNight.date, 'long', locale), getWindowTime(peakNight, options), peakNight.chance),
      peakIndex,
    };
  }
  return { kind: 'quiet', title: strings.notThisWeek, subtitle: options.areAlertsOn ? strings.quietBodyAlerts : strings.quietBody, peakIndex: null };
};
