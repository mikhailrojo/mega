import { setEvent } from '../api/events';
import type { AnalyticsPayload } from '../api/events';
import { getDeviceUuid } from '../device/device-uuid';

export const ANALYTICS_EVENTS = {
  appOpen: 'app_open',
  onboardingCompleted: 'onboarding_completed',
  trackingStarted: 'tracking_started',
  trackingStopped: 'tracking_stopped',
  permissionMissing: 'permission_missing',
  speedAlert: 'speed_alert',
  settingsOpened: 'settings_opened',
  themeChanged: 'theme_changed',
  languageChanged: 'language_changed',
  feedbackSent: 'feedback_sent',
  historyOpened: 'history_opened',
  tripOpened: 'trip_opened',
};

export const track = (type: string, payload: AnalyticsPayload = {}): void => {
  void getDeviceUuid()
    .then((deviceUuid) => setEvent(deviceUuid, type, payload))
    .catch(() => undefined);
};
