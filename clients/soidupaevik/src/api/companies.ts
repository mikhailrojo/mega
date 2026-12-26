import { getDeviceUuid } from '../device/device-uuid';
import { API_URL, APP_ID, APP_ID_HEADER, DEVICE_UUID_HEADER } from './api-constants';

export type CompanySuggestion = {
  regCode: string;
  name: string;
  address: string;
};

type CompanySuggestionsOutput = {
  companies: CompanySuggestion[];
};

const MIN_QUERY_LENGTH = 2;

export const getCompanySuggestions = async (query: string): Promise<CompanySuggestion[]> => {
  if (query.trim().length < MIN_QUERY_LENGTH) {
    return [];
  }
  try {
    const response = await fetch(`${API_URL}/v1/apps/${APP_ID}/companies?q=${encodeURIComponent(query.trim())}`, {
      headers: { [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: await getDeviceUuid() },
    });
    if (!response.ok) {
      return [];
    }
    const output: CompanySuggestionsOutput = await response.json();
    return output.companies;
  } catch {
    return [];
  }
};
