import { ACTIVE_COMPANY_STATUS, MAX_COMPANY_SUGGESTIONS } from './constants/soidupaevik.constants.js';
import type { AriregisterAutocompleteResponse, CompanySuggestion } from './domain/company.js';

export const getCompanySuggestions = (response: AriregisterAutocompleteResponse): CompanySuggestion[] =>
  (response.data ?? [])
    .filter((company) => company.status === ACTIVE_COMPANY_STATUS)
    .slice(0, MAX_COMPANY_SUGGESTIONS)
    .map((company) => ({ regCode: String(company.reg_code), name: company.name, address: company.legal_address ?? '' }));
