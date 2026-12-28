import { AppState, Linking } from 'react-native';

import {
  addShortcutRequestListener,
  getPendingShortcutRequests,
  setShortcutRequestAcknowledged,
  type ShortcutRequest,
} from '../../modules/shortcut-intents';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { setCarTripBegun, setCarTripEnded } from '../car/car-connection';
import { setEventLogged } from '../diagnostics/event-log';
import { getShortcutRequestsSplit } from './shortcut-requests';

const ACTIVE_APP_STATE = 'active';
const SHORTCUT_SOURCE = 'shortcut';
const WIDGET_SOURCE = 'widget';
const START_TRIP_URL = 'omaauto://start-trip';

const handledIds: string[] = [];

const setShortcutActionRun = (request: ShortcutRequest): Promise<undefined> =>
  request.action === 'start' ? setCarTripBegun(SHORTCUT_SOURCE) : setCarTripEnded(SHORTCUT_SOURCE);

const setShortcutRequestHandled = async (request: ShortcutRequest): Promise<undefined> => {
  handledIds.push(request.id);
  track(ANALYTICS_EVENTS.shortcutRun, { action: request.action });
  await setEventLogged(`shortcut: ${request.action}`);
  await setShortcutActionRun(request).catch(() => setEventLogged(`shortcut ${request.action} failed`));
  setShortcutRequestAcknowledged(request.id);
  return undefined;
};

const setShortcutRequestExpired = async (request: ShortcutRequest): Promise<undefined> => {
  setShortcutRequestAcknowledged(request.id);
  await setEventLogged(`shortcut ${request.action} skipped (too old)`);
  return undefined;
};

export const setPendingShortcutsHandled = async (): Promise<undefined> => {
  const split = getShortcutRequestsSplit(getPendingShortcutRequests(), Date.now(), handledIds);
  await split.expired.reduce<Promise<undefined>>(async (previous, request) => {
    await previous;
    return setShortcutRequestExpired(request);
  }, Promise.resolve(undefined));
  await split.toHandle.reduce<Promise<undefined>>(async (previous, request) => {
    await previous;
    return setShortcutRequestHandled(request);
  }, Promise.resolve(undefined));
  return undefined;
};

addShortcutRequestListener(() => void setPendingShortcutsHandled().catch(() => undefined));

AppState.addEventListener('change', (state) => {
  if (state === ACTIVE_APP_STATE) {
    void setPendingShortcutsHandled().catch(() => undefined);
  }
});

void setPendingShortcutsHandled().catch(() => undefined);

const setStartTripLinkHandled = async (url: string | null | undefined): Promise<undefined> => {
  if (url !== START_TRIP_URL) {
    return undefined;
  }
  track(ANALYTICS_EVENTS.shortcutRun, { action: 'start', source: WIDGET_SOURCE });
  await setEventLogged('widget: start');
  await setCarTripBegun(WIDGET_SOURCE).catch(() => setEventLogged('widget start failed'));
  return undefined;
};

Linking.addEventListener('url', ({ url }) => void setStartTripLinkHandled(url).catch(() => undefined));

void Linking.getInitialURL()
  .then(setStartTripLinkHandled)
  .catch(() => undefined);
