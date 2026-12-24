import type { AppDefinition } from './domain/app-definition.js';

export const ARKA_APP_ID = 'arka';
export const GRIDVOOG_APP_ID = 'gridvoog';
export const VIRMALISED_APP_ID = 'virmalised';

export const APPS: Record<string, AppDefinition> = {
  [ARKA_APP_ID]: {
    appId: ARKA_APP_ID,
    iosBundleId: 'com.arka.prototype',
    features: ['tracks'],
  },
  [GRIDVOOG_APP_ID]: {
    appId: GRIDVOOG_APP_ID,
    iosBundleId: 'com.gridvoog.app',
    features: ['snapshot'],
  },
  [VIRMALISED_APP_ID]: {
    appId: VIRMALISED_APP_ID,
    iosBundleId: 'com.virmalised.app',
    features: ['forecast'],
  },
};
