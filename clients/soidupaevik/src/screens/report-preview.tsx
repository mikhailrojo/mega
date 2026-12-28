import { Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SheetModal } from '../components/sheet-modal';
import { Button } from '../components/ui';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';

type ReportPreviewProps = {
  html: string | null;
  title: string;
  isBusy: boolean;
  onClose: () => void;
  onShare: (() => void) | null;
};

const WEB_ORIGINS = ['*'];

export const ReportPreview = ({ html, title, isBusy, onClose, onShare }: ReportPreviewProps) => {
  const strings = useStrings();
  const insets = useSafeAreaInsets();
  if (html === null) {
    return null;
  }
  return (
    <SheetModal onClose={onClose}>
      <View style={previewStyles.screen}>
        <View style={previewStyles.header}>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
            <Text style={previewStyles.link}>{strings.close}</Text>
          </Pressable>
          <Text style={previewStyles.title}>{title}</Text>
          <View style={previewStyles.spacer} />
        </View>
        <WebView originWhitelist={WEB_ORIGINS} source={{ html }} style={previewStyles.page} scalesPageToFit />
        <View style={[previewStyles.footer, { paddingBottom: insets.bottom + 12 }]}>
          {onShare === null ? <Text style={previewStyles.note}>{strings.samplePreviewOnly}</Text> : <Button title={strings.send} isDisabled={isBusy} onPress={onShare} />}
        </View>
      </View>
    </SheetModal>
  );
};

const previewStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingVertical: 16 },
  link: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted, minWidth: 70 },
  title: { fontFamily: FONTS.medium, fontSize: 17, color: COLORS.ink },
  spacer: { minWidth: 70 },
  page: { flex: 1, backgroundColor: COLORS.white },
  footer: { paddingHorizontal: 22, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.line },
  note: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.muted, textAlign: 'center', paddingVertical: 14 },
});
