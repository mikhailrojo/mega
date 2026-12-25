import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from '../constants/api';

export type FeedbackInput = {
  message: string;
  locale: string;
  appVersion: string | null;
  contact: string | null;
};

const JSON_CONTENT_TYPE = 'application/json';

export const setFeedback = async (input: FeedbackInput, deviceUuid: string): Promise<undefined> => {
  const response = await fetch(`${API_URL}/v1/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': JSON_CONTENT_TYPE, [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Feedback request failed: ${response.status}`);
  }
  return undefined;
};
