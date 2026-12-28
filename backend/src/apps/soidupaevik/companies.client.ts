import { Injectable } from '@nestjs/common';
import { ARIREGISTER_AUTOCOMPLETE_URL, PRH_COMPANIES_URL, REGISTER_REQUEST_TIMEOUT_MS } from './constants/soidupaevik.constants.js';
import { SoidupaevikErrorCode } from './constants/error-codes.js';
import type { AriregisterAutocompleteResponse, PrhCompaniesResponse } from './domain/company.js';

@Injectable()
export class CompaniesClient {
  async getAutocomplete(query: string): Promise<AriregisterAutocompleteResponse> {
    const response = await fetch(`${ARIREGISTER_AUTOCOMPLETE_URL}?q=${encodeURIComponent(query)}`, {
      signal: AbortSignal.timeout(REGISTER_REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`${SoidupaevikErrorCode.REGISTER_REQUEST_FAILED} ${response.status}`);
    }
    const body: AriregisterAutocompleteResponse = await response.json();
    return body;
  }

  async getFinnishCompanies(query: string): Promise<PrhCompaniesResponse> {
    const response = await fetch(`${PRH_COMPANIES_URL}?name=${encodeURIComponent(query)}`, {
      signal: AbortSignal.timeout(REGISTER_REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`${SoidupaevikErrorCode.REGISTER_REQUEST_FAILED} ${response.status}`);
    }
    const body: PrhCompaniesResponse = await response.json();
    return body;
  }
}
