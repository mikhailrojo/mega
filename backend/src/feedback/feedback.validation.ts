import { FEEDBACK_CONTEXT_MAX_LENGTH, FEEDBACK_MESSAGE_MAX_LENGTH } from './constants/feedback.constants.js';
import { FeedbackErrorCode } from './constants/error-codes.js';
import type { FeedbackContext, FeedbackInput, FeedbackResult } from './domain/feedback.js';

const getOptionalText = (value: unknown): string | null => {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmedValue = value.trim().slice(0, FEEDBACK_CONTEXT_MAX_LENGTH);
  return trimmedValue === '' ? null : trimmedValue;
};

export const getFeedbackResult = (input: FeedbackInput, context: FeedbackContext): FeedbackResult => {
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  if (message === '') {
    return { errorCode: FeedbackErrorCode.FEEDBACK_MESSAGE_EMPTY };
  }
  if (message.length > FEEDBACK_MESSAGE_MAX_LENGTH) {
    return { errorCode: FeedbackErrorCode.FEEDBACK_MESSAGE_TOO_LONG };
  }
  return {
    entry: {
      appId: context.appId,
      deviceUuid: context.deviceUuid,
      message,
      locale: getOptionalText(input.locale),
      country: getOptionalText(input.country),
      appVersion: getOptionalText(input.appVersion),
      contact: getOptionalText(input.contact),
      receivedAt: context.receivedAt.toISOString(),
    },
  };
};
