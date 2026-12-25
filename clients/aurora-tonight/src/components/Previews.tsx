import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../constants/theme';
import { AppMark } from './AppMark';

type NotificationPreviewProps = {
  title: string;
  body: string;
  isFaded?: boolean;
};

const APP_ICON_SIZE = 38;

export const NotificationPreview = ({ title, body, isFaded = false }: NotificationPreviewProps) => (
  <View style={[styles.notification, isFaded ? styles.notificationFaded : styles.notificationRaised]}>
    <AppMark size={APP_ICON_SIZE} />
    <View style={styles.notificationText}>
      <Text style={styles.notificationTitle}>{title}</Text>
      <Text style={styles.notificationBody}>{body}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  notification: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: RADIUS.notification,
    borderCurve: 'continuous',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  notificationRaised: { shadowColor: COLORS.shadow, shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } },
  notificationFaded: { opacity: 0.55, transform: [{ scale: 0.95 }] },
  notificationText: { flex: 1, gap: 2 },
  notificationTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 15, color: COLORS.ink },
  notificationBody: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.body },
});
