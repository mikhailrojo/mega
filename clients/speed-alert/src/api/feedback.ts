import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from './api-constants';

const JSON_CONTENT_TYPE = 'application/json';

export type FeedbackInput = {
  message: string;
  locale: string;
  country: string | null;
  appVersion: string | null;
};

export const setFeedback = async (deviceUuid: string, feedbackInput: FeedbackInput): Promise<undefined> => {
  const response = await fetch(`${API_URL}/v1/feedback`, {
    method: 'POST',
    headers: {
      [APP_ID_HEADER]: APP_ID,
      [DEVICE_UUID_HEADER]: deviceUuid,
      'Content-Type': JSON_CONTENT_TYPE,
    },
    body: JSON.stringify(feedbackInput),
  });
  if (!response.ok) {
    throw new Error(`Feedback request failed: ${response.status}`);
  }
  return undefined;
};
