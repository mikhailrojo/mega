import { describe, expect, it } from 'vitest';

import { formatFormLabel, formatPartOfSpeech } from './formatLabels';
import { TRANSLATIONS } from './translations';

const t = TRANSLATIONS.ru;

describe('formatFormLabel', () => {
  it('translates lexin form names', () => {
    expect(
      formatFormLabel({ form: 'gick', label: 'imperfekt', source: 'lexin' }, t),
    ).toBe('прошедшее');
  });

  it('builds saldo labels from known tokens and skips the rest', () => {
    expect(
      formatFormLabel(
        { form: 'gångna', label: 'pret_part def pl nom', source: 'saldo' },
        t,
      ),
    ).toBe('прич. прош. опр. мн.');
  });

  it('falls back to the raw lexin label', () => {
    expect(
      formatFormLabel({ form: 'x', label: 'okänd', source: 'lexin' }, t),
    ).toBe('okänd');
  });
});

describe('formatPartOfSpeech', () => {
  it('uses the part before the comma', () => {
    expect(formatPartOfSpeech('subst., ingen böjning', t)).toBe('сущ.');
  });

  it('keeps unknown values as they are', () => {
    expect(formatPartOfSpeech('infinitivmärke', t)).toBe('infinitivmärke');
  });
});
