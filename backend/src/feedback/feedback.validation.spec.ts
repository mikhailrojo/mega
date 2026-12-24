import { describe, expect, it } from 'vitest';
import { getFeedbackResult } from './feedback.validation.js';
import { FeedbackErrorCode } from './constants/error-codes.js';
import { FEEDBACK_MESSAGE_MAX_LENGTH } from './constants/feedback.constants.js';

const CONTEXT = { appId: 'voogrid', deviceUuid: 'device-1', receivedAt: new Date('2026-12-24T12:00:00Z') };

describe('getFeedbackResult', () => {
  it('accepts a message and keeps the app and device', () => {
    expect(getFeedbackResult({ message: '  Классное приложение  ', locale: 'ru', country: 'EE' }, CONTEXT)).toEqual({
      entry: {
        appId: 'voogrid',
        deviceUuid: 'device-1',
        message: 'Классное приложение',
        locale: 'ru',
        country: 'EE',
        appVersion: null,
        contact: null,
        receivedAt: '2026-12-24T12:00:00.000Z',
      },
    });
  });

  it('keeps a contact so the author can be answered', () => {
    const feedbackResult = getFeedbackResult({ message: 'hi', contact: '  anna@example.com ' }, CONTEXT);
    expect('entry' in feedbackResult && feedbackResult.entry.contact).toBe('anna@example.com');
  });

  it('rejects an empty or missing message', () => {
    expect(getFeedbackResult({ message: '   ' }, CONTEXT)).toEqual({ errorCode: FeedbackErrorCode.FEEDBACK_MESSAGE_EMPTY });
    expect(getFeedbackResult({}, CONTEXT)).toEqual({ errorCode: FeedbackErrorCode.FEEDBACK_MESSAGE_EMPTY });
  });

  it('rejects a message that is too long', () => {
    expect(getFeedbackResult({ message: 'a'.repeat(FEEDBACK_MESSAGE_MAX_LENGTH + 1) }, CONTEXT)).toEqual({
      errorCode: FeedbackErrorCode.FEEDBACK_MESSAGE_TOO_LONG,
    });
  });

  it('drops context fields that are not text', () => {
    const feedbackResult = getFeedbackResult({ message: 'hi', locale: 42, country: '' }, CONTEXT);
    expect('entry' in feedbackResult && feedbackResult.entry.locale).toBeNull();
    expect('entry' in feedbackResult && feedbackResult.entry.country).toBeNull();
  });
});
