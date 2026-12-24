import type { WordForm } from '../dictionary/types';
import type { Translations } from './translations';

const MSD_SEPARATOR = ' ';
const POS_SEPARATOR = ',';

export const formatFormLabel = (form: WordForm, t: Translations): string => {
  if (form.source === 'lexin') {
    return t.formLabels[form.label] ?? form.label;
  }
  return form.label
    .split(MSD_SEPARATOR)
    .map((token) => t.msdTokens[token])
    .filter(Boolean)
    .join(MSD_SEPARATOR);
};

export const formatPartOfSpeech = (pos: string, t: Translations): string => {
  const mainPos = pos.split(POS_SEPARATOR)[0].trim();
  return t.partsOfSpeech[mainPos] ?? mainPos;
};
