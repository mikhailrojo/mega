import type { WordForm } from './types';

const RARE_MSD_TOKENS = ['gen', 'konj'];
const MSD_SEPARATOR = ' ';

export type GroupedForms = {
  lexin: WordForm[];
  common: WordForm[];
  rare: WordForm[];
};

const isRareMsd = (msd: string): boolean =>
  msd.split(MSD_SEPARATOR).some((token) => RARE_MSD_TOKENS.includes(token));

const getUniqueForms = (forms: WordForm[]): WordForm[] =>
  forms.filter(
    (form, index) =>
      forms.findIndex(
        (candidate) =>
          candidate.form === form.form && candidate.label === form.label,
      ) === index,
  );

export const groupForms = (forms: WordForm[]): GroupedForms => {
  const paradigm = getUniqueForms(
    forms.filter((form) => form.source === 'saldo'),
  );
  return {
    lexin: forms.filter((form) => form.source === 'lexin'),
    common: paradigm.filter((form) => !isRareMsd(form.label)),
    rare: paradigm.filter((form) => isRareMsd(form.label)),
  };
};
