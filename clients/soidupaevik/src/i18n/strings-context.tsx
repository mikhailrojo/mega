import { createContext, useContext, type ReactNode } from 'react';

import { getCountryStrings, type Strings } from './strings';

const StringsContext = createContext<Strings>(getCountryStrings('en', 'ee'));

export const StringsProvider = ({ strings, children }: { strings: Strings; children: ReactNode }) => (
  <StringsContext.Provider value={strings}>{children}</StringsContext.Provider>
);

export const useStrings = (): Strings => useContext(StringsContext);
