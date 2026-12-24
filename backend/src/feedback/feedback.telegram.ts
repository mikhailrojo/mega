import type { FeedbackEntry } from './domain/feedback.js';

const EMPTY_VALUE = '-';

export const getFeedbackTelegramText = (entry: FeedbackEntry): string =>
  [
    `Feedback · ${entry.appId}`,
    '',
    entry.message,
    '',
    `contact: ${entry.contact ?? EMPTY_VALUE}`,
    `country: ${entry.country ?? EMPTY_VALUE} · locale: ${entry.locale ?? EMPTY_VALUE} · version: ${entry.appVersion ?? EMPTY_VALUE}`,
    `device: ${entry.deviceUuid}`,
    `at: ${entry.receivedAt}`,
  ].join('\n');
