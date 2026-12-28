import { setEvent, type AnalyticsPayload } from '../api/events';
import { getDeviceUuid } from '../device/device-uuid';

export const ANALYTICS_EVENTS = {
  appOpen: 'app_open',
  onboardingDone: 'onboarding_done',
  tripStarted: 'trip_started',
  tripSaved: 'trip_saved',
  tripAdded: 'trip_added',
  tripIgnoredToggled: 'trip_ignored_toggled',
  reportOpened: 'report_opened',
  reportSent: 'report_sent',
  sampleReportOpened: 'sample_report_opened',
  paywallShown: 'paywall_shown',
  purchaseStarted: 'purchase_started',
  purchaseDone: 'purchase_done',
  permissionOfferShown: 'permission_offer_shown',
  permissionOfferAccepted: 'permission_offer_accepted',
  permissionOfferDismissed: 'permission_offer_dismissed',
  carplayConnected: 'carplay_connected',
  carplayDisconnected: 'carplay_disconnected',
  shortcutRun: 'shortcut_run',
  shortcutGuideOpened: 'shortcut_guide_opened',
  feedbackSent: 'feedback_sent',
  languageChanged: 'language_changed',
  countryChanged: 'country_changed',
};

export const track = (type: string, payload: AnalyticsPayload = {}): undefined => {
  void getDeviceUuid()
    .then((deviceUuid) => setEvent(deviceUuid, type, payload))
    .catch(() => undefined);
  return undefined;
};
