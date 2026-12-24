import { StyleSheet, Text, View } from 'react-native';
import type { ForecastNight } from '../api/forecast';
import { COLORS, FONTS, RADIUS } from '../constants/theme';
import { Orb } from './Orb';
import { WeekRow } from './WeekRow';

type NotificationPreviewProps = {
  title: string;
  body: string;
  isFaded?: boolean;
};

type WidgetPreviewProps = {
  title: string;
  placeName: string;
  nights: ForecastNight[];
};

const APP_ICON_ORB_SIZE = 26;

export const NotificationPreview = ({ title, body, isFaded = false }: NotificationPreviewProps) => (
  <View style={[styles.notification, isFaded ? styles.notificationFaded : styles.notificationRaised]}>
    <View style={styles.appIcon}>{!isFaded && <Orb size={APP_ICON_ORB_SIZE} />}</View>
    <View style={styles.notificationText}>
      <Text style={styles.notificationTitle}>{title}</Text>
      <Text style={styles.notificationBody}>{body}</Text>
    </View>
  </View>
);

export const WidgetPreview = ({ title, placeName, nights }: WidgetPreviewProps) => (
  <View style={styles.widget}>
    <View style={styles.widgetHeader}>
      <Text style={styles.widgetTitle}>{title}</Text>
      <Text style={styles.widgetPlace}>{placeName}</Text>
    </View>
    <WeekRow nights={nights} showWeekdays={false} dotArea={18} />
  </View>
);

const styles = StyleSheet.create({
  notification: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderRadius: RADIUS.notification, backgroundColor: COLORS.card },
  notificationRaised: { shadowColor: COLORS.shadow, shadowOpacity: 0.06, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } },
  notificationFaded: { opacity: 0.6, transform: [{ scale: 0.95 }] },
  appIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.ground, alignItems: 'center', justifyContent: 'center' },
  notificationText: { flex: 1, gap: 2 },
  notificationTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 15, color: COLORS.ink },
  notificationBody: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.body },
  widget: { height: 160, borderRadius: RADIUS.card, backgroundColor: COLORS.card, paddingVertical: 18, paddingHorizontal: 20, justifyContent: 'space-between', shadowColor: COLORS.shadow, shadowOpacity: 0.08, shadowRadius: 32, shadowOffset: { width: 0, height: 12 } },
  widgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  widgetTitle: { fontFamily: FONTS.display, fontSize: 32, color: COLORS.ink },
  widgetPlace: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.muted },
});
