import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useStrings } from '../settings/SettingsProvider';
import { COLORS, FONTS } from '../constants/theme';

type ScreenStateProps = {
  isError: boolean;
  onRetry: () => void;
};

export const ScreenState = ({ isError, onRetry }: ScreenStateProps) => {
  const strings = useStrings();
  return (
  <View style={styles.container}>
    {isError ? (
      <>
        <Text style={styles.text}>{strings.loadFailed}</Text>
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}>
          <Text style={styles.buttonText}>{strings.retry}</Text>
        </Pressable>
      </>
    ) : (
      <>
        <ActivityIndicator color={COLORS.home} />
        <Text style={styles.text}>{strings.loading}</Text>
      </>
    )}
  </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: COLORS.ground },
  text: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted },
  button: { minHeight: 44, paddingHorizontal: 20, justifyContent: 'center', borderRadius: 14, backgroundColor: COLORS.ink },
  buttonText: { fontFamily: FONTS.bodySemiBold, fontSize: 15, color: COLORS.white },
});
