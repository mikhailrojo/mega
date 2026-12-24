import { REQUEST_TIMEOUT_MS } from '../constants/virmalised.constants.js';
import { VirmalisedErrorCode } from '../constants/error-codes.js';

const getOkResponse = async (url: string): Promise<Response> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`${VirmalisedErrorCode.SOURCE_REQUEST_FAILED} ${response.status} ${url}`);
  }
  return response;
};

export const fetchJson = async <ResponseBody>(url: string): Promise<ResponseBody> => {
  const body: ResponseBody = await (await getOkResponse(url)).json();
  return body;
};

export const fetchText = async (url: string): Promise<string> => (await getOkResponse(url)).text();
