import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Pair, Sense } from '../dictionary/types';
import { useLanguage } from '../i18n/LanguageContext';
import { useColors } from '../theme/colors';
import { SERIF_ITALIC, SERIF_REGULAR } from '../theme/fonts';
import { CARD_RADIUS, CHIP_RADIUS } from '../theme/layout';
import { Toggle } from './Toggle';

const NUMBER_RING_SIZE = 22;
const NUMBER_RING_WIDTH = 2;

const PairRow = ({ pair }: { pair: Pair }) => {
  const colors = useColors();
  return (
    <View style={[styles.pair, { borderTopColor: colors.separator }]}>
      <Text
        style={[styles.pairSwedish, { color: colors.textPrimary }]}
        selectable
      >
        {pair.sv}
      </Text>
      {pair.tr ? (
        <Text
          style={[styles.pairTranslation, { color: colors.textSecondary }]}
          selectable
        >
          {pair.tr}
        </Text>
      ) : null}
      {pair.note ? (
        <Text style={[styles.pairNote, { color: colors.textSecondary }]}>
          {pair.note}
        </Text>
      ) : null}
    </View>
  );
};

const CollapsiblePairs = ({
  title,
  pairs,
}: {
  title: string;
  pairs: Pair[];
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={styles.collapsible}>
      <Toggle
        title={`${title} · ${pairs.length}`}
        isOpen={isOpen}
        onPress={() => setIsOpen(!isOpen)}
      />
      {isOpen
        ? pairs.map((pair, index) => (
            <PairRow key={`${pair.sv}-${index}`} pair={pair} />
          ))
        : null}
    </View>
  );
};

type Props = {
  number: number;
  sense: Sense;
};

export const SenseCard = ({ number, sense }: Props) => {
  const colors = useColors();
  const { t } = useLanguage();
  const relatedWords = [
    sense.synonyms?.length ? `${t.synonyms}: ${sense.synonyms.join('; ')}` : '',
    sense.antonyms?.length ? `${t.antonyms}: ${sense.antonyms.join('; ')}` : '',
  ].filter(Boolean);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <View style={[styles.numberRing, { borderColor: colors.ring }]}>
          <Text style={[styles.number, { color: colors.textSecondary }]}>
            {number}
          </Text>
        </View>
        <View style={styles.headerText}>
          {sense.translation ? (
            <Text
              style={[styles.translation, { color: colors.textPrimary }]}
              selectable
            >
              {sense.translation}
            </Text>
          ) : null}
          {sense.definition ? (
            <Text
              style={[styles.definition, { color: colors.textSecondary }]}
              selectable
            >
              {sense.definition}
            </Text>
          ) : null}
          {[...(sense.notes ?? []), ...relatedWords].map((line) => (
            <Text
              key={line}
              style={[styles.note, { color: colors.textSecondary }]}
            >
              {line}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.body}>
        {sense.grammar?.map((grammar) => (
          <Text
            key={grammar}
            style={[
              styles.grammar,
              {
                color: colors.textSecondary,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
          >
            {grammar}
          </Text>
        ))}
        {sense.examples?.map((example, index) => (
          <PairRow key={`${example.sv}-${index}`} pair={example} />
        ))}
        {sense.idioms?.length ? (
          <CollapsiblePairs title={t.idioms} pairs={sense.idioms} />
        ) : null}
        {sense.compounds?.length ? (
          <CollapsiblePairs title={t.compounds} pairs={sense.compounds} />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 10,
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
  },
  header: {
    flexDirection: 'row',
    gap: 10,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  numberRing: {
    width: NUMBER_RING_SIZE,
    height: NUMBER_RING_SIZE,
    borderRadius: NUMBER_RING_SIZE / 2,
    borderWidth: NUMBER_RING_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  number: {
    fontSize: 11,
    fontWeight: '700',
  },
  translation: {
    fontSize: 19,
    fontWeight: '600',
    textAlign: 'left',
  },
  definition: {
    fontFamily: SERIF_ITALIC,
    fontSize: 16,
    textAlign: 'left',
  },
  note: {
    fontSize: 13,
    textAlign: 'left',
  },
  grammar: {
    fontSize: 12,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: CHIP_RADIUS,
    overflow: 'hidden',
  },
  body: {
    gap: 8,
    paddingStart: NUMBER_RING_SIZE + 10,
  },
  pair: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    gap: 1,
  },
  pairSwedish: {
    fontFamily: SERIF_REGULAR,
    fontSize: 17,
    textAlign: 'left',
  },
  pairTranslation: {
    fontSize: 14,
    textAlign: 'left',
  },
  pairNote: {
    fontSize: 12,
    textAlign: 'left',
  },
  collapsible: {
    gap: 8,
  },
});
