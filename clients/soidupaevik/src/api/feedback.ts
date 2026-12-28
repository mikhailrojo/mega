import { getApiUrl, getPlatformHeaders } from './platform-api';

const JSON_CONTENT_TYPE = 'application/json';

export type FeedbackInput = {
  message: string;
  locale: string;
  appVersion: string | null;
  contact?: string;
};

export const setFeedback = async (deviceUuid: string, feedbackInput: FeedbackInput): Promise<undefined> => {
  const response = await fetch(getApiUrl('/v1/feedback'), {
    method: 'POST',
    headers: { ...getPlatformHeaders(deviceUuid), 'Content-Type': JSON_CONTENT_TYPE },
    body: JSON.stringify(feedbackInput),
  });
  if (!response.ok) {
    throw new Error(`Feedback request failed: ${response.status}`);
  }
  return undefined;
};
