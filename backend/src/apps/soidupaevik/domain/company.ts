export type AriregisterCompany = {
  reg_code: number;
  name: string;
  status: string;
  legal_address: string;
};

export type AriregisterAutocompleteResponse = {
  status: string;
  data: AriregisterCompany[];
};

export type PrhCompanyName = {
  name: string;
  type: string;
  endDate?: string;
};

export type PrhPostOffice = {
  city: string;
  languageCode: string;
};

export type PrhAddress = {
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  postOffices?: PrhPostOffice[];
};

export type PrhCompany = {
  businessId: { value: string };
  names: PrhCompanyName[];
  addresses?: PrhAddress[];
  endDate?: string;
};

export type PrhCompaniesResponse = {
  totalResults: number;
  companies: PrhCompany[];
};

export type CompanySuggestion = {
  regCode: string;
  name: string;
  address: string;
};

export type CompanySuggestionsOutput = {
  companies: CompanySuggestion[];
};
