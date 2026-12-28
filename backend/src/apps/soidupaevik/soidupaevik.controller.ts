import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { CompaniesClient } from './companies.client.js';
import { getCompanySuggestions, getFinnishCompanySuggestions } from './company.mapper.js';
import { MIN_COMPANY_QUERY_LENGTH } from './constants/soidupaevik.constants.js';
import { SoidupaevikErrorCode } from './constants/error-codes.js';
import type { CompanySuggestionsOutput } from './domain/company.js';
import { AppIdGuard } from '../../common/guards/app-id.guard.js';
import { AppScope } from '../../common/guards/app-scope.decorator.js';
import { SOIDUPAEVIK_APP_ID } from '../../apps-registry/apps-registry.constants.js';

const getValidQuery = (query: string | undefined): string => {
  const trimmedQuery = (query ?? '').trim();
  if (trimmedQuery.length < MIN_COMPANY_QUERY_LENGTH) {
    throw new BadRequestException(SoidupaevikErrorCode.COMPANY_QUERY_TOO_SHORT);
  }
  return trimmedQuery;
};

@Controller(`apps/${SOIDUPAEVIK_APP_ID}/companies`)
@AppScope(SOIDUPAEVIK_APP_ID)
@UseGuards(AppIdGuard)
export class SoidupaevikController {
  constructor(private readonly companiesClient: CompaniesClient) {}

  @Get()
  async getCompanies(@Query('q') query: string | undefined): Promise<CompanySuggestionsOutput> {
    const response = await this.companiesClient.getAutocomplete(getValidQuery(query));
    return { companies: getCompanySuggestions(response) };
  }

  @Get('fi')
  async getFinnishCompanies(@Query('q') query: string | undefined): Promise<CompanySuggestionsOutput> {
    const validQuery = getValidQuery(query);
    const response = await this.companiesClient.getFinnishCompanies(validQuery);
    return { companies: getFinnishCompanySuggestions(response, validQuery) };
  }
}
