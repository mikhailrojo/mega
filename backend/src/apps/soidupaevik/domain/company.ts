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

export type CompanySuggestion = {
  regCode: string;
  name: string;
  address: string;
};

export type CompanySuggestionsOutput = {
  companies: CompanySuggestion[];
};
