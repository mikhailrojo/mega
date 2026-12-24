import { describe, expect, it } from 'vitest';
import { getFeedbackTelegramText } from './feedback.telegram.js';

describe('getFeedbackTelegramText', () => {
  it('puts the app, the message and the context into one readable message', () => {
    const text = getFeedbackTelegramText({
      appId: 'voogrid',
      deviceUuid: 'device-1',
      message: 'Добавьте Латвию',
      locale: 'ru',
      country: 'EE',
      appVersion: null,
      contact: '@anna',
      receivedAt: '2026-12-24T12:00:00.000Z',
    });
    expect(text.split('\n')).toEqual([
      'Feedback · voogrid',
      '',
      'Добавьте Латвию',
      '',
      'contact: @anna',
      'country: EE · locale: ru · version: -',
      'device: device-1',
      'at: 2026-12-24T12:00:00.000Z',
    ]);
  });
});
