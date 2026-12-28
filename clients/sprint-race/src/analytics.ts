import { Platform } from 'react-native';
import { nativeApplicationVersion } from 'expo-application';

import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from './api';
import { getDeviceUuid } from './device-uuid';

const APP_VERSION_HEADER = 'x-app-version';
const PLATFORM_HEADER = 'x-platform';
const JSON_CONTENT_TYPE = 'application/json';

export type AnalyticsPayload = Record<string, string | number | boolean>;

export const ANALYTICS_EVENTS = {
  appOpen: 'app_open',
  onboardingCompleted: 'onboarding_completed',
  runStarted: 'run_started',
  runFinished: 'run_finished',
  runCancelled: 'run_cancelled',
  locationDenied: 'location_denied',
  runsOpened: 'runs_opened',
  runOpened: 'run_opened',
  collectionOpened: 'collection_opened',
  animalChanged: 'animal_changed',
  lookChanged: 'look_changed',
  resultShared: 'result_shared',
  groupsOpened: 'groups_opened',
  groupOpened: 'group_opened',
  groupCreated: 'group_created',
  groupJoined: 'group_joined',
  groupJoinFailed: 'group_join_failed',
  groupLeft: 'group_left',
  groupInvited: 'group_invited',
  groupClosedChanged: 'group_closed_changed',
  settingsOpened: 'settings_opened',
  languageChanged: 'language_changed',
  privacyOpened: 'privacy_opened',
  feedbackSent: 'feedback_sent',
};

export const track = (type: string, payload: AnalyticsPayload = {}): void => {
  void getDeviceUuid()
    .then((deviceUuid) =>
      fetch(`${API_URL}/v1/events`, {
        method: 'POST',
        headers: {
          [APP_ID_HEADER]: APP_ID,
          [DEVICE_UUID_HEADER]: deviceUuid,
          [APP_VERSION_HEADER]: nativeApplicationVersion ?? '',
          [PLATFORM_HEADER]: Platform.OS,
          'Content-Type': JSON_CONTENT_TYPE,
        },
        body: JSON.stringify({ type, payload }),
      }),
    )
    .catch(() => undefined);
};
