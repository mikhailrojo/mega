import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';

import { SheetModal } from '../components/sheet-modal';
import { getRateAt, type PayRule } from '../country/country';
import { getEuroText, getFullDateText, getKmText, getTimeText } from '../format';
import { useStrings } from '../i18n/strings-context';
import { COLORS, FONTS } from '../theme';
import { getAddedTripKm, getOdometerConflict, getPreviousOdometerEnd, type AddedTripMode, type OdometerConflict } from '../trips/added-trip';
import { getAddedTripRoute, type AddedTripRoute } from '../trips/added-trip-route';
import type { Trip } from '../trips/trip';
import { ANALYTICS_EVENTS, track } from '../analytics/track';
import { setAddedTrip } from '../trips/trip-service';
import { KeyboardScreen, useKeyboardReveal } from '../components/keyboard-screen';

type AddTripSheetProps = {
  trips: Trip[];
  odometer: number;
  payRule: PayRule;
  defaultDay: number;
  onClose: () => void;
  onSaved: () => void;
};

type RouteStatus = 'idle' | 'loading' | 'ready' | 'failed';

const MODES: AddedTripMode[] = ['route', 'km', 'odometer'];
const ROUTE_DELAY_MS = 800;
const DEFAULT_HOUR = 12;
const AVERAGE_SPEED_KMH = 50;
const MIN_DURATION_MS = 10 * 60_000;
const MS_PER_HOUR = 3_600_000;
const CENTS = 100;
const ANDROID_PLATFORM = 'android';
const ROW_HEIGHT = 44;

const getNumber = (text: string): number => Number(text.replace(',', '.').replace(/[^0-9.]/g, '')) || 0;

const getStartedAt = (day: Date, time: Date | null): number => {
  const startedAt = new Date(day);
  startedAt.setHours(time?.getHours() ?? DEFAULT_HOUR, time?.getMinutes() ?? 0, 0, 0);
  return startedAt.getTime();
};

const getDurationMs = (km: number): number => Math.max(MIN_DURATION_MS, Math.round((km / AVERAGE_SPEED_KMH) * MS_PER_HOUR));

const FormRow = ({ label, children, isLast = false }: { label: string; children: ReactNode; isLast?: boolean }) => (
  <View style={[formStyles.row, isLast ? null : formStyles.rowLine]}>
    <Text style={formStyles.rowLabel}>{label}</Text>
    <View style={formStyles.rowValue}>{children}</View>
  </View>
);

const RowInput = ({ value, onChangeText, placeholder, isNumeric = false }: { value: string; onChangeText: (value: string) => void; placeholder: string; isNumeric?: boolean }) => {
  const reveal = useKeyboardReveal();
  return (
  <TextInput
    value={value}
    onChangeText={onChangeText}
    onFocus={() => reveal(0)}
    placeholder={placeholder}
    placeholderTextColor={COLORS.faint}
    keyboardType={isNumeric ? 'decimal-pad' : 'default'}
    autoCapitalize="words"
    autoCorrect={false}
    style={formStyles.input}
  />
  );
};

const PickerValue = ({ value, mode, onChange, emptyLabel }: { value: Date | null; mode: 'date' | 'time'; onChange: (date: Date) => void; emptyLabel?: string }) => {
  const [isAndroidPickerOpen, setIsAndroidPickerOpen] = useState(false);
  const shownText = value === null ? (emptyLabel ?? '') : mode === 'date' ? getFullDateText(value.getTime()) : getTimeText(value.getTime());
  if (Platform.OS === ANDROID_PLATFORM || value === null) {
    return (
      <>
        <Pressable accessibilityRole="button" onPress={() => (value === null ? onChange(new Date(new Date().setHours(DEFAULT_HOUR, 0, 0, 0))) : setIsAndroidPickerOpen(true))} hitSlop={8}>
          <Text style={value === null ? formStyles.placeholder : formStyles.valueText}>{shownText}</Text>
        </Pressable>
        {isAndroidPickerOpen && value !== null ? (
          <DateTimePicker
            value={value}
            mode={mode}
            onChange={(event, date) => {
              setIsAndroidPickerOpen(false);
              if (event.type === 'set' && date !== undefined) {
                onChange(date);
              }
            }}
          />
        ) : null}
      </>
    );
  }
  return <DateTimePicker value={value} mode={mode} display="compact" accentColor={COLORS.accent} onValueChange={(_, date) => onChange(date)} />;
};

export const AddTripSheet = ({ trips, odometer, payRule, defaultDay, onClose, onSaved }: AddTripSheetProps) => {
  const strings = useStrings();
  const [day, setDay] = useState(() => new Date(defaultDay));
  const [time, setTime] = useState<Date | null>(null);
  const [fromName, setFromName] = useState('');
  const [toName, setToName] = useState('');
  const [mode, setMode] = useState<AddedTripMode>('route');
  const [kmText, setKmText] = useState('');
  const [odometerStartText, setOdometerStartText] = useState('');
  const [odometerEndText, setOdometerEndText] = useState('');
  const [purpose, setPurpose] = useState('');
  const [isCounted, setIsCounted] = useState(true);
  const [route, setRoute] = useState<AddedTripRoute | null>(null);
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('idle');
  const [conflict, setConflict] = useState<OdometerConflict | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const startedAt = getStartedAt(day, time);
  const previousEnd = getPreviousOdometerEnd(trips, startedAt) ?? odometer;
  const odometerStart = mode === 'odometer' && odometerStartText !== '' ? getNumber(odometerStartText) : previousEnd;
  const odometerEnd = odometerEndText === '' ? odometerStart : getNumber(odometerEndText);
  const km = getAddedTripKm(mode, route?.km ?? null, getNumber(kmText), odometerStart, odometerEnd);
  const hasPlaces = fromName.trim() !== '' && toName.trim() !== '';

  useEffect(() => {
    if (mode !== 'route' || !hasPlaces) {
      return undefined;
    }
    let isCurrent = true;
    const timer = setTimeout(() => {
      setRouteStatus('loading');
      void getAddedTripRoute(fromName, toName).then((foundRoute) => {
        if (isCurrent) {
          setRoute(foundRoute);
          setRouteStatus(foundRoute === null ? 'failed' : 'ready');
        }
      });
    }, ROUTE_DELAY_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [mode, hasPlaces, fromName, toName]);

  const save = async (isOdometerShifted: boolean) => {
    setIsBusy(true);
    await setAddedTrip({
      startedAt,
      durationMs: getDurationMs(km),
      km: Math.round(km * 10) / 10,
      isCounted,
      purpose: purpose.trim(),
      startLabel: fromName.trim(),
      endLabel: toName.trim(),
      odometerStart: Math.round(odometerStart),
      route: mode === 'route' ? route : null,
      isOdometerShifted,
    });
    track(ANALYTICS_EVENTS.tripAdded, { km: Math.round(km), counted: isCounted });
    setIsBusy(false);
    onSaved();
  };

  const askSave = () => {
    const foundConflict = getOdometerConflict(trips, startedAt, odometerStart + km);
    if (foundConflict === null) {
      void save(false);
      return;
    }
    setConflict(foundConflict);
  };

  const getCaption = (): string => {
    if (mode !== 'route') {
      return strings.addModes[mode].toLowerCase();
    }
    if (!hasPlaces) {
      return strings.routeNeedsPlaces;
    }
    if (routeStatus === 'failed') {
      return strings.routeFailed;
    }
    if (routeStatus === 'loading') {
      return strings.routeLoading;
    }
    return route?.isApproximate ? strings.routeApproxCaption : strings.routeCaption;
  };
  const euroText = isCounted && km > 0 ? ` · +${getEuroText(Math.round(km * getRateAt(payRule, startedAt) * CENTS) / CENTS)} €` : '';
  const isAddDisabled = isBusy || km <= 0 || routeStatus === 'loading';

  return (
    <SheetModal onClose={onClose}>
      <KeyboardScreen
        style={formStyles.screen}
        contentContainerStyle={formStyles.content}
        header={
          <View style={formStyles.header}>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
              <Text style={formStyles.headerLink}>{strings.cancel}</Text>
            </Pressable>
            <Text style={formStyles.headerTitle}>{strings.addTripTitle}</Text>
            <Pressable accessibilityRole="button" onPress={askSave} hitSlop={12} disabled={isAddDisabled}>
              <Text style={[formStyles.headerLink, formStyles.headerAction, isAddDisabled ? formStyles.disabled : null]}>{strings.addTripAction}</Text>
            </Pressable>
          </View>
        }
      >
        <View style={formStyles.group}>
          <FormRow label={strings.dayLabel}>
            <PickerValue value={day} mode="date" onChange={setDay} />
          </FormRow>
          <FormRow label={strings.timeLabel} isLast>
            <PickerValue value={time} mode="time" onChange={setTime} emptyLabel={strings.timeNotSet} />
          </FormRow>
        </View>
        <View style={formStyles.group}>
          <FormRow label={strings.fromLabel}>
            <RowInput value={fromName} onChangeText={setFromName} placeholder={strings.placePlaceholder} />
          </FormRow>
          <FormRow label={strings.toLabel} isLast>
            <RowInput value={toName} onChangeText={setToName} placeholder={strings.placePlaceholder} />
          </FormRow>
        </View>
        <View style={formStyles.summary}>
          <Text style={formStyles.summaryKm}>{`${getKmText(km)} ${strings.km}`}</Text>
          <View style={formStyles.captionRow}>
            {routeStatus === 'loading' && mode === 'route' ? <ActivityIndicator size="small" color={COLORS.muted} /> : null}
            <Text style={formStyles.caption}>{`${getCaption()}${euroText}`}</Text>
          </View>
        </View>
        <View style={formStyles.segments}>
          {MODES.map((modeOption) => (
            <Pressable
              key={modeOption}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === modeOption }}
              onPress={() => setMode(modeOption)}
              style={[formStyles.segment, mode === modeOption ? formStyles.segmentActive : null]}
            >
              <Text style={[formStyles.segmentText, mode === modeOption ? formStyles.segmentTextActive : null]} numberOfLines={1}>
                {strings.addModes[modeOption]}
              </Text>
            </Pressable>
          ))}
        </View>
        {mode === 'km' ? (
          <View style={formStyles.group}>
            <FormRow label={strings.kmFieldLabel} isLast>
              <RowInput value={kmText} onChangeText={setKmText} placeholder="0" isNumeric />
            </FormRow>
          </View>
        ) : null}
        {mode === 'odometer' ? (
          <View style={formStyles.group}>
            <FormRow label={strings.odometerStartShort}>
              <RowInput value={odometerStartText} onChangeText={setOdometerStartText} placeholder={String(Math.round(previousEnd))} isNumeric />
            </FormRow>
            <FormRow label={strings.odometerEndShort} isLast>
              <RowInput value={odometerEndText} onChangeText={setOdometerEndText} placeholder={String(Math.round(odometerStart))} isNumeric />
            </FormRow>
          </View>
        ) : null}
        <View style={formStyles.group}>
          <FormRow label={strings.purposeLabel}>
            <RowInput value={purpose} onChangeText={setPurpose} placeholder={strings.timeNotSet} />
          </FormRow>
          <FormRow label={strings.notCountedTitle} isLast>
            <Switch value={!isCounted} onValueChange={(isOn) => setIsCounted(!isOn)} trackColor={{ true: COLORS.accent, false: COLORS.line }} />
          </FormRow>
        </View>
        {conflict !== null ? (
          <View style={formStyles.warning}>
            <Text style={formStyles.warningTitle}>{strings.getOverlapTitle(getKmText(conflict.overlapKm))}</Text>
            <Text style={formStyles.caption}>{strings.overlapText}</Text>
            <Pressable accessibilityRole="button" onPress={() => void save(true)} disabled={isBusy} style={formStyles.warningPrimary}>
              <Text style={formStyles.warningPrimaryText}>{strings.shiftOdometerAction}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => void save(false)} disabled={isBusy} style={formStyles.warningSecondary}>
              <Text style={formStyles.warningSecondaryText}>{strings.keepOdometerAction}</Text>
            </Pressable>
          </View>
        ) : null}
      </KeyboardScreen>
    </SheetModal>
  );
};

const formStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  headerLink: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.muted, minWidth: 80 },
  headerAction: { fontFamily: FONTS.semibold, color: COLORS.accent, textAlign: 'right' },
  headerTitle: { fontFamily: FONTS.semibold, fontSize: 17, color: COLORS.ink },
  disabled: { opacity: 0.4 },
  content: { paddingHorizontal: 16, paddingBottom: 40, gap: 18 },
  group: { backgroundColor: COLORS.card, borderRadius: 14, paddingLeft: 16 },
  row: { height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingRight: 16, gap: 12 },
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.line },
  rowLabel: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink },
  rowValue: { flex: 1, alignItems: 'flex-end', justifyContent: 'center' },
  input: { width: '100%', height: ROW_HEIGHT, textAlign: 'right', fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink, paddingVertical: 0 },
  valueText: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.ink },
  placeholder: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.faint },
  summary: { alignItems: 'center', gap: 4, paddingVertical: 6 },
  summaryKm: { fontFamily: FONTS.number, fontSize: 40, lineHeight: 46, letterSpacing: -1, color: COLORS.ink },
  captionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 20 },
  caption: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, color: COLORS.muted, textAlign: 'center' },
  segments: { flexDirection: 'row', backgroundColor: COLORS.chip, borderRadius: 10, padding: 2 },
  segment: { flex: 1, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentActive: { backgroundColor: COLORS.card },
  segmentText: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.muted },
  segmentTextActive: { color: COLORS.ink },
  warning: { backgroundColor: COLORS.card, borderRadius: 14, padding: 16, gap: 10 },
  warningTitle: { fontFamily: FONTS.semibold, fontSize: 16, color: COLORS.ink },
  warningPrimary: { height: ROW_HEIGHT, borderRadius: 12, backgroundColor: COLORS.ground, alignItems: 'center', justifyContent: 'center' },
  warningPrimaryText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.groundInk },
  warningSecondary: { height: ROW_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  warningSecondaryText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.muted },
});
