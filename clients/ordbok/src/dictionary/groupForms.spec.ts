import { describe, expect, it } from 'vitest';

import { groupForms } from './groupForms';
import type { WordForm } from './types';

const lexin = (form: string, label: string): WordForm => ({
  form,
  label,
  source: 'lexin',
});
const saldo = (form: string, label: string): WordForm => ({
  form,
  label,
  source: 'saldo',
});

describe('groupForms', () => {
  const forms = [
    lexin('gick', 'imperfekt'),
    saldo('går', 'pres ind aktiv'),
    saldo('gångna', 'pret_part indef pl nom'),
    saldo('gångna', 'pret_part indef pl nom'),
    saldo('gångna', 'pret_part def pl nom'),
    saldo('gångnas', 'pret_part indef pl gen'),
    saldo('ginge', 'pret konj aktiv'),
  ];

  it('keeps lexin forms separately', () => {
    expect(groupForms(forms).lexin).toEqual([forms[0]]);
  });

  it('drops exact duplicates from the paradigm', () => {
    expect(groupForms(forms).common.map(({ form }) => form)).toEqual([
      'går',
      'gångna',
      'gångna',
    ]);
  });

  it('moves genitive and subjunctive forms to rare', () => {
    expect(groupForms(forms).rare.map(({ form }) => form)).toEqual([
      'gångnas',
      'ginge',
    ]);
  });
});
