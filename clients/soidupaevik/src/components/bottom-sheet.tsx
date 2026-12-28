import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, FONTS } from '../theme';

export type SheetOption = {
  key: string;
  label: string;
  isSelected?: boolean;
  onSelect: () => void;
};

type BottomSheetProps = {
  title: string;
  closeLabel: string;
  options: SheetOption[];
  onClose: () => void;
};

const SHEET_CLOSE_MS = 400;

export const setAfterSheetClosed = (action: () => void): undefined => {
  setTimeout(action, SHEET_CLOSE_MS);
  return undefined;
};

export const BottomSheet = ({ title, closeLabel, options, onClose }: BottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const select = (option: SheetOption) => {
    onClose();
    setAfterSheetClosed(option.onSelect);
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={bottomSheetStyles.frame}>
        <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={bottomSheetStyles.dim} />
        <View style={[bottomSheetStyles.sheet, { paddingBottom: insets.bottom + 12 }]}>
          <View style={bottomSheetStyles.grabber} />
          <Text style={bottomSheetStyles.title}>{title}</Text>
          <ScrollView bounces={false}>
            {options.map((option, index) => (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: option.isSelected === true }}
                onPress={() => select(option)}
                style={[bottomSheetStyles.row, index === 0 ? bottomSheetStyles.firstRow : null]}
              >
                <Text style={[bottomSheetStyles.label, option.isSelected === true ? bottomSheetStyles.selected : null]}>{option.label}</Text>
                <Text style={bottomSheetStyles.arrow}>›</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const bottomSheetStyles = StyleSheet.create({
  frame: { flex: 1, justifyContent: 'flex-end' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: COLORS.dim },
  sheet: { maxHeight: '70%', backgroundColor: COLORS.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 22, paddingTop: 10 },
  grabber: { width: 36, height: 4, borderRadius: 2, backgroundColor: COLORS.line, alignSelf: 'center', marginBottom: 16 },
  title: { fontFamily: FONTS.semibold, fontSize: 20, color: COLORS.ink, marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 54, borderTopWidth: 1, borderTopColor: COLORS.softLine },
  firstRow: { borderTopWidth: 0 },
  label: { fontFamily: FONTS.regular, fontSize: 17, color: COLORS.ink },
  selected: { fontFamily: FONTS.semibold },
  arrow: { fontFamily: FONTS.regular, fontSize: 20, color: COLORS.faint },
});
