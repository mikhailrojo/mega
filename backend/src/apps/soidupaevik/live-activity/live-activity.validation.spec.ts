import { describe, expect, it } from 'vitest';
import { getStartResult, getTokenEntryResult } from './live-activity.validation.js';
import { LiveActivityErrorCode } from './constants/error-codes.js';

const CONTEXT = { appId: 'soidupaevik', deviceUuid: 'device-1' };
const TOKEN = 'a'.repeat(160);
const PROPS = { title: 'Trip', subtitle: 'Start: odometer 45 201', kmLabel: 'km', kmText: '0,0', euroText: '+0 €', minutesText: '0 min' };

describe('getTokenEntryResult', () => {
  it('accepts a hex push-to-start token and normalizes it to lower case', () => {
    expect(getTokenEntryResult({ pushToStartToken: TOKEN.toUpperCase(), environment: 'sandbox' }, CONTEXT)).toEqual({
      value: { ...CONTEXT, pushToStartToken: TOKEN, environment: 'sandbox' },
    });
  });

  it('rejects a token that is not hex', () => {
    expect(getTokenEntryResult({ pushToStartToken: 'ExponentPushToken[abc]', environment: 'production' }, CONTEXT)).toEqual({
      errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_TOKEN_INVALID,
    });
  });

  it('rejects an unknown environment', () => {
    expect(getTokenEntryResult({ pushToStartToken: TOKEN, environment: 'staging' }, CONTEXT)).toEqual({
      errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_ENVIRONMENT_INVALID,
    });
  });
});

describe('getStartResult', () => {
  it('keeps only known props and falls back to the title and subtitle for the alert', () => {
    expect(getStartResult({ props: { ...PROPS, extra: 'x' } })).toEqual({ value: { props: PROPS, alertTitle: 'Trip', alertBody: 'Start: odometer 45 201' } });
  });

  it('rejects props with a missing field', () => {
    const { kmText: _kmText, ...propsWithoutKm } = PROPS;
    expect(getStartResult({ props: propsWithoutKm })).toEqual({ errorCode: LiveActivityErrorCode.LIVE_ACTIVITY_PROPS_INVALID });
  });

  it('cuts overly long texts', () => {
    const startResult = getStartResult({ props: { ...PROPS, title: 'x'.repeat(200) } });
    expect('value' in startResult && startResult.value.props.title.length).toBe(80);
  });
});
