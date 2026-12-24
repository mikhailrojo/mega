import { describe, expect, it } from 'vitest';
import { getEventResult } from './event-input.js';
import { EventsErrorCode } from './constants/error-codes.js';

const CONTEXT = { appId: 'gridvoog', deviceUuid: 'device-1', platform: 'ios', appVersion: '0.1.0', country: 'EE' };

describe('getEventResult', () => {
  it('accepts a snake_case event with a payload', () => {
    expect(getEventResult({ type: 'country_changed', payload: { country: 'EE' } }, CONTEXT)).toEqual({
      event: {
        appId: 'gridvoog',
        deviceUuid: 'device-1',
        type: 'country_changed',
        payload: { country: 'EE' },
        platform: 'ios',
        appVersion: '0.1.0',
        country: 'EE',
      },
    });
  });

  it('uses an empty payload when none is sent', () => {
    const eventResult = getEventResult({ type: 'app_open' }, CONTEXT);
    expect('event' in eventResult && eventResult.event.payload).toEqual({});
  });

  it('rejects invalid event types', () => {
    expect(getEventResult({ type: 'App Open' }, CONTEXT)).toEqual({ errorCode: EventsErrorCode.EVENT_TYPE_INVALID });
    expect(getEventResult({}, CONTEXT)).toEqual({ errorCode: EventsErrorCode.EVENT_TYPE_INVALID });
  });

  it('rejects payloads that are not objects or too large', () => {
    expect(getEventResult({ type: 'app_open', payload: [1] }, CONTEXT)).toEqual({ errorCode: EventsErrorCode.EVENT_PAYLOAD_INVALID });
    expect(getEventResult({ type: 'app_open', payload: { text: 'a'.repeat(3000) } }, CONTEXT)).toEqual({
      errorCode: EventsErrorCode.EVENT_PAYLOAD_TOO_LARGE,
    });
  });

  it('stores missing context headers as null', () => {
    const eventResult = getEventResult({ type: 'app_open' }, { ...CONTEXT, platform: undefined, appVersion: ' ' });
    expect('event' in eventResult && [eventResult.event.platform, eventResult.event.appVersion]).toEqual([null, null]);
  });
});
