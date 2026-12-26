import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/ui';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';

type ReportPreviewProps = {
  html: string | null;
  isBusy: boolean;
  onClose: () => void;
  onShare: () => void;
  onMail: () => void;
};

const WEB_ORIGINS = ['*'];

export const ReportPreview = ({ html, isBusy, onClose, onShare, onMail }: ReportPreviewProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  if (html === null) {
    return null;
  }
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={previewStyles.screen}>
        <View style={previewStyles.header}>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
            <Text style={previewStyles.link}>{strings.close}</Text>
          </Pressable>
          <Text style={previewStyles.title}>{strings.report}</Text>
          <View style={previewStyles.spacer} />
        </View>
        <WebView originWhitelist={WEB_ORIGINS} source={{ html }} style={previewStyles.page} scalesPageToFit />
        <View style={[previewStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={previewStyles.cell}>
            <Button title={strings.share} variant="outline" isDisabled={isBusy} onPress={onShare} />
          </View>
          <View style={previewStyles.cell}>
            <Button title={strings.toAccountant} isDisabled={isBusy} onPress={onMail} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const previewStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingVertical: 16 },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted, minWidth: 70 },
  title: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  spacer: { minWidth: 70 },
  page: { flex: 1, backgroundColor: COLORS.white },
  footer: { flexDirection: 'row', gap: 8, paddingHorizontal: 22, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.line },
  cell: { flex: 1 },
});
