import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { groupForms } from '../dictionary/groupForms';
import type { WordForm } from '../dictionary/types';
import { formatFormLabel } from '../i18n/formatLabels';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';
import { SERIF_REGULAR } from '../theme/fonts';
import { CHIP_RADIUS } from '../theme/layout';
import { Toggle } from './Toggle';

const FormGrid = ({ forms }: { forms: WordForm[] }) => {
  const colors = useColors();
  const { t } = useLanguage();
  return (
    <View style={styles.grid}>
      {forms.map((form, index) => (
        <View
          key={`${form.form}-${form.label}-${index}`}
          style={[styles.chip, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.form, { color: colors.textPrimary }]} selectable>
            {form.form}
          </Text>
          <Text style={[styles.label, { color: colors.textTertiary }]}>
            {formatFormLabel(form, t)}
          </Text>
        </View>
      ))}
    </View>
  );
};

export const FormsSection = ({ forms }: { forms: WordForm[] }) => {
  const { t } = useLanguage();
  const [isAllOpen, setIsAllOpen] = useState(false);
  const [isRareOpen, setIsRareOpen] = useState(false);
  const { lexin, common, rare } = groupForms(forms);

  if (!lexin.length && !common.length) {
    return null;
  }

  return (
    <View style={styles.section}>
      {lexin.length ? <FormGrid forms={lexin} /> : null}
      {common.length ? (
        <Toggle
          title={`${t.allForms} · ${common.length}`}
          isOpen={isAllOpen}
          onPress={() => setIsAllOpen(!isAllOpen)}
        />
      ) : null}
      {isAllOpen ? <FormGrid forms={common} /> : null}
      {isAllOpen && rare.length ? (
        <Toggle
          title={`${t.rareForms} · ${rare.length}`}
          isOpen={isRareOpen}
          onPress={() => setIsRareOpen(!isRareOpen)}
        />
      ) : null}
      {isAllOpen && isRareOpen ? <FormGrid forms={rare} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: CHIP_RADIUS,
    borderCurve: 'continuous',
  },
  form: {
    fontFamily: SERIF_REGULAR,
    fontSize: 17,
  },
  label: {
    fontSize: 11,
  },
});
