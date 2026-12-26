import { createContext, use } from 'react';

import type { Language } from './language';
import { getStrings } from './strings';
import type { Strings } from './strings';

type StringsContextValue = { language: Language; strings: Strings };

export const StringsContext = createContext<StringsContextValue>({ language: 'en', strings: getStrings('en') });

export const useStrings = (): StringsContextValue => use(StringsContext);
