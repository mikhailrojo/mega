import { ACTIVE_COMPANY_STATUS, MAX_COMPANY_SUGGESTIONS, PRH_COMPANY_NAME_TYPE, PRH_FINNISH_LANGUAGE_CODE } from './constants/soidupaevik.constants.js';
import type { AriregisterAutocompleteResponse, CompanySuggestion, PrhAddress, PrhCompaniesResponse, PrhCompany } from './domain/company.js';

export const getCompanySuggestions = (response: AriregisterAutocompleteResponse): CompanySuggestion[] =>
  (response.data ?? [])
    .filter((company) => company.status === ACTIVE_COMPANY_STATUS)
    .slice(0, MAX_COMPANY_SUGGESTIONS)
    .map((company) => ({ regCode: String(company.reg_code), name: company.name, address: company.legal_address ?? '' }));

const getCurrentName = (company: PrhCompany): string => company.names.find(({ type, endDate }) => type === PRH_COMPANY_NAME_TYPE && endDate === undefined)?.name ?? '';

const getFinnishAddress = (address: PrhAddress | undefined): string => {
  const city = address?.postOffices?.find(({ languageCode }) => languageCode === PRH_FINNISH_LANGUAGE_CODE)?.city ?? '';
  const streetText = [address?.street, address?.buildingNumber].filter(Boolean).join(' ');
  const cityText = [address?.postCode, city].filter(Boolean).join(' ');
  return [streetText, cityText].filter(Boolean).join(', ');
};

export const getFinnishCompanySuggestions = (response: PrhCompaniesResponse, query: string): CompanySuggestion[] => {
  const searchText = query.toLowerCase();
  const getIsPrefix = ({ name }: CompanySuggestion): number => Number(name.toLowerCase().startsWith(searchText));
  return (response.companies ?? [])
    .filter((company) => company.endDate === undefined)
    .map((company) => ({ regCode: company.businessId.value, name: getCurrentName(company), address: getFinnishAddress(company.addresses?.at(0)) }))
    .filter(({ name }) => name !== '')
    .sort((left, right) => getIsPrefix(right) - getIsPrefix(left))
    .slice(0, MAX_COMPANY_SUGGESTIONS);
};
