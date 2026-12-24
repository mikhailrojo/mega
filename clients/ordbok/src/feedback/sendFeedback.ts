import * as Application from 'expo-application';

import { deviceIdPromise } from '../analytics/deviceId';
import { API_URL, APP_ID, FEEDBACK_PATH } from '../constants/config';

const FEEDBACK_REQUEST_FAILED = 'FEEDBACK_REQUEST_FAILED';
const UNKNOWN_VERSION = '0.0.0';

type Feedback = {
  message: string;
  contact: string;
  locale: string;
};

export const sendFeedback = async ({
  message,
  contact,
  locale,
}: Feedback): Promise<undefined> => {
  const response = await fetch(`${API_URL}${FEEDBACK_PATH}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-app-id': APP_ID,
      'device-uuid': await deviceIdPromise,
    },
    body: JSON.stringify({
      message: message.trim(),
      ...(contact.trim() ? { contact: contact.trim() } : {}),
      locale,
      appVersion: Application.nativeApplicationVersion ?? UNKNOWN_VERSION,
    }),
  });
  if (!response.ok) {
    throw new Error(FEEDBACK_REQUEST_FAILED);
  }
};
