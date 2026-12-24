import { REQUEST_TIMEOUT_MS } from '../constants/gridvoog.constants.js';
import { GridvoogErrorCode } from '../constants/error-codes.js';

export const fetchJson = async <ResponseBody>(url: string): Promise<ResponseBody> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`${GridvoogErrorCode.SOURCE_REQUEST_FAILED} ${response.status} ${url}`);
  }
  const body: ResponseBody = await response.json();
  return body;
};
