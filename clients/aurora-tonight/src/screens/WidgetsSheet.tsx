import { Modal, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { WidgetScenePreview } from '../components/WidgetScenePreview';
import { WidgetSteps } from '../components/WidgetSteps';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { APP_NAME } from '../constants/onboarding';
import { IS_IOS_WIDGET_GUIDE, SHEET_SAFE_AREA_EDGES } from '../constants/platform';
import { useI18n } from '../i18n/i18n-context';
import type { AuroraWidgetProps } from '../widgets/AuroraWidget';
import { MEDIUM_WIDGET_SIZE, SMALL_WIDGET_SIZE } from '../widgets/widget-scene';

type WidgetsSheetProps = {
  isVisible: boolean;
  widget: AuroraWidgetProps;
  onClose: () => void;
};

export const WidgetsSheet = ({ isVisible, widget, onClose }: WidgetsSheetProps) => {
  const { strings } = useI18n();
  const { width: windowWidth } = useWindowDimensions();
  const mediumWidth = windowWidth - SPACING.screenHorizontal * 2;
  const smallWidth = (mediumWidth * SMALL_WIDGET_SIZE.width) / MEDIUM_WIDGET_SIZE.width;
  return (
    <Modal visible={isVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.sheet} edges={SHEET_SAFE_AREA_EDGES}>
        <ScrollView style={styles.sheet} contentContainerStyle={styles.content}>
          <ScreenHeader title={strings.widgets} onClose={onClose} closeLabel={strings.close} backLabel={strings.back} />
          <Text style={styles.body}>{strings.widgetBody}</Text>
          <View style={styles.previews}>
            <WidgetScenePreview widget={widget} size="small" width={smallWidth} />
            <WidgetScenePreview widget={widget} size="medium" width={mediumWidth} />
          </View>
          <View style={styles.steps}>
            {IS_IOS_WIDGET_GUIDE ? (
              <WidgetSteps holdLabel={strings.stepHold} editLabel={strings.stepEdit} pickLabel={strings.stepPick(APP_NAME)} />
            ) : (
              <Text style={styles.body}>{strings.androidWidgetSteps(APP_NAME)}</Text>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: COLORS.ground },
  content: { paddingHorizontal: SPACING.screenHorizontal, paddingTop: 24, paddingBottom: 40 },
  body: { marginTop: 12, fontFamily: FONTS.body, fontSize: 17, lineHeight: 25, color: COLORS.muted },
  previews: { marginTop: 28, gap: 20, alignItems: 'flex-start' },
  steps: { marginTop: 36 },
});
