import { setEvent } from '../api/events';
import type { AnalyticsPayload } from '../api/events';
import { getDeviceUuid } from '../device/device-uuid';

export const ANALYTICS_EVENTS = {
  appOpen: 'app_open',
  tabOpened: 'tab_opened',
  settingsOpened: 'settings_opened',
  countryChanged: 'country_changed',
  languageChanged: 'language_changed',
  feedbackSent: 'feedback_sent',
};

export const track = (type: string, payload: AnalyticsPayload = {}): void => {
  void getDeviceUuid()
    .then((deviceUuid) => setEvent(deviceUuid, type, payload))
    .catch(() => undefined);
};
