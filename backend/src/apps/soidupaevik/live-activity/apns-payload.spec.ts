import { describe, expect, it } from 'vitest';
import { getStartPayload } from './apns-payload.js';

const PROPS = { title: 'Trip', subtitle: 'Start: 45 201', kmLabel: 'km', kmText: '0,0', euroText: '+0 €', minutesText: '0 min' };

describe('getStartPayload', () => {
  it('builds a push-to-start payload for the expo-widgets attributes', () => {
    const payload = getStartPayload({ props: PROPS, alertTitle: 'Trip started', alertBody: 'Oma Auto' }, 1_800_000_000_500);
    expect(payload).toEqual({
      aps: {
        timestamp: 1_800_000_000,
        event: 'start',
        'content-state': { name: 'TripActivity', props: JSON.stringify(PROPS) },
        'attributes-type': 'LiveActivityAttributes',
        attributes: { url: null },
        alert: { title: 'Trip started', body: 'Oma Auto' },
      },
    });
  });
});
