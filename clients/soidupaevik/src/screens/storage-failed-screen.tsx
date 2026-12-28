import { StyleSheet, Text, View } from 'react-native';

import { Button, Muted } from '../components/ui';
import type { Strings } from '../i18n/strings';
import { COLORS, FONTS } from '../theme';

type StorageFailedScreenProps = {
  strings: Strings;
  onRetry: () => void;
};

export const StorageFailedScreen = ({ strings, onRetry }: StorageFailedScreenProps) => (
  <View style={failedStyles.screen}>
    <Text style={failedStyles.title}>{strings.storageFailedTitle}</Text>
    <Muted>{strings.storageFailedText}</Muted>
    <Button title={strings.storageRetry} onPress={onRetry} />
  </View>
);

const failedStyles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 24, backgroundColor: COLORS.background },
  title: { fontFamily: FONTS.semibold, fontSize: 26, color: COLORS.ink },
});
