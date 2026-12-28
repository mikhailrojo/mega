import { TRIAL_DAYS } from './constants/soidupaevik.constants.js';
import type { AppConfigOutput } from './domain/app-config.js';

export const getAppConfig = (): AppConfigOutput => ({ trialDays: TRIAL_DAYS });
