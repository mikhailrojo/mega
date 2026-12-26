import { setEvent } from '../api/events';
import type { AnalyticsPayload } from '../api/events';
import { getDeviceUuid } from '../device/device-uuid';

export const ANALYTICS_EVENTS = {
  appOpen: 'app_open',
  alarmScheduled: 'alarm_scheduled',
  ownSoundAdded: 'own_sound_added',
  soundRemoved: 'sound_removed',
  feedbackSent: 'feedback_sent',
  languageChanged: 'language_changed',
};

export const track = (type: string, payload: AnalyticsPayload = {}): void => {
  void getDeviceUuid()
    .then((deviceUuid) => setEvent(deviceUuid, type, payload))
    .catch(() => undefined);
};
