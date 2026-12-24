import type { ForecastNight } from '../api/forecast';
import { LIKELY_CHANCE, MAYBE_CHANCE } from '../constants/forecast';
import { STRINGS, getAfterTimeText, getBetterChanceText, getWorthALookText } from '../constants/strings';
import { formatTime, formatWeekday } from './format';

export type VerdictKind = 'yes' | 'maybe' | 'later' | 'quiet' | 'bright';

export type Verdict = {
  kind: VerdictKind;
  title: string;
  subtitle: string;
};

export type ChanceLevel = 'likely' | 'maybe' | 'quiet';

export const getChanceLevel = (chance: number): ChanceLevel => {
  if (chance >= LIKELY_CHANCE) {
    return 'likely';
  }
  return chance >= MAYBE_CHANCE ? 'maybe' : 'quiet';
};

const getTonightVerdict = (tonight: ForecastNight, timeZone: string | undefined): Verdict | undefined => {
  const level = getChanceLevel(tonight.chance);
  const windowTime = tonight.windowStart ? formatTime(tonight.windowStart, timeZone) : undefined;
  if (level === 'likely') {
    return { kind: 'yes', title: STRINGS.yesTonight, subtitle: windowTime ? getAfterTimeText(windowTime) : STRINGS.lookNorth };
  }
  if (level === 'maybe') {
    return { kind: 'maybe', title: STRINGS.maybeTonight, subtitle: windowTime ? getWorthALookText(windowTime) : STRINGS.lookNorth };
  }
  return undefined;
};

export const getVerdict = (nights: ForecastNight[], timeZone?: string): Verdict => {
  const tonight = nights.at(0);
  if (!tonight || !tonight.isDark) {
    return { kind: 'bright', title: STRINGS.tooBright, subtitle: STRINGS.tooBrightBody };
  }
  const tonightVerdict = getTonightVerdict(tonight, timeZone);
  if (tonightVerdict) {
    return tonightVerdict;
  }
  const betterNight = nights.slice(1).find((night) => getChanceLevel(night.chance) !== 'quiet');
  if (betterNight) {
    return { kind: 'later', title: STRINGS.notTonight, subtitle: getBetterChanceText(formatWeekday(betterNight.date, 'long')) };
  }
  return { kind: 'quiet', title: STRINGS.notThisWeek, subtitle: STRINGS.quietBody };
};
