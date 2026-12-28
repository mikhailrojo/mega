import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import { Button } from './ui';

type BackgroundLocationDisclosureProps = {
  onContinue: () => void;
  onClose: () => void;
};

export const BackgroundLocationDisclosure = ({ onContinue, onClose }: BackgroundLocationDisclosureProps) => {
  const strings = useStrings();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={disclosureStyles.backdrop} onPress={onClose}>
        <Pressable style={disclosureStyles.card}>
          <Text style={disclosureStyles.title}>{strings.autoHelpTitle}</Text>
          <Text style={disclosureStyles.body}>{strings.alwaysDisclosureBody}</Text>
          <Text style={disclosureStyles.next}>{strings.alwaysDisclosureNext}</Text>
          <View style={disclosureStyles.actions}>
            <Button title={strings.alwaysDisclosureContinue} onPress={onContinue} />
            <Button title={strings.alwaysDisclosureLater} variant="text" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const disclosureStyles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(22, 33, 58, 0.45)' },
  card: { backgroundColor: COLORS.background, borderRadius: 18, padding: 22, gap: 12 },
  title: { fontFamily: FONTS.semibold, fontSize: 18, color: COLORS.ink },
  body: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 21, color: COLORS.ink },
  next: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 19, color: COLORS.muted },
  actions: { gap: 4, marginTop: 6 },
});
