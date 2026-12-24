import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useColors } from '../theme/colors';
import { SERIF_MEDIUM } from '../theme/fonts';
import { SCREEN_PADDING } from '../theme/layout';
import { PosLabel } from './PosLabel';

type Props = {
  word: string;
  pos: string;
  preview: string | null | undefined;
  isFirst: boolean;
  hasRing?: boolean;
  onPress: () => void;
};

const RING_SIZE = 14;
const RING_WIDTH = 3;

export const WordListItem = ({
  word,
  pos,
  preview,
  isFirst,
  hasRing = false,
  onPress,
}: Props) => {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surface : colors.background },
      ]}
    >
      {hasRing ? (
        <View style={[styles.ring, { borderColor: colors.ring }]} />
      ) : null}
      <View
        style={[
          styles.body,
          {
            borderTopColor: colors.separator,
            borderTopWidth: isFirst ? 0 : StyleSheet.hairlineWidth,
          },
        ]}
      >
        <View style={styles.text}>
          <Text
            style={[styles.word, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {word}
          </Text>
          {preview ? (
            <Text
              style={[styles.preview, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {preview}
            </Text>
          ) : null}
        </View>
        <PosLabel pos={pos} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingStart: SCREEN_PADDING,
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: RING_WIDTH,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingEnd: SCREEN_PADDING,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  word: {
    fontFamily: SERIF_MEDIUM,
    fontSize: 20,
    textAlign: 'left',
  },
  preview: {
    fontSize: 14,
    textAlign: 'left',
  },
});
