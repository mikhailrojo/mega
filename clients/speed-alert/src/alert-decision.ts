import { ESCALATION_STEP_KMH, NOT_ALERTED, RESET_MARGIN_KMH } from './constants';

export type AlertInput = {
  speedKmh: number;
  limitKmh: number;
  alertedLevel: number;
};

export type AlertDecision = {
  shouldAlert: boolean;
  nextAlertedLevel: number;
};

export const getAlertDecision = ({ speedKmh, limitKmh, alertedLevel }: AlertInput): AlertDecision => {
  if (speedKmh < limitKmh - RESET_MARGIN_KMH) {
    return { shouldAlert: false, nextAlertedLevel: NOT_ALERTED };
  }
  if (speedKmh <= limitKmh) {
    return { shouldAlert: false, nextAlertedLevel: alertedLevel };
  }
  const currentLevel = Math.floor((speedKmh - limitKmh) / ESCALATION_STEP_KMH);
  if (currentLevel > alertedLevel) {
    return { shouldAlert: true, nextAlertedLevel: currentLevel };
  }
  return { shouldAlert: false, nextAlertedLevel: alertedLevel };
};
