import { LIVE_ACTIVITY_ATTRIBUTES_TYPE, LIVE_ACTIVITY_NAME, LIVE_ACTIVITY_START_EVENT } from './constants/live-activity.constants.js';
import type { LiveActivityStart } from './domain/live-activity.js';

const MS_PER_SECOND = 1000;

export type LiveActivityStartPayload = {
  aps: {
    timestamp: number;
    event: string;
    'content-state': { name: string; props: string };
    'attributes-type': string;
    attributes: { url: null };
    alert: { title: string; body: string };
  };
};

export const getStartPayload = (start: LiveActivityStart, now: number): LiveActivityStartPayload => ({
  aps: {
    timestamp: Math.floor(now / MS_PER_SECOND),
    event: LIVE_ACTIVITY_START_EVENT,
    'content-state': { name: LIVE_ACTIVITY_NAME, props: JSON.stringify(start.props) },
    'attributes-type': LIVE_ACTIVITY_ATTRIBUTES_TYPE,
    attributes: { url: null },
    alert: { title: start.alertTitle, body: start.alertBody },
  },
});
