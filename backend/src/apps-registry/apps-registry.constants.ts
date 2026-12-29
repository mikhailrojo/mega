import type { AppDefinition } from './domain/app-definition.js';

export const ARKA_APP_ID = 'arka';
export const VOOGRID_APP_ID = 'voogrid';
export const VIRMALISED_APP_ID = 'virmalised';
export const SPEED_ALERT_APP_ID = 'speed-alert';
export const ORDBOK_APP_ID = 'ordbok';
export const SPRINT_RACE_APP_ID = 'sprint-race';
export const SOIDUPAEVIK_APP_ID = 'soidupaevik';

export const APPS: Record<string, AppDefinition> = {
  [ARKA_APP_ID]: {
    appId: ARKA_APP_ID,
    iosBundleId: 'com.arkaalarm.app',
    features: ['tracks'],
  },
  [VOOGRID_APP_ID]: {
    appId: VOOGRID_APP_ID,
    iosBundleId: 'com.voogrid.app',
    features: ['snapshot'],
  },
  [VIRMALISED_APP_ID]: {
    appId: VIRMALISED_APP_ID,
    iosBundleId: 'com.virmalised.app',
    features: ['forecast'],
  },
  [SPEED_ALERT_APP_ID]: {
    appId: SPEED_ALERT_APP_ID,
    iosBundleId: 'com.speedalert.prototype',
    features: [],
  },
  [ORDBOK_APP_ID]: {
    appId: ORDBOK_APP_ID,
    iosBundleId: 'com.misha.ordbok',
    features: [],
  },
  [SPRINT_RACE_APP_ID]: {
    appId: SPRINT_RACE_APP_ID,
    iosBundleId: 'com.firmandsteady.sprintrace',
    features: ['groups'],
  },
  [SOIDUPAEVIK_APP_ID]: {
    appId: SOIDUPAEVIK_APP_ID,
    liveEventsLabel: 'Oma Auto',
    iosBundleId: 'com.firmandsteady.omaauto',
    features: [],
  },
};
